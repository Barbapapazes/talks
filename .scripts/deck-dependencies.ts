import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { posix } from 'node:path'
import { parse } from 'yaml'

interface Dependency { specifier: string, version: string }
type Importer = Partial<Record<'dependencies' | 'devDependencies' | 'optionalDependencies', Record<string, Dependency>>>
interface Snapshot { dependencies?: Record<string, string>, optionalDependencies?: Record<string, string> }
interface Lockfile {
  lockfileVersion: string
  settings: unknown
  importers: Record<string, Importer>
  packages: Record<string, unknown>
  snapshots: Record<string, Snapshot>
}

// Object insertion order and catalog specifier changes must not invalidate builds.
export function stableJSON(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(stableJSON).join(',')}]`
  }
  if (value && typeof value === 'object') {
    return `{${Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => `${JSON.stringify(key)}:${stableJSON(item)}`).join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

export function isBuildSource(file: string) {
  return !/(?:^|\/)(?:__tests__|__snapshots__)\//.test(file)
    && !/(?:^|\/)(?:vitest|eslint)\.config\./.test(file)
    && !/\.(?:test|spec)\.[^/]+$/.test(file)
    && !/(?:^|\/)(?:README|AGENTS)\.md$/.test(file)
}

export async function createDependencyFingerprinter(files: string[]) {
  const lock = parse(await readFile('pnpm-lock.yaml', 'utf8')) as Lockfile
  if (!lock.importers || !lock.packages || !lock.snapshots) {
    throw new Error('Unsupported pnpm lockfile: cannot safely fingerprint build dependencies')
  }
  const workspace = parse(await readFile('pnpm-workspace.yaml', 'utf8'))
  const rootPackage = JSON.parse(await readFile('package.json', 'utf8'))
  const workspaceFiles = new Map<string, string[]>()
  for (const directory of Object.keys(lock.importers).filter(path => path !== '.')) {
    workspaceFiles.set(directory, files.filter(file => file.startsWith(`${directory}/`) && isBuildSource(file)))
  }
  // Everything else remains included by default. These catalogs/tools only run
  // outside Slidev; theme/deck dependencies still include them if actually needed.
  const rootExcluded = new Set([
    'cf',
    '@soubiran/talks',
    'vitest',
    'happy-dom',
    '@vue/test-utils',
  ])
  const rootDependencies = Object.entries({
    ...lock.importers['.'].dependencies,
    ...lock.importers['.'].devDependencies,
    ...lock.importers['.'].optionalDependencies,
  }).filter(([name, dependency]) => !rootExcluded.has(name)
    && !/^catalog:(?:lint|release|scripts)$/.test(dependency.specifier))

  // Shared package records are serialized and hashed once, not once per deck.
  const packageFingerprints = new Map<string, string>()
  return (directories: string[]) => {
    const records = new Map<string, string>()
    const sources = new Set<string>()
    const visited = new Set<string>()
    function visitPackage(name: string, version: string, importer: string) {
      if (version.startsWith('link:')) {
        visitWorkspace(posix.normalize(posix.join(importer, version.slice(5))))
        return
      }
      // pnpm aliases use references such as string-width@4.2.3 rather than
      // just a version; the alias name is preserved in the parent's edges.
      const key = lock.snapshots[`${name}@${version}`]
        ? `${name}@${version}`
        : version
      if (visited.has(key)) {
        return
      }
      visited.add(key)
      const snapshot = lock.snapshots[key]
      // Peer contexts and patch hashes live in snapshot keys; integrity/tarball
      // identities live in packages. Keep both, including optional dependencies.
      const packageKey = key.replace(/\(.*/, '')
      const metadata = lock.packages[packageKey]
      if (!snapshot || !metadata) {
        throw new Error(`Missing lockfile dependency ${key}; refusing unsafe cache reuse`)
      }
      let fingerprint = packageFingerprints.get(key)
      if (!fingerprint) {
        fingerprint = createHash('sha256').update(stableJSON({ metadata, snapshot })).digest('hex')
        packageFingerprints.set(key, fingerprint)
      }
      records.set(key, fingerprint)
      for (const [child, reference] of Object.entries({
        ...snapshot.dependencies,
        ...snapshot.optionalDependencies,
      })) {
        visitPackage(child, reference, importer)
      }
    }
    function visitWorkspace(directory: string) {
      const key = `workspace:${directory}`
      if (visited.has(key)) {
        return
      }
      visited.add(key)
      const importer = lock.importers[directory]
      if (!importer) {
        throw new Error(`Missing workspace importer ${directory}`)
      }
      for (const file of workspaceFiles.get(directory) ?? []) {
        sources.add(file)
      }
      for (const [name, dependency] of Object.entries({
        ...importer.dependencies,
        ...importer.devDependencies,
        ...importer.optionalDependencies,
      })) {
        // Tests must not drag vitest/happy-dom into the build graph. Unknown
        // dependencies are included, even devDependencies, to fail conservatively.
        if (/^(?:vitest|happy-dom|@vue\/test-utils)$/.test(name)) {
          continue
        }
        records.set(`${key}:${name}`, dependency.version)
        visitPackage(name, dependency.version, directory)
      }
    }
    for (const [name, dependency] of rootDependencies) {
      records.set(`root:${name}`, dependency.version)
      visitPackage(name, dependency.version, '.')
    }
    for (const directory of directories) {
      visitWorkspace(directory)
    }
    const dependencies = createHash('sha256').update(stableJSON({
      records: Object.fromEntries(records),
      lockfileVersion: lock.lockfileVersion,
      settings: lock.settings,
      // Catalogs, overrides and package extensions are already represented by
      // resolved dependency edges. Lifecycle policy can change installed output.
      allowBuilds: workspace.allowBuilds,
      onlyBuiltDependencies: workspace.onlyBuiltDependencies,
      ignoredBuiltDependencies: workspace.ignoredBuiltDependencies,
      neverBuiltDependencies: workspace.neverBuiltDependencies,
      shellEmulator: workspace.shellEmulator,
      packageManager: rootPackage.packageManager,
    })).digest('hex')
    return {
      dependencies,
      sources: [...sources],
    }
  }
}
