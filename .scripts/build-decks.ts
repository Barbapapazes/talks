import { createHash } from 'node:crypto'
import { constants, createReadStream } from 'node:fs'
import { appendFile, cp, mkdir, mkdtemp, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { availableParallelism, tmpdir } from 'node:os'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import process from 'node:process'
import { execa } from 'execa'
import { fetchLatestArticles } from '../theme/utils/latest-articles.ts'
import { createDependencyFingerprinter, stableJSON } from './deck-dependencies.ts'

const NON_BUILD_MANIFEST_FIELDS = [
  'dependencies',
  'devDependencies',
  'optionalDependencies',
  'scripts',
]

// Catalog metadata in deck src/package.json is consumed by post-build metadata
// generators, never by Slidev or Vite during a deck build.
const DECK_CATALOG_METADATA_FIELDS = [
  'article',
  'date',
  'event',
  'gallery',
  'locales',
  'publication',
  'recording',
  'sourceLanguage',
  'topics',
]

const STREAM_THRESHOLD_BYTES = 1024 * 1024

interface Deck {
  directory: string
  output: string
}

interface BuildTask {
  deck: Deck
  hash: string
  fingerprints: Record<string, string>
}

function log(message: string) {
  process.stdout.write(`${message}\n`)
}

async function pruneStaleDeckCaches(cacheRoot: string, decks: Deck[]) {
  if (decks.length === 0) {
    return
  }
  const validDecks = new Set(decks.map(deck => deck.directory))
  const validPrefixes = new Set<string>()
  for (const directory of validDecks) {
    const parts = directory.split('/')
    for (let i = 1; i < parts.length; i++) {
      validPrefixes.add(parts.slice(0, i).join('/'))
    }
  }
  async function walk(currentDir: string, relativePrefix: string) {
    let entries
    try {
      entries = await readdir(currentDir, { withFileTypes: true })
    }
    catch {
      return
    }
    await Promise.all(entries.map(async (entry) => {
      const rel = relativePrefix
        ? `${relativePrefix}/${entry.name}`
        : entry.name
      const fullPath = join(currentDir, entry.name)
      if (validDecks.has(rel)) {
        return
      }
      if (entry.isDirectory() && validPrefixes.has(rel)) {
        await walk(fullPath, rel)
        return
      }
      await rm(fullPath, { recursive: true, force: true })
    }))
  }
  await walk(cacheRoot, '')
}

async function main() {
  const root = process.cwd()
  const cacheVersion = 'v3'
  const localCache = join(root, 'node_modules/.cache/talks-build', cacheVersion)
  const ci = process.env.CI && process.env.CI !== 'false' && process.env.CI !== '0'
  const concurrency = Number(process.env.TALKS_BUILD_CONCURRENCY ?? Math.min(4, Math.max(1, Math.floor(availableParallelism() / 2))))
  if (!Number.isSafeInteger(concurrency) || concurrency < 1) {
    throw new Error('TALKS_BUILD_CONCURRENCY must be a positive integer')
  }

  // Kick off independent I/O, git queries, network fetch, dist cleanup, and
  // workspace package builds concurrently so startup latency overlaps.
  const storePathPromise = (ci && !process.env.TALKS_BUILD_CACHE_DIR)
    ? execa('pnpm', ['store', 'path', '--silent']).then(({ stdout }) => {
        const store = stdout.trim()
        if (!isAbsolute(store)) {
          throw new Error('pnpm returned an invalid store path')
        }
        return join(store, 'talks-build-cache', cacheVersion)
      }).catch((error) => {
        console.warn('[deck-cache] Could not locate pnpm store; using local cache.', error)
        return localCache
      })
    : Promise.resolve(process.env.TALKS_BUILD_CACHE_DIR
        ? resolve(process.env.TALKS_BUILD_CACHE_DIR)
        : localCache)

  const articlesPromise = fetchLatestArticles()
    .then(articles => ({ cacheable: true, articles }))
    .catch((error) => {
      console.warn('[deck-cache] Articles unavailable; building without caching this run.', error)
      return { cacheable: false, articles: [] as Awaited<ReturnType<typeof fetchLatestArticles>> }
    })

  // Always assemble a fresh site so deleted decks and stale assets disappear.
  const distReadyPromise = rm('dist', { recursive: true, force: true })
    .then(() => mkdir('dist', { recursive: true }))

  const packagesBuildPromise = execa('pnpm', [
    '--filter',
    './.packages/**',
    '-r',
    'run',
    'build',
  ], { stdio: 'inherit' })
  // Prevent unhandled rejection if an earlier setup step throws before awaiting.
  packagesBuildPromise.catch(() => {})

  const [cacheRoot, gitStage, gitDiff, gitUntracked, rootPackage] = await Promise.all([
    storePathPromise,
    execa('git', ['ls-files', '-z', '--stage']),
    execa('git', ['diff-files', '-z', '--name-only']),
    execa('git', [
      'ls-files',
      '-z',
      '--others',
      '--exclude-standard',
    ]),
    readFile('package.json', 'utf8').then(raw => JSON.parse(raw) as Record<string, unknown>),
  ])

  log(`[deck-cache] Location: ${cacheRoot}; workers: ${concurrency}`)
  let hits = 0
  let builds = 0
  let saved = 0

  // Include untracked source files locally, but never ignored build output.
  // For clean tracked regular files, git's index already stores the exact blob
  // hash so we avoid reading ~120MB of unmodified assets from disk.
  const dirtyFiles = new Set(gitDiff.stdout.split('\0').filter(Boolean))
  const cleanGitBlobs = new Map<string, string>()
  const fileSet = new Set<string>()
  for (const entry of gitStage.stdout.split('\0')) {
    if (!entry) {
      continue
    }
    const tab = entry.indexOf('\t')
    if (tab === -1) {
      continue
    }
    const file = entry.slice(tab + 1)
    fileSet.add(file)
    const [mode, oid, stage] = entry.slice(0, tab).split(' ')
    if (mode.startsWith('100') && stage === '0' && !dirtyFiles.has(file)) {
      cleanGitBlobs.set(file, oid)
    }
  }
  for (const file of gitUntracked.stdout.split('\0')) {
    if (file) {
      fileSet.add(file)
    }
  }
  const files = [...fileSet].sort()

  const deckPath = /^(?:\d{4}-[^/]+|ai-for-everyone\/[^/]+)\//
  const packages = files.filter(file => deckPath.test(file) && file.endsWith('/src/package.json'))
  const workspaceManifests = new Set(files.filter(file => /^(?:theme|\.packages\/@soubiran\/[^/]+)\/package\.json$/.test(file)).concat(packages))

  // Parse all deck manifests in parallel and retain them so hashFile avoids a
  // second disk read and JSON.parse for every deck manifest.
  const parsedManifests = new Map<string, Record<string, unknown>>()
  const [deckEntries, fingerprintDependencies] = await Promise.all([
    Promise.all(packages.map(async (file) => {
      const pkg = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>
      parsedManifests.set(file, pkg)
      const scripts = pkg.scripts as Record<string, string> | undefined
      if (!scripts?.build) {
        return undefined
      }
      const out = scripts.build.match(/--out\s+(\S+)/)?.[1]
      if (!out) {
        throw new Error(`Missing --out in ${file}`)
      }
      const output = resolve(dirname(file), out)
      if (!output.startsWith(`${join(root, 'dist')}/`)) {
        throw new Error(`Deck output must be inside dist: ${file}`)
      }
      return {
        directory: dirname(file),
        output,
      }
    })),
    createDependencyFingerprinter(files, rootPackage),
  ])
  const decks = deckEntries.filter((deck): deck is Deck => deck !== undefined)

  // Memoization means shared inputs (including sibling AI decks) are only
  // hashed once per invocation.
  const fileHashes = new Map<string, Promise<string>>()
  async function hashFile(file: string) {
    try {
      if (workspaceManifests.has(file)) {
        const cached = parsedManifests.get(file)
        const manifest = cached
          ? { ...cached }
          : JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>
        const scripts = manifest.scripts as Record<string, unknown> | undefined
        // Resolved dependencies are fingerprinted separately; export/thumbnail/
        // test commands and catalog metadata edits cannot affect a Slidev build.
        manifest.buildScripts = Object.fromEntries(['prebuild', 'build', 'postbuild']
          .filter(name => scripts?.[name] !== undefined)
          .map(name => [name, scripts?.[name]]))
        for (const key of NON_BUILD_MANIFEST_FIELDS) {
          delete manifest[key]
        }
        if (deckPath.test(file)) {
          for (const key of DECK_CATALOG_METADATA_FIELDS) {
            delete manifest[key]
          }
        }
        return createHash('sha256').update(stableJSON(manifest)).digest('hex')
      }
      const gitOid = cleanGitBlobs.get(file)
      if (gitOid) {
        return gitOid
      }
      // Compute the exact git blob SHA-1 so clean and dirty/untracked files
      // produce identical digests when their bytes match.
      const info = await stat(file)
      const hash = createHash('sha1').update(`blob ${info.size}\0`)
      if (info.size <= STREAM_THRESHOLD_BYTES) {
        hash.update(await readFile(file))
      }
      else {
        for await (const chunk of createReadStream(file)) {
          hash.update(chunk)
        }
      }
      return hash.digest('hex')
    }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw error
      }
      return 'deleted'
    }
  }

  async function hashFiles(paths: string[], seed: string) {
    const sorted = [
      ...new Set(paths),
    ].sort()
    const hashes: string[] = Array.from({ length: sorted.length })
    let next = 0
    await Promise.all(Array.from({
      length: Math.min(8, sorted.length),
    }, async () => {
      while (next < sorted.length) {
        const index = next++
        const file = sorted[index]
        let digest = fileHashes.get(file)
        if (!digest) {
          digest = hashFile(file)
          fileHashes.set(file, digest)
        }
        hashes[index] = await digest
      }
    }))
    const hash = createHash('sha256').update(seed)
    for (const [index, file] of sorted.entries()) {
      hash.update(`\0${file}\0${hashes[index]}`)
    }
    return hash.digest('hex')
  }

  // Shared inputs are build configuration, not release tooling, agents, metadata
  // generators or unrelated workspace packages. Reachable workspace sources are
  // added per deck below, rather than invalidating every deck on any addon edit.
  const sharedFiles = files.filter(file => /^\.scripts\/(?:build-decks|deck-dependencies)\.ts$/.test(file)
    || /^(?:(?:vite|uno|postcss)\.config\.[^/]+|tsconfig[^/]*\.json|\.npmrc|\.pnpmfile\.[^/]+)$/.test(file))
  const environment = Object.fromEntries(Object.entries(process.env)
    .filter(([key]) => key.startsWith('VITE_') || key === 'NODE_ENV'))
  // Vite also loads ignored .env files; include those when present.
  const envNames = [
    '.env',
    '.env.local',
    '.env.production',
    '.env.production.local',
  ]
  sharedFiles.push(...envNames)

  const [sharedHash, { cacheable, articles }, temporary] = await Promise.all([
    hashFiles(sharedFiles, stableJSON({
      node: process.version,
      platform: process.platform,
      arch: process.arch,
      environment,
      type: rootPackage.type,
      imports: rootPackage.imports,
    })),
    articlesPromise,
    mkdtemp(join(tmpdir(), 'talks-build-')),
  ])

  // Fetch once; the exact same normalized snapshot is hashed and consumed by Vite.
  const snapshot = stableJSON(articles)
  const articlesHash = createHash('sha256').update(snapshot).digest('hex')
  const snapshotPath = join(temporary, 'articles.json')
  await writeFile(snapshotPath, snapshot)

  const aiDeckDirectories = decks
    .filter(item => item.directory.startsWith('ai-for-everyone/'))
    .map(item => item.directory)
  const sharedSourceHashes = new Map<string, Promise<string>>()
  const deckSourceHashes = new Map<string, Promise<string>>()

  function computeFingerprints(deck: Deck) {
    // AI decks import siblings. Include their sources AND dependency graphs,
    // while leaving presentations in unrelated series entirely independent.
    const directories = deck.directory.startsWith('ai-for-everyone/')
      ? aiDeckDirectories
      : [deck.directory]
    const graph = fingerprintDependencies(directories)
    const workspaceRoots = graph.workspaceRoots.filter(dir => !deckPath.test(dir))
    const workspaceKey = workspaceRoots.join('\0')
    let sharedSourcesPromise = sharedSourceHashes.get(workspaceKey)
    if (!sharedSourcesPromise) {
      const workspaceSources = graph.sources.filter(file => !deckPath.test(file))
      for (const directory of workspaceRoots) {
        workspaceSources.push(...envNames.map(name => join(directory, name)))
      }
      sharedSourcesPromise = hashFiles(workspaceSources, '')
      sharedSourceHashes.set(workspaceKey, sharedSourcesPromise)
    }
    const deckKey = directories.join('\0')
    let deckSourcesPromise = deckSourceHashes.get(deckKey)
    if (!deckSourcesPromise) {
      const sourceFiles = graph.sources.filter(file => deckPath.test(file))
      for (const directory of directories) {
        sourceFiles.push(...envNames.map(name => join(directory, name)))
      }
      deckSourcesPromise = hashFiles(sourceFiles, '')
      deckSourceHashes.set(deckKey, deckSourcesPromise)
    }
    const usesTheme = workspaceRoots.includes('theme')
    return Promise.all([sharedSourcesPromise, deckSourcesPromise]).then(([sharedSources, deckSources]) => ({
      configuration: sharedHash,
      dependencies: graph.dependencies,
      sharedSources,
      deckSources,
      articles: usesTheme ? articlesHash : 'unused',
    }))
  }

  async function runBuild({ deck, hash, fingerprints }: BuildTask) {
    await packagesBuildPromise
    const deckCache = join(cacheRoot, deck.directory)
    const entry = join(deckCache, hash)
    await rm(deck.output, { recursive: true, force: true })
    builds++
    let reason = cacheable ? 'no previous entry' : 'articles unavailable'
    if (cacheable) {
      try {
        const previous = JSON.parse(await readFile(join(deckCache, 'last.json'), 'utf8'))
        const changed = Object.entries(fingerprints).filter(([key, value]) => previous[key] !== value).map(([key]) => key)
        reason = changed.length
          ? `changed: ${changed.join(', ')}`
          : 'entry missing or incomplete'
      }
      catch {
        // A cold cache has no previous fingerprints to compare.
      }
    }
    log(`[deck-cache] BUILD ${deck.directory} (${reason})`)
    await execa('pnpm', ['run', 'build'], {
      cwd: deck.directory,
      stdio: 'inherit',
      env: { TALKS_ARTICLES_SNAPSHOT: snapshotPath },
    })
    if (!cacheable) {
      return
    }
    let staging: string | undefined
    try {
      await mkdir(deckCache, { recursive: true })
      staging = await mkdtemp(join(deckCache, '.tmp-'))
      await cp(deck.output, join(staging, 'dist'), { recursive: true, mode: constants.COPYFILE_FICLONE })
      await writeFile(join(staging, 'manifest.json'), JSON.stringify({ hash, fingerprints }))
      await rm(entry, { recursive: true, force: true })
      await rename(staging, entry)
      staging = undefined
      await writeFile(join(deckCache, 'last.json'), JSON.stringify(fingerprints))
      saved++
      // Keep only the current output for each deck and clean up any orphaned staging dirs.
      for (const old of await readdir(deckCache)) {
        if (old !== hash && (/^[a-f0-9]{64}$/.test(old) || old.startsWith('.tmp-'))) {
          await rm(join(deckCache, old), { recursive: true, force: true })
        }
      }
    }
    catch (error) {
      console.warn(`[deck-cache] Could not save ${deck.directory}; build output is still usable.`, error)
    }
    finally {
      if (staging) {
        await rm(staging, { recursive: true, force: true }).catch(() => {})
      }
    }
  }

  try {
    await distReadyPromise

    // Separate fast I/O cache lookups/restorations from CPU-heavy Slidev builds:
    // cache hits restore at higher I/O concurrency while misses start building
    // immediately in the bounded build worker pool.
    const buildQueue: BuildTask[] = []
    const waiters: Array<() => void> = []
    let scanDone = false

    function enqueueBuild(task: BuildTask) {
      buildQueue.push(task)
      waiters.shift()?.()
    }

    async function dequeueBuild(): Promise<BuildTask | undefined> {
      while (buildQueue.length === 0) {
        if (scanDone) {
          return undefined
        }
        await new Promise<void>(resolve => waiters.push(resolve))
      }
      return buildQueue.shift()
    }

    const failures: unknown[] = []
    const buildWorkers = Array.from({
      length: Math.min(concurrency, decks.length),
    }, async () => {
      while (true) {
        const task = await dequeueBuild()
        if (!task) {
          break
        }
        try {
          await runBuild(task)
        }
        catch (error) {
          failures.push(error)
        }
      }
    })

    let nextDeck = 0
    const ioConcurrency = Math.min(8, decks.length)
    await Promise.all(Array.from({ length: ioConcurrency }, async () => {
      while (nextDeck < decks.length) {
        const deck = decks[nextDeck++]
        try {
          const fingerprints = await computeFingerprints(deck)
          const hash = createHash('sha256').update(stableJSON(fingerprints)).digest('hex')
          const entry = join(cacheRoot, deck.directory, hash)
          if (cacheable) {
            try {
              const manifest = JSON.parse(await readFile(join(entry, 'manifest.json'), 'utf8'))
              if (manifest.hash === hash && (await stat(join(entry, 'dist/index.html'))).isFile()) {
                await mkdir(dirname(deck.output), { recursive: true })
                await cp(join(entry, 'dist'), deck.output, { recursive: true, mode: constants.COPYFILE_FICLONE })
                hits++
                log(`[deck-cache] HIT ${deck.directory}`)
                continue
              }
            }
            catch {
              // Missing, incomplete or unreadable cache entries are ordinary misses.
            }
          }
          enqueueBuild({ deck, hash, fingerprints })
        }
        catch (error) {
          failures.push(error)
        }
      }
    }))

    scanDone = true
    while (waiters.length > 0) {
      waiters.shift()?.()
    }

    await Promise.all(buildWorkers)
    try {
      await packagesBuildPromise
    }
    catch (error) {
      failures.push(error)
    }

    if (cacheable && saved > 0) {
      await pruneStaleDeckCaches(cacheRoot, decks)
    }

    log(`[deck-cache] ${hits} restored, ${builds} built, ${saved} saved`)
    if (process.env.GITHUB_OUTPUT) {
      // Preserve successful entries even when another deck or a later metadata
      // generator fails. Each entry is only published after a successful build.
      await appendFile(process.env.GITHUB_OUTPUT, `cache-updated=${saved > 0}\n`)
    }
    if (failures.length > 0) {
      throw failures[0]
    }
  }
  finally {
    await rm(temporary, { recursive: true, force: true })
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
