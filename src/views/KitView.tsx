import { useState } from "react"
import { useFormatForDisplay } from "@tanstack/react-hotkeys"
import { Link } from "@tanstack/react-router"
import { ArrowLeft, Check, Search } from "lucide-react"
import { useCommandPalette } from "@/app/providers"
import { BlockRenderer } from "@/components/article/BlockRenderer"
import { ProblemHeader } from "@/components/article/ProblemHeader"
import { SectionRenderer } from "@/components/article/SectionRenderer"
import { CodeBlock } from "@/components/features/CodeBlock"
import { MermaidDiagram } from "@/components/features/MermaidDiagram"
import { RichContent } from "@/components/features/RichContent"
import { StatusToggle } from "@/components/features/StatusToggle"
import { ThemeToggle } from "@/components/features/ThemeToggle"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Callout } from "@/components/ui/callout"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DifficultyBadge } from "@/components/ui/difficulty-badge"
import { Input } from "@/components/ui/input"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { appHotkeys } from "@/lib/keyboard"
import type { ArticleStatus } from "@/lib/types"
import {
  DEFAULT_ACCENT,
  getContrastForeground,
  getContrastRatio,
} from "@/lib/utils"
import {
  useSettingsStore,
  type FontScaleSetting,
} from "@/store/useSettingsStore"
import { KIT_SAMPLE_BLOCKS, KIT_SAMPLE_PROBLEM } from "@/views/kitFixtures"

interface TokenRow {
  token: string
  label: string
  darkValue: string
  lightValue: string
  isBorder?: boolean
}

const CORE_TOKENS: ReadonlyArray<TokenRow> = [
  {
    token: "--bg",
    label: "Background",
    darkValue: "#111113",
    lightValue: "#FAFAF9",
  },
  {
    token: "--surface",
    label: "Surface",
    darkValue: "#18181B",
    lightValue: "#FFFFFF",
  },
  {
    token: "--surface-2",
    label: "Surface 2",
    darkValue: "#202024",
    lightValue: "#F4F4F5",
  },
  {
    token: "--border",
    label: "Border",
    darkValue: "#27272C",
    lightValue: "#E4E4E7",
    isBorder: true,
  },
  {
    token: "--text",
    label: "Text",
    darkValue: "#E4E4E7",
    lightValue: "#18181B",
  },
  {
    token: "--text-muted",
    label: "Text muted",
    darkValue: "#A1A1AA",
    lightValue: "#52525B",
  },
  {
    token: "--text-faint",
    label: "Text faint",
    darkValue: "#82828C",
    lightValue: "#6E6E77",
  },
  {
    token: "--success",
    label: "Success",
    darkValue: "#4EA878",
    lightValue: "#1E7E4E",
  },
  {
    token: "--warning",
    label: "Warning",
    darkValue: "#D4A24C",
    lightValue: "#A16207",
  },
  {
    token: "--danger",
    label: "Danger",
    darkValue: "#D96B6B",
    lightValue: "#B93838",
  },
]

const SEMANTIC_SWATCHES = [
  {
    token: "--success",
    label: "Correct / Complete",
    desc: "Real completion & match state",
  },
  {
    token: "--warning",
    label: "Warning / Medium",
    desc: "Real warning callouts & medium dot",
  },
  {
    token: "--danger",
    label: "Danger / Pitfall",
    desc: "Pitfall rules, errors & destructive actions",
  },
] as const

const TYPE_SCALE = [
  { px: 12, token: "--text-caption", label: "Metadata / captions" },
  { px: 14, token: "--text-sm", label: "UI labels & code" },
  { px: 16, token: "--text-body", label: "Body & reading prose (lh 1.7)" },
  { px: 20, token: "--text-section-heading", label: "Section heading" },
  { px: 28, token: "--text-page-title", label: "Page title" },
] as const

const FONT_SCALES: ReadonlyArray<FontScaleSetting> = [0.9, 1, 1.1, 1.2]

