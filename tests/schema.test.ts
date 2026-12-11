import { describe, expect, it } from "vitest"
import {
  articleFrontmatterSchema,
  chapterYmlSchema,
  estimateReadTime,
  handbookYmlSchema,
  parseNumericOrder,
  slugifyHeading,
  stripNumericPrefix,
} from "../src/lib/schema.ts"

describe("handbook and chapter schemas", () => {
  it("validates a valid handbook.yml", () => {
    const parsed = handbookYmlSchema.parse({
      id: "demo",
      name: "Demo Handbook",
      tagline: "Structured articles and coding problems",
      icon: "python",
      accent: "#4A90E2",
      accent2: "#FFD43B",
      version: 1,
      chapters: ["01-foundations", "02-coding-problems"],
    })
    expect(parsed.id).toBe("demo")
  })

  it("rejects invalid hex accent and uppercase id in handbook.yml", () => {
    const res = handbookYmlSchema.safeParse({
      id: "Demo_1",
      name: "Demo",
      tagline: "Tagline",
      icon: "python",
      accent: "blue",
      accent2: "#FFD43B",
      version: 1,
      chapters: ["01-foundations"],
    })
    expect(res.success).toBe(false)
  })

  it("validates chapter.yml with icon or emoji and rejects empty/missing both", () => {
    expect(
      chapterYmlSchema.safeParse({
        title: "Foundations",
        icon: "blocks",
        description: "Core topics",
      }).success
    ).toBe(true)

    expect(
      chapterYmlSchema.safeParse({
        title: "Foundations",
        emoji: "🧱",
        description: "Core topics",
      }).success
    ).toBe(true)

    expect(
      chapterYmlSchema.safeParse({
        title: "Foundations",
        emoji: "",
        description: "Core topics",
      }).success
    ).toBe(false)

    expect(
      chapterYmlSchema.safeParse({
        title: "Foundations",
        description: "Core topics",
      }).success
    ).toBe(false)
  })
})

describe("articleFrontmatterSchema", () => {
  it("validates article and problem frontmatter variants", () => {
    const base = {
      title: "Sample Article",
      difficulty: "medium",
      tags: ["core"],
    }

    const defaultArticle = articleFrontmatterSchema.parse(base)
    expect(defaultArticle.kind).toBe("article")
    expect(defaultArticle.mostAsked).toBe(false)

    const problem = articleFrontmatterSchema.parse({
      ...base,
      kind: "problem",
      problem: {
        code: "A",
        timeLimit: "1.0 second",
        memoryLimit: "256 megabytes",
        inputSource: "standard input",
        outputSource: "standard output",
        approach: "Hash map",
        complexity: { time: "O(n)", space: "O(n)" },
      },
    })
    expect(problem.kind).toBe("problem")
    expect(problem.problem?.timeLimit).toBe("1.0 second")
  })

  it("rejects invalid difficulty and missing tags", () => {
    const badDiff = articleFrontmatterSchema.safeParse({
      kind: "article",
      title: "Bad",
      difficulty: "extreme",
      tags: ["basics"],
    })
    expect(badDiff.success).toBe(false)

    const emptyTags = articleFrontmatterSchema.safeParse({
      kind: "article",
      title: "Empty",
      difficulty: "easy",
      tags: [],
    })
    expect(emptyTags.success).toBe(false)
  })
})

describe("id, slug, and readTime helpers", () => {
  it("strips numeric prefixes and extensions consistently", () => {
    expect(stripNumericPrefix("01-foundations")).toBe("foundations")
    expect(stripNumericPrefix("02-complexity-and-big-o.md")).toBe(
      "complexity-and-big-o"
    )
    expect(parseNumericOrder("04-internals", 1)).toBe(4)
    expect(parseNumericOrder("internals", 9)).toBe(9)
  })

  it("slugifies section headings cleanly", () => {
    expect(slugifyHeading("Mutable vs `immutable` & Pitfalls")).toBe(
      "mutable-vs-immutable-pitfalls"
    )
    expect(slugifyHeading("Input Format")).toBe("input-format")
  })

  it("estimates readTime with minimum of 1 minute", () => {
    expect(estimateReadTime("short text")).toBe(1)
    expect(estimateReadTime("word ".repeat(350))).toBe(2)
  })
})
