import { Link } from "@tanstack/react-router"
import { ArrowRight, Bookmark } from "lucide-react"
import { Button } from "@/components/ui/button"
import { InlineCodeTitle } from "@/components/ui/inline-code-title"
import { getOrderedArticles } from "@/lib/selectors"
import { stripInlineCode } from "@/lib/text"
import type { HandbookBundle } from "@/lib/types"
import { useProgressStore } from "@/store/useProgressStore"

interface BookmarksViewProps {
  bundle: HandbookBundle
}

export function BookmarksView({ bundle }: BookmarksViewProps) {
  const bookmarks = useProgressStore((s) => s.bookmarks)
  const statusMap = useProgressStore((s) => s.status)
  const toggleBookmark = useProgressStore((s) => s.toggleBookmark)

  const bookmarkedArticles = getOrderedArticles(bundle).filter((a) =>
    bookmarks.includes(a.id)
  )
  const chapterTitles = new Map(
    bundle.handbook.chapters.map((chapter) => [chapter.slug, chapter.title])
  )

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="space-y-1 border-b border-border/70 pb-5">
        <h1 className="font-heading text-[length:var(--text-page-title)] font-semibold tracking-tight">
          Bookmarks
        </h1>
        <p className="text-sm text-muted-foreground">
          {bookmarkedArticles.length} saved article
          {bookmarkedArticles.length === 1 ? "" : "s"} in {bundle.handbook.name}
          .
        </p>
      </header>

      {bookmarkedArticles.length === 0 ? (
        <div className="rounded-md border border-dashed border-border p-8 text-center">
          <p className="text-sm font-medium text-foreground">
            No bookmarks yet.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Save any article or problem while reading to revisit it here.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-4">
            <Link to="/$hb" params={{ hb: bundle.handbook.id }}>
              Browse chapters
            </Link>
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-border/80 rounded-md border border-border">
          {bookmarkedArticles.map((article) => {
            const articleStatus = statusMap[article.id]
            const chapterTitle =
              chapterTitles.get(article.chapter) ?? article.chapter
            return (
              <div
                key={article.id}
                className="group flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-muted/40"
              >
                <Link
                  to="/$hb/a/$articleId"
                  params={{ hb: bundle.handbook.id, articleId: article.id }}
                  className="min-w-0 flex-1 space-y-0.5"
                >
                  <div className="font-heading text-base font-semibold text-foreground">
                    <InlineCodeTitle text={article.title} />
                  </div>
                  <div className="font-mono text-xs text-text-faint">
                    {chapterTitle} · {article.difficulty}
                    {articleStatus ? ` · ${articleStatus}` : ""}
                  </div>
                </Link>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => toggleBookmark(article.id)}
                    aria-label={`Remove bookmark for ${stripInlineCode(article.title)}`}
                    title="Remove bookmark"
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Bookmark
                      className="size-4 fill-current"
                      aria-hidden="true"
                    />
                  </Button>
                  <Link
                    to="/$hb/a/$articleId"
                    params={{ hb: bundle.handbook.id, articleId: article.id }}
                    aria-label={`Open ${stripInlineCode(article.title)}`}
                    className="rounded-sm p-1 text-muted-foreground transition-colors group-hover:text-foreground"
                  >
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
