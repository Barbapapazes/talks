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

export interface DependencyGraph {
  dependencies: string
  sources: string[]
  workspaceRoots: string[]
}

function compareStrings(a: string, b: string) {
  return a < b
    ? -1
    : a > b
      ? 1
      : 0
}

// Object insertion order and catalog specifier changes must not invalidate builds.
export function stableJSON(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(stableJSON).join(',')}]`
  }
  if (value && typeof value === 'object') {
    return `{${Object.entries(value)
      .sort(([a], [b]) => compareStrings(a, b))
      .map(([key, item]) => `${JSON.stringify(key)}:${stableJSON(item)}`)
      .join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

export function isBuildSource(file: string) {
  return !/(?:^|\/)(?:__tests__|__snapshots__)\//.test(file)
    && !/(?:^|\/)(?:vitest|eslint)\.config\./.test(file)
    && !/\.(?:test|spec)\.[^/]+$/.test(file)
    && !/(?:^|\/)(?:README|AGENTS)\.md$/.test(file)
}

function slicePrefix(sorted: string[], prefix: string): string[] {
  let low = 0
  let high = sorted.length
  while (low < high) {
    const mid = (low + high) >>> 1
    if (sorted[mid] < prefix) {
      low = mid + 1
    }
    else {
      high = mid
    }
  }
  const matched: string[] = []
  for (let i = low; i < sorted.length && sorted[i].startsWith(prefix); i++) {
    if (isBuildSource(sorted[i])) {
      matched.push(sorted[i])
    }
  }
  return matched
}

export async function createDependencyFingerprinter(
  files: string[],
  rootPackage?: Record<string, unknown>,
) {
  const [lockRaw, workspaceRaw, rootPkg] = await Promise.all([
    readFile('pnpm-lock.yaml', 'utf8'),
    readFile('pnpm-workspace.yaml', 'utf8'),
    rootPackage
      ? Promise.resolve(rootPackage)
      : readFile('package.json', 'utf8').then(raw => JSON.parse(raw) as Record<string, unknown>),
  ])
  const lock = parse(lockRaw) as Lockfile
  if (!lock.importers || !lock.packages || !lock.snapshots) {
    throw new Error('Unsupported pnpm lockfile: cannot safely fingerprint build dependencies')
  }
  const workspace = parse(workspaceRaw)
  const workspaceFiles = new Map<string, string[]>()
  for (const directory of Object.keys(lock.importers)) {
    if (directory !== '.') {
      workspaceFiles.set(directory, slicePrefix(files, `${directory}/`))
    }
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
  const testOnlyDeps = new Set(['vitest', 'happy-dom', '@vue/test-utils'])

  // Shared package records are serialized and hashed once, not once per deck.
  const packageFingerprints = new Map<string, string>()
  function getPackageFingerprint(key: string) {
    let fingerprint = packageFingerprints.get(key)
    if (!fingerprint) {
      const snapshot = lock.snapshots[key]
      // Peer contexts and patch hashes live in snapshot keys; integrity/tarball
      // identities live in packages. Keep both, including optional dependencies.
      const packageKey = key.replace(/\(.*/, '')
      const metadata = lock.packages[packageKey]
      if (!snapshot || !metadata) {
        throw new Error(`Missing lockfile dependency ${key}; refusing unsafe cache reuse`)
      }
      fingerprint = createHash('sha256').update(stableJSON({ metadata, snapshot })).digest('hex')
      packageFingerprints.set(key, fingerprint)
    }
    return fingerprint
  }

  function traverse(initialVisited: Set<string>, includeRoot: boolean, directories: string[]) {
    const records = new Map<string, string>()
    const sources = new Set<string>()
    const workspaceRoots = new Set<string>()
    const visited = new Set<string>(initialVisited)

    function visitPackage(name: string, version: string, importer: string) {
      if (version.startsWith('link:')) {
        visitWorkspace(posix.normalize(posix.join(importer, version.slice(5))))
        return
      }
      // pnpm aliases use references such as string-width@4.2.3 rather than
      // just a version; the alias name is preserved in the parent's edges.
      const candidate = `${name}@${version}`
      const key = lock.snapshots[candidate] ? candidate : version
      if (visited.has(key)) {
        return
      }
      visited.add(key)
      records.set(key, getPackageFingerprint(key))
      const snapshot = lock.snapshots[key]
      if (snapshot.dependencies) {
        for (const [child, reference] of Object.entries(snapshot.dependencies)) {
          visitPackage(child, reference, importer)
        }
      }
      if (snapshot.optionalDependencies) {
        for (const [child, reference] of Object.entries(snapshot.optionalDependencies)) {
          visitPackage(child, reference, importer)
        }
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
      workspaceRoots.add(directory)
      for (const file of workspaceFiles.get(directory) ?? []) {
        sources.add(file)
      }
      for (const group of [importer.dependencies, importer.devDependencies, importer.optionalDependencies]) {
        if (!group) {
          continue
        }
        for (const [name, dependency] of Object.entries(group)) {
          // Tests must not drag vitest/happy-dom into the build graph. Unknown
          // dependencies are included, even devDependencies, to fail conservatively.
          if (testOnlyDeps.has(name)) {
            continue
          }
          records.set(`${key}:${name}`, dependency.version)
          visitPackage(name, dependency.version, directory)
        }
      }
    }

    if (includeRoot) {
      const rootImporter = lock.importers['.']
      for (const group of [rootImporter.dependencies, rootImporter.devDependencies, rootImporter.optionalDependencies]) {
        if (!group) {
          continue
        }
        for (const [name, dependency] of Object.entries(group)) {
          if (rootExcluded.has(name) || /^catalog:(?:lint|release|scripts)$/.test(dependency.specifier)) {
            continue
          }
          records.set(`root:${name}`, dependency.version)
          visitPackage(name, dependency.version, '.')
        }
      }
    }

    for (const directory of directories) {
      visitWorkspace(directory)
    }

    return {
      records,
      sources,
      workspaceRoots,
      visited,
    }
  }

  // Precompute the root dependency subgraph once and reuse it across all decks.
  const rootGraph = traverse(new Set(), true, [])
  const rootBaseHash = createHash('sha256').update(stableJSON({
    records: Object.fromEntries(rootGraph.records),
    lockfileVersion: lock.lockfileVersion,
    settings: lock.settings,
    // Catalogs, overrides and package extensions are already represented by
    // resolved dependency edges. Lifecycle policy can change installed output.
    allowBuilds: workspace.allowBuilds,
    onlyBuiltDependencies: workspace.onlyBuiltDependencies,
    ignoredBuiltDependencies: workspace.ignoredBuiltDependencies,
    neverBuiltDependencies: workspace.neverBuiltDependencies,
    shellEmulator: workspace.shellEmulator,
    packageManager: rootPkg.packageManager,
  })).digest('hex')

  const graphCache = new Map<string, DependencyGraph>()
  return (directories: string[]): DependencyGraph => {
    const cacheKey = directories.join('\0')
    const cached = graphCache.get(cacheKey)
    if (cached) {
      return cached
    }
    const delta = traverse(rootGraph.visited, false, directories)
    const dependencies = createHash('sha256').update(stableJSON({
      base: rootBaseHash,
      records: Object.fromEntries(delta.records),
    })).digest('hex')
    const sources = rootGraph.sources.size === 0
      ? [...delta.sources]
      : [
          ...new Set([
            ...rootGraph.sources,
            ...delta.sources,
          ]),
        ]
    const workspaceRoots = rootGraph.workspaceRoots.size === 0
      ? [...delta.workspaceRoots].sort(compareStrings)
      : [
          ...new Set([
            ...rootGraph.workspaceRoots,
            ...delta.workspaceRoots,
          ]),
        ].sort(compareStrings)
    const result = { dependencies, sources, workspaceRoots }
    graphCache.set(cacheKey, result)
    return result
  }
}
