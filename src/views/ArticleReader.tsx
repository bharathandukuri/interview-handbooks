import { useEffect } from "react"
import {
  HotkeysProvider,
  useFormatForDisplay,
  useHotkey,
} from "@tanstack/react-hotkeys"
import { Link, useNavigate } from "@tanstack/react-router"
import { ArrowLeft, ArrowRight, Bookmark } from "lucide-react"
import { ProblemHeader } from "@/components/article/ProblemHeader"
import { SectionRenderer } from "@/components/article/SectionRenderer"
import { StatusToggle } from "@/components/features/StatusToggle"
import { ArticleToc, useArticleHeadings } from "@/components/layout/ArticleToc"
import { Button } from "@/components/ui/button"
import { DifficultyBadge } from "@/components/ui/difficulty-badge"
import { InlineCodeTitle } from "@/components/ui/inline-code-title"
import { Kbd } from "@/components/ui/kbd"
import { appHotkeys, formatHotkeyLabel } from "@/lib/keyboard"
import { getAdjacentArticles, getRelatedArticlesInfo } from "@/lib/selectors"
import { stripInlineCode } from "@/lib/text"
import type { Article, HandbookBundle } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useProgressStore } from "@/store/useProgressStore"

interface ArticleReaderProps {
  bundle: HandbookBundle
  article: Article
}

function isInsideInteractiveWidget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return Boolean(
    target.closest(
      '[role="tablist"], [role="radiogroup"], [contenteditable="true"]'
    )
  )
}

export function ArticleReader({ bundle, article }: ArticleReaderProps) {
  return (
    <HotkeysProvider scope="article">
      <ArticleReaderContent bundle={bundle} article={article} />
    </HotkeysProvider>
  )
}

