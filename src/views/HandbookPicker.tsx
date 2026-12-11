import { Link } from "@tanstack/react-router"
import { ArrowRight, Layers } from "lucide-react"
import { ThemeToggle } from "@/components/features/ThemeToggle"
import { getHandbooksMeta, loadHandbookBundle } from "@/lib/content"

export function HandbookPicker() {
  const handbooks = getHandbooksMeta()

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-6">
          <div className="flex items-center gap-2">
            <Layers
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="font-heading text-sm font-semibold tracking-tight">
              Interview Handbooks
            </span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        <div className="mb-8 space-y-2">
          <h1 className="font-heading text-[length:var(--text-page-title)] font-semibold tracking-tight">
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
              className="group flex flex-col justify-between gap-5 rounded-md border border-border p-5 transition-colors hover:border-foreground/35"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
                    {hb.name}
                  </h2>
                  <ArrowRight
                    className="size-4 shrink-0 text-text-faint transition-colors group-hover:text-foreground"
                    aria-hidden="true"
                  />
                </div>
                <p className="line-clamp-1 text-sm text-muted-foreground">
                  {hb.tagline}
                </p>
              </div>

              <div className="font-mono text-xs text-text-faint">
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
