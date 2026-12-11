import { describe, expect, it } from "vitest"
import { articleFilterSearchSchema } from "../src/lib/search-params.ts"
import {
  filterArticles,
  getAdjacentArticles,
  getArticlesForChapter,
  getChapterTags,
  getNextUnseenArticle,
  getOrderedArticles,
  getProgressCounts,
  getRelatedArticlesInfo,
} from "../src/lib/selectors.ts"
import type { HandbookBundle } from "../src/lib/types.ts"
import { splitInlineCode, stripInlineCode } from "../src/lib/text.ts"
import { formatHotkeyLabel, getShortcutGroups } from "../src/lib/keyboard.ts"

const mockBundle: HandbookBundle = {
  handbook: {
    id: "demo",
    name: "Demo",
    tagline: "Test",
    icon: "python",
    accent: "#4a90e2",
    accent2: "#ffd43b",
    version: 1,
    chapterCount: 2,
    articleCount: 3,
    problemCount: 1,
    chapters: [
      {
        slug: "basics",
        dirName: "01-basics",
        order: 1,
        title: "Basics",
        emoji: "🧱",
        description: "Basics chapter",
        articleCount: 2,
        problemCount: 0,
      },
      {
        slug: "problems",
        dirName: "02-problems",
        order: 2,
        title: "Problems",
        emoji: "💻",
        description: "Problems chapter",
        articleCount: 1,
        problemCount: 1,
      },
    ],
  },
  articles: [
    {
      id: "demo.problems.two-sum",
      handbook: "demo",
      chapter: "problems",
      order: 1,
      kind: "problem",
      title: "A. Two Sum",
      summary: "Find pair indices",
      difficulty: "easy",
      tags: ["arrays", "hash-map"],
      mostAsked: false,
      readTime: 4,
      sectionCount: 1,
      blockCount: 1,
      related: ["demo.basics.mutability"],
      revision: [],
      sections: [
        {
          id: "statement",
          title: "Statement",
          order: 1,
          role: "statement",
          subheadings: [],
          blocks: [{ id: "b1", kind: "prose", html: "<p>Solve</p>" }],
        },
      ],
      searchText: "two sum hash map",
    },
    {
      id: "demo.basics.equals",
      handbook: "demo",
      chapter: "basics",
      order: 2,
      kind: "article",
      title: "is vs ==",
      summary: "Identity vs value",
      difficulty: "medium",
      tags: ["memory", "operators"],
      mostAsked: true,
      readTime: 2,
      sectionCount: 1,
      blockCount: 1,
      related: [],
      revision: [],
      sections: [
        {
          id: "overview",
          title: "Overview",
          order: 1,
          role: "standard",
          subheadings: [],
          blocks: [{ id: "b2", kind: "prose", html: "<p>Compare</p>" }],
        },
      ],
      searchText: "is vs equals",
    },
    {
      id: "demo.basics.mutability",
      handbook: "demo",
      chapter: "basics",
      order: 1,
      kind: "article",
      title: "Mutable vs immutable",
      summary: "Object mutability",
      difficulty: "hard",
      tags: ["memory", "data-types"],
      mostAsked: true,
      readTime: 3,
      sectionCount: 1,
      blockCount: 1,
      related: ["demo.basics.equals"],
      revision: ["Strings are immutable"],
      sections: [
        {
          id: "overview",
          title: "Overview",
          order: 1,
          role: "standard",
          subheadings: [],
          blocks: [{ id: "b3", kind: "prose", html: "<p>Yes</p>" }],
        },
      ],
      searchText: "mutable immutable",
    },
  ],
}

describe("articleFilterSearchSchema", () => {
  it("validates query params and normalizes mostAsked=1", () => {
    const parsed = articleFilterSearchSchema.parse({
      difficulty: "hard",
      kind: "problem",
      tag: "memory",
      status: "revisit",
      mostAsked: 1,
      sort: "alpha",
    })
    expect(parsed).toEqual({
      difficulty: "hard",
      kind: "problem",
      tag: "memory",
      status: "revisit",
      mostAsked: true,
      sort: "alpha",
    })
  })

  it("drops invalid filter values cleanly via catch", () => {
    const parsed = articleFilterSearchSchema.parse({
      difficulty: "impossible",
      kind: "unknown-kind",
      status: "bogus",
      mostAsked: "0",
      sort: "random",
    })
    expect(parsed).toEqual({
      difficulty: undefined,
      kind: undefined,
      tag: undefined,
      status: undefined,
      mostAsked: undefined,
      sort: undefined,
    })
  })
})

