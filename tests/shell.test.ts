import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const readWorkspaceFile = (relPath: string): string =>
  fs.readFileSync(path.resolve(process.cwd(), relPath), "utf8")

describe("GFG/W3Schools 3-column learning shell & sticky TOC contracts", () => {
  it("exposes sticky right-hand Table of Contents in ArticleReader and ArticleToc", () => {
    const reader = readWorkspaceFile("src/views/ArticleReader.tsx")
    const toc = readWorkspaceFile("src/components/layout/ArticleToc.tsx")

    expect(reader).toContain("data-article-reader")
    expect(reader).toContain("ArticleToc")
    expect(reader).not.toContain("lg:items-start")
    expect(toc).toContain('data-slot="article-toc"')
    expect(toc).toContain("lg:sticky lg:top-20")
    expect(toc).toContain('data-slot="mobile-toc"')
    expect(toc).toContain("IntersectionObserver")
  })

  it("includes scroll-margin-top for article sections and headings in base.css", () => {
    const baseCss = readWorkspaceFile("src/styles/base.css")
    expect(baseCss).toContain("[data-article-section]")
    expect(baseCss).toContain("scroll-margin-top: 5rem;")
  })

  it("supports Codeforces-style problem header and sample test case blocks", () => {
    const problemHeader = readWorkspaceFile(
      "src/components/article/ProblemHeader.tsx"
    )
    const problemBlocks = readWorkspaceFile(
      "src/components/article/ProblemBlocks.tsx"
    )

    expect(problemHeader).toContain("formatTimeLimit")
    expect(problemHeader).toContain("formatMemoryLimit")
    expect(problemHeader).toContain("formatIoSource")
    expect(problemBlocks).toContain('data-slot="testcase-block"')
    expect(problemBlocks).toContain('data-slot="constraints-block"')
    expect(problemBlocks).toContain('data-slot="hints-block"')
    expect(problemBlocks).toContain('data-slot="solution-block"')
  })
})
