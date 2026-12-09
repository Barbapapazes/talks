import type { Locale, TalkGalleryItem, TalkLinks } from '@soubiran/talks'
import type { LocalizedDeckMetadata, LocalizedTalkMetadataByLocale, MetaEntry, Package } from './_types'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { talkPrefix } from './_paths.ts'
import { getRecording, recordingRoute } from './_recordings.ts'
import { WEBSITE_ORIGIN } from './_seo.ts'
import { validateTalkPackage } from './_validation.ts'

export interface TalkEntries {
  meta: MetaEntry
  localizedMetadata: LocalizedTalkMetadataByLocale
}

export async function generateMetaEntry(dir: string): Promise<MetaEntry> {
  const packageJson = await loadTalkPackage(dir)

  return mapTalkMetaEntry(dir, packageJson)
}

export async function generateTalkEntries(dir: string): Promise<TalkEntries> {
  return generateTalkEntriesFromPackage(dir, await loadTalkPackage(dir))
}

export function generateTalkEntriesFromPackage(dir: string, pkg: Package): TalkEntries {
  const meta = mapTalkMetaEntry(dir, pkg)

  return {
    meta,
    localizedMetadata: mapLocalizedTalkMetadataByLocale(dir, pkg),
  }
}

async function loadTalkPackage(dir: string): Promise<Package> {
  const pkg = await readFile(join(dir, 'src', 'package.json'), 'utf-8')

  return validateTalkPackage(dir, JSON.parse(pkg))
}

export function mapTalkMetaEntry(dir: string, pkg: Package): MetaEntry {
  const prefix = talkPrefix(dir, pkg)
  const url = `https://talks.soubiran.dev/${prefix}`
  const thumbnail_url = `${url}/thumbnail.png`
  const thumbnail_dark_url = `${url}/thumbnail-dark.png`
  const pdf_url = `${url}/pdf`
  const github_url = `${url}/src`
  const recording = getRecording(pkg, pkg.sourceLanguage)
  const recording_url = `${url}/${recordingRoute(pkg, pkg.sourceLanguage, 'recording')}`
  const audio_url = `${url}/${recordingRoute(pkg, pkg.sourceLanguage, 'audio')}`
  const transcript_url = `${WEBSITE_ORIGIN}/talks/${prefix}`
  const article_url = `${url}/article`

  return {
    publication: pkg.publication,
    language: pkg.sourceLanguage,
    name: pkg.locales[pkg.sourceLanguage].title,
    topics: sortedTopics(pkg.topics),
    event: pkg.event.name,
    event_url: pkg.event.url,
    prefix,
    date: pkg.date,
    description: pkg.locales[pkg.sourceLanguage].description,
    folder: dir,
    url,
    thumbnail_url,
    thumbnail_dark_url,
    pdf_url,
    github_url,
    recording_url: recording ? recording_url : undefined,
    audio_url: recording ? audio_url : undefined,
    transcript_url: recording && pkg.publication !== 'article-resource'
      ? transcript_url
      : undefined,
    article_url: pkg.article ? article_url : undefined,
    location: pkg.event.location,
  }
}

export function mapLocalizedTalkMetadata<L extends Locale>(dir: string, pkg: Package, locale: L): LocalizedDeckMetadata<L> {
  const prefix = talkPrefix(dir, pkg)
  const url = `https://talks.soubiran.dev/${prefix}`
  const metadata = pkg.locales[locale]
  const gallery = mapLocalizedGallery(url, pkg, locale)

  return {
    ...(pkg.publication === 'article-resource'
      ? { publication: 'article-resource' as const }
      : { id: metadata.id }),
    locale,
    sourceLanguage: pkg.sourceLanguage,
    slug: prefix,
    title: metadata.title,
    description: metadata.description,
    date: pkg.date,
    topics: sortedTopics(pkg.topics),
    event: {
      name: pkg.event.name,
      url: pkg.event.url,
      ...(pkg.event.location
        ? {
            location: { ...pkg.event.location },
          }
        : {}),
    },
    links: createTalkLinks(url, pkg, locale),
    artifacts: {
      summary: `summary.${locale}.md`,
      ...(getRecording(pkg, locale)
        ? { transcript: `transcript.${locale}.md` }
        : {}),
    },
    ...(gallery
      ? { gallery }
      : {}),
  }
}

