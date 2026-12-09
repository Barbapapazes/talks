import type { Package } from './_types.ts'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'pathe'
import { talkDirectory } from './_paths.ts'
import { deckRedirects, talkRedirects } from './_redirects.ts'
import { getPackagesJson } from './_utils.ts'

async function generateRedirects() {
  const packagesJson = getPackagesJson()
  const redirects = [] as string[]

  for (const packageJson of packagesJson) {
    const content = JSON.parse(readFileSync(packageJson, 'utf-8')) as Package

    const dir = talkDirectory(packageJson)
    redirects.push(...talkRedirects(dir, content), ...await deckRedirects(dir, content))
  }

  const localRedirects = readFileSync(join('.', '_redirects'), 'utf-8')

  const output = `${redirects.join('\n')}\n\n${localRedirects}`
  const routes = output.split('\n').map(line => line.trim()).filter(line => line && !line.startsWith('#'))
  const isDynamic = (line: string) => /[:*]/.test(line.split(/\s+/)[0])
  const staticRoutes = routes.filter(line => !isDynamic(line))
  const dynamicRoutes = routes.filter(isDynamic)
  if (dynamicRoutes.length > 100 || staticRoutes.length > 2000)
    throw new Error('Cloudflare _redirects limit exceeded (2,000 static / 100 dynamic). Update the routing strategy before deploying more decks.')

  // Cloudflare counts every rule after the first dynamic one as dynamic too.
  // Keep static rules first or the 100-rule limit silently drops later decks.
  writeFileSync(join('dist', '_redirects'), `${staticRoutes.join('\n')}\n\n${dynamicRoutes.join('\n')}\n`)
}

generateRedirects()