describe("handbook article selectors", () => {
  it("orders chapters and articles deterministically and resolves prev/next", () => {
    const basicsArticles = getArticlesForChapter(mockBundle, "basics")
    expect(basicsArticles.map((a) => a.id)).toEqual([
      "demo.basics.mutability",
      "demo.basics.equals",
    ])

    const ordered = getOrderedArticles(mockBundle)
    expect(ordered.map((a) => a.id)).toEqual([
      "demo.basics.mutability",
      "demo.basics.equals",
      "demo.problems.two-sum",
    ])

    expect(getAdjacentArticles(mockBundle, "demo.basics.equals")).toMatchObject(
      {
        prev: { id: "demo.basics.mutability" },
        next: { id: "demo.problems.two-sum" },
      }
    )
  })

  it("computes progress counts, related article titles, and combined filters", () => {
    const statusMap = {
      "demo.basics.mutability": "completed" as const,
      "demo.basics.equals": "revisit" as const,
    }

    expect(getProgressCounts(mockBundle.articles, statusMap)).toEqual({
      total: 3,
      completed: 1,
      revisit: 1,
      untouched: 1,
      percent: 33,
    })

    expect(
      getRelatedArticlesInfo(mockBundle.articles[2], mockBundle.articles)
    ).toEqual([
      { id: "demo.basics.equals", title: "is vs ==", kind: "article" },
    ])

    const filtered = filterArticles(
      getOrderedArticles(mockBundle),
      { tag: "memory", mostAsked: true, status: "revisit" },
      statusMap
    )
    expect(filtered.map((a) => a.id)).toEqual(["demo.basics.equals"])

    const problemOnly = filterArticles(
      getOrderedArticles(mockBundle),
      { kind: "problem" },
      statusMap
    )
    expect(problemOnly.map((a) => a.id)).toEqual(["demo.problems.two-sum"])
  })

  it("finds next unseen article skipping completed articles and extracts sorted chapter tags", () => {
    expect(getChapterTags(mockBundle.articles)).toEqual([
      "arrays",
      "data-types",
      "hash-map",
      "memory",
      "operators",
    ])

    const statusSkipMiddle = {
      "demo.basics.equals": "completed" as const,
    }
    expect(
      getNextUnseenArticle(
        mockBundle,
        "demo.basics.mutability",
        statusSkipMiddle
      )?.id
    ).toBe("demo.problems.two-sum")

    const statusAllOthersCompleted = {
      "demo.basics.equals": "completed" as const,
      "demo.problems.two-sum": "completed" as const,
    }
    expect(
      getNextUnseenArticle(
        mockBundle,
        "demo.basics.mutability",
        statusAllOthersCompleted
      )
    ).toBeNull()
  })
})

describe("inline code title formatting", () => {
  it("strips markdown backticks cleanly for plain text labels", () => {
    expect(stripInlineCode("`is` vs `==` on lists")).toBe("is vs == on lists")
    expect(stripInlineCode("No code here")).toBe("No code here")
  })

  it("splits markdown inline code spans without losing surrounding text", () => {
    expect(splitInlineCode("`*args` and `**kwargs`")).toEqual([
      { text: "*args", isCode: true },
      { text: " and ", isCode: false },
      { text: "**kwargs", isCode: true },
    ])
  })
})

describe("keyboard shortcut labels", () => {
  it("renders readable labels for Space, ArrowLeft, ArrowRight, Shift+/, and Mod+K", () => {
    expect(formatHotkeyLabel("Space", () => " ")).toBe("Space")
    expect(formatHotkeyLabel("ArrowLeft", () => "Left")).toBe("←")
    expect(formatHotkeyLabel("ArrowRight", () => "Right")).toBe("→")
    expect(formatHotkeyLabel("Shift+/", () => "Shift+/")).toBe("?")
    expect(formatHotkeyLabel("Mod+K", () => "Ctrl+K")).toBe("Ctrl+K")
  })

  it("builds grouped shortcuts including Global & navigation and Article reader actions", () => {
    const groups = getShortcutGroups()
    expect(groups.map((g) => g.id)).toEqual(["global", "article"])
    expect(groups[0]?.items.map((i) => i.id)).toContain("shortcuts.open")
    expect(groups[1]?.items.map((i) => i.id)).toEqual(
      expect.arrayContaining([
        "article.complete",
        "article.revisit",
        "article.prev",
        "article.next",
        "article.back",
      ])
    )
  })
})