function mapLocalizedGallery(url: string, pkg: Package, locale: Locale): TalkGalleryItem[] | undefined {
  const localizedGallery = pkg.locales[locale].gallery
  if (localizedGallery?.length) {
    return localizedGallery.map(item => ({
      url: `${url}/${item.file}`,
      alt: item.alt,
      ...(item.caption
        ? { caption: item.caption }
        : {}),
      ...(item.timestamp !== undefined
        ? { timestamp: item.timestamp }
        : {}),
    }))
  }

  if (pkg.gallery?.length) {
    return pkg.gallery.map(item => ({
      url: `${url}/${item.file}`,
      alt: item.alt[locale],
      ...(item.caption
        ? { caption: item.caption[locale] }
        : {}),
      ...(item.timestamp !== undefined
        ? { timestamp: item.timestamp }
        : {}),
    }))
  }

  return undefined
}

function mapLocalizedTalkMetadataByLocale(dir: string, pkg: Package): LocalizedTalkMetadataByLocale {
  return {
    en: mapLocalizedTalkMetadata(dir, pkg, 'en'),
    fr: mapLocalizedTalkMetadata(dir, pkg, 'fr'),
  }
}

function createTalkLinks(url: string, pkg: Package, locale: Locale): TalkLinks {
  const recording = getRecording(pkg, locale)
  const recordingUrl = `${url}/${recordingRoute(pkg, locale, 'recording')}`
  const audioUrl = `${url}/${recordingRoute(pkg, locale, 'audio')}`
  const transcriptUrl = `${WEBSITE_ORIGIN}/talks/${url.slice('https://talks.soubiran.dev/'.length)}`
  const articleUrl = `${url}/article`
  const youtubeEmbedUrl = recording
    ? getYouTubeEmbedUrl(recording)
    : undefined

  return {
    slides: url,
    thumbnail: `${url}/thumbnail.png`,
    thumbnailDark: `${url}/thumbnail-dark.png`,
    source: `${url}/src`,
    pdf: `${url}/pdf`,
    ...(recording
      ? {
          recording: recordingUrl,
          ...(youtubeEmbedUrl
            ? { youtubeEmbed: youtubeEmbedUrl }
            : {}),
          audio: audioUrl,
          ...(pkg.publication !== 'article-resource'
            ? { transcript: transcriptUrl }
            : {}),
        }
      : {}),
    ...(pkg.article
      ? { article: articleUrl }
      : {}),
  }
}

function getYouTubeEmbedUrl(recordingUrl: string): string | undefined {
  let recording: URL

  try {
    recording = new URL(recordingUrl)
  }
  catch {
    return undefined
  }

  const host = recording.hostname.toLowerCase()
  const pathSegments = recording.pathname.split('/').filter(Boolean)
  let videoId: string | null = null

  if (host === 'youtu.be') {
    videoId = pathSegments[0] ?? null
  }
  else if ([
    'youtube.com',
    'www.youtube.com',
    'm.youtube.com',
    'music.youtube.com',
  ].includes(host)) {
    if (recording.pathname === '/watch') {
      videoId = recording.searchParams.get('v')
    }
    else if (['embed', 'shorts', 'live'].includes(pathSegments[0] ?? '')) {
      videoId = pathSegments[1] ?? null
    }
  }

  return videoId && /^[\w-]{11}$/.test(videoId)
    ? `https://www.youtube.com/embed/${videoId}`
    : undefined
}

function sortedTopics(topics: readonly string[]): string[] {
  return [...topics].sort((left, right) => left.localeCompare(right))
}
