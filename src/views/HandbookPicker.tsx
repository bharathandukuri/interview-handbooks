import { Link } from "@tanstack/react-router"
import { ArrowRight, Layers } from "lucide-react"
import { ThemeToggle } from "@/components/features/ThemeToggle"
import { HandbookIcon } from "@/components/ui/handbook-icon"
import { getHandbooksMeta, loadHandbookBundle } from "@/lib/content"

export function HandbookPicker() {
  const handbooks = getHandbooksMeta()

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-6">
          <div className="flex items-center gap-2">
            <Layers className="size-4 text-brand" aria-hidden="true" />
            <span className="font-heading text-sm font-semibold tracking-tight">
              Interview Handbooks
            </span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        <div className="mb-8 space-y-2">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">
            Choose a handbook
          </h1>
          <p className="text-sm text-muted-foreground">
            Structured tutorials and Codeforces-style problems organized by
            chapter.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {handbooks.map((hb) => (
            <Link
              key={hb.id}
              to="/$hb"
              params={{ hb: hb.id }}
              onMouseEnter={() => {
                void loadHandbookBundle(hb.id)
              }}
              className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface p-6 transition-colors hover:border-[var(--accent-ring)]"
            >
              <div
                className="absolute inset-x-0 top-0 h-1"
                style={{
                  backgroundImage: `linear-gradient(90deg, ${hb.accent}, ${hb.accent2})`,
                }}
              />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <HandbookIcon
                    icon={hb.icon}
                    iconSvg={hb.iconSvg}
                    accent={hb.accent}
                    className="size-10 rounded-xl"
                    iconClassName="size-6"
                  />
                  <ArrowRight
                    className="size-4 text-text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <h2 className="font-heading text-xl font-semibold tracking-tight group-hover:text-brand">
                    {hb.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {hb.tagline}
                  </p>
                </div>
              </div>

              <div className="mt-6 font-mono text-xs text-text-faint">
                {hb.chapterCount} chapters · {hb.articleCount} articles
                {hb.problemCount > 0 ? ` · ${hb.problemCount} problems` : ""}
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
