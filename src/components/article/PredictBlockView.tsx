import { useState } from "react"
import { CheckCircle2, Eye, EyeOff, RotateCcw, XCircle } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { RichContent } from "@/components/features/RichContent"
import { Button } from "@/components/ui/button"
import type { PredictBlock } from "@/lib/types"
import { cn } from "@/lib/utils"

export function PredictBlockView({ block }: { block: PredictBlock }) {
  const [isRevealed, setIsRevealed] = useState(false)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)

  const options = block.options
  const correctIndex = block.answer
  const hasFeedback =
    selectedOption !== null && correctIndex !== undefined && isRevealed
  const isCorrect = hasFeedback && selectedOption === correctIndex

  const handleSelectOption = (index: number) => {
    setSelectedOption(index)
    setIsRevealed(true)
  }

  const handleReset = () => {
    setSelectedOption(null)
    setIsRevealed(false)
  }

  return (
    <div
      data-slot="predict-block"
      className="space-y-3 border-l-2 border-[var(--accent)]/60 pl-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-semibold text-foreground">
          {block.title ?? "Quick check: predict the output"}
        </div>

        {(isRevealed || selectedOption !== null) && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleReset}
            className="gap-1 text-xs text-muted-foreground"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>Reset</span>
          </Button>
        )}
      </div>

      {block.introHtml && (
        <RichContent html={block.introHtml} className="text-sm" />
      )}

      <RichContent
        html={block.codeHtml}
        className="[&_[data-slot=code-block]]:my-0"
      />

      {options && options.length > 0 ? (
        <div
          role="radiogroup"
          aria-label="Output prediction options"
          className="grid gap-2 sm:grid-cols-2"
        >
          {options.map((opt, index) => {
            const letter = String.fromCharCode(65 + index)
            const picked = selectedOption === index
            const isAnswer = correctIndex === index
            const showAsCorrect = isRevealed && isAnswer
            const showAsWrong = isRevealed && picked && !isAnswer

            return (
              <button
                key={`${index}-${opt}`}
                type="button"
                role="radio"
                aria-checked={picked}
                onClick={() => handleSelectOption(index)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-sm transition-colors duration-(--duration-fast) outline-none",
                  showAsCorrect
                    ? "border-[var(--easy)] bg-[var(--easy-soft)] text-foreground"
                    : showAsWrong
                      ? "border-[var(--hard)] bg-[var(--hard-soft)] text-foreground"
                      : picked
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-foreground"
                        : "border-border bg-surface text-foreground hover:border-[var(--accent-ring)]"
                )}
              >
                <span className="font-mono text-xs font-semibold text-muted-foreground">
                  {letter}.
                </span>
                <span className="flex-1 font-mono text-xs sm:text-sm">
                  {opt}
                </span>
                {showAsCorrect && (
                  <CheckCircle2
                    className="size-4 shrink-0 text-[var(--easy)]"
                    aria-hidden="true"
                  />
                )}
                {showAsWrong && (
                  <XCircle
                    className="size-4 shrink-0 text-[var(--hard)]"
                    aria-hidden="true"
                  />
                )}
              </button>
            )
          })}
        </div>
      ) : (
        <div>
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={() => setIsRevealed((v) => !v)}
            className="gap-1.5"
          >
            {isRevealed ? (
              <>
                <EyeOff className="size-3.5" aria-hidden="true" />
                <span>Hide output</span>
              </>
            ) : (
              <>
                <Eye className="size-3.5" aria-hidden="true" />
                <span>Show output</span>
              </>
            )}
          </Button>
        </div>
      )}

      <AnimatePresence initial={false}>
        {isRevealed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-2.5 pt-1">
              {hasFeedback && (
                <div
                  className={cn(
                    "inline-flex items-center gap-1.5 text-xs font-medium",
                    isCorrect ? "text-[var(--easy)]" : "text-[var(--hard)]"
                  )}
                >
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="size-3.5" aria-hidden="true" />
                      <span>Correct</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="size-3.5" aria-hidden="true" />
                      <span>
                        Expected option{" "}
                        {String.fromCharCode(65 + (correctIndex ?? 0))}
                      </span>
                    </>
                  )}
                </div>
              )}

              <div className="rounded-lg bg-surface-2/70 px-3.5 py-2.5 font-mono text-sm">
                <div className="mb-1 text-[11px] font-medium tracking-wider text-text-faint uppercase">
                  Output
                </div>
                <RichContent
                  html={block.outputHtml}
                  className="[&_[data-slot=code-block]]:my-0 [&_pre]:bg-transparent [&_pre]:p-0"
                />
              </div>

              {block.explanationHtml && (
                <RichContent
                  html={block.explanationHtml}
                  className="text-sm text-muted-foreground"
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
