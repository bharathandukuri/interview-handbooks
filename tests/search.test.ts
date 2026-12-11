import path from "node:path"
import { performance } from "node:perf_hooks"
import { describe, expect, it } from "vitest"
import { loadAllHandbooks } from "../plugins/handbook-content.ts"
import {
  createSearchIndex,
  getMatchRanges,
  getSearchSnippet,
  highlightSubstring,
  mergeMatchIntervals,
  searchChapters,
  searchEntries,
} from "../src/lib/search.ts"
import type { SearchEntry } from "../src/lib/types.ts"

const sampleEntries: SearchEntry[] = [
  {
    id: "demo.basics.mutability",
    title: "Mutable vs immutable: why does it matter?",
    summary: "Understand object mutability in memory",
    tags: ["data-types", "memory"],
    sectionTitles: ["Names Bind to Objects", "Mutable vs Immutable"],
    searchText:
      "An immutable object cannot change in place while lists append elements directly.",
    chapter: "basics",
    chapterTitle: "Core Foundations",
    kind: "article",
    difficulty: "easy",
    mostAsked: true,
  },
  {
    id: "demo.basics.is-vs-equals",
    title: "`is` vs `==` on lists and aliases",
    summary: "Compare identity and value equality",
    tags: ["equality", "identity", "memory"],
    sectionTitles: ["Object Identity"],
    searchText:
      "== calls __eq__ whereas is compares object identity id() references.",
    chapter: "basics",
    chapterTitle: "Core Foundations",
    kind: "article",
    difficulty: "easy",
    mostAsked: false,
  },
  {
    id: "demo.problems.two-sum",
    title: "A. Two Sum & Target Pair",
    summary: "Find two distinct indices summing to target",
    tags: ["arrays", "hash-map"],
    sectionTitles: ["Statement", "Input Format", "Constraints", "Examples"],
    searchText: "Use a complement hash map for O(n) lookup.",
    chapter: "problems",
    chapterTitle: "Coding Problems",
    kind: "problem",
    difficulty: "easy",
    mostAsked: true,
  },
]

describe("search helpers and Fuse index", () => {
  it("merges overlapping highlight intervals and splits ranges accurately", () => {
    expect(
      mergeMatchIntervals(
        [
          [2, 4],
          [3, 6],
          [7, 8],
          [12, 99],
        ],
        15
      )
    ).toEqual([
      [2, 8],
      [12, 14],
    ])

    expect(getMatchRanges("Core Foundations", [[0, 3]])).toEqual([
      { text: "Core", highlighted: true },
      { text: " Foundations", highlighted: false },
    ])

    expect(highlightSubstring("Coding Problems", "prob")).toEqual([
      { text: "Coding ", highlighted: false },
      { text: "Prob", highlighted: true },
      { text: "lems", highlighted: false },
    ])
  })

  it("weights title matches above body matches and matches section headings", () => {
    const { fuse } = createSearchIndex(sampleEntries)

    const immutableResults = searchEntries(fuse, sampleEntries, "immutable")
    expect(immutableResults[0]?.item.id).toBe("demo.basics.mutability")
    expect(immutableResults[0]?.titleSegments.some((s) => s.highlighted)).toBe(
      true
    )

    const inlineCodeResults = searchEntries(fuse, sampleEntries, "is vs")
    expect(inlineCodeResults[0]?.item.id).toBe("demo.basics.is-vs-equals")
    expect(
      inlineCodeResults[0]?.titleSegments.map((s) => s.text).join("")
    ).toBe("is vs == on lists and aliases")

    const sectionResults = searchEntries(fuse, sampleEntries, "Constraints")
    expect(sectionResults[0]?.item.id).toBe("demo.problems.two-sum")
    expect(sectionResults[0]?.matchedSection).not.toBeNull()
  })

  it("matches by tag and body searchText and builds highlighted snippets", () => {
    const { fuse } = createSearchIndex(sampleEntries)

    const tagResults = searchEntries(fuse, sampleEntries, "equality")
    expect(tagResults[0]?.item.id).toBe("demo.basics.is-vs-equals")
    expect(tagResults[0]?.matchedTags[0]?.tag).toBe("equality")

    const bodyResults = searchEntries(fuse, sampleEntries, "complement")
    expect(bodyResults[0]?.item.id).toBe("demo.problems.two-sum")
    expect(bodyResults[0]?.bodySnippet).not.toBeNull()
    expect(bodyResults[0]?.bodySnippet?.some((s) => s.highlighted)).toBe(true)

    const snippet = getSearchSnippet(
      "Prefix words before the important target keyword in a very long paragraph so ellipsis appears nicely at both ends of the snippet.",
      [[34, 47]],
      48
    )
    expect(snippet).not.toBeNull()
    expect(snippet?.some((s) => s.highlighted)).toBe(true)
  })

  it("filters chapters by title or description and indexes real demo content files", async () => {
    const chapters = [
      { title: "Core Foundations", description: "Mutability and references" },
      { title: "Coding Problems", description: "Codeforces-style problems" },
    ]
    const matched = searchChapters(chapters, "codeforces")
    expect(matched).toHaveLength(1)
    expect(matched[0]?.chapter.title).toBe("Coding Problems")

    const data = await loadAllHandbooks(path.resolve(process.cwd(), "content"))
    const demoEntries = data.search.demo ?? []
    expect(demoEntries.length).toBeGreaterThanOrEqual(3)

    const { fuse } = createSearchIndex(demoEntries)
    const first = demoEntries[0]
    const found = searchEntries(fuse, demoEntries, first?.title ?? "")
    expect(found.some((f) => f.item.id === first?.id)).toBe(true)
  }, 30_000)

  it("searches 500 entries well under 100ms", () => {
    const bulk: SearchEntry[] = Array.from({ length: 500 }, (_, i) => ({
      id: `hb.ch.art-${i}`,
      title: `Article ${i} about ${i % 2 === 0 ? "closures" : "concurrency"}`,
      summary: `Summary for article ${i}`,
      tags: ["demo", i % 5 === 0 ? "generators" : "typing"],
      sectionTitles: ["Overview", "Examples"],
      searchText: `Detailed body explanation #${i} covering event loops, memory layout, and hash tables.`,
      chapter: "ch",
      chapterTitle: "Core Concepts",
      kind: "article",
      difficulty: "medium",
      mostAsked: i % 10 === 0,
    }))

    const { fuse } = createSearchIndex(bulk)
    const start = performance.now()
    const results = searchEntries(fuse, bulk, "generators")
    const elapsedMs = performance.now() - start

    expect(results.length).toBeGreaterThan(0)
    expect(elapsedMs).toBeLessThan(100)
  })
})
