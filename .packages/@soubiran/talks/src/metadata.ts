import { z } from 'zod'

const locales = ['en', 'fr'] as const

export const talkGalleryItemSchema = z.object({
  url: z.string().url(),
  alt: z.string().min(1),
  caption: z.string().min(1).optional(),
  timestamp: z.number().int().nonnegative().optional(),
})

export const talkMetadataSchema = z.object({
  id: z.string(),
  locale: z.enum(locales),
  sourceLanguage: z.enum(locales),
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  date: z.string(),
  topics: z.array(z.string()),
  event: z.object({
    name: z.string(),
    url: z.string().url(),
    location: z.object({
      city: z.string(),
      country: z.string(),
      latitude: z.number(),
      longitude: z.number(),
    }).optional(),
  }),
  links: z.object({
    slides: z.string().url(),
    thumbnail: z.string().url(),
    thumbnailDark: z.string().url(),
    source: z.string().url(),
    pdf: z.string().url(),
    recording: z.string().url().optional(),
    youtubeEmbed: z.string().url().optional(),
    audio: z.string().url().optional(),
    transcript: z.string().url().optional(),
    article: z.string().url().optional(),
  }),
  artifacts: z.object({
    summary: z.string(),
    transcript: z.string().optional(),
  }),
  gallery: z.array(talkGalleryItemSchema).min(1).optional(),
})

// Resources have no page identity. Their owning article supplies the contentId.
export const talkResourceMetadataSchema = talkMetadataSchema.omit({ id: true }).extend({
  publication: z.literal('article-resource'),
})

export type LocalizedTalkResourceMetadata<L extends Locale = Locale> = Omit<z.infer<typeof talkResourceMetadataSchema>, 'locale'> & { locale: L }
export type LocalizedTalkResourceCatalog<L extends Locale = Locale> = LocalizedTalkResourceMetadata<L>[]

type TalkMetadata = z.infer<typeof talkMetadataSchema>

export type Locale = TalkMetadata['locale']
export type SourceLanguage = TalkMetadata['sourceLanguage']
export type Location = NonNullable<TalkMetadata['event']['location']>
export type Event = TalkMetadata['event']
export type LocalizedTalkArtifacts = TalkMetadata['artifacts']
export type TalkGalleryItem = z.infer<typeof talkGalleryItemSchema>
export type TalkLinks = TalkMetadata['links']
export type LocalizedTalkMetadata<L extends Locale = Locale> = Omit<TalkMetadata, 'locale'> & { locale: L }
export type LocalizedTalkCatalog<L extends Locale = Locale> = LocalizedTalkMetadata<L>[]
