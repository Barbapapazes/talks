import { createHash } from 'node:crypto'
import { constants, createReadStream } from 'node:fs'
import { appendFile, cp, mkdir, mkdtemp, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { availableParallelism, tmpdir } from 'node:os'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import process from 'node:process'
import { execa } from 'execa'
import { fetchLatestArticles } from '../theme/utils/latest-articles.ts'
import { createDependencyFingerprinter, isBuildSource, stableJSON } from './deck-dependencies.ts'

function log(message: string) {
  process.stdout.write(`${message}\n`)
}

async function main() {
  const root = process.cwd()
  const cacheVersion = 'v3'
  const localCache = join(root, 'node_modules/.cache/talks-build', cacheVersion)
  const ci = process.env.CI && process.env.CI !== 'false' && process.env.CI !== '0'
  let cacheRoot = process.env.TALKS_BUILD_CACHE_DIR
    ? resolve(process.env.TALKS_BUILD_CACHE_DIR)
    : localCache
  if (ci && !process.env.TALKS_BUILD_CACHE_DIR) {
    try {
      const { stdout } = await execa('pnpm', ['store', 'path', '--silent'])
      const store = stdout.trim()
      if (!isAbsolute(store)) {
        throw new Error('pnpm returned an invalid store path')
      }
      cacheRoot = join(store, 'talks-build-cache', cacheVersion)
    }
    catch (error) {
      console.warn('[deck-cache] Could not locate pnpm store; using local cache.', error)
    }
  }
  const concurrency = Number(process.env.TALKS_BUILD_CONCURRENCY ?? Math.min(4, Math.max(1, Math.floor(availableParallelism() / 2))))
  if (!Number.isSafeInteger(concurrency) || concurrency < 1) {
    throw new Error('TALKS_BUILD_CONCURRENCY must be a positive integer')
  }
  log(`[deck-cache] Location: ${cacheRoot}; workers: ${concurrency}`)
  let hits = 0
  let builds = 0
  let saved = 0

  // Include untracked source files locally, but never ignored build output.
  const { stdout } = await execa('git', [
    'ls-files',
    '-z',
    '--cached',
    '--others',
    '--exclude-standard',
  ])
  const files = [
    ...new Set(stdout.split('\0').filter(Boolean)),
  ].sort()
  const deckPath = /^(?:\d{4}-[^/]+|ai-for-everyone\/[^/]+)\//
  const packages = files.filter(file => deckPath.test(file) && file.endsWith('/src/package.json'))
  const workspaceManifests = new Set(files.filter(file => /^(?:theme|\.packages\/@soubiran\/[^/]+)\/package\.json$/.test(file)).concat(packages))
  const decks: { directory: string, output: string }[] = []
  for (const file of packages) {
    const pkg = JSON.parse(await readFile(file, 'utf8'))
    if (!pkg.scripts?.build) {
      continue
    }
    const out = pkg.scripts.build.match(/--out\s+(\S+)/)?.[1]
    if (!out) {
      throw new Error(`Missing --out in ${file}`)
    }
    const output = resolve(dirname(file), out)
    if (!output.startsWith(`${join(root, 'dist')}/`)) {
      throw new Error(`Deck output must be inside dist: ${file}`)
    }
    decks.push({
      directory: dirname(file),
      output,
    })
  }

  // Bound I/O while keeping large public assets out of memory. Memoization means
  // shared inputs (including sibling AI decks) are only read once per invocation.
  const fileHashes = new Map<string, Promise<string>>()
  async function hashFile(file: string) {
    const hash = createHash('sha256')
    try {
      if (workspaceManifests.has(file)) {
        const manifest = JSON.parse(await readFile(file, 'utf8'))
        // Resolved dependencies are fingerprinted separately; export/thumbnail/
        // test commands and catalog range edits cannot affect a Slidev build.
        manifest.buildScripts = Object.fromEntries(['prebuild', 'build', 'postbuild']
          .filter(name => manifest.scripts?.[name] !== undefined)
          .map(name => [name, manifest.scripts[name]]))
        for (const key of [
          'dependencies',
          'devDependencies',
          'optionalDependencies',
          'scripts',
        ]) {
          delete manifest[key]
        }
        hash.update(stableJSON(manifest))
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
    const hashes: string[] = []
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

  const fingerprintDependencies = await createDependencyFingerprinter(files)
  // Shared inputs are build configuration, not release tooling, agents, metadata
  // generators or unrelated workspace packages. Reachable workspace sources are
  // added per deck below, rather than invalidating every deck on any addon edit.
  const sharedFiles = files.filter(file => /^\.scripts\/(?:build-decks|deck-dependencies)\.ts$/.test(file)
    || /^(?:(?:vite|uno|postcss)\.config\.[^/]+|tsconfig[^/]*\.json|\.npmrc|\.pnpmfile\.[^/]+)$/.test(file))
  const rootPackage = JSON.parse(await readFile('package.json', 'utf8'))
  const environment = Object.fromEntries(Object.entries(process.env)
    .filter(([key]) => key.startsWith('VITE_') || key === 'NODE_ENV')
    .sort(([a], [b]) => a.localeCompare(b)))
  // Vite also loads ignored .env files; include those when present.
  const envNames = [
    '.env',
    '.env.local',
    '.env.production',
    '.env.production.local',
  ]
  sharedFiles.push(...envNames, ...envNames.map(name => `theme/${name}`))
  const sharedHash = await hashFiles(sharedFiles, stableJSON({
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    environment,
    type: rootPackage.type,
    imports: rootPackage.imports,
  }))

  // Fetch once; the exact same normalized snapshot is hashed and consumed by Vite.
  let cacheable = true
  let articles: Awaited<ReturnType<typeof fetchLatestArticles>> = []
  try {
    articles = await fetchLatestArticles()
  }
  catch (error) {
    console.warn('[deck-cache] Articles unavailable; building without caching this run.', error)
    cacheable = false
  }
  const snapshot = stableJSON(articles)
  const articlesHash = createHash('sha256').update(snapshot).digest('hex')
  const temporary = await mkdtemp(join(tmpdir(), 'talks-build-'))
  const snapshotPath = join(temporary, 'articles.json')
  await writeFile(snapshotPath, snapshot)

  async function buildDeck(deck: typeof decks[number]) {
    // AI decks import siblings. Include their sources AND dependency graphs,
    // while leaving presentations in unrelated series entirely independent.
    const directories = deck.directory.startsWith('ai-for-everyone/')
      ? decks.filter(item => item.directory.startsWith('ai-for-everyone/')).map(item => item.directory)
      : [deck.directory]
    const graph = fingerprintDependencies(directories)
    const sourceFiles = graph.sources.filter(file => deckPath.test(file) && isBuildSource(file))
    const workspaceSources = graph.sources.filter(file => !deckPath.test(file))
    const workspaceRoots = workspaceSources.filter(file => file.endsWith('/package.json')).map(dirname)
    for (const directory of new Set([
      ...directories,
      ...workspaceRoots,
    ])) {
      sourceFiles.push(...envNames.map(name => join(directory, name)))
    }
    const fingerprints = {
      configuration: sharedHash,
      dependencies: graph.dependencies,
      sharedSources: await hashFiles(workspaceSources, ''),
      deckSources: await hashFiles(sourceFiles, ''),
      articles: articlesHash,
    }
    const hash = createHash('sha256').update(stableJSON(fingerprints)).digest('hex')
    const deckCache = join(cacheRoot, deck.directory)
    const entry = join(deckCache, hash)
    if (cacheable) {
      try {
        const manifest = JSON.parse(await readFile(join(entry, 'manifest.json'), 'utf8'))
        if (manifest.hash === hash && (await stat(join(entry, 'dist/index.html'))).isFile()) {
          await mkdir(dirname(deck.output), { recursive: true })
          await cp(join(entry, 'dist'), deck.output, { recursive: true, mode: constants.COPYFILE_FICLONE })
          hits++
          log(`[deck-cache] HIT ${deck.directory}`)
          return
        }
      }
      catch {
        // Missing, incomplete or unreadable cache entries are ordinary misses.
      }
    }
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
      // Keep only the current output for each deck to bound cache growth.
      for (const old of await readdir(deckCache)) {
        if (old !== hash && /^[a-f0-9]{64}$/.test(old)) {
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
    // Always assemble a fresh site so deleted decks and stale assets disappear.
    await rm('dist', { recursive: true, force: true })
    await mkdir('dist', { recursive: true })
    await execa('pnpm', [
      '--filter',
      './.packages/**',
      '-r',
      'run',
      'build',
    ], { stdio: 'inherit' })
    // Bounded workers avoid launching every Slidev/Vite build simultaneously.
    let next = 0
    const results = await Promise.allSettled(Array.from({
      length: Math.min(concurrency, decks.length),
    }, async () => {
      while (next < decks.length) {
        const deck = decks[next++]
        await buildDeck(deck)
      }
    }))
    log(`[deck-cache] ${hits} restored, ${builds} built, ${saved} saved`)
    if (process.env.GITHUB_OUTPUT) {
      // Preserve successful entries even when another deck or a later metadata
      // generator fails. Each entry is only published after a successful build.
      await appendFile(process.env.GITHUB_OUTPUT, `cache-updated=${saved > 0}\n`)
    }
    const failure = results.find(result => result.status === 'rejected')
    if (failure?.status === 'rejected') {
      throw failure.reason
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
