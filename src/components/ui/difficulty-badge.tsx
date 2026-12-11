import type { Difficulty } from "@/lib/types"
import { cn } from "@/lib/utils"

interface DifficultyBadgeProps {
  difficulty: Difficulty
  className?: string
}

const DIFFICULTY_STYLES: Record<Difficulty, { label: string; color: string }> =
  {
    easy: {
      label: "Easy",
      color: "var(--success)",
    },
    medium: {
      label: "Medium",
      color: "var(--warning)",
    },
    hard: {
      label: "Hard",
      color: "var(--danger)",
    },
  }

export function DifficultyBadge({
  difficulty,
  className,
}: DifficultyBadgeProps) {
  const style = DIFFICULTY_STYLES[difficulty]

  return (
    <span
      data-slot="difficulty-badge"
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground",
        className
      )}
    >
      <span
        className="size-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: style.color }}
        aria-hidden="true"
      />
      <span>{style.label}</span>
    </span>
  )
}
