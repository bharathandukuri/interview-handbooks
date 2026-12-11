import { Flame, RotateCcw, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { ArticleFilterSearch } from "@/lib/search-params"
import type { Difficulty } from "@/lib/types"
import { cn } from "@/lib/utils"

interface FilterBarProps {
  filters: ArticleFilterSearch
  availableTags: string[]
  totalCount: number
  visibleCount: number
  onChange: (next: ArticleFilterSearch) => void
}

const DIFFICULTIES: Array<{ value: Difficulty; label: string }> = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
]

export function cleanSearchParams(
  next: ArticleFilterSearch
): ArticleFilterSearch {
  return {
    difficulty: next.difficulty,
    kind: next.kind && next.kind !== "all" ? next.kind : undefined,
    tag: next.tag || undefined,
    status: next.status && next.status !== "all" ? next.status : undefined,
    mostAsked: next.mostAsked ? true : undefined,
    sort: next.sort && next.sort !== "order" ? next.sort : undefined,
  }
}

export function FilterBar({
  filters,
  availableTags,
  totalCount,
  visibleCount,
  onChange,
}: FilterBarProps) {
  const selectedTags = filters.tag
    ? filters.tag
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : []

  const activeStatus = filters.status ?? "all"
  const activeKind = filters.kind ?? "all"
  const activeSort = filters.sort ?? "order"

  const secondaryFilterCount =
    (filters.mostAsked ? 1 : 0) +
    (activeStatus !== "all" ? 1 : 0) +
    (activeKind !== "all" ? 1 : 0) +
    selectedTags.length +
    (activeSort !== "order" ? 1 : 0)

  const hasActiveFilters =
    Boolean(filters.difficulty) || secondaryFilterCount > 0

  const handleToggleTag = (tag: string, checked: boolean) => {
    const nextSet = new Set(selectedTags)
    if (checked) {
      nextSet.add(tag)
    } else {
      nextSet.delete(tag)
    }
    const serialized = Array.from(nextSet).join(",")
    onChange(
      cleanSearchParams({
        ...filters,
        tag: serialized.length > 0 ? serialized : undefined,
      })
    )
  }

  return (
    <div
      data-slot="filter-bar"
      className="flex flex-wrap items-center justify-between gap-2.5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          spacing={0}
          aria-label="Filter by difficulty"
          value={filters.difficulty ?? ""}
          onValueChange={(value) =>
            onChange(
              cleanSearchParams({
                ...filters,
                difficulty: value ? (value as Difficulty) : undefined,
              })
            )
          }
        >
          {DIFFICULTIES.map((item) => (
            <ToggleGroupItem
              key={item.value}
              value={item.value}
              className="px-2.5 text-xs data-[state=on]:bg-muted data-[state=on]:text-foreground"
            >
              {item.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant={secondaryFilterCount > 0 ? "secondary" : "outline"}
              size="sm"
              className={cn(
                "h-7 gap-1.5 px-2.5 text-xs",
                secondaryFilterCount > 0 &&
                  "border-transparent bg-muted text-foreground"
              )}
            >
              <SlidersHorizontal
                className="size-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              <span>
                {secondaryFilterCount > 0
                  ? `Filters (${secondaryFilterCount})`
                  : "Filters"}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuCheckboxItem
              checked={Boolean(filters.mostAsked)}
              onCheckedChange={(checked) =>
                onChange(
                  cleanSearchParams({
                    ...filters,
                    mostAsked: checked === true ? true : undefined,
                  })
                )
              }
            >
              <Flame
                className="size-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              <span>Most asked</span>
            </DropdownMenuCheckboxItem>

            <DropdownMenuSeparator />
            <DropdownMenuLabel>Status</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={activeStatus}
              onValueChange={(value) =>
                onChange(
                  cleanSearchParams({
                    ...filters,
                    status: value as ArticleFilterSearch["status"],
                  })
                )
              }
            >
              <DropdownMenuRadioItem value="all">All</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="untouched">
                Untouched
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="revisit">
                Revisit
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="completed">
                Completed
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>

            <DropdownMenuSeparator />
            <DropdownMenuLabel>Type</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={activeKind}
              onValueChange={(value) =>
                onChange(
                  cleanSearchParams({
                    ...filters,
                    kind: value as ArticleFilterSearch["kind"],
                  })
                )
              }
            >
              <DropdownMenuRadioItem value="all">All</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="article">
                Articles
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="problem">
                Problems
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>

            {availableTags.length > 0 && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Topic</DropdownMenuLabel>
                {availableTags.map((tag) => (
                  <DropdownMenuCheckboxItem
                    key={tag}
                    checked={selectedTags.includes(tag)}
                    onCheckedChange={(checked) =>
                      handleToggleTag(tag, checked === true)
                    }
                  >
                    <span className="text-xs">{tag}</span>
                  </DropdownMenuCheckboxItem>
                ))}
              </>
            )}

            <DropdownMenuSeparator />
            <DropdownMenuLabel>Sort</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={activeSort}
              onValueChange={(value) =>
                onChange(
                  cleanSearchParams({
                    ...filters,
                    sort: value as ArticleFilterSearch["sort"],
                  })
                )
              }
            >
              <DropdownMenuRadioItem value="order">
                Curriculum order
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="difficulty">
                Difficulty
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="alpha">
                Title (A–Z)
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onChange({})}
            className="gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>Reset</span>
          </Button>
        )}
      </div>

      <span className="font-mono text-xs text-muted-foreground tabular-nums">
        {visibleCount}/{totalCount}
      </span>
    </div>
  )
}
