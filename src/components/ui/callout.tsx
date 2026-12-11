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
    bgStyle?: string
    iconColor: string
  }
> = {
  tip: {
    defaultTitle: "Tip",
    icon: Lightbulb,
    borderStyle: "border-l-border",
    iconColor: "text-muted-foreground",
  },
  note: {
    defaultTitle: "Note",
    icon: Info,
    borderStyle: "border-l-border",
    iconColor: "text-muted-foreground",
  },
  pitfall: {
    defaultTitle: "Pitfall",
    icon: AlertTriangle,
    borderStyle: "border-l-[var(--danger)]",
    bgStyle: "bg-[var(--danger-soft)]",
    iconColor: "text-[var(--danger)]",
  },
  warning: {
    defaultTitle: "Warning",
    icon: AlertOctagon,
    borderStyle: "border-l-[var(--warning)]",
    bgStyle: "bg-[var(--warning-soft)]",
    iconColor: "text-[var(--warning)]",
  },
  insight: {
    defaultTitle: "Insight",
    icon: Sparkles,
    borderStyle: "border-l-border",
    iconColor: "text-muted-foreground",
  },
  complexity: {
    defaultTitle: "Complexity",
    icon: Gauge,
    borderStyle: "border-l-border",
    iconColor: "text-muted-foreground",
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
        "my-4 border-l-2 pl-4 text-sm leading-relaxed",
        config.bgStyle ? "rounded-r-md py-2.5 pr-4" : "py-0.5",
        config.borderStyle,
        config.bgStyle,
        className
      )}
    >
      <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-foreground">
        <Icon
          className={cn("size-3.5 shrink-0", config.iconColor)}
          aria-hidden="true"
        />
        <span>{heading}</span>
      </div>
      <div className="text-muted-foreground [&>p]:my-1 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
        {children}
      </div>
    </aside>
  )
}
