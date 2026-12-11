import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const readWorkspaceFile = (relPath: string): string =>
  fs.readFileSync(path.resolve(process.cwd(), relPath), "utf8")

describe("theme-matched scrollbars and KaTeX CSS tokens", () => {
  it("styles global and WebKit scrollbars exclusively with theme tokens", () => {
    const baseCss = readWorkspaceFile("src/styles/base.css")

    expect(baseCss).toContain("scrollbar-width: thin;")
    expect(baseCss).toContain("scrollbar-color: var(--border) transparent;")
    expect(baseCss).toContain("::-webkit-scrollbar-thumb")
    expect(baseCss).toContain("background-color: var(--border);")
    expect(baseCss).toContain("background-color: var(--text-faint);")
    expect(baseCss).toContain("background-color: var(--text-muted);")
    expect(baseCss).toContain('@import "katex/dist/katex.min.css";')
  })

  it("uses theme tokens on Radix ScrollArea scrollbar thumb", () => {
    const scrollArea = readWorkspaceFile("src/components/ui/scroll-area.tsx")

    expect(scrollArea).toContain("bg-border")
    expect(scrollArea).toContain("hover:bg-text-faint")
    expect(scrollArea).toContain("active:bg-text-muted")
  })

  it("themes KaTeX inline and block display styles without borders or fills", () => {
    const proseCss = readWorkspaceFile("src/styles/prose.css")
    const displayMatch = proseCss.match(/\.katex-display\s*\{([^}]*)\}/)

    expect(proseCss).toContain(".katex {")
    expect(proseCss).toContain("color: var(--text);")
    expect(displayMatch).not.toBeNull()
    expect(displayMatch![1]).not.toContain("background-color:")
    expect(displayMatch![1]).not.toContain("border:")
  })

  it("defines distinct dark and light neutral palette values", () => {
    const tokensCss = readWorkspaceFile("src/styles/tokens.css")

    expect(tokensCss).toContain("color-scheme: dark;")
    expect(tokensCss).toContain("color-scheme: light;")
    expect(tokensCss).toMatch(/\.dark\s*\{[\s\S]*--border:\s*#27272c;/)
    expect(tokensCss).toMatch(/\.light\s*\{[\s\S]*--border:\s*#e4e4e7;/)
    expect(tokensCss).toMatch(/\.dark\s*\{[\s\S]*--surface-2:\s*#202024;/)
    expect(tokensCss).toMatch(/\.light\s*\{[\s\S]*--surface-2:\s*#f4f4f5;/)
  })
})
