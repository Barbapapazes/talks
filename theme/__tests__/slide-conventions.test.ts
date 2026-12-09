import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseSync } from '@slidev/parser'
import { describe, expect, it } from 'vitest'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const folders = [
  ...readdirSync(root).filter(name => /^\d{4}-/.test(name)),
  ...readdirSync(join(root, 'ai-for-everyone')).map(name => `ai-for-everyone/${name}`),
]
const decks = folders.map((folder) => {
  const path = join(root, folder, 'src/slides.md')
  return { folder, slides: parseSync(readFileSync(path, 'utf8'), path).slides }
})

describe('slide conventions', () => {
  it.each(decks)('$folder declares the slide language in initial and hydrated HTML', ({ slides }) => {
    const headmatter = slides[0].frontmatter
    expect(['en', 'fr']).toContain(headmatter.lang)
    expect(headmatter.htmlAttrs.lang).toBe(headmatter.lang)
    expect(headmatter.info).toEqual(expect.any(String))
    expect(headmatter.info.trim().length).toBeGreaterThan(0)
  })

  it('does not infer English slide language from a French recording', () => {
    const deck = decks.find(deck => deck.folder === '2026-04-23')!
    const metadata = JSON.parse(readFileSync(join(root, deck.folder, 'src/package.json'), 'utf8'))
    expect(metadata.sourceLanguage).toBe('fr')
    expect(deck.slides[0].frontmatter.lang).toBe('en')
    expect(decks.find(deck => deck.folder === '2023-04-12')!.slides[0].frontmatter.lang).toBe('fr')
  })

  it.each(decks)('$folder uses only current layouts and frontmatter', ({ slides }) => {
    for (const slide of slides) {
      const fm = slide.frontmatter
      expect(['outro2', 'center-top-card', 'ai']).not.toContain(fm.layout)
      for (const key of [
        'cardClass',
        'chooseYourOwnAdventure',
        'stickers',
        'speakerProfile',
      ])
        expect(fm).not.toHaveProperty(key)
      if (fm.img && typeof fm.img === 'object') {
        expect(fm.img).not.toHaveProperty('futuristic')
        for (const value of Object.values(fm.img))
          expect(value === false || typeof value === 'string').toBe(true)
      }
    }
  })

  it.each(decks)('$folder keeps recap headings in the slide and closing slides content-free', ({ slides }) => {
    for (const slide of slides) {
      if (slide.content.includes('<RecapList')) {
        expect(slide.content).not.toMatch(/<RecapList\s+title=/)
        expect(slide.content).toMatch(/<h1 v-click[^>]*>/)
      }
      if (slide.frontmatter.layout === 'outro')
        expect(slide.content.replace(/<!--[\s\S]*?-->/g, '').trim()).toBe('')
    }
  })
})
