import type { Article } from '../types/article.ts'

export async function fetchLatestArticles(): Promise<Article[]> {
  const response = await fetch('https://soubiran.dev/meta.json', {
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) {
    throw new Error(`Could not fetch articles: HTTP ${response.status}`)
  }
  const articles = await response.json() as Article[]
  return articles
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .filter(article => !article.uri.startsWith('/fr/'))
    .slice(0, 4)
}