function ArticleReaderContent({ bundle, article }: ArticleReaderProps) {
  const navigate = useNavigate()
  const formatForDisplay = useFormatForDisplay()
  const statusMap = useProgressStore((s) => s.status)
  const status = statusMap[article.id]
  const bookmarked = useProgressStore((s) => s.bookmarks.includes(article.id))
  const setStatus = useProgressStore((s) => s.setStatus)
  const toggleBookmark = useProgressStore((s) => s.toggleBookmark)
  const setLastVisited = useProgressStore((s) => s.setLastVisited)

  useEffect(() => {
    setLastVisited(bundle.handbook.id, article.id)
  }, [bundle.handbook.id, article.id, setLastVisited])

  const relatedArticles = getRelatedArticlesInfo(article, bundle.articles)
  const { prev, next } = getAdjacentArticles(bundle, article.id)
  const chapter = bundle.handbook.chapters.find(
    (c) => c.slug === article.chapter
  )
  const { flatHeadings, activeId, setActiveId, showTop } = useArticleHeadings(
    article.sections
  )

  const handleSelectHeading = (headingId: string) => {
    const el = document.getElementById(headingId)
    if (!el) return
    setActiveId(headingId)
    el.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const goToPrev = () => {
    if (!prev) return
    void navigate({
      to: "/$hb/a/$articleId",
      params: { hb: bundle.handbook.id, articleId: prev.id },
    })
  }

  const goToNext = () => {
    if (!next) return
    void navigate({
      to: "/$hb/a/$articleId",
      params: { hb: bundle.handbook.id, articleId: next.id },
    })
  }

  const goBackToChapter = () => {
    void navigate({
      to: "/$hb/c/$chapter",
      params: { hb: bundle.handbook.id, chapter: article.chapter },
    })
  }

  useHotkey(
    appHotkeys["article.complete"],
    () => {
      setStatus(article.id, status === "completed" ? undefined : "completed")
    },
    { ignoreInputs: true }
  )

  useHotkey(
    appHotkeys["article.revisit"],
    () => {
      setStatus(article.id, status === "revisit" ? undefined : "revisit")
    },
    { ignoreInputs: true }
  )

  useHotkey(
    appHotkeys["article.prev"],
    (event) => {
      if (isInsideInteractiveWidget(event.target)) return
      goToPrev()
    },
    { enabled: Boolean(prev) }
  )

  useHotkey(
    appHotkeys["article.next"],
    (event) => {
      if (isInsideInteractiveWidget(event.target)) return
      goToNext()
    },
    { enabled: Boolean(next) }
  )

  useHotkey(
    "P",
    () => {
      goToPrev()
    },
    { ignoreInputs: true, enabled: Boolean(prev) }
  )

  useHotkey(
    "N",
    () => {
      goToNext()
    },
    { ignoreInputs: true, enabled: Boolean(next) }
  )

  useHotkey(appHotkeys["article.back"], () => {
    goBackToChapter()
  })

  const prevKey = formatHotkeyLabel(
    appHotkeys["article.prev"].hotkey ?? "ArrowLeft",
    formatForDisplay
  )
  const nextKey = formatHotkeyLabel(
    appHotkeys["article.next"].hotkey ?? "ArrowRight",
    formatForDisplay
  )
  const backKey = formatHotkeyLabel(
    appHotkeys["article.back"].hotkey ?? "B",
    formatForDisplay
  )

  return (
    <div
      data-article-reader
      className="lg:grid lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-10"
    >
      {/* Main single-column editorial reading flow */}
      <div className="min-w-0 space-y-8">
        <div data-print-hide="true">
          <Link
            to="/$hb/c/$chapter"
            params={{ hb: bundle.handbook.id, chapter: article.chapter }}
            title={`Back to ${chapter?.title ?? "chapter"} (${backKey})`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>{chapter?.title ?? "Back"}</span>
          </Link>
        </div>

        <article className="space-y-9">
          {article.kind === "problem" ? (
            <ProblemHeader
              article={article}
              status={status}
              bookmarked={bookmarked}
              onStatusChange={(nextStatus) => setStatus(article.id, nextStatus)}
              onToggleBookmark={() => toggleBookmark(article.id)}
            />
          ) : (
            <header className="space-y-4 border-b border-border/70 pb-6">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-text-faint">
                <DifficultyBadge difficulty={article.difficulty} />
                <span>{article.readTime} min read</span>
                {article.mostAsked && (
                  <>
                    <span>·</span>
                    <span className="font-medium text-[var(--medium)]">
                      Most asked
                    </span>
                  </>
                )}
              </div>

              <div className="space-y-2">
                <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  <InlineCodeTitle text={article.title} />
                </h1>
                {article.summary && (
                  <p className="text-base leading-relaxed text-muted-foreground">
                    {article.summary}
                  </p>
                )}
              </div>

              <div
                data-print-hide="true"
                className="flex flex-wrap items-center justify-between gap-3 pt-1"
              >
                <StatusToggle
                  status={status}
                  onChange={(nextStatus) => setStatus(article.id, nextStatus)}
                />

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-pressed={bookmarked}
                  aria-label={
                    bookmarked ? "Remove bookmark" : "Bookmark article"
                  }
                  onClick={() => toggleBookmark(article.id)}
                  className={cn(
                    "gap-1.5 text-xs",
                    bookmarked ? "text-brand" : "text-muted-foreground"
                  )}
                >
                  <Bookmark
                    className={cn("size-3.5", bookmarked && "fill-current")}
                    aria-hidden="true"
                  />
                  <span>{bookmarked ? "Saved" : "Save"}</span>
                </Button>
              </div>
            </header>
          )}

          {/* Mobile TOC bar */}
          <ArticleToc
            mode="mobile"
            sections={article.sections}
            flatHeadings={flatHeadings}
            activeId={activeId}
            showTop={showTop}
            onSelectHeading={handleSelectHeading}
          />

          <div className="space-y-10">
            {article.sections.map((section, idx) => (
              <SectionRenderer
                key={section.id}
                section={section}
                index={idx}
                articleKind={article.kind}
              />
            ))}
          </div>

          {relatedArticles.length > 0 && (
            <footer className="border-t border-border/70 pt-5">
              <div className="mb-2 text-xs font-medium text-text-faint">
                Next up / related
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5">
                {relatedArticles.map((rel) => (
                  <Link
                    key={rel.id}
                    to="/$hb/a/$articleId"
                    params={{ hb: bundle.handbook.id, articleId: rel.id }}
                    className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
                  >
                    <span>{stripInlineCode(rel.title)}</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </footer>
          )}
        </article>

        {/* W3Schools / GFG-style bottom pagination */}
        <nav
          data-print-hide="true"
          aria-label="Article pagination"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6"
        >
          {prev ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              title={`Previous article (${prevKey} or P)`}
              className="max-w-64 gap-2 sm:max-w-80"
            >
              <Link
                to="/$hb/a/$articleId"
                params={{ hb: bundle.handbook.id, articleId: prev.id }}
              >
                <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{stripInlineCode(prev.title)}</span>
                <Kbd className="hidden sm:inline-flex">{prevKey}</Kbd>
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled className="gap-2">
              <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Previous</span>
            </Button>
          )}

          {next ? (
            <Button
              asChild
              size="sm"
              title={`Next article (${nextKey} or N)`}
              className="max-w-64 gap-2 sm:max-w-80"
            >
              <Link
                to="/$hb/a/$articleId"
                params={{ hb: bundle.handbook.id, articleId: next.id }}
              >
                <span className="truncate">{stripInlineCode(next.title)}</span>
                <Kbd className="hidden bg-primary-foreground/15 text-primary-foreground sm:inline-flex">
                  {nextKey}
                </Kbd>
                <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled className="gap-2">
              <span>Next</span>
              <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
            </Button>
          )}
        </nav>
      </div>

      {/* Fixed sticky right-hand Contents rail */}
      <ArticleToc
        mode="desktop"
        sections={article.sections}
        flatHeadings={flatHeadings}
        activeId={activeId}
        showTop={showTop}
        onSelectHeading={handleSelectHeading}
      />
    </div>
  )
}
