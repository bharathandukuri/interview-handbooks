import { useEffect, useId, useRef, useState } from "react"
import { AlertTriangle, Check, Code2, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { resolveTheme, useSettingsStore } from "@/store/useSettingsStore"

export interface MermaidDiagramProps {
  code: string
  title?: string
  className?: string
}

// Serialize mermaid.initialize + mermaid.render calls across components so
// concurrent theme/accent renders never race on global config.
let renderQueue: Promise<void> = Promise.resolve()

function enqueueMermaidRender(task: () => Promise<void>): Promise<void> {
  const next = renderQueue.then(task, task)
  renderQueue = next.then(
    () => undefined,
    () => undefined
  )
  return next
}

function isDarkTheme(): boolean {
  const root = document.documentElement
  return root.classList.contains("dark") || !root.classList.contains("light")
}

const GENERAL_MERMAID_FONT =
  'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'

export function MermaidDiagram({
  code,
  title = "Diagram",
  className,
}: MermaidDiagramProps) {
  const rawId = useId()
  const diagramId = `ihb-mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`
  const themeSetting = useSettingsStore((s) => s.theme)
  const resolvedTheme = resolveTheme(themeSetting)

  const [themeRevision, setThemeRevision] = useState(0)
  const [svg, setSvg] = useState<string>("")
  const [error, setError] = useState<string | null>(null)
  const [showSource, setShowSource] = useState(false)
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  // Re-render diagram if root theme classes or handbook --accent styles change.
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setThemeRevision((n) => n + 1)
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let cancelled = false

    enqueueMermaidRender(async () => {
      try {
        const { default: mermaid } = await import("mermaid")
        if (cancelled) return

        const dark = isDarkTheme()
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: dark ? "dark" : "default",
          fontFamily: GENERAL_MERMAID_FONT,
          themeVariables: {
            background: "transparent",
            fontFamily: GENERAL_MERMAID_FONT,
            fontSize: "14px",
            dropShadow: "none",
          },
          themeCSS:
            ".node rect, .node circle, .node ellipse, .node polygon, .node path { filter: none; }",
        })

        const renderResult = await mermaid.render(
          `${diagramId}-${themeRevision}`,
          code.trim()
        )
        if (!cancelled) {
          setSvg(renderResult.svg)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to render Mermaid diagram"
          )
        }
      }
    })

    return () => {
      cancelled = true
    }
  }, [code, diagramId, resolvedTheme, themeRevision])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code.trim())
      setCopied(true)
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <figure
      data-slot="mermaid-diagram"
      className={cn("my-3 space-y-2", className)}
    >
      <figcaption className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          {title}
        </span>

        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                aria-pressed={showSource}
                onClick={() => setShowSource((v) => !v)}
                className={cn(
                  "gap-1 text-xs text-muted-foreground hover:text-foreground",
                  showSource && "bg-muted text-foreground"
                )}
              >
                <Code2 className="size-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {showSource ? "Diagram" : "Source"}
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
              {showSource ? "Show rendered diagram" : "View Mermaid source"}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                aria-label={
                  copied ? "Copied diagram source" : "Copy diagram source"
                }
                onClick={() => void handleCopy()}
                className="gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                {copied ? (
                  <>
                    <Check
                      className="size-3.5 text-foreground"
                      aria-hidden="true"
                    />
                    <span className="text-foreground">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Copy</span>
                  </>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">Copy Mermaid source</TooltipContent>
          </Tooltip>
        </div>
      </figcaption>

      {showSource ? (
        <pre className="overflow-x-auto rounded-md bg-surface-2 p-3.5 font-mono text-xs leading-relaxed text-foreground">
          <code>{code.trim()}</code>
        </pre>
      ) : error ? (
        <div className="space-y-2 rounded-md border border-border p-4 text-xs text-muted-foreground">
          <p className="flex items-center gap-1.5 font-medium text-foreground">
            <AlertTriangle
              className="size-3.5 shrink-0 text-[var(--danger)]"
              aria-hidden="true"
            />
            <span>Mermaid render error: {error}</span>
          </p>
          <pre className="overflow-x-auto font-mono text-muted-foreground">
            <code>{code.trim()}</code>
          </pre>
        </div>
      ) : !svg ? (
        <Skeleton className="h-36 w-full rounded-md" />
      ) : (
        <div
          className="overflow-x-auto py-2 [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      )}
    </figure>
  )
}
