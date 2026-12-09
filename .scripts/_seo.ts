import type { Locale, Package } from './_types.ts'
import { resolve } from 'node:path'
import { load, resolveConfig } from '@slidev/parser/fs'
import { talkPrefix } from './_paths.ts'

export const SLIDES_ORIGIN = 'https://talks.soubiran.dev'
// Temporary reading destination while the main-site redesign is in beta.
export const WEBSITE_ORIGIN = 'https://beta.soubiran.dev'
// Keep the person's identity stable across production and preview domains.
export const AUTHOR_ID = 'https://soubiran.dev/#identity'

export async function loadDeck(dir: string) {
  const userRoot = resolve(dir, 'src')
  const entry = resolve(userRoot, 'slides.md')
  const data = await load({
    roots: [userRoot],
    userRoot,
    allowedRoots: [
      resolve('.'),
    ],
  }, entry, undefined, 'build')
  const errors = Object.values(data.markdownFiles).flatMap(file => file.errors ?? [])
  if (errors.length)
    throw new Error(`Cannot generate SEO for ${dir}: ${errors.map(error => error.message).join('; ')}`)

  return {
    ...data,
    config: resolveConfig(data.headmatter, {}, entry),
  }
}

export function readingUrl(dir: string, pkg: Package, locale: 'en' | 'fr' = 'en') {
  const prefix = talkPrefix(dir, pkg)
  const path = pkg.publication === 'article-resource'
    ? prefix
    : `talks/${prefix}`
  return `${WEBSITE_ORIGIN}/${locale === 'fr'
    ? 'fr/'
    : ''}${path}`
}

export function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll('\'', '&#39;')
}

export function presentationSchema(dir: string, pkg: Package, locale: Locale) {
  const url = `${SLIDES_ORIGIN}/${talkPrefix(dir, pkg)}`
  return {
    '@context': 'https://schema.org',
    '@type': 'PresentationDigitalDocument',
    '@id': `${url}#presentation`,
    'url': url,
    'name': pkg.locales[locale].title,
    'description': pkg.locales[locale].description,
    'inLanguage': locale,
    'keywords': pkg.topics,
    'image': `${url}/thumbnail.png`,
    'author': {
      '@type': 'Person',
      '@id': AUTHOR_ID,
      'name': 'Estéban Soubiran',
      'url': 'https://soubiran.dev',
    },
    'subjectOf': {
      '@type': 'WebPage',
      'url': readingUrl(dir, pkg, locale),
    },
    'encoding': { '@type': 'MediaObject', 'encodingFormat': 'application/pdf', 'contentUrl': `${url}/pdf` },
  }
}

export function enrichDeckHtml(html: string, dir: string, pkg: Package, locale: Locale) {
  const url = `${SLIDES_ORIGIN}/${talkPrefix(dir, pkg)}`
  const { title, description } = pkg.locales[locale]
  const pageTitle = `${title} · ${pkg.event.name} - Estéban Soubiran`
  const image = `${url}/thumbnail.png`
  const meta = [
    ['name', 'description', description],
    ['name', 'author', 'Estéban Soubiran'],
    ['name', 'robots', 'index, follow'],
    ['property', 'og:type', 'website'],
    ['property', 'og:title', pageTitle],
    ['property', 'og:description', description],
    ['property', 'og:url', url],
    ['property', 'og:image', image],
    ['property', 'og:image:alt', `Title slide: ${title}`],
    [
      'property',
      'og:locale',
      locale === 'fr'
        ? 'fr_FR'
        : 'en_US',
    ],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:site', '@soubiran_'],
    ['name', 'twitter:title', pageTitle],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', image],
    ['name', 'twitter:image:alt', `Title slide: ${title}`],
  ].map(([attribute, name, content]) => `<meta ${attribute}="${name}" content="${escapeHtml(content)}">`)
  // Escape '<' so metadata can never terminate the JSON-LD script element.
  const schema = JSON.stringify(presentationSchema(dir, pkg, locale)).replaceAll('<', '\\u003c')
  const head = [
    '<!-- talks:seo:start -->',
    `<title>${escapeHtml(pageTitle)}</title>`,
    ...meta,
    `<link rel="canonical" href="${escapeHtml(url)}">`,
    `<script type="application/ld+json">${schema}</script>`,
    '<!-- talks:seo:end -->',
  ].join('\n')
  const fallback = [
    '<!-- talks:fallback:start -->',
    `<noscript><main lang="${locale}">`,
    `<h1>${escapeHtml(title)}</h1>`,
    `<p>${escapeHtml(description)}</p>`,
    `<p lang="en">Presented by Estéban Soubiran at ${escapeHtml(pkg.event.name)} on <time datetime="${pkg.date}">${pkg.date}</time>.</p>`,
    '<p lang="en">The interactive slides require JavaScript.</p>',
    `<p lang="en"><a href="${escapeHtml(readingUrl(dir, pkg, locale))}">Read the summary and available transcript</a> · <a href="${escapeHtml(url)}/pdf">Download the slides as a PDF</a></p>`,
    '</main></noscript>',
    '<!-- talks:fallback:end -->',
  ].join('\n')

  return html
    .replace(/<!-- talks:seo:start -->[\s\S]*?<!-- talks:seo:end -->\s*/g, '')
    .replace(/<!-- talks:fallback:start -->[\s\S]*?<!-- talks:fallback:end -->\s*/g, '')
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>\s*/gi, '')
    .replace(/<meta\s[^>]*(?:name|property)=["'](?:description|author|keywords|robots|og:[^"']+|twitter:[^"']+)["'][^>]*>\s*/gi, '')
    .replace(/<link\s[^>]*rel=["']canonical["'][^>]*>\s*/gi, '')
    .replace(/<html\b[^>]*>/i, `<html lang="${locale}" dir="ltr">`)
    .replace('</head>', `${head}\n</head>`)
    .replace('</body>', `${fallback}\n</body>`)
}

export function noindexHtml(html: string) {
  return html
    .replace(/<meta\s[^>]*name=["']robots["'][^>]*>\s*/gi, '')
    .replace('</head>', '<meta name="robots" content="noindex, follow">\n</head>')
}
