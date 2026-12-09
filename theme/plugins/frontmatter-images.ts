import type { Plugin } from 'vite'
import { dirname, resolve } from 'node:path'

/** Let Vite bundle local frontmatter images just like explicit script imports. */
export default function frontmatterImages(): Plugin {
  return {
    name: 'theme:frontmatter-images',
    enforce: 'pre',
    transform(code, id) {
      const match = /^(.*)__slidev_\d+\.frontmatter$/.exec(id.split('?')[0])
      if (!match)
        return

      const declaration = /^export const frontmatterData = (.+)$/m.exec(code)
      if (!declaration)
        return

      const frontmatter = JSON.parse(declaration[1])
      const imports: string[] = []
      const resolveImage = (value: unknown): string => {
        if (typeof value === 'string' && /^\.\.?\//.test(value)) {
          const name = `__themeImage${imports.length}`
          const path = resolve(dirname(match[1]), value).replaceAll('\\', '/')
          imports.push(`import ${name} from ${JSON.stringify(path)}`)
          return name
        }
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          return `{${Object.entries(value).map(([key, image]) => `${JSON.stringify(key)}:${resolveImage(image)}`).join(',')}}`
        }
        return JSON.stringify(value) ?? 'undefined'
      }

      const image = resolveImage(frontmatter.img)
      if (!imports.length)
        return

      const fields = Object.entries(frontmatter).map(([key, value]) =>
        `${JSON.stringify(key)}:${key === 'img'
          ? image
          : JSON.stringify(value)}`,
      )
      return {
        code: `${imports.join('\n')}\n${code.replace(declaration[0], `export const frontmatterData = {${fields.join(',')}}`)}`,
        map: null,
      }
    },
  }
}
