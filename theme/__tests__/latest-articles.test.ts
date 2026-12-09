// @vitest-environment node
import type { Article } from '../types/article'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import latestArticles from '../plugins/latest-articles'
import { fetchLatestArticles } from '../utils/latest-articles'

function article(id: number, uri = `/articles/${id}`): Article {
  return {
    id,
    uri,
    title: `Article ${id}`,
    url: `https://soubiran.dev${uri}`,
    date: `2026-01-${String(id).padStart(2, '0')}`,
  }
}

function pluginHooks() {
  const plugin = latestArticles()
  return plugin as {
    resolveId: (id: string) => string | undefined
    load: (id: string) => Promise<string | undefined>
  }
}

const virtualId = '\0virtual:latest-articles'
const temporary: string[] = []

afterEach(async () => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  await Promise.all(temporary.splice(0).map(path => rm(path, { recursive: true, force: true })))
})

async function snapshotPath(content: string) {
  const directory = await mkdtemp(join(tmpdir(), 'latest-articles-test-'))
  temporary.push(directory)
  const path = join(directory, 'articles.json')
  await writeFile(path, content)
  vi.stubEnv('TALKS_ARTICLES_SNAPSHOT', path)
  return path
}

describe('fetchLatestArticles', () => {
  it('selects the four newest English articles, independently of response order', async () => {
    const articles = [
      article(2),
      article(7, '/fr/articles/7'),
      article(5),
      article(1),
      article(4),
      article(3),
    ]
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(articles)))
    vi.stubGlobal('fetch', fetch)

    expect(await fetchLatestArticles()).toEqual([
      article(5),
      article(4),
      article(3),
      article(2),
    ])
    expect(fetch).toHaveBeenCalledWith('https://soubiran.dev/meta.json', {
      signal: expect.any(AbortSignal),
    })
  })

  it('supports an empty feed', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]')))
    expect(await fetchLatestArticles()).toEqual([])
  })

  it('rejects HTTP errors instead of caching an empty snapshot', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('unavailable', { status: 503 })))
    await expect(fetchLatestArticles()).rejects.toThrow('HTTP 503')
  })

  it('propagates network failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    await expect(fetchLatestArticles()).rejects.toThrow('offline')
  })
})

describe('latestArticles plugin', () => {
  it('only handles its own virtual module', async () => {
    const plugin = pluginHooks()
    expect(plugin.resolveId('virtual:latest-articles')).toBe(virtualId)
    expect(plugin.resolveId('other')).toBeUndefined()
    expect(await plugin.load('other')).toBeUndefined()
  })

  it('uses the exact snapshot without fetching again or reordering it', async () => {
    const articles = [
      article(1),
      article(3),
    ]
    await snapshotPath(JSON.stringify(articles))
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)

    expect(await pluginHooks().load(virtualId)).toBe(`export default ${JSON.stringify(articles)}`)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('fails closed when the snapshot is malformed', async () => {
    await snapshotPath('invalid JSON')
    await expect(pluginHooks().load(virtualId)).rejects.toThrow()
  })

  it('fails closed when the snapshot is missing', async () => {
    const path = await snapshotPath('[]')
    await rm(path)
    await expect(pluginHooks().load(virtualId)).rejects.toThrow()
  })

  it('fetches articles for standalone builds', async () => {
    vi.stubEnv('TALKS_ARTICLES_SNAPSHOT', '')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify([
      article(1),
    ]))))
    expect(await pluginHooks().load(virtualId)).toBe(`export default ${JSON.stringify([
      article(1),
    ])}`)
  })

  it('preserves the empty-feed fallback for standalone builds', async () => {
    vi.stubEnv('TALKS_ARTICLES_SNAPSHOT', '')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await pluginHooks().load(virtualId)).toBe('export default []')
    expect(warn).toHaveBeenCalled()
  })
})
