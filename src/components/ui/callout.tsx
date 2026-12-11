import type { ReactNode } from "react"
import {
  AlertOctagon,
  AlertTriangle,
  Gauge,
  Info,
  Lightbulb,
  Sparkles,
} from "lucide-react"
import type { DirectiveVariant } from "@/lib/types"
import { cn } from "@/lib/utils"

interface CalloutProps {
  variant: DirectiveVariant
  title?: string
  children: ReactNode
  className?: string
}

const CALLOUT_CONFIG: Record<
  DirectiveVariant,
  {
    defaultTitle: string
    icon: typeof Lightbulb
    borderStyle: string
    bgStyle: string
    accentColor: string
  }
> = {
  tip: {
    defaultTitle: "Tip",
    icon: Lightbulb,
    borderStyle: "border-l-[var(--easy)]",
    bgStyle: "bg-[color-mix(in_srgb,var(--easy-soft)_55%,transparent)]",
    accentColor: "text-[var(--easy)]",
  },
  note: {
    defaultTitle: "Note",
    icon: Info,
    borderStyle: "border-l-[var(--accent)]",
    bgStyle: "bg-[color-mix(in_srgb,var(--accent-soft)_55%,transparent)]",
    accentColor: "text-[var(--accent)]",
  },
  pitfall: {
    defaultTitle: "Pitfall",
    icon: AlertTriangle,
    borderStyle: "border-l-[var(--hard)]",
    bgStyle: "bg-[color-mix(in_srgb,var(--hard-soft)_55%,transparent)]",
    accentColor: "text-[var(--hard)]",
  },
  warning: {
    defaultTitle: "Warning",
    icon: AlertOctagon,
    borderStyle: "border-l-[var(--medium)]",
    bgStyle: "bg-[color-mix(in_srgb,var(--medium-soft)_55%,transparent)]",
    accentColor: "text-[var(--medium)]",
  },
  insight: {
    defaultTitle: "Insight",
    icon: Sparkles,
    borderStyle: "border-l-[var(--accent)]",
    bgStyle: "bg-[color-mix(in_srgb,var(--accent-soft)_55%,transparent)]",
    accentColor: "text-[var(--accent)]",
  },
  complexity: {
    defaultTitle: "Complexity",
    icon: Gauge,
    borderStyle: "border-l-[var(--medium)]",
    bgStyle: "bg-[color-mix(in_srgb,var(--medium-soft)_55%,transparent)]",
    accentColor: "text-[var(--medium)]",
  },
}

export function Callout({ variant, title, children, className }: CalloutProps) {
  const config = CALLOUT_CONFIG[variant]
  const Icon = config.icon
  const heading = title || config.defaultTitle

  return (
    <aside
      data-slot="callout"
      data-variant={variant}
      className={cn(
        "my-4 rounded-r-lg border-l-3 px-4 py-3 text-sm leading-relaxed",
        config.borderStyle,
        config.bgStyle,
        className
      )}
    >
      <div
        className={cn(
          "mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wide",
          config.accentColor
        )}
      >
        <Icon className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{heading}</span>
      </div>
      <div className="text-foreground/90 [&>p]:my-1 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
        {children}
      </div>
    </aside>
  )
}
