import { Link } from "@tanstack/react-router"
import { ArrowRight, Check, RotateCcw } from "lucide-react"
import { FilterBar } from "@/components/features/FilterBar"
import { Button } from "@/components/ui/button"
import { ChapterIcon } from "@/components/ui/chapter-icon"
import { InlineCodeTitle } from "@/components/ui/inline-code-title"
import { Progress } from "@/components/ui/progress"
import type { ArticleFilterSearch } from "@/lib/search-params"
import {
  filterArticles,
  getChapterTags,
  getProgressCounts,
} from "@/lib/selectors"
import type { Article, ChapterMeta, HandbookMeta } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useProgressStore } from "@/store/useProgressStore"

interface ChapterViewProps {
  handbook: HandbookMeta
  chapter: ChapterMeta
  articles: Article[]
  filters: ArticleFilterSearch
  onFiltersChange: (next: ArticleFilterSearch) => void
}

const DIFFICULTY_DOT: Record<Article["difficulty"], string> = {
  easy: "text-[var(--easy)]",
  medium: "text-[var(--medium)]",
  hard: "text-[var(--hard)]",
}

export function ChapterView({
  handbook,
  chapter,
  articles,
  filters,
  onFiltersChange,
}: ChapterViewProps) {
  const statusMap = useProgressStore((s) => s.status)
  const counts = getProgressCounts(articles, statusMap)
  const availableTags = getChapterTags(articles)
  const filtered = filterArticles(articles, filters, statusMap)

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="space-y-4 border-b border-border/70 pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-text-faint">
              <ChapterIcon
                icon={chapter.icon}
                emoji={chapter.emoji}
                className="size-4 text-brand"
              />
              <span className="font-mono uppercase">
                Chapter {String(chapter.order).padStart(2, "0")}
              </span>
            </div>
            <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {chapter.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {chapter.description}
            </p>
          </div>

          {articles[0] && (
            <Button asChild size="sm" className="shrink-0">
              <Link
                to="/$hb/a/$articleId"
                params={{ hb: handbook.id, articleId: articles[0].id }}
              >
                <span>Start chapter</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between font-mono text-xs text-text-faint tabular-nums">
            <span>
              {counts.completed} of {counts.total} completed
            </span>
            <span>{counts.percent}%</span>
          </div>
          <Progress value={counts.percent} className="h-1" />
        </div>
      </header>

      <FilterBar
        filters={filters}
        availableTags={availableTags}
        totalCount={articles.length}
        visibleCount={filtered.length}
        onChange={onFiltersChange}
      />

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <p className="text-sm font-medium text-foreground">
            No articles match the active filters.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Try clearing a filter to view all chapter articles.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onFiltersChange({})}
            className="mt-4"
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-border/80 rounded-xl border border-border bg-surface">
          {filtered.map((article, idx) => {
            const articleStatus = statusMap[article.id]
            const isProblem = article.kind === "problem"

            return (
              <Link
                key={article.id}
                to="/$hb/a/$articleId"
                params={{ hb: handbook.id, articleId: article.id }}
                className="group flex items-start justify-between gap-4 px-4 py-4 transition-colors hover:bg-surface-2/50 sm:items-center sm:px-5"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">
                  <span
                    className={cn(
                      "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-medium sm:mt-0",
                      articleStatus === "completed"
                        ? "bg-[var(--easy-soft)] text-[var(--easy)]"
                        : articleStatus === "revisit"
                          ? "bg-[var(--medium-soft)] text-[var(--medium)]"
                          : "bg-surface-2 text-text-faint group-hover:text-brand"
                    )}
                  >
                    {articleStatus === "completed" ? (
                      <Check className="size-3.5" aria-hidden="true" />
                    ) : articleStatus === "revisit" ? (
                      <RotateCcw className="size-3.5" aria-hidden="true" />
                    ) : (
                      String(article.order || idx + 1).padStart(2, "0")
                    )}
                  </span>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h2 className="font-heading text-base font-semibold tracking-tight text-foreground group-hover:text-brand">
                      <InlineCodeTitle text={article.title} />
                    </h2>
                    {article.summary && (
                      <p className="line-clamp-1 text-xs text-muted-foreground sm:text-sm">
                        {article.summary}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 text-xs">
                  <span className="hidden items-center gap-1.5 font-mono text-text-faint sm:inline-flex">
                    {isProblem && (
                      <>
                        <span className="text-brand">Problem</span>
                        <span>·</span>
                      </>
                    )}
                    <span
                      className={cn(
                        "capitalize",
                        DIFFICULTY_DOT[article.difficulty]
                      )}
                    >
                      {article.difficulty}
                    </span>
                    <span>·</span>
                    <span>{article.readTime} min</span>
                  </span>

                  <ArrowRight
                    className="size-4 text-text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
