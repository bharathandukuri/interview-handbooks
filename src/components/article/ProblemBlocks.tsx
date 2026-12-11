import { useEffect, useRef, useState } from "react"
import { Check, Copy, Eye, EyeOff, Lightbulb } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { RichContent } from "@/components/features/RichContent"
import { Button } from "@/components/ui/button"
import type {
  ConstraintsBlock,
  HintsBlock,
  SolutionBlock,
  TestCaseBlock,
} from "@/lib/types"
import { cn } from "@/lib/utils"

function IoCopyPane({
  label,
  value,
  className,
}: {
  label: string
  value: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <div className="flex items-center justify-between border-b border-border/80 bg-surface-2/50 px-3.5 py-1.5">
        <span className="font-mono text-[11px] font-medium text-muted-foreground">
          {label}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => void handleCopy()}
          aria-label={`Copy ${label.toLowerCase()}`}
          className="h-6 gap-1 px-1.5 text-[11px] text-muted-foreground hover:text-foreground"
        >
          {copied ? (
            <>
              <Check className="size-3 text-[var(--easy)]" aria-hidden="true" />
              <span className="text-[var(--easy)]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-3" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </Button>
      </div>
      <pre className="flex-1 overflow-x-auto bg-surface/60 px-3.5 py-2.5 font-mono text-[13px] leading-relaxed text-foreground">
        <code>{value || "(empty)"}</code>
      </pre>
    </div>
  )
}

export function TestCaseBlockView({ block }: { block: TestCaseBlock }) {
  return (
    <div data-slot="testcase-block" className="space-y-2">
      <div className="text-xs font-semibold text-muted-foreground">
        {block.title}
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <div className="grid divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
          <IoCopyPane label="Input" value={block.input} />
          <IoCopyPane label="Output" value={block.output} />
        </div>
      </div>

      {block.explanationHtml && (
        <div className="pt-0.5 text-sm text-muted-foreground">
          <RichContent
            html={block.explanationHtml}
            className="text-sm text-muted-foreground"
          />
        </div>
      )}
    </div>
  )
}

export function ConstraintsBlockView({ block }: { block: ConstraintsBlock }) {
  return (
    <div
      data-slot="constraints-block"
      className="border-l-2 border-border pl-4"
    >
      <RichContent
        html={block.rawHtml}
        className="text-sm [&_ul]:my-0 [&_ul]:space-y-1.5"
      />
    </div>
  )
}

export function HintsBlockView({ block }: { block: HintsBlock }) {
  const [revealedCount, setRevealedCount] = useState(0)
  const hasMore = revealedCount < block.hints.length

  return (
    <div data-slot="hints-block" className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!hasMore}
          onClick={() =>
            setRevealedCount((c) => Math.min(block.hints.length, c + 1))
          }
          className="gap-1.5"
        >
          <Lightbulb
            className="size-3.5 text-[var(--medium)]"
            aria-hidden="true"
          />
          <span>
            {hasMore
              ? `Show hint (${revealedCount + 1} / ${block.hints.length})`
              : `All ${block.hints.length} hints shown`}
          </span>
        </Button>

        {revealedCount > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setRevealedCount(0)}
            className="text-xs text-muted-foreground"
          >
            Hide hints
          </Button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {revealedCount > 0 && (
          <div className="space-y-2.5">
            {block.hints.slice(0, revealedCount).map((hintHtml, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: [0.2, 0.8, 0.2, 1] }}
                className="border-l-2 border-[var(--medium)]/70 pl-3.5 text-sm"
              >
                <span className="mr-2 font-mono text-xs font-semibold text-[var(--medium)]">
                  Hint {idx + 1}:
                </span>
                <RichContent
                  html={hintHtml}
                  className="inline text-sm [&>p]:inline"
                />
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function SolutionBlockView({
  block,
  defaultOpen = false,
}: {
  block: SolutionBlock
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)

  const summaryMeta = [
    block.approach,
    block.complexity?.time ? `Time: ${block.complexity.time}` : null,
    block.complexity?.space ? `Space: ${block.complexity.space}` : null,
  ].filter(Boolean)

  return (
    <div data-slot="solution-block" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {summaryMeta.length > 0 && (
          <div className="font-mono text-xs text-muted-foreground">
            {summaryMeta.join(" · ")}
          </div>
        )}

        <Button
          type="button"
          size="sm"
          variant={open ? "ghost" : "outline"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="shrink-0 gap-1.5"
        >
          {open ? (
            <>
              <EyeOff className="size-3.5" aria-hidden="true" />
              <span>Hide solution</span>
            </>
          ) : (
            <>
              <Eye className="size-3.5" aria-hidden="true" />
              <span>Reveal solution</span>
            </>
          )}
        </Button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-5 pt-1">
              <RichContent html={block.bodyHtml} />

              {block.walkthroughHtml && (
                <div className="space-y-2 border-l-2 border-border pl-4">
                  <div className="text-xs font-semibold tracking-wider text-brand uppercase">
                    Walkthrough
                  </div>
                  <RichContent html={block.walkthroughHtml} />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
