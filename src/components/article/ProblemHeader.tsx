import { Bookmark, Flame } from "lucide-react"
import { StatusToggle } from "@/components/features/StatusToggle"
import { Button } from "@/components/ui/button"
import { DifficultyBadge } from "@/components/ui/difficulty-badge"
import { InlineCodeTitle } from "@/components/ui/inline-code-title"
import type { Article, ArticleStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ProblemHeaderProps {
  article: Article
  status?: ArticleStatus
  bookmarked: boolean
  onStatusChange: (next: ArticleStatus | undefined) => void
  onToggleBookmark: () => void
}

function formatTimeLimit(raw?: string): string | null {
  if (!raw) return null
  return raw
    .trim()
    .replace(/\s+seconds?$/i, "s")
    .replace(/\s+milliseconds?$/i, "ms")
}

function formatMemoryLimit(raw?: string): string | null {
  if (!raw) return null
  return raw
    .trim()
    .replace(/\s+megabytes?$/i, " MB")
    .replace(/\s+gigabytes?$/i, " GB")
    .replace(/\s+kilobytes?$/i, " KB")
}

function formatIoSource(input?: string, output?: string): string | null {
  const normIn = input?.trim().replace(/^standard input$/i, "stdin")
  const normOut = output?.trim().replace(/^standard output$/i, "stdout")
  if (normIn && normOut) return `${normIn} / ${normOut}`
  return normIn || normOut || null
}

export function ProblemHeader({
  article,
  status,
  bookmarked,
  onStatusChange,
  onToggleBookmark,
}: ProblemHeaderProps) {
  const meta = article.problem
  const specs = [
    formatTimeLimit(meta?.timeLimit),
    formatMemoryLimit(meta?.memoryLimit),
    formatIoSource(meta?.inputSource, meta?.outputSource),
  ].filter(Boolean)

  return (
    <header
      data-slot="problem-header"
      className="space-y-3 border-b border-border/70 pb-6"
    >
      <h1 className="font-heading text-[length:var(--text-page-title)] font-semibold tracking-tight text-foreground">
        <InlineCodeTitle text={article.title} />
      </h1>

      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
        <DifficultyBadge difficulty={article.difficulty} />
        {article.mostAsked && (
          <>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Flame className="size-3" aria-hidden="true" />
              <span>Most asked</span>
            </span>
          </>
        )}
        {specs.length > 0 && (
          <>
            <span>·</span>
            <span className="font-mono">{specs.join(" · ")}</span>
          </>
        )}
      </div>

      <div
        data-print-hide="true"
        className="flex flex-wrap items-center justify-between gap-3 pt-1"
      >
        <StatusToggle status={status} onChange={onStatusChange} />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={bookmarked}
          aria-label={bookmarked ? "Remove bookmark" : "Bookmark article"}
          onClick={onToggleBookmark}
          className={cn(
            "gap-1.5 text-xs",
            bookmarked ? "text-foreground" : "text-muted-foreground"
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
  )
}
