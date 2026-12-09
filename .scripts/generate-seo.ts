import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { copyFile, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { talkDirectory, talkPrefix } from './_paths.ts'
import { enrichDeckHtml, escapeHtml, loadDeck, noindexHtml, SLIDES_ORIGIN, WEBSITE_ORIGIN } from './_seo.ts'
import { getPackagesJson } from './_utils.ts'
import { validateTalkPackages } from './_validation.ts'

function lastModified(dir: string) {
  try {
    // Use the content's last commit, never the deployment time or scheduled event date.
    return execFileSync('git', [
      'log',
      '-1',
      '--format=%cI',
      '--',
      join(dir, 'src'),
    ], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim() || undefined
  }
  catch {
    // Source archives do not always contain Git history.
    return undefined
  }
}

async function generateSeo() {
  const sources = validateTalkPackages(await Promise.all(getPackagesJson().map(async file => ({
    dir: talkDirectory(file),
    packageJson: JSON.parse(await readFile(file, 'utf8')),
  }))))
  const entries = await Promise.all(sources.map(async ({ dir, packageJson }) => {
    const prefix = talkPrefix(dir, packageJson)
    const output = join('dist', prefix)
    const index = join(output, 'index.html')
    const [html, deck] = await Promise.all([
      readFile(index, 'utf8'),
      loadDeck(dir),
    ])
    const locale = deck.headmatter.lang
    if (locale !== 'en' && locale !== 'fr')
      throw new Error(`Set lang in ${dir}/src/slides.md to the slide content's language (en or fr), independently of the recording.`)
    if (!existsSync(join(output, 'thumbnail.png')))
      throw new Error(`Missing preview image for ${dir}. Generate src/public/thumbnail.png and rebuild the deck before running generate:seo.`)
    await writeFile(index, enrichDeckHtml(html, dir, packageJson, locale))
    const visualization = join(output, '_visualize/index.html')
    // Older decks use other themes and do not publish a visualization.
    if (existsSync(visualization))
      await writeFile(visualization, noindexHtml(await readFile(visualization, 'utf8')))
    // Slidev's catch-all files are inappropriate when many decks share one site.
    // Valid application routes are rewritten explicitly by generate:redirects.
    await Promise.all(['404.html', '_redirects'].map(file => rm(join(output, file), { force: true })))
    const modified = lastModified(dir)
    return `<url><loc>${escapeHtml(`${SLIDES_ORIGIN}/${prefix}`)}</loc>${modified
      ? `<lastmod>${escapeHtml(modified)}</lastmod>`
      : ''}</url>`
  }))
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.sort().join('\n')}
</urlset>
`)
  await writeFile('dist/robots.txt', `User-agent: *
Allow: /

Sitemap: ${SLIDES_ORIGIN}/sitemap.xml
`)
  await copyFile('_headers', 'dist/_headers')
  await writeFile('dist/404.html', `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, follow"><title>Presentation not found - Estéban Soubiran</title></head>
<body><main><h1>Presentation not found</h1><p>This presentation or slide does not exist.</p><p><a href="${WEBSITE_ORIGIN}/talks">Browse all talks</a></p></main></body></html>
`)
}

generateSeo()
