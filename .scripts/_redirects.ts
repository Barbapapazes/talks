import type { Package } from './_types.ts'
import { talkPrefix } from './_paths.ts'
import { audioFileName, getRecording, recordingRoute } from './_recordings.ts'
import { loadDeck, WEBSITE_ORIGIN } from './_seo.ts'
import { LOCALES } from './_types.ts'

export async function deckRedirects(dir: string, pkg: Package): Promise<string[]> {
  const prefix = talkPrefix(dir, pkg)
  const deck = await loadDeck(dir)
  if (deck.config.routerMode !== 'history')
    return []

  // Rewrite to the canonical asset URL: targeting index.html would trigger
  // html_handling's redirect and discard the requested slide or presenter mode.
  const rewrite = (route: string) => `/${prefix}/${route} /${prefix} 200`
  const redirects = deck.slides.flatMap((slide, index) => {
    const routes = [
      String(index + 1),
    ]
    if (slide.frontmatter.routeAlias)
      routes.push(String(slide.frontmatter.routeAlias))
    return routes.map(rewrite)
  })
  if (deck.config.presenter === true || deck.config.presenter === 'build') {
    redirects.push(...[
      'presenter',
      'entry',
      'overview',
      'notes',
      'notes-edit',
    ].map(rewrite))
    redirects.push(rewrite('presenter/:no'))
  }
  if ([true, 'true', 'auto'].includes(deck.config.download))
    redirects.push(...['print', 'presenter/print'].map(rewrite))
  if (deck.config.browserExporter === true || deck.config.browserExporter === 'build')
    redirects.push(...['export', 'export/:no'].map(rewrite))

  return redirects
}

export function talkRedirects(dir: string, pkg: Package): string[] {
  const prefix = talkPrefix(dir, pkg)
  const assetBase = `${pkg.date}-${pkg.name}`
  const redirects = [
    `/${prefix}/pdf https://pdf.talks.soubiran.dev/${dir}/${assetBase}.pdf 302`,
    `/${prefix}/src https://github.com/Barbapapazes/talks/tree/main/${dir} 302`,
  ]

  if (pkg.recording) {
    redirects.push(`/${prefix}/recording ${pkg.recording} 302`)
    redirects.push(`/${prefix}/audio https://audio.talks.soubiran.dev/${dir}/${assetBase}.mp3 302`)
  }

  for (const locale of LOCALES) {
    const recording = pkg.locales[locale].recording
    if (!recording) {
      continue
    }

    redirects.push(`/${prefix}/recording/${locale} ${recording} 302`)
    redirects.push(`/${prefix}/audio/${locale} https://audio.talks.soubiran.dev/${dir}/${audioFileName(pkg, locale)} 302`)
  }

  // Preserve the default routes for consumers that do not select a locale.
  if (!pkg.recording && getRecording(pkg, pkg.sourceLanguage)) {
    redirects.push(`/${prefix}/recording /${prefix}/${recordingRoute(pkg, pkg.sourceLanguage, 'recording')} 302`)
    redirects.push(`/${prefix}/audio /${prefix}/${recordingRoute(pkg, pkg.sourceLanguage, 'audio')} 302`)
  }

  if (pkg.publication !== 'article-resource' && LOCALES.some(locale => getRecording(pkg, locale))) {
    redirects.push(`/${prefix}/transcript ${WEBSITE_ORIGIN}/talks/${prefix} 302`)
  }

  if (pkg.article) {
    redirects.push(`/${prefix}/article ${pkg.article} 302`)
  }

  return redirects
}