export function KitView() {
  const fontScale = useSettingsStore((s) => s.fontScale)
  const setFontScale = useSettingsStore((s) => s.setFontScale)
  const reducedMotion = useSettingsStore((s) => s.reducedMotion)
  const setReducedMotion = useSettingsStore((s) => s.setReducedMotion)
  const [difficultyFilter, setDifficultyFilter] = useState<string[]>(["easy"])
  const [standaloneStatus, setStandaloneStatus] = useState<
    ArticleStatus | undefined
  >("completed")
  const [problemStatus, setProblemStatus] = useState<ArticleStatus | undefined>(
    undefined
  )
  const [problemBookmarked, setProblemBookmarked] = useState(false)
  const formatForDisplay = useFormatForDisplay()
  const { openPalette } = useCommandPalette()

  const fgHex = getContrastForeground(DEFAULT_ACCENT)
  const contrastRatio = getContrastRatio(fgHex, DEFAULT_ACCENT).toFixed(2)

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-3">
            <Button
              asChild
              variant="ghost"
              size="icon-sm"
              aria-label="Back to home"
            >
              <Link to="/">
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight">
                  Design System Kit
                </h1>
                <Badge variant="outline" className="font-mono text-[11px]">
                  dev-only /#/_kit
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Tokens, typography, surfaces, and calm primitives
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">Scale</span>
              <ToggleGroup
                type="single"
                size="sm"
                value={String(fontScale)}
                onValueChange={(v) => {
                  if (v) setFontScale(Number(v) as FontScaleSetting)
                }}
              >
                {FONT_SCALES.map((scale) => (
                  <ToggleGroupItem key={scale} value={String(scale)}>
                    {scale}×
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setReducedMotion(reducedMotion === true ? null : true)
              }
            >
              Motion: {reducedMotion === true ? "Reduced" : "Auto"}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={openPalette}
              className="gap-2.5 px-2.5 text-muted-foreground hover:text-foreground"
            >
              <Search className="size-3.5" aria-hidden="true" />
              <span className="text-xs">Search...</span>
              <Kbd>
                {formatForDisplay(appHotkeys["palette.open"].hotkey ?? "Mod+K")}
              </Kbd>
            </Button>

            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-6 py-8">
        {/* Single Accent & Semantic Tokens */}
        <section aria-labelledby="kit-accents" className="space-y-4">
          <div>
            <h2
              id="kit-accents"
              className="text-xl font-semibold tracking-tight"
            >
              Single Accent &amp; Semantic State Tokens
            </h2>
            <p className="text-sm text-muted-foreground">
              One brand accent (<code>--accent</code>) for active nav, links,
              primary actions, focus rings, and progress fill; muted semantic
              hues for real states only.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-md border border-border p-4">
              <div
                className="mb-3 flex h-14 items-center justify-between rounded-sm px-3.5 text-sm font-medium"
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--accent-fg)",
                }}
              >
                <span>--accent</span>
                <span className="font-mono text-xs">{contrastRatio}:1 AA</span>
              </div>
              <p className="font-mono text-xs text-muted-foreground">
                fg: {fgHex} · bg: {DEFAULT_ACCENT}
              </p>
            </div>

            {SEMANTIC_SWATCHES.map((item) => (
              <div
                key={item.token}
                className="rounded-md border border-border p-4"
              >
                <div className="mb-3 flex h-14 items-center justify-between rounded-sm bg-surface-2 px-3.5 text-sm font-medium">
                  <span style={{ color: `var(${item.token})` }}>
                    {item.token}
                  </span>
                  <Check
                    className="size-4"
                    style={{ color: `var(${item.token})` }}
                    aria-hidden="true"
                  />
                </div>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <Separator />

        {/* Live theme palette + side-by-side Dark/Light reference */}
        <section aria-labelledby="kit-palette" className="space-y-4">
          <div>
            <h2
              id="kit-palette"
              className="text-xl font-semibold tracking-tight"
            >
              Colour Token Palette (Dark &amp; Light)
            </h2>
            <p className="text-sm text-muted-foreground">
              Neutral-first dark and light palettes; surfaces separate with
              whisper-quiet tone shifts or hairline borders without stacked
              shadows.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {CORE_TOKENS.map((item) => (
              <div
                key={item.token}
                className="rounded-md border border-border p-3"
              >
                <div
                  className="mb-3 h-12 w-full rounded-sm"
                  style={{
                    backgroundColor: `var(${item.token})`,
                  }}
                />
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium">{item.label}</span>
                  <code className="font-mono text-xs text-muted-foreground">
                    {item.token}
                  </code>
                </div>
                <div className="mt-1 flex justify-between font-mono text-[11px] text-text-faint">
                  <span>D: {item.darkValue}</span>
                  <span>L: {item.lightValue}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Side-by-side Dark vs Light surface preview */}
          <div className="grid gap-4 md:grid-cols-2">
            {(["dark", "light"] as const).map((mode) => (
              <div
                key={mode}
                className={`${mode} rounded-md border border-border bg-background p-5 text-foreground`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    {mode} theme snapshot
                  </span>
                </div>
                <div className="rounded-md bg-surface p-4">
                  <p className="text-base font-semibold tracking-tight">
                    Mutable vs immutable: why does it matter?
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Single containment level on background canvas with muted
                    chips below.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded-sm bg-surface-2 px-2 py-1 font-mono text-xs text-muted-foreground">
                      surface-2
                    </span>
                    <DifficultyBadge difficulty="medium" />
                    <DifficultyBadge difficulty="hard" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <Separator />

        {/* Typography & Reading column */}
        <section aria-labelledby="kit-typography" className="space-y-4">
          <div>
            <h2
              id="kit-typography"
              className="text-xl font-semibold tracking-tight"
            >
              Typography &amp; Reading Column
            </h2>
            <p className="text-sm text-muted-foreground">
              Space Grotesk Variable for headings, Plus Jakarta Sans Variable
              for UI and reading (16px / 1.7), Fira Code Variable with ligatures
              for code (14px), 68ch max column.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3 rounded-md border border-border p-6">
              {TYPE_SCALE.map((step) => (
                <div
                  key={step.token}
                  className="flex items-baseline justify-between gap-4 border-b border-border/60 pb-2 last:border-none last:pb-0"
                >
                  <span
                    className="truncate font-medium tracking-tight"
                    style={{ fontSize: `${step.px}px`, lineHeight: 1.25 }}
                  >
                    {step.label}
                  </span>
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">
                    {step.px}px · {step.token}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-md border border-border p-6">
              <div className="prose-card">
                <h3>Prose Reading Specimen</h3>
                <p>
                  An immutable object cannot change after creation, so any
                  update creates a fresh instance. Names in Python like{" "}
                  <code>items = [1, 2]</code> bind references rather than
                  copying memory.
                </p>
                <pre
                  className="shiki shiki-themes github-dark github-light bg-surface-2 p-3"
                  style={
                    {
                      "--shiki-dark": "#e1e4e8",
                      "--shiki-light": "#24292e",
                    } as React.CSSProperties
                  }
                >
                  <code
                    dangerouslySetInnerHTML={{
                      __html: `<span class="line"><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">function</span><span style="--shiki-dark:#B392F0;--shiki-light:#6F42C1"> greet</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">(</span><span style="--shiki-dark:#FFAB70;--shiki-light:#E36209">name</span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">:</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5"> string</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">)</span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">:</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5"> string</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> {</span></span>\n<span class="line"><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">  return</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> name </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">!==</span><span style="--shiki-dark:#9ECBFF;--shiki-light:#032F62"> ""</span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49"> ?</span><span style="--shiki-dark:#9ECBFF;--shiki-light:#032F62"> \`Hello, </span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">\${</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">name</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">}</span><span style="--shiki-dark:#9ECBFF;--shiki-light:#032F62">\`</span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49"> :</span><span style="--shiki-dark:#9ECBFF;--shiki-light:#032F62"> "Hi"</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">;</span></span>\n<span class="line"><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">}</span></span>`,
                    }}
                  />
                </pre>
              </div>
            </div>
          </div>
        </section>

        <Separator />

        {/* Radii, Spacing & Primitives */}
        <section aria-labelledby="kit-primitives" className="space-y-4">
          <div>
            <h2
              id="kit-primitives"
              className="text-xl font-semibold tracking-tight"
            >
              Radii &amp; shadcn/ui Primitives
            </h2>
            <p className="text-sm text-muted-foreground">
              3-step radius scale (6px / 8px / 12px) and keyboard shortcuts via
              TanStack Hotkeys <code>useFormatForDisplay</code>.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { r: "6px", name: "--radius-sm (inputs, kbd, chips)" },
              { r: "8px", name: "--radius-md (buttons, cards, blocks)" },
              { r: "12px", name: "--radius-lg (dialogs, sheets)" },
            ].map((item) => (
              <div
                key={item.name}
                className="flex h-20 flex-col justify-between border border-border p-4"
                style={{ borderRadius: item.r }}
              >
                <span className="text-sm font-medium">{item.r}</span>
                <code className="font-mono text-xs text-muted-foreground">
                  {item.name}
                </code>
              </div>
            ))}
          </div>

          <div className="grid gap-6 rounded-md border border-border p-6 md:grid-cols-2">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Button>Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Destructive</Button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <KbdGroup>
                  <Kbd>{formatForDisplay("Mod+K")}</Kbd>
                  <span className="text-xs text-muted-foreground">Search</span>
                </KbdGroup>
                <KbdGroup>
                  <Kbd>
                    {formatForDisplay(appHotkeys["theme.toggle"].hotkey ?? "D")}
                  </Kbd>
                  <span className="text-xs text-muted-foreground">Theme</span>
                </KbdGroup>
                <KbdGroup>
                  <Kbd>{formatForDisplay("Space")}</Kbd>
                  <span className="text-xs text-muted-foreground">Reveal</span>
                </KbdGroup>
              </div>

              <ToggleGroup
                type="multiple"
                value={difficultyFilter}
                onValueChange={setDifficultyFilter}
                variant="outline"
              >
                <ToggleGroupItem value="easy">Easy</ToggleGroupItem>
                <ToggleGroupItem value="medium">Medium</ToggleGroupItem>
                <ToggleGroupItem value="hard">Hard</ToggleGroupItem>
              </ToggleGroup>
            </div>

            <div className="space-y-4">
              <Input placeholder="Search cards, tags, or concepts..." />

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Chapter progress</span>
                  <span className="font-mono">68%</span>
                </div>
                <Progress value={68} aria-label="Chapter progress" />
              </div>

              <Tabs defaultValue="answer">
                <TabsList>
                  <TabsTrigger value="answer">Answer</TabsTrigger>
                  <TabsTrigger value="why">Why interviewers ask</TabsTrigger>
                  <TabsTrigger value="code">Code</TabsTrigger>
                </TabsList>
                <TabsContent
                  value="answer"
                  className="pt-2 text-muted-foreground"
                >
                  Tab panel content styled with surface and border tokens.
                </TabsContent>
                <TabsContent value="why" className="pt-2 text-muted-foreground">
                  Checks mental model of references vs values.
                </TabsContent>
                <TabsContent
                  value="code"
                  className="pt-2 text-muted-foreground"
                >
                  Pre-highlighted Shiki HTML snippet slot.
                </TabsContent>
              </Tabs>

              <div className="flex items-center gap-3">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="sm">
                      Hover tooltip
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Tooltip using theme tokens</TooltipContent>
                </Tooltip>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      Open dialog
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Radix Focus-Trapped Dialog</DialogTitle>
                      <DialogDescription>
                        Accessible modal primitive with focus trap and Escape
                        support.
                      </DialogDescription>
                    </DialogHeader>
                  </DialogContent>
                </Dialog>

                <Skeleton className="h-7 w-24 rounded-md" />
              </div>
            </div>
          </div>
        </section>

        <Separator />

        {/* M2 Feature Primitives: DifficultyBadge, StatusToggle, Callout, CodeBlock */}
        <section aria-labelledby="kit-m2-primitives" className="space-y-4">
          <div>
            <h2
              id="kit-m2-primitives"
              className="text-xl font-semibold tracking-tight"
            >
              Card Feature Primitives
            </h2>
            <p className="text-sm text-muted-foreground">
              DifficultyBadge, StatusToggle (3-state), Callout variants, and
              CodeBlock with copy, wrap toggle, and optional output panel.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-border p-5">
            <div className="flex flex-wrap items-center gap-3">
              <DifficultyBadge difficulty="easy" />
              <DifficultyBadge difficulty="medium" />
              <DifficultyBadge difficulty="hard" />
            </div>

            <StatusToggle
              status={standaloneStatus}
              onChange={setStandaloneStatus}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Callout variant="tip" title="Pro tip">
              Keep explanations conversational and under 150 words per card.
            </Callout>
            <Callout variant="pitfall" title="Watch out">
              Shared mutable state can cause subtle aliasing across calls.
            </Callout>
            <Callout variant="insight" title="Interview insight">
              Follow up by contrasting space complexity against latency gains.
            </Callout>
            <Callout variant="complexity">
              Average lookup is <code>O(1)</code>; worst-case rehash is{" "}
              <code>O(n)</code>.
            </Callout>
          </div>

          <CodeBlock
            language="typescript"
            title="CodeBlock with Output & Line Numbers"
            html='<pre class="shiki shiki-themes github-dark github-light" style="--shiki-dark:#e1e4e8;--shiki-light:#24292e;--shiki-dark-bg:#24292e;--shiki-light-bg:#fff" tabindex="0"><code><span class="line"><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">const</span><span style="--shiki-dark:#B392F0;--shiki-light:#6F42C1"> sum</span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49"> =</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> (</span><span style="--shiki-dark:#FFAB70;--shiki-light:#E36209">a</span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">:</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5"> number</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">, </span><span style="--shiki-dark:#FFAB70;--shiki-light:#E36209">b</span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">:</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5"> number</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">) </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">=&gt;</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> a </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">+</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> b;</span></span>&#10;<span class="line"><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">console.</span><span style="--shiki-dark:#B392F0;--shiki-light:#6F42C1">log</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">(</span><span style="--shiki-dark:#B392F0;--shiki-light:#6F42C1">sum</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">(</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">2</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">, </span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">3</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">));</span></span></code></pre>'
            outputHtml="<pre><code>5</code></pre>"
          />

          <MermaidDiagram
            title="Theme-Synced Mermaid Diagram"
            code={`flowchart LR
  A["Markdown \`\`\`mermaid"] --> B["Vite Content Plugin"]
  B --> C["RichContent Hydrator"]
  C --> D["Mermaid SVG (Theme + Accent)"]`}
          />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-md border border-border p-5">
              <h3 className="mb-2 text-sm font-semibold">
                KaTeX Inline &amp; Block Math
              </h3>
              <RichContent
                html={`<p>Sliding window keeps amortized cost at <span class="katex"><span class="katex-mathml"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi>O</mi><mo stretchy="false">(</mo><mi>n</mi><mo stretchy="false">)</mo></mrow><annotation encoding="application/x-tex">O(n)</annotation></semantics></math></span><span class="katex-html" aria-hidden="true"><span class="base"><span class="strut" style="height:1em;vertical-align:-0.25em;"></span><span class="mord mathnormal" style="margin-right:0.0278em;">O</span><span class="mopen">(</span><span class="mord mathnormal">n</span><span class="mclose">)</span></span></span></span> instead of naive <span class="katex"><span class="katex-mathml"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi>O</mi><mo stretchy="false">(</mo><msup><mi>n</mi><mn>2</mn></msup><mo stretchy="false">)</mo></mrow><annotation encoding="application/x-tex">O(n^2)</annotation></semantics></math></span><span class="katex-html" aria-hidden="true"><span class="base"><span class="strut" style="height:1.0641em;vertical-align:-0.25em;"></span><span class="mord mathnormal" style="margin-right:0.0278em;">O</span><span class="mopen">(</span><span class="mord"><span class="mord mathnormal">n</span><span class="msupsub"><span class="vlist-t"><span class="vlist-r"><span class="vlist" style="height:0.8141em;"><span style="top:-3.063em;margin-right:0.05em;"><span class="pstrut" style="height:2.7em;"></span><span class="sizing reset-size6 size3 mtight"><span class="mord mtight">2</span></span></span></span></span></span></span></span><span class="mclose">)</span></span></span></span>:</p><span class="katex-display"><span class="katex"><span class="katex-mathml"><math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><semantics><mrow><mi>T</mi><mo stretchy="false">(</mo><mi>n</mi><mo stretchy="false">)</mo><mo>=</mo><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover><mrow><mo fence="true">(</mo><msub><mi>c</mi><mn>1</mn></msub><mo>+</mo><msub><mi>c</mi><mn>2</mn></msub><mo fence="true">)</mo></mrow><mo>=</mo><mi mathvariant="normal">Θ</mi><mo stretchy="false">(</mo><mi>n</mi><mo stretchy="false">)</mo><mo separator="true">,</mo><mspace width="1em"></mspace><mtext>space&#xA0;</mtext><mi>O</mi><mo stretchy="false">(</mo><mi>k</mi><mo stretchy="false">)</mo></mrow><annotation encoding="application/x-tex">T(n) = \\sum_{i=1}^{n} \\left(c_1 + c_2\\right) = \\Theta(n), \\quad \\text{space } O(k)</annotation></semantics></math></span><span class="katex-html" aria-hidden="true"><span class="base"><span class="strut" style="height:1em;vertical-align:-0.25em;"></span><span class="mord mathnormal" style="margin-right:0.1389em;">T</span><span class="mopen">(</span><span class="mord mathnormal">n</span><span class="mclose">)</span><span class="mspace" style="margin-right:0.2778em;"></span><span class="mrel">=</span><span class="mspace" style="margin-right:0.2778em;"></span></span><span class="base"><span class="strut" style="height:2.9291em;vertical-align:-1.2777em;"></span><span class="mop op-limits"><span class="vlist-t vlist-t2"><span class="vlist-r"><span class="vlist" style="height:1.6514em;"><span style="top:-1.8723em;margin-left:0em;"><span class="pstrut" style="height:3.05em;"></span><span class="sizing reset-size6 size3 mtight"><span class="mord mtight"><span class="mord mathnormal mtight">i</span><span class="mrel mtight">=</span><span class="mord mtight">1</span></span></span></span><span style="top:-3.05em;"><span class="pstrut" style="height:3.05em;"></span><span><span class="mop op-symbol large-op">∑</span></span></span><span style="top:-4.3em;margin-left:0em;"><span class="pstrut" style="height:3.05em;"></span><span class="sizing reset-size6 size3 mtight"><span class="mord mtight"><span class="mord mathnormal mtight">n</span></span></span></span></span><span class="vlist-s">&#x200b;</span></span><span class="vlist-r"><span class="vlist" style="height:1.2777em;"><span></span></span></span></span></span><span class="mspace" style="margin-right:0.1667em;"></span><span class="minner"><span class="mopen delimcenter" style="top:0em;">(</span><span class="mord"><span class="mord mathnormal">c</span><span class="msupsub"><span class="vlist-t vlist-t2"><span class="vlist-r"><span class="vlist" style="height:0.3011em;"><span style="top:-2.55em;margin-left:0em;margin-right:0.05em;"><span class="pstrut" style="height:2.7em;"></span><span class="sizing reset-size6 size3 mtight"><span class="mord mtight">1</span></span></span></span><span class="vlist-s">&#x200b;</span></span><span class="vlist-r"><span class="vlist" style="height:0.15em;"><span></span></span></span></span></span></span><span class="mspace" style="margin-right:0.2222em;"></span><span class="mbin">+</span><span class="mspace" style="margin-right:0.2222em;"></span><span class="mord"><span class="mord mathnormal">c</span><span class="msupsub"><span class="vlist-t vlist-t2"><span class="vlist-r"><span class="vlist" style="height:0.3011em;"><span style="top:-2.55em;margin-left:0em;margin-right:0.05em;"><span class="pstrut" style="height:2.7em;"></span><span class="sizing reset-size6 size3 mtight"><span class="mord mtight">2</span></span></span></span><span class="vlist-s">&#x200b;</span></span><span class="vlist-r"><span class="vlist" style="height:0.15em;"><span></span></span></span></span></span></span><span class="mclose delimcenter" style="top:0em;">)</span></span><span class="mspace" style="margin-right:0.2778em;"></span><span class="mrel">=</span><span class="mspace" style="margin-right:0.2778em;"></span></span><span class="base"><span class="strut" style="height:1em;vertical-align:-0.25em;"></span><span class="mord">Θ</span><span class="mopen">(</span><span class="mord mathnormal">n</span><span class="mclose">)</span><span class="mpunct">,</span><span class="mspace" style="margin-right:1em;"></span><span class="mspace" style="margin-right:0.1667em;"></span><span class="mord text"><span class="mord">space&#xA0;</span></span><span class="mord mathnormal" style="margin-right:0.0278em;">O</span><span class="mopen">(</span><span class="mord mathnormal" style="margin-right:0.0315em;">k</span><span class="mclose">)</span></span></span></span></span>`}
              />
            </div>

            <div className="rounded-md border border-border p-5">
              <h3 className="mb-2 text-sm font-semibold">
                Theme-Matched Scrollbars
              </h3>
              <ScrollArea className="h-36 rounded-md bg-surface-2 p-3">
                <div className="divide-y divide-border/60 pr-3 font-mono text-xs text-muted-foreground">
                  {Array.from({ length: 12 }, (_, idx) => (
                    <div key={idx} className="py-1.5">
                      Scrollable item #{idx + 1} · thumb uses --border /
                      --text-faint / --text-muted
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>
        </section>

        <Separator />

        {/* Interactive Article Blocks & Codeforces Problem Showcase */}
        <section aria-labelledby="kit-blocks" className="space-y-6">
          <div>
            <h2
              id="kit-blocks"
              className="text-xl font-semibold tracking-tight"
            >
              Article Blocks &amp; Codeforces-Style Problem Format
            </h2>
            <p className="text-sm text-muted-foreground">
              Composable section blocks (prose, code + output, compare,
              trap-fix, predict, Q&amp;A) and structured problem specs.
            </p>
          </div>

          <div className="mx-auto max-w-[var(--reading-max-width)] space-y-6">
            {KIT_SAMPLE_BLOCKS.map((block) => (
              <BlockRenderer key={block.id} block={block} />
            ))}

            <Separator />

            <div className="space-y-6">
              <ProblemHeader
                article={KIT_SAMPLE_PROBLEM}
                status={problemStatus}
                bookmarked={problemBookmarked}
                onStatusChange={setProblemStatus}
                onToggleBookmark={() => setProblemBookmarked((v) => !v)}
              />
              {KIT_SAMPLE_PROBLEM.sections.map((section, idx) => (
                <SectionRenderer
                  key={section.id}
                  section={section}
                  index={idx}
                  articleKind="problem"
                />
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
