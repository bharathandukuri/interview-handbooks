import { Bookmark } from "lucide-react"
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

export function ProblemHeader({
  article,
  status,
  bookmarked,
  onStatusChange,
  onToggleBookmark,
}: ProblemHeaderProps) {
  const meta = article.problem
  const limits = [
    meta?.timeLimit ? `time limit per test: ${meta.timeLimit}` : null,
    meta?.memoryLimit ? `memory limit per test: ${meta.memoryLimit}` : null,
  ].filter(Boolean)

  const ioSpecs = [
    meta?.inputSource ? `input: ${meta.inputSource}` : null,
    meta?.outputSource ? `output: ${meta.outputSource}` : null,
  ].filter(Boolean)

  return (
    <header
      data-slot="problem-header"
      className="space-y-4 border-b border-border/70 pb-6"
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-text-faint">
          <DifficultyBadge difficulty={article.difficulty} />
          {article.mostAsked && (
            <>
              <span>·</span>
              <span className="font-medium text-[var(--medium)]">
                Most asked
              </span>
            </>
          )}
        </div>

        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          <InlineCodeTitle text={article.title} />
        </h1>

        {(limits.length > 0 || ioSpecs.length > 0) && (
          <div className="space-y-0.5 pt-0.5 font-mono text-xs text-muted-foreground">
            {limits.length > 0 && <div>{limits.join(" · ")}</div>}
            {ioSpecs.length > 0 && <div>{ioSpecs.join(" · ")}</div>}
          </div>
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
  )
}
