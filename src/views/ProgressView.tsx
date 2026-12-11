import { useRef, useState, type ChangeEvent } from "react"
import { Link } from "@tanstack/react-router"
import { ArrowRight, Check, Download, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { ProgressBar } from "@/components/features/ProgressBar"
import { ProgressRing } from "@/components/features/ProgressRing"
import { Button } from "@/components/ui/button"
import { ChapterIcon } from "@/components/ui/chapter-icon"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { InlineCodeTitle } from "@/components/ui/inline-code-title"
import {
  getArticlesForChapter,
  getOrderedArticles,
  getProgressCounts,
} from "@/lib/selectors"
import { stripInlineCode } from "@/lib/text"
import type { HandbookBundle } from "@/lib/types"
import { parseProgressBackup, useProgressStore } from "@/store/useProgressStore"

interface ProgressViewProps {
  bundle: HandbookBundle
}

interface PendingImport {
  fileName: string
  raw: string
  statusCount: number
  bookmarkCount: number
}

export function ProgressView({ bundle }: ProgressViewProps) {
  const statusMap = useProgressStore((s) => s.status)
  const setStatus = useProgressStore((s) => s.setStatus)
  const exportJSON = useProgressStore((s) => s.exportJSON)
  const importJSON = useProgressStore((s) => s.importJSON)
  const reset = useProgressStore((s) => s.reset)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null)
  const [resetOpen, setResetOpen] = useState(false)

  const overall = getProgressCounts(bundle.articles, statusMap)
  const orderedArticles = getOrderedArticles(bundle)
  const revisitArticles = orderedArticles.filter(
    (article) => statusMap[article.id] === "revisit"
  )
  const chapterTitles = new Map(
    bundle.handbook.chapters.map((chapter) => [chapter.slug, chapter.title])
  )

  const handleExport = () => {
    const json = exportJSON()
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `${bundle.handbook.id}-progress.json`
    link.click()
    URL.revokeObjectURL(url)
    toast.success("Progress backup downloaded", {
      description: `${bundle.handbook.id}-progress.json`,
    })
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    const raw = await file.text()
    const parsed = parseProgressBackup(raw)
    if (!parsed.ok) {
      toast.error("Invalid backup file", {
        description: parsed.error,
      })
      return
    }

    setPendingImport({
      fileName: file.name,
      raw,
      statusCount: Object.keys(parsed.data.status).length,
      bookmarkCount: parsed.data.bookmarks.length,
    })
  }

  const handleConfirmImport = () => {
    if (!pendingImport) return
    const result = importJSON(pendingImport.raw)
    const fileName = pendingImport.fileName
    setPendingImport(null)

    if (!result.ok) {
      toast.error("Import failed", { description: result.error })
      return
    }

    toast.success("Progress restored", {
      description: `Loaded backup from ${fileName}`,
    })
  }

  const handleConfirmReset = () => {
    reset()
    setResetOpen(false)
    toast.success("Study progress reset")
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <section className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-6">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            {bundle.handbook.name} Progress
          </h1>
          <p className="text-sm text-muted-foreground">
            {overall.completed} completed · {overall.revisit} revisit ·{" "}
            {overall.untouched} untouched
          </p>
        </div>

        <ProgressRing
          value={overall.percent}
          size={64}
          strokeWidth={5}
          showValue
          label={`${bundle.handbook.name} overall progress`}
        />
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-base font-semibold">By chapter</h2>
        <div className="space-y-4 rounded-xl border border-border bg-surface p-5">
          {bundle.handbook.chapters.map((chapter) => {
            const chapterArticles = getArticlesForChapter(bundle, chapter.slug)
            const counts = getProgressCounts(chapterArticles, statusMap)
            return (
              <div key={chapter.slug} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <Link
                    to="/$hb/c/$chapter"
                    params={{ hb: bundle.handbook.id, chapter: chapter.slug }}
                    className="inline-flex items-center gap-2 font-medium hover:text-brand"
                  >
                    <ChapterIcon
                      icon={chapter.icon}
                      emoji={chapter.emoji}
                      className="size-4 text-muted-foreground"
                    />
                    <span>{chapter.title}</span>
                  </Link>
                  <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                    {counts.revisit > 0 && (
                      <span className="text-[var(--medium)]">
                        {counts.revisit} revisit
                      </span>
                    )}
                    <span className="text-muted-foreground">
                      {counts.completed}/{counts.total} ({counts.percent}%)
                    </span>
                  </div>
                </div>
                <ProgressBar
                  value={counts.percent}
                  label={`${chapter.title} progress`}
                />
              </div>
            )
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-base font-semibold">
          Articles to revisit ({revisitArticles.length})
        </h2>

        {revisitArticles.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-6 text-center">
            <p className="text-sm text-muted-foreground">
              No articles flagged for revisit.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border/80 rounded-xl border border-border bg-surface">
            {revisitArticles.map((article) => (
              <div
                key={article.id}
                className="group flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-surface-2/40"
              >
                <Link
                  to="/$hb/a/$articleId"
                  params={{ hb: bundle.handbook.id, articleId: article.id }}
                  className="min-w-0 flex-1 space-y-0.5"
                >
                  <div className="font-heading text-sm font-semibold text-foreground group-hover:text-brand">
                    <InlineCodeTitle text={article.title} />
                  </div>
                  <div className="font-mono text-xs text-text-faint">
                    {chapterTitles.get(article.chapter) ?? article.chapter} ·{" "}
                    {article.difficulty}
                  </div>
                </Link>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setStatus(article.id, "completed")}
                    aria-label={`Mark ${stripInlineCode(article.title)} as completed`}
                    className="gap-1 text-xs text-muted-foreground hover:text-[var(--easy)]"
                  >
                    <Check className="size-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Complete</span>
                  </Button>
                  <Link
                    to="/$hb/a/$articleId"
                    params={{ hb: bundle.handbook.id, articleId: article.id }}
                    aria-label={`Open ${stripInlineCode(article.title)}`}
                    className="rounded-md p-1.5 text-muted-foreground transition-colors hover:text-brand"
                  >
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3 border-t border-border/70 pt-6">
        <div className="space-y-1">
          <h2 className="font-heading text-base font-semibold">
            Backup &amp; reset
          </h2>
          <p className="text-xs text-muted-foreground">
            Reading progress is saved locally in this browser.
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          aria-label="Import progress JSON file"
          className="sr-only"
          onChange={(e) => void handleFileChange(e)}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExport}
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span>Export JSON</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="size-3.5" aria-hidden="true" />
            <span>Import JSON</span>
          </Button>

          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setResetOpen(true)}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            <span>Reset progress</span>
          </Button>
        </div>
      </section>

      <Dialog
        open={pendingImport !== null}
        onOpenChange={(open) => {
          if (!open) setPendingImport(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Replace progress from backup?</DialogTitle>
            <DialogDescription>
              Importing{" "}
              <span className="font-mono text-foreground">
                {pendingImport?.fileName}
              </span>{" "}
              will overwrite your current completion statuses, bookmarks, and
              reading history across handbooks.
            </DialogDescription>
          </DialogHeader>

          {pendingImport && (
            <div className="rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 font-mono text-xs text-muted-foreground">
              {pendingImport.statusCount} article status
              {pendingImport.statusCount === 1 ? "" : "es"} ·{" "}
              {pendingImport.bookmarkCount} bookmark
              {pendingImport.bookmarkCount === 1 ? "" : "s"}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingImport(null)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleConfirmImport}>
              Import &amp; replace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset all reading progress?</DialogTitle>
            <DialogDescription>
              This permanently clears all Completed and Revisit statuses,
              bookmarks, and resume history in this browser.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setResetOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmReset}
            >
              Reset everything
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
