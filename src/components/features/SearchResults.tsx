import { Code2, FileText } from "lucide-react"
import { HighlightedText } from "@/components/features/HighlightedText"
import { CommandGroup, CommandItem } from "@/components/ui/command"
import { DifficultyBadge } from "@/components/ui/difficulty-badge"
import type { SearchMatchResult } from "@/lib/search"
import type { ArticleKind, SearchEntry } from "@/lib/types"

export type SearchArticleEntry = SearchEntry & {
  handbookId: string
  handbookName: string
}

interface SearchResultsProps {
  results: SearchMatchResult<SearchArticleEntry>[]
  onSelect: (entry: SearchArticleEntry) => void
  mode?: "command" | "list"
  heading?: string
}

const ARTICLE_KIND_ICONS: Record<ArticleKind, typeof FileText> = {
  article: FileText,
  problem: Code2,
}

function ResultRowBody({
  result,
}: {
  result: SearchMatchResult<SearchArticleEntry>
}) {
  const {
    item: article,
    titleSegments,
    chapterSegments,
    matchedSection,
    bodySnippet,
  } = result
  const Icon = ARTICLE_KIND_ICONS[article.kind]

  return (
    <>
      <Icon
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex items-center gap-2">
          <HighlightedText
            segments={titleSegments}
            className="min-w-0 flex-1 truncate"
          />
          <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">
            <HighlightedText segments={chapterSegments} />
          </span>
          <DifficultyBadge difficulty={article.difficulty} />
        </div>

        {(matchedSection || bodySnippet) && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            {matchedSection && (
              <span>
                <HighlightedText segments={matchedSection} />
              </span>
            )}
            {matchedSection && bodySnippet && <span>·</span>}
            {bodySnippet && (
              <span className="min-w-0 truncate text-[11px]">
                <HighlightedText segments={bodySnippet} />
              </span>
            )}
          </div>
        )}
      </div>
    </>
  )
}

/**
 * Reusable search results list supporting both cmdk palette items and standalone lists.
 */
export function SearchResults({
  results,
  onSelect,
  mode = "command",
  heading = "Articles",
}: SearchResultsProps) {
  if (results.length === 0) return null

  if (mode === "list") {
    return (
      <div className="space-y-1" role="list" aria-label={heading}>
        {results.map((result) => (
          <button
            key={result.item.id}
            type="button"
            onClick={() => onSelect(result.item)}
            className="flex w-full items-start gap-2.5 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-muted"
          >
            <ResultRowBody result={result} />
          </button>
        ))}
      </div>
    )
  }

  return (
    <CommandGroup heading={heading}>
      {results.map((result) => (
        <CommandItem
          key={result.item.id}
          value={result.item.id}
          onSelect={() => onSelect(result.item)}
          className="items-start py-2"
        >
          <ResultRowBody result={result} />
        </CommandItem>
      ))}
    </CommandGroup>
  )
}
