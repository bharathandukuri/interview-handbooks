import { Fragment } from "react"
import { useFormatForDisplay } from "@tanstack/react-hotkeys"
import { Link } from "@tanstack/react-router"
import { Keyboard, Search } from "lucide-react"
import { useCommandPalette, useShortcutsDialog } from "@/app/providers"
import { ThemeToggle } from "@/components/features/ThemeToggle"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { ChapterIcon } from "@/components/ui/chapter-icon"
import { Kbd } from "@/components/ui/kbd"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { appHotkeys, formatHotkeyLabel } from "@/lib/keyboard"
import { stripInlineCode } from "@/lib/text"
import type { Article, ChapterMeta, HandbookBundle } from "@/lib/types"

interface TopBarProps {
  bundle: HandbookBundle
  activeChapter?: ChapterMeta
  activeArticle?: Article
  sectionLabel?: string
}

export function TopBar({
  bundle,
  activeChapter,
  activeArticle,
  sectionLabel,
}: TopBarProps) {
  const { openPalette } = useCommandPalette()
  const { openShortcuts } = useShortcutsDialog()
  const formatForDisplay = useFormatForDisplay()
  const { handbook } = bundle

  const isRootHome = !activeChapter && !activeArticle && !sectionLabel
  const shortcutLabel = formatHotkeyLabel(
    appHotkeys["palette.open"].hotkey ?? "Mod+K",
    formatForDisplay
  )
  const shortcutsDialogLabel = formatHotkeyLabel(
    appHotkeys["shortcuts.open"].hotkey ?? "Shift+/",
    formatForDisplay
  )

  return (
    <header
      data-slot="topbar"
      className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-background/85 px-3 backdrop-blur-md sm:gap-3 sm:px-6"
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <SidebarTrigger aria-label="Toggle navigation sidebar" />
        <Separator orientation="vertical" className="h-4 shrink-0" />

        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="flex-nowrap overflow-hidden">
            <BreadcrumbItem
              className={
                activeArticle ? "hidden sm:inline-flex" : "inline-flex"
              }
            >
              {isRootHome ? (
                <BreadcrumbPage className="truncate font-heading font-medium">
                  {handbook.name}
                </BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild>
                  <Link
                    to="/$hb"
                    params={{ hb: handbook.id }}
                    className="truncate"
                  >
                    {handbook.name}
                  </Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>

            {sectionLabel && (
              <Fragment>
                <BreadcrumbSeparator />
                <BreadcrumbItem className="min-w-0">
                  <BreadcrumbPage className="truncate font-medium">
                    {sectionLabel}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </Fragment>
            )}

            {activeChapter && !sectionLabel && (
              <Fragment>
                <BreadcrumbSeparator
                  className={
                    activeArticle ? "hidden sm:inline-flex" : undefined
                  }
                />
                <BreadcrumbItem className="min-w-0">
                  {activeArticle ? (
                    <BreadcrumbLink asChild>
                      <Link
                        to="/$hb/c/$chapter"
                        params={{
                          hb: handbook.id,
                          chapter: activeChapter.slug,
                        }}
                        className="inline-flex max-w-[120px] items-center gap-1.5 truncate sm:max-w-[180px]"
                      >
                        <ChapterIcon
                          icon={activeChapter.icon}
                          emoji={activeChapter.emoji}
                          className="size-3.5 text-muted-foreground"
                        />
                        <span className="truncate">{activeChapter.title}</span>
                      </Link>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage className="inline-flex items-center gap-1.5 truncate font-medium">
                      <ChapterIcon
                        icon={activeChapter.icon}
                        emoji={activeChapter.emoji}
                        className="size-3.5 text-brand"
                      />
                      <span className="truncate">{activeChapter.title}</span>
                    </BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </Fragment>
            )}

            {activeArticle && (
              <Fragment>
                <BreadcrumbSeparator />
                <BreadcrumbItem className="min-w-0">
                  <BreadcrumbPage className="max-w-[145px] truncate font-medium sm:max-w-[260px] lg:max-w-[360px]">
                    {stripInlineCode(activeArticle.title)}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </Fragment>
            )}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={openPalette}
          aria-label={`Open search (${shortcutLabel})`}
          className="h-8 w-8 justify-center bg-surface-2 px-0 text-muted-foreground hover:border-[var(--accent-ring)] hover:text-foreground sm:h-9 sm:w-48 sm:justify-between sm:px-3 lg:w-60"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="size-3.5" aria-hidden="true" />
            <span className="hidden text-xs sm:inline">Search...</span>
          </span>
          <Kbd className="hidden sm:inline-flex">{shortcutLabel}</Kbd>
        </Button>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openShortcuts}
              aria-label={`Keyboard shortcuts (${shortcutsDialogLabel})`}
              className="h-8 w-8 justify-center bg-surface-2 px-0 text-muted-foreground hover:border-[var(--accent-ring)] hover:text-foreground sm:h-9 sm:w-9"
            >
              <Keyboard className="size-4" aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="flex items-center gap-1.5">
            <span>Keyboard shortcuts</span>
            <Kbd>{shortcutsDialogLabel}</Kbd>
          </TooltipContent>
        </Tooltip>

        <ThemeToggle />
      </div>
    </header>
  )
}
