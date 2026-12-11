import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { Flame, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ChapterIcon } from "@/components/ui/chapter-icon"
import { InlineCodeTitle } from "@/components/ui/inline-code-title"
import { getArticlesForChapter } from "@/lib/selectors"
import type { HandbookBundle } from "@/lib/types"
import { cn } from "@/lib/utils"

interface RevisionViewProps {
  bundle: HandbookBundle
}

export function RevisionView({ bundle }: RevisionViewProps) {
  const { handbook } = bundle
  const [mostAskedOnly, setMostAskedOnly] = useState(false)

  const chapterGroups = handbook.chapters
    .map((chapter) => {
      const articles = getArticlesForChapter(bundle, chapter.slug).filter(
        (article) =>
          article.revision.length > 0 && (!mostAskedOnly || article.mostAsked)
      )
      return { chapter, articles }
    })
    .filter((group) => group.articles.length > 0)

  const totalTakeaways = chapterGroups.reduce(
    (sum, group) =>
      sum + group.articles.reduce((artSum, a) => artSum + a.revision.length, 0),
    0
  )
  const totalArticles = chapterGroups.reduce(
    (sum, group) => sum + group.articles.length,
    0
  )

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            {handbook.name} Cheatsheet
          </h1>
          <p className="text-sm text-muted-foreground">
            {totalTakeaways} key takeaway{totalTakeaways === 1 ? "" : "s"}{" "}
            across {totalArticles} article{totalArticles === 1 ? "" : "s"}.
          </p>
        </div>

        <div
          data-print-hide="true"
          className="flex flex-wrap items-center gap-2"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-pressed={mostAskedOnly}
            onClick={() => setMostAskedOnly((prev) => !prev)}
            className={cn(
              "gap-1.5 text-xs",
              mostAskedOnly &&
                "border-[color-mix(in_srgb,var(--accent-2)_45%,transparent)] bg-[color-mix(in_srgb,var(--accent-2)_14%,transparent)] text-foreground"
            )}
          >
            <Flame
              className={cn(
                "size-3.5",
                mostAskedOnly ? "text-[var(--medium)]" : "text-muted-foreground"
              )}
              aria-hidden="true"
            />
            <span>Most asked only</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="gap-1.5 text-xs"
          >
            <Printer className="size-3.5" aria-hidden="true" />
            <span>Print</span>
          </Button>
        </div>
      </header>

      {chapterGroups.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <p className="text-sm font-medium text-foreground">
            No revision notes match this filter.
          </p>
          {mostAskedOnly && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMostAskedOnly(false)}
              className="mt-4"
            >
              Show all takeaways
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {chapterGroups.map(({ chapter, articles }) => (
            <section
              key={chapter.slug}
              data-print-chapter
              className="space-y-4"
            >
              <h2 className="flex items-center gap-2 font-heading text-lg font-semibold">
                <ChapterIcon
                  icon={chapter.icon}
                  emoji={chapter.emoji}
                  className="size-4 text-brand"
                />
                <span>{chapter.title}</span>
              </h2>

              <ul className="divide-y divide-border/80 rounded-xl border border-border bg-surface">
                {articles.map((article) => (
                  <li
                    key={article.id}
                    data-print-item
                    className="space-y-2 p-4 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to="/$hb/a/$articleId"
                        params={{ hb: handbook.id, articleId: article.id }}
                        className="font-heading font-semibold text-foreground hover:text-brand"
                      >
                        <InlineCodeTitle text={article.title} />
                      </Link>
                      <span className="font-mono text-xs text-text-faint capitalize">
                        {article.difficulty}
                      </span>
                    </div>

                    <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-muted-foreground">
                      {article.revision.map((line, idx) => (
                        <li key={idx}>
                          <InlineCodeTitle text={line} />
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
