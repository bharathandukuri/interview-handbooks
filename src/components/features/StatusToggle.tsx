import { useFormatForDisplay } from "@tanstack/react-hotkeys"
import { Check, CheckCircle2, RotateCcw } from "lucide-react"
import { motion } from "motion/react"
import { Kbd } from "@/components/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { appHotkeys } from "@/lib/keyboard"
import type { ArticleStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

interface StatusToggleProps {
  status?: ArticleStatus
  onChange: (nextStatus: ArticleStatus | undefined) => void
  showHotkeys?: boolean
  size?: "sm" | "default"
  className?: string
}

export function StatusToggle({
  status,
  onChange,
  showHotkeys = true,
  size = "default",
  className,
}: StatusToggleProps) {
  const formatForDisplay = useFormatForDisplay()
  const completeKey = formatForDisplay(
    appHotkeys["article.complete"].hotkey ?? "C"
  )
  const revisitKey = formatForDisplay(
    appHotkeys["article.revisit"].hotkey ?? "R"
  )
  const isCompleted = status === "completed"
  const isRevisit = status === "revisit"

  const buttonPadding =
    size === "sm" ? "h-7 px-2.5 text-xs" : "h-8 px-3 text-xs"

  return (
    <div
      role="group"
      data-slot="status-toggle"
      aria-label="Article completion status"
      className={cn("inline-flex items-center gap-1.5", className)}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.12, ease: [0.2, 0.8, 0.2, 1] }}
            aria-pressed={isCompleted}
            onClick={() => onChange(isCompleted ? undefined : "completed")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md border font-medium transition-colors duration-(--duration-fast) outline-none",
              buttonPadding,
              isCompleted
                ? "border-transparent bg-muted text-foreground"
                : "border-border bg-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            )}
          >
            {isCompleted ? (
              <Check className="size-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>Completed</span>
          </motion.button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="flex items-center gap-1.5">
          <span>
            {isCompleted ? "Clear completed status" : "Mark as completed"}
          </span>
          {showHotkeys && <Kbd>{completeKey}</Kbd>}
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.12, ease: [0.2, 0.8, 0.2, 1] }}
            aria-pressed={isRevisit}
            onClick={() => onChange(isRevisit ? undefined : "revisit")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md border font-medium transition-colors duration-(--duration-fast) outline-none",
              buttonPadding,
              isRevisit
                ? "border-transparent bg-muted text-foreground"
                : "border-border bg-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            )}
          >
            <RotateCcw className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Revisit</span>
          </motion.button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="flex items-center gap-1.5">
          <span>{isRevisit ? "Clear revisit flag" : "Flag to revisit"}</span>
          {showHotkeys && <Kbd>{revisitKey}</Kbd>}
        </TooltipContent>
      </Tooltip>
    </div>
  )
}
