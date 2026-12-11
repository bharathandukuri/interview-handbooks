import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { afterEach, describe, expect, it } from "vitest"
import {
  loadAllHandbooks,
  resolveDeviconSvg,
} from "../plugins/handbook-content.ts"
import { ContentValidationError } from "../src/lib/schema.ts"

const tempDirs: string[] = []

function makeTempContent(setup: (root: string) => void): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ihb-test-"))
  tempDirs.push(dir)
  setup(dir)
  return dir
}

function writeFile(targetPath: string, content: string): void {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true })
  fs.writeFileSync(targetPath, content, "utf8")
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  }
})

describe("loadAllHandbooks on demo handbook content", () => {
  it("loads the Demo handbook with multi-section articles, blocks, problems, and zero warnings", async () => {
    const contentRoot = path.resolve(process.cwd(), "content")
    const result = await loadAllHandbooks(contentRoot)

    expect(result.handbooks).toHaveLength(1)
    expect(result.handbooks[0]?.id).toBe("demo")
    expect(result.handbooks[0]?.chapterCount).toBe(3)
    expect(result.handbooks[0]?.articleCount).toBe(7)
    expect(result.handbooks[0]?.problemCount).toBe(3)
    expect(result.warnings).toHaveLength(0)

    const bundle = result.bundles.demo
    expect(bundle).toBeDefined()
    const articles = bundle?.articles ?? []
    expect(articles).toHaveLength(7)

    const ids = new Set<string>()
    for (const article of articles) {
      expect(article.id.startsWith("demo.")).toBe(true)
      expect(ids.has(article.id)).toBe(false)
      ids.add(article.id)
      expect(article.sections.length).toBeGreaterThanOrEqual(1)
      expect(article.blockCount).toBeGreaterThanOrEqual(1)

      for (const section of article.sections) {
        expect(section.blocks.length).toBeGreaterThanOrEqual(1)
      }

      if (article.kind === "problem") {
        const roles = new Set(article.sections.map((s) => s.role))
        expect(roles.has("statement")).toBe(true)
        expect(roles.has("input")).toBe(true)
        expect(roles.has("output")).toBe(true)
        expect(roles.has("constraints")).toBe(true)
        expect(roles.has("examples")).toBe(true)
        expect(roles.has("solution")).toBe(true)

        const examplesSec = article.sections.find((s) => s.role === "examples")
        expect(examplesSec?.blocks.some((b) => b.kind === "testcase")).toBe(
          true
        )
      }
    }

    expect(result.search.demo).toHaveLength(7)
    expect(result.handbooks[0]?.iconSvg).toContain("python-original")
  }, 30_000)

  it("resolves official Devicon SVGs with graceful fallback", () => {
    expect(resolveDeviconSvg("python")).toContain("<svg")
    expect(resolveDeviconSvg("java")).toContain("<svg")
    expect(resolveDeviconSvg("sql")).toContain("<svg")
    expect(resolveDeviconSvg("nonexistent-tech-icon")).toBeUndefined()
  })
})

