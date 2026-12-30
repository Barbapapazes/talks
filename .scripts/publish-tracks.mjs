import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import process from 'node:process'
import { setTimeout as sleep } from 'node:timers/promises'

const {
  CLOUDFLARE_ACCOUNT_ID: account,
  CLOUDFLARE_API_TOKEN: token,
  WORKERS_CI_BUILD_UUID: build,
  WORKERS_CI_COMMIT_SHA: commit,
} = process.env
const endpoint = `https://api.cloudflare.com/client/v4/accounts/${account}/r2/buckets/tracks-resources/objects`
const prefix = 'talks/'

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } }).trimEnd()
}

function current() {
  return git('ls-remote', '--exit-code', 'origin', 'refs/heads/main').split('\t')[0] === commit
}

function markdown() {
  const paths = git('ls-tree', '-rz', commit, '--', '.').split('\0')
    .filter(entry => /^100(?:644|755) blob /.test(entry) && entry.endsWith('.md'))
    .map(entry => entry.slice(entry.indexOf('\t') + 1))
  const entry = '/src/slides.md'
  const decks = new Set(paths.filter(path => path.endsWith(entry)).map(path => path.slice(0, -entry.length)))
  const files = new Map()
  for (const path of paths) {
    const index = path.indexOf('/src/')
    if (index < 0 || !decks.has(path.slice(0, index)))
      continue
    const relative = path.slice(index + '/src/'.length).replace(/^public\//, '')
    const key = `${prefix}${path.slice(0, index)}/${relative}`
    if (files.has(key))
      throw new Error(`Both ${files.get(key)} and ${path} map to ${key}.`)
    files.set(key, path)
  }
  if (!files.size)
    throw new Error('Refusing to publish an empty Markdown tree.')
  return files
}

async function request(method, suffix, body) {
  const response = await fetch(endpoint + suffix, {
    method,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'text/markdown; charset=utf-8',
    },
    body,
  })
  if (!response.ok)
    throw new Error(`R2 ${method} ${suffix}: ${response.status} ${response.statusText}`)
  return response
}

async function list(scope) {
  const objects = new Map()
  let cursor
  do {
    const query = new URLSearchParams({ prefix: scope, per_page: '1000' })
    if (cursor)
      query.set('cursor', cursor)
    const response = await request('GET', `?${query}`)
    const { result, result_info: info } = await response.json()
    for (const { key, etag } of result) {
      if (key.startsWith(scope))
        objects.set(key, etag.replaceAll('"', ''))
    }
    cursor = info?.cursor
  } while (cursor)
  return objects
}

async function change(method, key, body) {
  if (key.split('/').some(part => part === '.' || part === '..'))
    throw new Error(`Invalid object key: ${key}`)
  const response = await request(method, `/${key.split('/').map(encodeURIComponent).join('/')}`, body)
  await response.arrayBuffer()
}

async function sync() {
  const files = markdown()
  const remote = await list(prefix)
  let uploaded = 0
  let removed = 0
  for (const [key, path] of files) {
    // The site build may have modified the working tree. Publish only committed bytes.
    const body = execFileSync('git', ['cat-file', 'blob', `${commit}:${path}`], { maxBuffer: 16 * 1024 * 1024 })
    if (remote.get(key) !== createHash('md5').update(body).digest('hex')) {
      await change('PUT', key, body)
      uploaded++
    }
    remote.delete(key)
  }
  if (remote.size && current()) {
    for (const key of remote.keys()) {
      if (key.endsWith('.md')) {
        await change('DELETE', key)
        removed++
      }
    }
  }
  console.info(`Tracks ${prefix}: ${files.size} files, ${uploaded} uploaded, ${removed} removed.`)
}

async function publish() {
  if (process.env.WORKERS_CI_BRANCH !== 'main' || !build)
    return
  if (!account || !token)
    throw new Error('Workers Builds requires CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN for Tracks publication.')
  if (git('rev-parse', 'HEAD') !== commit)
    throw new Error('Checkout does not match the Workers Build commit.')

  // R2 lists are strongly consistent. Only the sole marker holder can publish.
  // Abandoned markers expire after the 20-minute Workers Builds timeout.
  const locks = `.locks/${prefix}`
  const marker = `${locks}${Date.now()}-${build}`
  for (let attempt = 0; attempt < 30; attempt++) {
    await change('PUT', marker, build)
    try {
      const active = await list(locks)
      for (const key of active.keys()) {
        const created = Number(key.slice(locks.length).split('-')[0])
        if (Date.now() - created > 25 * 60 * 1000) {
          await change('DELETE', key)
          active.delete(key)
        }
      }
      if (active.size === 1 && active.has(marker)) {
        // A retry can have a matching checkout and still be behind main.
        if (current())
          await sync()
        else
          console.info('Skipping Tracks publication for a superseded build.')
        return
      }
    }
    finally {
      await change('DELETE', marker)
    }
    await sleep(2000 + Math.random() * 1000)
  }
  throw new Error('Tracks publisher is busy. Retry the latest build.')
}

await publish()
