import type { ArticleFilterSearch } from "./search-params.ts"
import type {
  Article,
  ArticleStatus,
  Difficulty,
  HandbookBundle,
  RelatedArticleInfo,
} from "./types.ts"

export interface ProgressCounts {
  total: number
  completed: number
  revisit: number
  untouched: number
  percent: number
}

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
}

export function getArticlesForChapter(
  bundle: HandbookBundle,
  chapterSlug: string
): Article[] {
  return bundle.articles
    .filter((article) => article.chapter === chapterSlug)
    .sort((a, b) => a.order - b.order)
}

export function getOrderedArticles(bundle: HandbookBundle): Article[] {
  const chapterOrder = new Map(
    bundle.handbook.chapters.map((ch, idx) => [ch.slug, idx])
  )
  return [...bundle.articles].sort((a, b) => {
    const ca = chapterOrder.get(a.chapter) ?? Number.MAX_SAFE_INTEGER
    const cb = chapterOrder.get(b.chapter) ?? Number.MAX_SAFE_INTEGER
    if (ca !== cb) return ca - cb
    return a.order - b.order
  })
}

export function getProgressCounts(
  articles: Article[],
  statusMap: Record<string, ArticleStatus>
): ProgressCounts {
  let completed = 0
  let revisit = 0
  for (const article of articles) {
    const s = statusMap[article.id]
    if (s === "completed") completed += 1
    else if (s === "revisit") revisit += 1
  }
  const total = articles.length
  const untouched = Math.max(0, total - completed - revisit)
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0
  return { total, completed, revisit, untouched, percent }
}

export function getRelatedArticlesInfo(
  article: Article,
  allArticles: Article[]
): RelatedArticleInfo[] {
  const byId = new Map(allArticles.map((a) => [a.id, a]))
  return article.related.map((id) => {
    const found = byId.get(id)
    return {
      id,
      title: found?.title ?? id.split(".").pop()?.replace(/-/g, " ") ?? id,
      kind: found?.kind ?? "article",
    }
  })
}

export function getAdjacentArticles(
  bundle: HandbookBundle,
  articleId: string
): {
  prev: Article | null
  next: Article | null
  index: number
  total: number
} {
  const ordered = getOrderedArticles(bundle)
  const idx = ordered.findIndex((a) => a.id === articleId)
  if (idx === -1) {
    return { prev: null, next: null, index: -1, total: ordered.length }
  }
  return {
    prev: idx > 0 ? ordered[idx - 1] : null,
    next: idx < ordered.length - 1 ? ordered[idx + 1] : null,
    index: idx,
    total: ordered.length,
  }
}

export function getNextUnseenArticle(
  bundle: HandbookBundle,
  currentArticleId: string,
  statusMap: Record<string, ArticleStatus>
): Article | null {
  const ordered = getOrderedArticles(bundle)
  if (ordered.length <= 1) return null
  const startIdx = ordered.findIndex((a) => a.id === currentArticleId)
  const baseIdx = startIdx === -1 ? 0 : startIdx

  for (let offset = 1; offset < ordered.length; offset++) {
    const candidate = ordered[(baseIdx + offset) % ordered.length]
    if (statusMap[candidate.id] !== "completed") {
      return candidate
    }
  }
  return null
}

export function getChapterTags(articles: Article[]): string[] {
  const unique = new Set<string>()
  for (const article of articles) {
    for (const tag of article.tags) {
      unique.add(tag)
    }
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b))
}

export function filterArticles(
  articles: Article[],
  filters: ArticleFilterSearch,
  statusMap: Record<string, ArticleStatus>
): Article[] {
  const selectedTags = filters.tag
    ? filters.tag
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : []

  const filtered = articles.filter((article) => {
    if (filters.difficulty && article.difficulty !== filters.difficulty) {
      return false
    }
    if (
      filters.kind &&
      filters.kind !== "all" &&
      article.kind !== filters.kind
    ) {
      return false
    }
    if (
      selectedTags.length > 0 &&
      !selectedTags.some((tag) => article.tags.includes(tag))
    ) {
      return false
    }
    if (filters.mostAsked && !article.mostAsked) {
      return false
    }
    if (filters.status && filters.status !== "all") {
      const articleStatus = statusMap[article.id]
      if (filters.status === "untouched" && articleStatus !== undefined) {
        return false
      }
      if (filters.status === "completed" && articleStatus !== "completed") {
        return false
      }
      if (filters.status === "revisit" && articleStatus !== "revisit") {
        return false
      }
    }
    return true
  })

  if (filters.sort === "difficulty") {
    return [...filtered].sort(
      (a, b) => DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty]
    )
  }
  if (filters.sort === "alpha") {
    return [...filtered].sort((a, b) => a.title.localeCompare(b.title))
  }
  return filtered
}