describe("loadAllHandbooks section & block validation", () => {
  const baseHandbook = [
    "id: sample",
    "name: Sample",
    "tagline: Sample tagline",
    "icon: code",
    "accent: '#4A90E2'",
    "accent2: '#FFD43B'",
    "version: 1",
    "chapters:",
    "  - 01-intro",
  ].join("\n")

  const baseChapter = [
    "title: Intro",
    "emoji: 🚀",
    "description: Intro chapter",
  ].join("\n")

  it("fails on missing frontmatter field with file path and field", async () => {
    const root = makeTempContent((dir) => {
      writeFile(path.join(dir, "sample/handbook.yml"), baseHandbook)
      writeFile(path.join(dir, "sample/01-intro/chapter.yml"), baseChapter)
      writeFile(
        path.join(dir, "sample/01-intro/01-bad.md"),
        `---\nkind: article\ndifficulty: easy\ntags: [core]\n---\n\n## Section\n\nHi\n`
      )
    })

    await expect(loadAllHandbooks(root)).rejects.toMatchObject({
      name: "ContentValidationError",
      field: "title",
      filePath: expect.stringContaining("01-bad.md"),
    })
  })

  it("fails on duplicate article ids after stripping numeric prefixes", async () => {
    const root = makeTempContent((dir) => {
      writeFile(path.join(dir, "sample/handbook.yml"), baseHandbook)
      writeFile(path.join(dir, "sample/01-intro/chapter.yml"), baseChapter)
      const doc = `---\ntitle: Same\ndifficulty: easy\ntags: [core]\n---\n\n## Intro\n\nHello.\n`
      writeFile(path.join(dir, "sample/01-intro/01-same.md"), doc)
      writeFile(path.join(dir, "sample/01-intro/02-same.md"), doc)
    })

    await expect(loadAllHandbooks(root)).rejects.toMatchObject({
      name: "ContentValidationError",
      field: "id",
      filePath: expect.stringContaining("02-same.md"),
    })
  })

  it("fails when related references a nonexistent article id", async () => {
    const root = makeTempContent((dir) => {
      writeFile(path.join(dir, "sample/handbook.yml"), baseHandbook)
      writeFile(path.join(dir, "sample/01-intro/chapter.yml"), baseChapter)
      writeFile(
        path.join(dir, "sample/01-intro/01-rel.md"),
        `---\ntitle: Rel\ndifficulty: easy\ntags: [core]\nrelated: [sample.intro.missing]\n---\n\n## Intro\n\nBody.\n`
      )
    })

    await expect(loadAllHandbooks(root)).rejects.toMatchObject({
      name: "ContentValidationError",
      field: "related",
      filePath: expect.stringContaining("01-rel.md"),
    })
  })

  it("fails on unsupported directives", async () => {
    const root = makeTempContent((dir) => {
      writeFile(path.join(dir, "sample/handbook.yml"), baseHandbook)
      writeFile(path.join(dir, "sample/01-intro/chapter.yml"), baseChapter)
      writeFile(
        path.join(dir, "sample/01-intro/01-dir.md"),
        `---\ntitle: Dir\ndifficulty: easy\ntags: [core]\n---\n\n## Intro\n\n:::unknown\nNope\n:::\n`
      )
    })

    await expect(loadAllHandbooks(root)).rejects.toBeInstanceOf(
      ContentValidationError
    )
  })

  it("fails when a problem article is missing required sections (Constraints/Examples/Solution)", async () => {
    const root = makeTempContent((dir) => {
      writeFile(path.join(dir, "sample/handbook.yml"), baseHandbook)
      writeFile(path.join(dir, "sample/01-intro/chapter.yml"), baseChapter)
      writeFile(
        path.join(dir, "sample/01-intro/01-prob.md"),
        `---\nkind: problem\ntitle: Incomplete Problem\ndifficulty: easy\ntags: [arrays]\n---\n\n## Statement\n\nSolve it.\n`
      )
    })

    await expect(loadAllHandbooks(root)).rejects.toMatchObject({
      name: "ContentValidationError",
      field: "sections.Constraints",
    })
  })

  it("parses multi-section articles with m blocks (prose, example, compare, trap-fix, predict, qa, diagram, math)", async () => {
    const root = makeTempContent((dir) => {
      writeFile(path.join(dir, "sample/handbook.yml"), baseHandbook)
      writeFile(path.join(dir, "sample/01-intro/chapter.yml"), baseChapter)
      writeFile(
        path.join(dir, "sample/01-intro/01-rich.md"),
        [
          "---",
          "kind: article",
          "title: Rich Article",
          "difficulty: medium",
          "tags: [demo]",
          "---",
          "",
          "## Section One",
          "",
          "Inline math $O(n \\log n)$ and block math:",
          "",
          "$$",
          "T(n) = 2T(n/2) + n",
          "$$",
          "",
          ':::example[Demo]{lang="python"}',
          "```python",
          "print(42)",
          "```",
          "```output",
          "42",
          "```",
          ":::",
          "",
          "```mermaid",
          "flowchart LR",
          "  A --> B",
          "```",
          "",
          "## Section Two",
          "",
          ':::compare{left="A" right="B"}',
          "| Dim | A | B |",
          "| --- | --- | --- |",
          "| Speed | Fast | Slow |",
          "",
          "Pick A.",
          ":::",
          "",
          ":::trap-fix[Trap]",
          "```python",
          "x = []",
          "```",
          "```python",
          "x = None",
          "```",
          "Shared list.",
          ":::",
          "",
          ':::predict[Output?]{options="1 | 2" answer="0"}',
          "```python",
          "print(1)",
          "```",
          "```output",
          "1",
          "```",
          "Prints 1.",
          ":::",
          "",
          ':::qa[Why?]{difficulty="easy"}',
          "Because.",
          ":::",
        ].join("\n")
      )
    })

    const data = await loadAllHandbooks(root)
    const article = data.bundles.sample?.articles[0]
    expect(article?.sections).toHaveLength(2)
    expect(article?.sections[0]?.blocks.map((b) => b.kind)).toEqual([
      "prose",
      "code",
      "diagram",
    ])
    expect(article?.sections[1]?.blocks.map((b) => b.kind)).toEqual([
      "compare",
      "pitfall",
      "predict",
      "qa",
    ])
  })

  it("fails with math field on malformed KaTeX syntax", async () => {
    const root = makeTempContent((dir) => {
      writeFile(path.join(dir, "sample/handbook.yml"), baseHandbook)
      writeFile(path.join(dir, "sample/01-intro/chapter.yml"), baseChapter)
      writeFile(
        path.join(dir, "sample/01-intro/01-bad-math.md"),
        `---\ntitle: Bad math\ndifficulty: easy\ntags: [math]\n---\n\n## Math\n\nBroken formula $\\frac{1$ here.\n`
      )
    })

    await expect(loadAllHandbooks(root)).rejects.toMatchObject({
      name: "ContentValidationError",
      field: "math",
      filePath: expect.stringContaining("01-bad-math.md"),
    })
  })
})
