import type { PluginOption } from 'vite'
import { readFile } from 'node:fs/promises'
import process from 'node:process'
import { fetchLatestArticles } from '../utils/latest-articles.ts'

export default function latestArticles() {
  const virtualModuleId = 'virtual:latest-articles'
  const resolvedVirtualModuleId = `\0${virtualModuleId}`

  return <PluginOption>{
    name: 'latest-articles',
    resolveId(id) {
      if (id === virtualModuleId) {
        return resolvedVirtualModuleId
      }
    },
    async load(id) {
      if (id === resolvedVirtualModuleId) {
        try {
          const snapshot = process.env.TALKS_ARTICLES_SNAPSHOT
          if (snapshot) {
            // Fail rather than cache output that differs from the orchestrator's hash.
            return `export default ${JSON.stringify(JSON.parse(await readFile(snapshot, 'utf8')))}`
          }
          return `export default ${JSON.stringify(await fetchLatestArticles())}`
        }
        catch (error) {
          if (process.env.TALKS_ARTICLES_SNAPSHOT) {
            throw error
          }
          console.warn('Failed to fetch latest articles:', error)
          // Return empty array on failure
          return 'export default []'
        }
      }
    },
  }
}
