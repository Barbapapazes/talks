import type { Event, Locale, LocalizedTalkMetadata, Location, SourceLanguage } from '@soubiran/talks'

export type { Event, Locale, LocalizedTalkMetadata, Location, SourceLanguage, TalkGalleryItem, TalkLinks } from '@soubiran/talks'

export const LOCALES = ['en', 'fr'] as const

export interface PackageGalleryItem {
  file: string
  alt: Record<Locale, string>
  caption?: Record<Locale, string>
  timestamp?: number
}

export interface PackageLocaleGalleryItem {
  file: string
  alt: string
  caption?: string
  timestamp?: number
}

export interface PackageLocaleMetadata {
  id?: string
  title: string
  description: string
  recording?: string
  gallery?: PackageLocaleGalleryItem[]
}

export interface PackageLocales {
  en: PackageLocaleMetadata
  fr: PackageLocaleMetadata
}

export interface Package {
  publication?: 'standalone' | 'article-resource'
  date: string
  name: string
  event: Event
  sourceLanguage: SourceLanguage
  topics: string[]
  locales: PackageLocales
  description?: string
  recording?: string
  article?: string
  gallery?: PackageGalleryItem[]
}

export type LocalizedDeckMetadata<L extends Locale = Locale> = Omit<LocalizedTalkMetadata<L>, 'id'> & {
  id?: string
  publication?: 'article-resource'
}

export type LocalizedTalkMetadataByLocale = {
  [L in Locale]: LocalizedDeckMetadata<L>
}

export interface MetaEntry {
  publication?: 'standalone' | 'article-resource'
  language: string
  name: string
  topics: string[]
  date: string
  prefix: string
  event: string
  event_url: string
  description?: string
  folder: string
  url: string
  pdf_url: string
  thumbnail_url: string
  thumbnail_dark_url: string
  github_url?: string
  recording_url?: string
  audio_url?: string
  transcript_url?: string
  article_url?: string
  location?: Location
}
