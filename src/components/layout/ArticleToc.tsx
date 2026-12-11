import { useEffect, useMemo, useState } from "react"
import { ArrowUp, ChevronDown, ListTree } from "lucide-react"
import type { ArticleSection } from "@/lib/types"
import { cn } from "@/lib/utils"

interface FlatHeading {
  id: string
  title: string
  level: 2 | 3
  sectionIndex: number
}

export function useArticleHeadings(sections: ArticleSection[]): {
  flatHeadings: FlatHeading[]
  activeId: string
  setActiveId: (id: string) => void
  showTop: boolean
} {
  const flatHeadings = useMemo<FlatHeading[]>(() => {
    const items: FlatHeading[] = []
    sections.forEach((sec, idx) => {
      items.push({
        id: sec.id,
        title: sec.title,
        level: 2,
        sectionIndex: idx,
      })
      for (const sub of sec.subheadings) {
        items.push({
          id: sub.id,
          title: sub.title,
          level: 3,
          sectionIndex: idx,
        })
      }
    })
    return items
  }, [sections])

  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? "")
  const [showTop, setShowTop] = useState(false)

  const resolvedActiveId = flatHeadings.some((h) => h.id === activeId)
    ? activeId
    : (sections[0]?.id ?? "")

  useEffect(() => {
    if (typeof window === "undefined" || flatHeadings.length === 0) {
      return undefined
    }

    const targets = flatHeadings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null)

    if (targets.length === 0) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible.length > 0 && visible[0]?.target.id) {
          setActiveId(visible[0].target.id)
        }
      },
      {
        rootMargin: "-80px 0px -65% 0px",
        threshold: [0, 1],
      }
    )

    for (const el of targets) {
      observer.observe(el)
    }

    const onScroll = () => {
      setShowTop(window.scrollY > 420)
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      if (nearBottom && sections.length > 0) {
        const lastSection = sections[sections.length - 1]
        if (lastSection) setActiveId(lastSection.id)
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", onScroll)
    }
  }, [flatHeadings, sections])

  return {
    flatHeadings,
    activeId: resolvedActiveId,
    setActiveId,
    showTop,
  }
}

interface ArticleTocProps {
  mode: "mobile" | "desktop"
  sections: ArticleSection[]
  flatHeadings: FlatHeading[]
  activeId: string
  showTop: boolean
  onSelectHeading: (id: string) => void
}

export function ArticleToc({
  mode,
  sections,
  flatHeadings,
  activeId,
  showTop,
  onSelectHeading,
}: ArticleTocProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  if (sections.length === 0) return null

  const handleSelect = (id: string) => {
    setMobileOpen(false)
    onSelectHeading(id)
  }

  if (mode === "mobile") {
    const activeHeading = flatHeadings.find((h) => h.id === activeId)
    return (
      <div
        data-slot="mobile-toc"
        data-print-hide="true"
        className="border-y border-border/70 py-2 lg:hidden"
      >
        <button
          type="button"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 py-1 text-left text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <span className="inline-flex min-w-0 items-center gap-2">
            <ListTree
              className="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="text-foreground">On this page</span>
            {activeHeading && (
              <span className="truncate text-text-faint">
                · {activeHeading.title}
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              "size-4 shrink-0 transition-transform duration-(--duration-fast)",
              mobileOpen && "rotate-180"
            )}
            aria-hidden="true"
          />
        </button>

        {mobileOpen && (
          <nav aria-label="Article contents" className="pt-2 pb-1">
            <ul className="space-y-1 border-l border-border pl-3">
              {flatHeadings.map((item) => {
                const isActive = activeId === item.id
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={cn(
                        "block w-full py-1 text-left text-xs transition-colors",
                        item.level === 3 && "pl-3 text-[11px]",
                        isActive
                          ? "font-medium text-brand"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span className="truncate">{item.title}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}
      </div>
    )
  }

  return (
    <aside
      data-slot="article-toc"
      data-print-hide="true"
      aria-label="Table of contents"
      className="hidden lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto"
    >
      <div className="space-y-3 pr-1">
        <div className="text-[11px] font-semibold tracking-wider text-text-faint uppercase">
          On this page
        </div>

        <nav aria-label="Article sections">
          <ul className="space-y-1 border-l border-border">
            {flatHeadings.map((item) => {
              const isActive = activeId === item.id
              return (
                <li key={item.id} className="relative">
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "-ml-px block w-full border-l-2 py-1 text-left leading-snug transition-colors duration-(--duration-fast)",
                      item.level === 2 ? "pl-3 text-xs" : "pl-6 text-[11px]",
                      isActive
                        ? "border-brand font-medium text-foreground"
                        : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                    )}
                  >
                    <span className="line-clamp-2">{item.title}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-1.5 pt-2 text-[11px] text-text-faint transition-colors hover:text-foreground"
          >
            <ArrowUp className="size-3" aria-hidden="true" />
            <span>Back to top</span>
          </button>
        )}
      </div>
    </aside>
  )
}
