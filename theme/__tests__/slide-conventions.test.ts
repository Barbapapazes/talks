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
  it.each(decks)('$folder uses only current layouts and frontmatter', ({ slides }) => {
    for (const slide of slides) {
      const fm = slide.frontmatter
      expect(['outro2', 'center-top-card', 'ai']).not.toContain(fm.layout)
      for (const key of ['cardClass', 'chooseYourOwnAdventure', 'stickers', 'speakerProfile'])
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
