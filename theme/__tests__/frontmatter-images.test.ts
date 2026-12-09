import { describe, expect, it } from 'vitest'
import frontmatterImages from '../plugins/frontmatter-images'

function transform(frontmatter: Record<string, unknown>, id = '/deck/slides.md__slidev_2.frontmatter') {
  const plugin = frontmatterImages()
  const hook = plugin.transform as (code: string, id: string) => { code: string } | undefined
  return hook(`export const frontmatterData = ${JSON.stringify(frontmatter)}\nexport default frontmatterData`, id)
}

describe('frontmatter image assets', () => {
  it('imports relative images from the slide source directory', () => {
    const result = transform({ img: './assets/photo.webp', imgClass: 'object-bottom' })!
    expect(result.code).toContain('import __themeImage0 from "/deck/assets/photo.webp"')
    expect(result.code).toContain('"img":__themeImage0')
    expect(result.code).toContain('"imgClass":"object-bottom"')
  })

  it('supports themed images, parent paths, and explicit disabling', () => {
    const result = transform({
      img: { default: '../photo.webp', dark: false, light: 'https://example.com/photo.webp' },
    })!
    expect(result.code).toContain('from "/photo.webp"')
    expect(result.code).toContain('"dark":false')
    expect(result.code).toContain('"light":"https://example.com/photo.webp"')
  })

  it.each([
    undefined,
    false,
    '/public/photo.webp',
    'https://example.com/photo.webp',
  ])('preserves existing non-relative images (%s)', (img) => {
    expect(transform({ img })).toBeUndefined()
  })

  it('does not transform slide markdown or unrelated modules', () => {
    expect(transform({ img: './photo.webp' }, '/deck/slides.md__slidev_2.md')).toBeUndefined()
    expect(transform({ img: './photo.webp' }, '/deck/component.vue')).toBeUndefined()
  })
})
