import { Link } from "@tanstack/react-router"
import { ArrowRight, History, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ChapterIcon } from "@/components/ui/chapter-icon"
import { HandbookIcon } from "@/components/ui/handbook-icon"
import { InlineCodeTitle } from "@/components/ui/inline-code-title"
import { Progress } from "@/components/ui/progress"
import {
  getArticlesForChapter,
  getOrderedArticles,
  getProgressCounts,
} from "@/lib/selectors"
import type { HandbookBundle } from "@/lib/types"
import { useProgressStore } from "@/store/useProgressStore"

interface HandbookHomeProps {
  bundle: HandbookBundle
}

export function HandbookHome({ bundle }: HandbookHomeProps) {
  const statusMap = useProgressStore((s) => s.status)
  const lastVisitedArticleId = useProgressStore(
    (s) => s.lastVisited[bundle.handbook.id]
  )
  const { handbook } = bundle

  const orderedArticles = getOrderedArticles(bundle)
  const overall = getProgressCounts(bundle.articles, statusMap)
  const lastArticle = lastVisitedArticleId
    ? bundle.articles.find((a) => a.id === lastVisitedArticleId)
    : undefined
  const lastArticleChapter = lastArticle
    ? handbook.chapters.find((ch) => ch.slug === lastArticle.chapter)
    : undefined
  const mostAskedArticles = orderedArticles.filter((a) => a.mostAsked)

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <section className="space-y-5 border-b border-border/70 pb-7">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 font-mono text-xs text-text-faint">
            <HandbookIcon
              icon={handbook.icon}
              iconSvg={handbook.iconSvg}
              accent={handbook.accent}
              className="size-5 rounded-md border-0 bg-transparent shadow-none"
              iconClassName="size-4"
            />
            <span>
              {handbook.chapterCount} chapters · {handbook.articleCount}{" "}
              articles
              {handbook.problemCount > 0
                ? ` · ${handbook.problemCount} problems`
                : ""}
            </span>
          </div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {handbook.name} Learning Track
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {handbook.tagline}
          </p>
        </div>

        <div className="max-w-md space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              {overall.completed} of {overall.total} completed
            </span>
            <span className="font-mono text-text-faint tabular-nums">
              {overall.percent}%
            </span>
          </div>
          <Progress value={overall.percent} className="h-1" />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {lastArticle ? (
            <Button asChild size="sm">
              <Link
                to="/$hb/a/$articleId"
                params={{ hb: handbook.id, articleId: lastArticle.id }}
                data-slot="continue-card"
              >
                <History className="size-4" aria-hidden="true" />
                <span>
                  Resume
                  {lastArticleChapter ? ` · ${lastArticleChapter.title}` : ""}
                </span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            orderedArticles[0] && (
              <Button asChild size="sm">
                <Link
                  to="/$hb/a/$articleId"
                  params={{
                    hb: handbook.id,
                    articleId: orderedArticles[0].id,
                  }}
                >
                  <span>Start reading</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            )
          )}

          <Button asChild variant="outline" size="sm">
            <Link to="/$hb/revision" params={{ hb: handbook.id }}>
              <Zap className="size-4" aria-hidden="true" />
              <span>Quick Revision</span>
            </Link>
          </Button>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-lg font-semibold tracking-tight">
          Chapters
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {handbook.chapters.map((chapter, idx) => {
            const chapterArticles = getArticlesForChapter(bundle, chapter.slug)
            const counts = getProgressCounts(chapterArticles, statusMap)
            return (
              <Link
                key={chapter.slug}
                to="/$hb/c/$chapter"
                params={{ hb: handbook.id, chapter: chapter.slug }}
                className="group flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-[var(--accent-ring)]"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-text-faint">
                      <ChapterIcon
                        icon={chapter.icon}
                        emoji={chapter.emoji}
                        className="size-4 text-brand"
                      />
                      <span className="font-mono">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <ArrowRight
                      className="size-4 text-text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="font-heading text-base font-semibold tracking-tight text-foreground group-hover:text-brand">
                    {chapter.title}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {chapter.description}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px] text-text-faint tabular-nums">
                    <span>
                      {counts.total}{" "}
                      {counts.total === 1 ? "article" : "articles"}
                    </span>
                    <span>
                      {counts.completed}/{counts.total} done
                    </span>
                  </div>
                  <Progress value={counts.percent} className="h-1" />
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {mostAskedArticles.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-heading text-lg font-semibold tracking-tight">
            Popular &amp; Most Asked
          </h2>

          <div
            data-slot="most-asked-strip"
            className="divide-y divide-border/80 rounded-xl border border-border bg-surface"
          >
            {mostAskedArticles.map((article) => {
              const ch = handbook.chapters.find(
                (c) => c.slug === article.chapter
              )
              return (
                <Link
                  key={article.id}
                  to="/$hb/a/$articleId"
                  params={{ hb: handbook.id, articleId: article.id }}
                  className="group flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-surface-2/50"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="truncate font-heading text-sm font-semibold text-foreground group-hover:text-brand">
                      <InlineCodeTitle text={article.title} />
                    </div>
                    <div className="font-mono text-xs text-text-faint">
                      {ch?.title ?? article.chapter} · {article.difficulty} ·{" "}
                      {article.readTime} min
                    </div>
                  </div>
                  <ArrowRight
                    className="size-4 shrink-0 text-text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                    aria-hidden="true"
                  />
                </Link>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
