import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { load as loadYaml } from "js-yaml"
import rehypeKatex from "rehype-katex"
import rehypeStringify from "rehype-stringify"
import remarkDirective from "remark-directive"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { createHighlighter, type Highlighter } from "shiki"
import { unified } from "unified"
import type { DevEnvironment, EnvironmentModuleNode, Plugin } from "vite"
import {
  ALLOWED_DIRECTIVES,
  BLOCK_DIRECTIVES,
  CALLOUT_DIRECTIVES,
  ContentValidationError,
  articleFrontmatterSchema,
  chapterYmlSchema,
  difficultySchema,
  estimateReadTime,
  formatZodValidationError,
  handbookYmlSchema,
  parseNumericOrder,
  slugifyHeading,
  stripNumericPrefix,
} from "../src/lib/schema.ts"
import type {
  Article,
  ArticleBlock,
  ArticleKind,
  ArticleSection,
  ArticleSubheading,
  ChapterMeta,
  ContentWarning,
  Difficulty,
  DirectiveVariant,
  HandbookBundle,
  HandbookMeta,
  LoadedHandbookData,
  ProblemMeta,
  SearchEntry,
  SectionRole,
} from "../src/lib/types.ts"

interface MdastNode {
  type: string
  depth?: number
  name?: string
  lang?: string | null
  meta?: string | null
  value?: string
  attributes?: Record<string, string | null | undefined>
  children?: MdastNode[]
  data?: Record<string, unknown>
}

interface HastNode {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

const VIRTUAL_HANDBOOKS = "virtual:handbooks"
const VIRTUAL_LOADERS = "virtual:handbook-loaders"
const VIRTUAL_HANDBOOK_PREFIX = "virtual:handbook/"
const VIRTUAL_SEARCH_PREFIX = "virtual:search/"
const RESOLVED_PREFIX = "\0"

const INITIAL_LANGS = [
  "python",
  "text",
  "plaintext",
  "bash",
  "sh",
  "json",
  "yaml",
  "sql",
  "java",
  "javascript",
  "typescript",
  "cpp",
  "c",
  "diff",
] as const

const CALLOUT_SET = new Set<string>(CALLOUT_DIRECTIVES)
const BLOCK_DIRECTIVE_SET = new Set<string>(BLOCK_DIRECTIVES)
const ALLOWED_DIRECTIVE_SET = new Set<string>(ALLOWED_DIRECTIVES)

let highlighterPromise: Promise<Highlighter> | null = null

export async function getShikiHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ["github-dark", "github-light"],
      langs: [...INITIAL_LANGS],
    })
  }
  return highlighterPromise
}

function getNodeText(node: MdastNode): string {
  if (typeof node.value === "string") return node.value
  if (!Array.isArray(node.children)) return ""
  return node.children.map(getNodeText).join(" ").replace(/\s+/g, " ").trim()
}

function getHastText(node: HastNode): string {
  if (typeof node.value === "string") return node.value
  if (!Array.isArray(node.children)) return ""
  return node.children.map(getHastText).join("")
}

function collectSearchText(nodes: MdastNode[]): string {
  const parts: string[] = []
  const walk = (node: MdastNode): void => {
    if (
      (node.type === "text" ||
        node.type === "inlineCode" ||
        node.type === "code" ||
        node.type === "inlineMath" ||
        node.type === "math") &&
      typeof node.value === "string"
    ) {
      parts.push(node.value)
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        walk(child)
      }
    }
  }
  for (const node of nodes) {
    walk(node)
  }
  return parts.join(" ").replace(/\s+/g, " ").trim()
}

function parseCodeMetaTitle(meta?: string | null): string | undefined {
  if (!meta) return undefined
  const match = /\btitle\s*=\s*(?:"([^"]*)"|'([^']*)'|(\S+))/.exec(meta)
  const raw = match?.[1] ?? match?.[2] ?? match?.[3]
  return raw ? raw.trim() || undefined : undefined
}

function extractDirectiveLabel(node: MdastNode): {
  label: string | undefined
  bodyChildren: MdastNode[]
} {
  const children = node.children ?? []
  let label: string | undefined
  const bodyChildren: MdastNode[] = []

  for (const child of children) {
    if (child.data?.directiveLabel === true && label === undefined) {
      label = getNodeText(child)
    } else {
      bodyChildren.push(child)
    }
  }

  return { label, bodyChildren }
}

function validateTreeDirectivesAndCode(
  root: MdastNode,
  filePath: string,
  warnings: ContentWarning[]
): void {
  const visit = (node: MdastNode): void => {
    if (
      node.type === "code" &&
      typeof node.value === "string" &&
      node.lang !== "mermaid"
    ) {
      const lineCount = node.value.split(/\r?\n/).length
      if (lineCount > 120) {
        warnings.push({
          filePath,
          field: "code",
          message: `code snippet has ${lineCount} lines (recommended <= 120 lines)`,
        })
      }
    }

    if (node.type === "containerDirective") {
      const name = node.name ?? ""
      if (!ALLOWED_DIRECTIVE_SET.has(name)) {
        throw new ContentValidationError(
          filePath,
          "directive",
          `unsupported directive ":::${name}". Allowed: ${ALLOWED_DIRECTIVES.join(", ")}`
        )
      }

      if (CALLOUT_SET.has(name)) {
        const { label, bodyChildren } = extractDirectiveLabel(node)
        node.children = bodyChildren
        node.data = {
          ...node.data,
          hName: "div",
          hProperties: {
            "data-callout": name,
            ...(label ? { "data-callout-title": label } : {}),
          },
        }
      }
    } else if (node.type === "textDirective") {
      const name = node.name ?? ""
      if (name !== "kbd") {
        throw new ContentValidationError(
          filePath,
          "directive",
          `unsupported inline directive ":${name}". Only :kbd[...] is supported`
        )
      }
      node.data = {
        ...node.data,
        hName: "kbd",
        hProperties: {
          "data-kbd": "",
        },
      }
    } else if (node.type === "leafDirective") {
      throw new ContentValidationError(
        filePath,
        "directive",
        `unsupported leaf directive "::${node.name ?? ""}"`
      )
    }

    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        visit(child)
      }
    }
  }

  visit(root)
}

function rehypeShikiBlocks(highlighter: Highlighter) {
  const loadedLangs = new Set(highlighter.getLoadedLanguages())

  return () => (tree: HastNode) => {
    const visitChildren = (parent: HastNode): void => {
      if (!Array.isArray(parent.children)) return
      parent.children = parent.children.map((child) => {
        if (
          child.type === "element" &&
          child.tagName === "pre" &&
          Array.isArray(child.children) &&
          child.children.length === 1 &&
          child.children[0]?.tagName === "code"
        ) {
          const codeNode = child.children[0]
          const classNames = Array.isArray(codeNode.properties?.className)
            ? (codeNode.properties.className as unknown[]).map(String)
            : []
          if (
            classNames.includes("math-display") ||
            classNames.includes("math-inline")
          ) {
            visitChildren(child)
            return child
          }
          const langClass = classNames.find((c) => c.startsWith("language-"))
          const rawLang = langClass
            ? langClass.slice("language-".length)
            : "text"
          const rawCode = getHastText(codeNode).replace(/\n$/, "")

          if (rawLang === "mermaid") {
            return {
              type: "element",
              tagName: "div",
              properties: {
                "data-mermaid-diagram": "",
                "data-code": rawCode,
              },
              children: [{ type: "text", value: rawCode }],
            }
          }

          const safeLang = loadedLangs.has(rawLang) ? rawLang : "text"
          const lineCount =
            rawCode.length === 0 ? 0 : rawCode.split(/\r?\n/).length

          const highlighted = highlighter.codeToHast(rawCode, {
            lang: safeLang,
            themes: {
              dark: "github-dark",
              light: "github-light",
            },
            defaultColor: false,
          }) as unknown as HastNode

          return {
            type: "element",
            tagName: "div",
            properties: {
              "data-code-block": "",
              "data-lang": rawLang,
              "data-lines": String(lineCount),
            },
            children: highlighted.children ?? [],
          }
        }

        visitChildren(child)
        return child
      })
    }

    visitChildren(tree)
  }
}

function rehypeHeadingAnchors(
  sectionId: string,
  subheadings?: ArticleSubheading[],
  usedIds = new Set<string>()
) {
  return () => (tree: HastNode) => {
    const walk = (node: HastNode): void => {
      if (
        node.type === "element" &&
        (node.tagName === "h3" || node.tagName === "h4")
      ) {
        const title = getHastText(node).trim()
        if (title) {
          const base = `${sectionId}--${slugifyHeading(title)}`
          let uniqueId = base
          let suffix = 2
          while (usedIds.has(uniqueId)) {
            uniqueId = `${base}-${suffix}`
            suffix += 1
          }
          usedIds.add(uniqueId)
          node.properties = {
            ...node.properties,
            id: uniqueId,
          }
          if (node.tagName === "h3" && subheadings) {
            subheadings.push({ id: uniqueId, title })
          }
        }
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) {
          walk(child)
        }
      }
    }
    walk(tree)
  }
}

function findKatexError(node: HastNode): string | null {
  if (node.type === "element") {
    const classNames = node.properties?.className
    const classes = Array.isArray(classNames)
      ? classNames.map(String)
      : typeof classNames === "string"
        ? classNames.split(/\s+/)
        : []
    if (classes.includes("katex-error")) {
      const title = node.properties?.title
      return typeof title === "string" && title.length > 0
        ? title
        : "invalid KaTeX math expression"
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      const found = findKatexError(child)
      if (found) return found
    }
  }
  return null
}

function renderMdastNodes(
  nodes: MdastNode[],
  highlighter: Highlighter,
  filePath = "content",
  anchorOptions?: {
    sectionId: string
    subheadings?: ArticleSubheading[]
    usedIds?: Set<string>
  }
): string {
  if (nodes.length === 0) return ""
  const processor = unified()
    .use(remarkRehype)
    .use(rehypeKatex, { strict: false })
    .use(rehypeShikiBlocks(highlighter))
    .use(
      anchorOptions
        ? rehypeHeadingAnchors(
            anchorOptions.sectionId,
            anchorOptions.subheadings,
            anchorOptions.usedIds
          )
        : () => () => {}
    )
    .use(rehypeStringify)

  try {
    const hast = processor.runSync({
      type: "root",
      children: nodes,
    } as Parameters<typeof processor.runSync>[0])

    const katexError = findKatexError(hast as unknown as HastNode)
    if (katexError) {
      throw new ContentValidationError(filePath, "math", katexError)
    }

    return String(
      processor.stringify(hast as Parameters<typeof processor.stringify>[0])
    ).trim()
  } catch (err) {
    if (err instanceof ContentValidationError) throw err
    throw new ContentValidationError(
      filePath,
      "math",
      err instanceof Error ? err.message : "failed to render markdown/math"
    )
  }
}

function resolveSectionRole(title: string, kind: ArticleKind): SectionRole {
  if (kind !== "problem") return "standard"
  const norm = title.toLowerCase().replace(/\s+/g, " ").trim()
  if (
    norm === "statement" ||
    norm === "problem" ||
    norm === "problem statement"
  ) {
    return "statement"
  }
  if (norm === "input" || norm === "input format") return "input"
  if (norm === "output" || norm === "output format") return "output"
  if (norm === "constraints") return "constraints"
  if (
    norm === "example" ||
    norm === "examples" ||
    norm === "sample" ||
    norm === "samples" ||
    norm === "sample test cases"
  ) {
    return "examples"
  }
  if (
    norm === "note" ||
    norm === "notes" ||
    norm === "follow-up" ||
    norm === "follow-ups"
  ) {
    return "note"
  }
  if (norm === "hint" || norm === "hints") return "hints"
  if (norm === "solution" || norm === "editorial") return "solution"
  if (norm === "walkthrough" || norm === "complexity") return "walkthrough"
  return "standard"
}

function splitAtH3(nodes: MdastNode[]): {
  intro: MdastNode[]
  subsections: Map<string, MdastNode[]>
} {
  const intro: MdastNode[] = []
  const subsections = new Map<string, MdastNode[]>()
  let currentKey: string | null = null

  for (const node of nodes) {
    if (node.type === "heading" && node.depth === 3) {
      currentKey = getNodeText(node).toLowerCase().trim()
      if (!subsections.has(currentKey)) {
        subsections.set(currentKey, [])
      }
    } else if (currentKey !== null) {
      subsections.get(currentKey)!.push(node)
    } else {
      intro.push(node)
    }
  }

  return { intro, subsections }
}

function splitSolutionWalkthrough(nodes: MdastNode[]): {
  bodyNodes: MdastNode[]
  walkthroughNodes: MdastNode[]
} {
  const bodyNodes: MdastNode[] = []
  const walkthroughNodes: MdastNode[] = []
  let inWalkthrough = false

  for (const node of nodes) {
    if (node.type === "heading" && node.depth === 3) {
      const heading = getNodeText(node).toLowerCase().trim()
      inWalkthrough = heading === "walkthrough"
      if (!inWalkthrough) {
        bodyNodes.push(node)
      }
      continue
    }

    if (inWalkthrough) {
      walkthroughNodes.push(node)
    } else {
      bodyNodes.push(node)
    }
  }

  return { bodyNodes, walkthroughNodes }
}

function extractListItemsHtml(
  nodes: MdastNode[],
  highlighter: Highlighter,
  filePath: string
): string[] {
  const items: string[] = []
  for (const node of nodes) {
    if (node.type === "list" && Array.isArray(node.children)) {
      for (const li of node.children) {
        const rendered = renderMdastNodes(
          li.children ?? [],
          highlighter,
          filePath
        )
        if (rendered) items.push(rendered)
      }
    } else {
      const rendered = renderMdastNodes([node], highlighter, filePath)
      if (rendered) items.push(rendered)
    }
  }
  return items
}

function buildBlockFromDirective(
  node: MdastNode,
  blockId: string,
  highlighter: Highlighter,
  filePath: string
): ArticleBlock {
  const name = node.name ?? ""
  const attrs = node.attributes ?? {}
  const { label, bodyChildren } = extractDirectiveLabel(node)
  const render = (target: MdastNode[]): string =>
    renderMdastNodes(target, highlighter, filePath)

  if (CALLOUT_SET.has(name)) {
    const html = render(bodyChildren)
    if (!html) {
      throw new ContentValidationError(
        filePath,
        `directive.${name}`,
        `callout ":::${name}" cannot be empty`
      )
    }
    return {
      id: blockId,
      kind: "callout",
      variant: name as DirectiveVariant,
      title: label,
      html,
    }
  }

  if (name === "example") {
    const codeNodes = bodyChildren.filter((n) => n.type === "code")
    if (codeNodes.length === 0) {
      throw new ContentValidationError(
        filePath,
        "directive.example",
        '":::example" requires at least one fenced code block'
      )
    }
    const sourceNode = codeNodes[0]
    const outputNode = codeNodes[1]
    const captionNodes = bodyChildren.filter(
      (n) => n !== sourceNode && n !== outputNode
    )
    const language = sourceNode.lang?.trim() || attrs.lang?.trim() || "text"
    const highlightedSourceNode =
      !sourceNode.lang?.trim() && attrs.lang?.trim()
        ? { ...sourceNode, lang: attrs.lang.trim() }
        : sourceNode
    const rawCode = sourceNode.value ?? ""

    return {
      id: blockId,
      kind: "code",
      title:
        label ??
        parseCodeMetaTitle(sourceNode.meta) ??
        attrs.title ??
        undefined,
      language,
      html: render([highlightedSourceNode]),
      rawCode,
      outputHtml: outputNode ? render([outputNode]) : undefined,
      outputText: outputNode?.value ?? undefined,
      captionHtml: captionNodes.length > 0 ? render(captionNodes) : undefined,
    }
  }

  if (name === "compare") {
    const tableNode = bodyChildren.find((n) => n.type === "table")
    if (!tableNode || !Array.isArray(tableNode.children)) {
      throw new ContentValidationError(
        filePath,
        "directive.compare",
        '":::compare" must include a GFM comparison table'
      )
    }
    const remainingNodes = bodyChildren.filter((n) => n !== tableNode)
    const tableRows = tableNode.children
      .filter((r) => r.type === "tableRow")
      .map((row) =>
        (row.children ?? []).map((cell) =>
          render([{ type: "paragraph", children: cell.children ?? [] }])
        )
      )
    const tableHeaders = tableRows[0] ?? []
    const bodyRows = tableRows.slice(1)
    const rawHeaders = tableNode.children
      .filter((r) => r.type === "tableRow")[0]
      ?.children?.map((cell) => getNodeText(cell))

    const inferredLeft =
      attrs.left?.trim() ||
      (rawHeaders && rawHeaders.length >= 3
        ? rawHeaders[1]
        : rawHeaders?.[0]) ||
      "Option A"
    const inferredRight =
      attrs.right?.trim() ||
      (rawHeaders && rawHeaders.length >= 3
        ? rawHeaders[2]
        : rawHeaders?.[1]) ||
      "Option B"

    const verdictText = attrs.verdict?.trim()
    const verdictHtml =
      remainingNodes.length > 0
        ? render(remainingNodes)
        : verdictText
          ? `<p>${verdictText}</p>`
          : undefined

    return {
      id: blockId,
      kind: "compare",
      title: label,
      left: inferredLeft,
      right: inferredRight,
      tableHtml: render([tableNode]),
      tableHeaders,
      tableRows: bodyRows,
      verdictHtml,
    }
  }

  if (name === "trap-fix") {
    const { intro, subsections } = splitAtH3(bodyChildren)
    const trapNodes = subsections.get("trap") ?? subsections.get("the trap")
    const fixNodes = subsections.get("fix") ?? subsections.get("the fix")
    const whyNodes =
      subsections.get("why") ?? subsections.get("why it happens") ?? []

    let trapHtml: string
    let fixHtml: string
    let whyHtml: string

    if (trapNodes && fixNodes) {
      trapHtml = render(trapNodes)
      fixHtml = render(fixNodes)
      whyHtml = render(whyNodes)
    } else {
      const codeNodes = bodyChildren.filter((n) => n.type === "code")
      if (codeNodes.length < 2) {
        throw new ContentValidationError(
          filePath,
          "directive.trap-fix",
          '":::trap-fix" requires trap and fix code blocks (or ### Trap / ### Fix)'
        )
      }
      trapHtml = render([codeNodes[0]])
      fixHtml = render([codeNodes[1]])
      const otherNodes = intro.filter(
        (n) => n !== codeNodes[0] && n !== codeNodes[1]
      )
      whyHtml = render(otherNodes)
    }

    if (!trapHtml || !fixHtml) {
      throw new ContentValidationError(
        filePath,
        "directive.trap-fix",
        '":::trap-fix" requires non-empty trap and fix blocks'
      )
    }

    return {
      id: blockId,
      kind: "pitfall",
      title: label,
      trapHtml,
      fixHtml,
      whyHtml: whyHtml || undefined,
    }
  }

  if (name === "predict") {
    const codeNodes = bodyChildren.filter((n) => n.type === "code")
    if (codeNodes.length < 2) {
      throw new ContentValidationError(
        filePath,
        "directive.predict",
        '":::predict" requires a snippet code block followed by an output code block'
      )
    }
    const snippetNode = codeNodes[0]
    const outputNode = codeNodes[1]
    const snippetIdx = bodyChildren.indexOf(snippetNode)
    const introNodes = bodyChildren.slice(0, snippetIdx)
    const explanationNodes = bodyChildren
      .slice(snippetIdx + 1)
      .filter((n) => n !== outputNode)

    let options: string[] | undefined
    if (attrs.options) {
      options = attrs.options
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean)
      if (options.length < 2) {
        throw new ContentValidationError(
          filePath,
          "directive.predict.options",
          '":::predict" options must include at least 2 choices separated by "|"'
        )
      }
    }

    let answer: number | undefined
    if (attrs.answer !== undefined && attrs.answer !== null) {
      const parsedAns = Number.parseInt(attrs.answer, 10)
      if (!options) {
        throw new ContentValidationError(
          filePath,
          "directive.predict.options",
          '":::predict" requires options when answer index is specified'
        )
      }
      if (
        Number.isNaN(parsedAns) ||
        parsedAns < 0 ||
        parsedAns >= options.length
      ) {
        throw new ContentValidationError(
          filePath,
          "directive.predict.answer",
          `":::predict" answer index "${attrs.answer}" is out of bounds`
        )
      }
      answer = parsedAns
    }

    return {
      id: blockId,
      kind: "predict",
      title: label,
      introHtml: introNodes.length > 0 ? render(introNodes) : undefined,
      codeHtml: render([snippetNode]),
      outputHtml: render([outputNode]),
      outputText: outputNode.value ?? "",
      explanationHtml:
        explanationNodes.length > 0 ? render(explanationNodes) : undefined,
      options,
      answer,
    }
  }

  if (name === "qa") {
    const { intro, subsections } = splitAtH3(bodyChildren)
    const question = label?.trim() || attrs.question?.trim()
    if (!question) {
      throw new ContentValidationError(
        filePath,
        "directive.qa",
        '":::qa" requires a question title in brackets, e.g. :::qa[Your question?]'
      )
    }

    const answerNodes = subsections.get("answer") ?? intro
    const answerHtml = render(answerNodes)
    if (!answerHtml) {
      throw new ContentValidationError(
        filePath,
        "directive.qa",
        `":::qa[${question}]" must contain an answer body`
      )
    }

    let difficulty: Difficulty | undefined
    if (attrs.difficulty) {
      const parsed = difficultySchema.safeParse(attrs.difficulty.trim())
      if (!parsed.success) {
        throw new ContentValidationError(
          filePath,
          "directive.qa.difficulty",
          `invalid difficulty "${attrs.difficulty}"`
        )
      }
      difficulty = parsed.data
    }

    const whyNodes =
      subsections.get("why interviewers ask") ?? subsections.get("why")
    const followNodes =
      subsections.get("follow-ups") ?? subsections.get("follow ups")
    const codeNodes = subsections.get("code")

    return {
      id: blockId,
      kind: "qa",
      question,
      difficulty,
      defaultOpen: attrs.open === "true",
      answerHtml,
      whyHtml: whyNodes && whyNodes.length > 0 ? render(whyNodes) : undefined,
      followUpsHtml:
        followNodes && followNodes.length > 0 ? render(followNodes) : undefined,
      codeHtml:
        codeNodes && codeNodes.length > 0 ? render(codeNodes) : undefined,
    }
  }

  if (name === "testcase") {
    const codeNodes = bodyChildren.filter((n) => n.type === "code")
    if (codeNodes.length < 2) {
      throw new ContentValidationError(
        filePath,
        "directive.testcase",
        '":::testcase" requires two fenced blocks (input and output)'
      )
    }
    const inputNode = codeNodes[0]
    const outputNode = codeNodes[1]
    const explanationNodes = bodyChildren.filter(
      (n) => n !== inputNode && n !== outputNode
    )

    return {
      id: blockId,
      kind: "testcase",
      title: label?.trim() || "Example",
      input: (inputNode.value ?? "").replace(/\n$/, ""),
      output: (outputNode.value ?? "").replace(/\n$/, ""),
      explanationHtml:
        explanationNodes.length > 0 ? render(explanationNodes) : undefined,
    }
  }

  if (name === "constraints") {
    const rawHtml = render(bodyChildren)
    if (!rawHtml) {
      throw new ContentValidationError(
        filePath,
        "directive.constraints",
        '":::constraints" cannot be empty'
      )
    }
    return {
      id: blockId,
      kind: "constraints",
      title: label,
      itemsHtml: extractListItemsHtml(bodyChildren, highlighter, filePath),
      rawHtml,
    }
  }

  if (name === "hints") {
    const hints = extractListItemsHtml(bodyChildren, highlighter, filePath)
    if (hints.length === 0) {
      throw new ContentValidationError(
        filePath,
        "directive.hints",
        '":::hints" must contain at least one hint item'
      )
    }
    return {
      id: blockId,
      kind: "hints",
      title: label,
      hints,
    }
  }

  if (name === "solution") {
    const { bodyNodes, walkthroughNodes } =
      splitSolutionWalkthrough(bodyChildren)
    const bodyHtml = render(bodyNodes)
    if (!bodyHtml) {
      throw new ContentValidationError(
        filePath,
        "directive.solution",
        '":::solution" cannot be empty'
      )
    }

    const complexity =
      attrs.time || attrs.space
        ? {
            time: attrs.time?.trim() || "—",
            space: attrs.space?.trim() || "—",
          }
        : undefined

    return {
      id: blockId,
      kind: "solution",
      title: label,
      approach: attrs.approach?.trim() || undefined,
      complexity,
      bodyHtml,
      walkthroughHtml:
        walkthroughNodes.length > 0 ? render(walkthroughNodes) : undefined,
    }
  }

  throw new ContentValidationError(
    filePath,
    "directive",
    `unhandled directive ":::${name}"`
  )
}

function buildSectionBlocks(
  nodes: MdastNode[],
  sectionId: string,
  role: SectionRole,
  kind: ArticleKind,
  problemMeta: ProblemMeta | undefined,
  highlighter: Highlighter,
  filePath: string
): {
  blocks: ArticleBlock[]
  subheadings: ArticleSubheading[]
} {
  const subheadings: ArticleSubheading[] = []
  const usedSubheadingIds = new Set<string>()
  const blocks: ArticleBlock[] = []

  const hasDirectives = nodes.some(
    (n) =>
      n.type === "containerDirective" && BLOCK_DIRECTIVE_SET.has(n.name ?? "")
  )

  if (kind === "problem" && role === "constraints" && !hasDirectives) {
    const rawHtml = renderMdastNodes(nodes, highlighter, filePath)
    if (rawHtml) {
      blocks.push({
        id: `${sectionId}-b1`,
        kind: "constraints",
        title: "Constraints",
        itemsHtml: extractListItemsHtml(nodes, highlighter, filePath),
        rawHtml,
      })
      return { blocks, subheadings }
    }
  }

  if (kind === "problem" && role === "hints" && !hasDirectives) {
    const hints = extractListItemsHtml(nodes, highlighter, filePath)
    if (hints.length > 0) {
      blocks.push({
        id: `${sectionId}-b1`,
        kind: "hints",
        title: "Hints",
        hints,
      })
      return { blocks, subheadings }
    }
  }

  if (kind === "problem" && role === "solution" && !hasDirectives) {
    const { bodyNodes, walkthroughNodes } = splitSolutionWalkthrough(nodes)
    const bodyHtml = renderMdastNodes(bodyNodes, highlighter, filePath)
    if (bodyHtml) {
      blocks.push({
        id: `${sectionId}-b1`,
        kind: "solution",
        title: "Editorial Solution",
        approach: problemMeta?.approach,
        complexity: problemMeta?.complexity,
        bodyHtml,
        walkthroughHtml:
          walkthroughNodes.length > 0
            ? renderMdastNodes(walkthroughNodes, highlighter, filePath)
            : undefined,
      })
      return { blocks, subheadings }
    }
  }

  let proseBuffer: MdastNode[] = []
  let blockIndex = 1

  const nextBlockId = (): string => {
    const id = `${sectionId}-b${blockIndex}`
    blockIndex += 1
    return id
  }

  const flushProse = (): void => {
    if (proseBuffer.length === 0) return
    const html = renderMdastNodes(proseBuffer, highlighter, filePath, {
      sectionId,
      subheadings,
      usedIds: usedSubheadingIds,
    })
    proseBuffer = []
    if (html) {
      blocks.push({
        id: nextBlockId(),
        kind: "prose",
        html,
      })
    }
  }

  for (const node of nodes) {
    if (node.type === "containerDirective") {
      flushProse()
      blocks.push(
        buildBlockFromDirective(node, nextBlockId(), highlighter, filePath)
      )
      continue
    }

    if (node.type === "code") {
      flushProse()
      const lang = node.lang?.trim() || "text"
      const rawCode = (node.value ?? "").replace(/\n$/, "")
      const title = parseCodeMetaTitle(node.meta)
      if (lang === "mermaid") {
        blocks.push({
          id: nextBlockId(),
          kind: "diagram",
          title,
          code: rawCode,
        })
      } else {
        blocks.push({
          id: nextBlockId(),
          kind: "code",
          title,
          language: lang,
          html: renderMdastNodes([node], highlighter, filePath),
          rawCode,
        })
      }
      continue
    }

    proseBuffer.push(node)
  }

  flushProse()
  return { blocks, subheadings }
}

function extractArticleSections(
  kind: ArticleKind,
  root: MdastNode,
  problemMeta: ProblemMeta | undefined,
  highlighter: Highlighter,
  filePath: string
): {
  sections: ArticleSection[]
  autoSummary: string
} {
  const allNodes = root.children ?? []
  const intro: MdastNode[] = []
  const rawSections: Array<{ title: string; nodes: MdastNode[] }> = []
  let current: { title: string; nodes: MdastNode[] } | null = null

  for (const node of allNodes) {
    if (node.type === "heading" && node.depth === 2) {
      const title = getNodeText(node)
      current = { title, nodes: [] }
      rawSections.push(current)
    } else if (current) {
      current.nodes.push(node)
    } else {
      intro.push(node)
    }
  }

  if (intro.length > 0) {
    rawSections.unshift({
      title: kind === "problem" ? "Statement" : "Overview",
      nodes: intro,
    })
  }

  if (rawSections.length === 0) {
    throw new ContentValidationError(
      filePath,
      "sections",
      "article must contain at least one section with content"
    )
  }

  const usedSectionIds = new Set<string>()
  const sections: ArticleSection[] = []

  for (let i = 0; i < rawSections.length; i++) {
    const item = rawSections[i]
    const baseSlug = slugifyHeading(item.title)
    let sectionId = baseSlug
    let suffix = 2
    while (usedSectionIds.has(sectionId)) {
      sectionId = `${baseSlug}-${suffix}`
      suffix += 1
    }
    usedSectionIds.add(sectionId)

    const role = resolveSectionRole(item.title, kind)
    const { blocks, subheadings } = buildSectionBlocks(
      item.nodes,
      sectionId,
      role,
      kind,
      problemMeta,
      highlighter,
      filePath
    )

    if (blocks.length === 0) {
      throw new ContentValidationError(
        filePath,
        `sections.${item.title}`,
        `section "## ${item.title}" cannot be empty`
      )
    }

    sections.push({
      id: sectionId,
      title: item.title,
      order: i + 1,
      role,
      subheadings,
      blocks,
    })
  }

  if (kind === "problem") {
    const roles = new Set(sections.map((s) => s.role))
    if (!roles.has("statement")) {
      throw new ContentValidationError(
        filePath,
        "sections.Statement",
        'problem article requires a "## Statement" (or "## Problem") section'
      )
    }
    if (!roles.has("constraints")) {
      throw new ContentValidationError(
        filePath,
        "sections.Constraints",
        'problem article requires a "## Constraints" section'
      )
    }
    const examplesSection = sections.find((s) => s.role === "examples")
    if (
      !examplesSection ||
      !examplesSection.blocks.some((b) => b.kind === "testcase")
    ) {
      throw new ContentValidationError(
        filePath,
        "sections.Examples",
        'problem article requires an "## Examples" section with at least one :::testcase block'
      )
    }
    if (!roles.has("solution")) {
      throw new ContentValidationError(
        filePath,
        "sections.Solution",
        'problem article requires a "## Solution" section'
      )
    }
  }

  const firstParagraph = allNodes.find((n) => n.type === "paragraph")
  const rawSummary = firstParagraph
    ? getNodeText(firstParagraph)
    : collectSearchText(allNodes)
  const autoSummary =
    rawSummary.length > 165
      ? `${rawSummary.slice(0, 162).trimEnd()}...`
      : rawSummary

  return { sections, autoSummary }
}

function readYamlFile<T>(
  filePath: string,
  schema: {
    safeParse: (
      v: unknown
    ) =>
      | { success: true; data: T }
      | { success: false; error: import("zod").ZodError }
  }
): T {
  let raw: string
  try {
    raw = fs.readFileSync(filePath, "utf8")
  } catch (err) {
    throw new ContentValidationError(
      filePath,
      "file",
      err instanceof Error ? err.message : "cannot read YAML file"
    )
  }

  let parsed: unknown
  try {
    parsed = loadYaml(raw)
  } catch (err) {
    throw new ContentValidationError(
      filePath,
      "yaml",
      err instanceof Error ? err.message : "invalid YAML syntax"
    )
  }

  const result = schema.safeParse(parsed)
  if (!result.success) {
    throw formatZodValidationError(filePath, result.error)
  }
  return result.data
}

const DEVICON_ICONS_DIR = path.resolve(
  import.meta.dirname,
  "../node_modules/devicon/icons"
)

const DEVICON_ALIASES: Record<string, string> = {
  sql: "postgresql",
  postgres: "postgresql",
  database: "postgresql",
  js: "javascript",
  ts: "typescript",
  "c++": "cplusplus",
  cpp: "cplusplus",
  "c#": "csharp",
  cs: "csharp",
  golang: "go",
  k8s: "kubernetes",
  aws: "amazonwebservices",
  node: "nodejs",
  next: "nextjs",
  vue: "vuejs",
  tailwind: "tailwindcss",
}

const deviconSvgCache = new Map<string, string | null>()

export function resolveDeviconSvg(iconName: string): string | undefined {
  const normalized = iconName
    .trim()
    .toLowerCase()
    .replace(/^devicon-/, "")
  if (!normalized) return undefined

  const slug = DEVICON_ALIASES[normalized] ?? normalized
  if (!/^[a-z0-9-]+$/.test(slug)) return undefined

  if (deviconSvgCache.has(slug)) {
    return deviconSvgCache.get(slug) ?? undefined
  }

  const iconDir = path.join(DEVICON_ICONS_DIR, slug)
  const candidates = [
    `${slug}-original.svg`,
    `${slug}-plain.svg`,
    `${slug}-line.svg`,
  ]

  for (const fileName of candidates) {
    const candidatePath = path.join(iconDir, fileName)
    if (fs.existsSync(candidatePath)) {
      const rawSvg = fs.readFileSync(candidatePath, "utf8").trim()
      const normalizedSvg = rawSvg.replace(
        /<svg\b([^>]*)>/i,
        (_m, attrs: string) => {
          const cleanedAttrs = attrs
            .replace(/\s+(?:width|height)="[^"]*"/gi, "")
            .replace(/\s+aria-hidden="[^"]*"/gi, "")
          return `<svg${cleanedAttrs} aria-hidden="true">`
        }
      )
      deviconSvgCache.set(slug, normalizedSvg)
      return normalizedSvg
    }
  }

  deviconSvgCache.set(slug, null)
  return undefined
}

export async function loadAllHandbooks(
  contentRoot: string,
  options?: { singleHandbook?: string }
): Promise<LoadedHandbookData> {
  if (!fs.existsSync(contentRoot)) {
    return { handbooks: [], bundles: {}, search: {}, warnings: [] }
  }

  const highlighter = await getShikiHighlighter()
  const warnings: ContentWarning[] = []
  const handbooks: HandbookMeta[] = []
  const bundles: Record<string, HandbookBundle> = {}
  const search: Record<string, SearchEntry[]> = {}

  const allArticleIds = new Map<string, string>()
  const relatedChecks: Array<{
    filePath: string
    relatedIds: string[]
  }> = []

  const handbookDirs = fs
    .readdirSync(contentRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()

  for (const dirName of handbookDirs) {
    const hbDir = path.join(contentRoot, dirName)
    const hbYmlPath = path.join(hbDir, "handbook.yml")
    if (!fs.existsSync(hbYmlPath)) {
      throw new ContentValidationError(
        hbYmlPath,
        "handbook.yml",
        `missing handbook.yml in directory ${hbDir}`
      )
    }

    const hbConfig = readYamlFile(hbYmlPath, handbookYmlSchema)
    if (hbConfig.id !== dirName) {
      throw new ContentValidationError(
        hbYmlPath,
        "id",
        `handbook id "${hbConfig.id}" must match folder name "${dirName}"`
      )
    }

    const chaptersMeta: ChapterMeta[] = []
    const articles: Article[] = []

    for (let chIndex = 0; chIndex < hbConfig.chapters.length; chIndex++) {
      const chapterDirName = hbConfig.chapters[chIndex]
      const chapterDir = path.join(hbDir, chapterDirName)
      const chapterYmlPath = path.join(chapterDir, "chapter.yml")

      if (
        !fs.existsSync(chapterDir) ||
        !fs.statSync(chapterDir).isDirectory()
      ) {
        throw new ContentValidationError(
          hbYmlPath,
          "chapters",
          `chapter folder "${chapterDirName}" does not exist`
        )
      }
      if (!fs.existsSync(chapterYmlPath)) {
        throw new ContentValidationError(
          chapterYmlPath,
          "chapter.yml",
          `missing chapter.yml in "${chapterDirName}"`
        )
      }

      const chapterConfig = readYamlFile(chapterYmlPath, chapterYmlSchema)
      const chapterSlug = stripNumericPrefix(chapterDirName)
      const chapterOrder = parseNumericOrder(chapterDirName, chIndex + 1)

      const articleFiles = fs
        .readdirSync(chapterDir, { withFileTypes: true })
        .filter((f) => f.isFile() && f.name.endsWith(".md"))
        .map((f) => f.name)
        .sort()

      if (articleFiles.length === 0) {
        throw new ContentValidationError(
          chapterDir,
          "articles",
          `chapter "${chapterDirName}" contains no markdown article files`
        )
      }

      let chapterProblems = 0

      for (let artIndex = 0; artIndex < articleFiles.length; artIndex++) {
        const fileName = articleFiles[artIndex]
        const articleFilePath = path.join(chapterDir, fileName)
        const rawFile = fs.readFileSync(articleFilePath, "utf8")

        let parsedMatter: matter.GrayMatterFile<string>
        try {
          parsedMatter = matter(rawFile)
        } catch (err) {
          throw new ContentValidationError(
            articleFilePath,
            "frontmatter",
            err instanceof Error ? err.message : "invalid frontmatter YAML"
          )
        }

        const fmResult = articleFrontmatterSchema.safeParse(parsedMatter.data)
        if (!fmResult.success) {
          throw formatZodValidationError(articleFilePath, fmResult.error)
        }
        const fm = fmResult.data

        const fileSlug = stripNumericPrefix(fileName)
        const articleId = `${hbConfig.id}.${chapterSlug}.${fileSlug}`
        const existingPath = allArticleIds.get(articleId)
        if (existingPath) {
          throw new ContentValidationError(
            articleFilePath,
            "id",
            `duplicate article id "${articleId}" (already defined in ${existingPath})`
          )
        }
        allArticleIds.set(articleId, articleFilePath)

        if (fm.mostAsked && fm.revision.length === 0) {
          warnings.push({
            filePath: articleFilePath,
            field: "revision",
            message: "mostAsked article is missing revision lines",
          })
        }

        const mdParser = unified()
          .use(remarkParse)
          .use(remarkGfm)
          .use(remarkMath)
          .use(remarkDirective)
        const mdast = mdParser.parse(
          parsedMatter.content
        ) as unknown as MdastNode

        validateTreeDirectivesAndCode(mdast, articleFilePath, warnings)
        const searchText = collectSearchText(mdast.children ?? [])
        const { sections, autoSummary } = extractArticleSections(
          fm.kind,
          mdast,
          fm.problem,
          highlighter,
          articleFilePath
        )

        const blockCount = sections.reduce(
          (sum, sec) => sum + sec.blocks.length,
          0
        )
        if (fm.kind === "problem") {
          chapterProblems += 1
        }

        const article: Article = {
          id: articleId,
          handbook: hbConfig.id,
          chapter: chapterSlug,
          order: parseNumericOrder(fileName, artIndex + 1),
          kind: fm.kind,
          title: fm.title,
          summary: fm.summary ?? autoSummary,
          difficulty: fm.difficulty,
          tags: fm.tags,
          mostAsked: fm.mostAsked,
          readTime: fm.readTime ?? estimateReadTime(searchText),
          sectionCount: sections.length,
          blockCount,
          related: fm.related,
          revision: fm.revision,
          sections,
          ...(fm.problem ? { problem: fm.problem } : {}),
          searchText,
        }

        if (fm.related.length > 0) {
          relatedChecks.push({
            filePath: articleFilePath,
            relatedIds: fm.related,
          })
        }

        articles.push(article)
        const searchList = (search[hbConfig.id] ??= [])
        searchList.push({
          id: article.id,
          title: article.title,
          summary: article.summary,
          tags: article.tags,
          sectionTitles: sections.map((s) => s.title),
          searchText: article.searchText,
          chapter: chapterSlug,
          chapterTitle: chapterConfig.title,
          kind: article.kind,
          difficulty: article.difficulty,
          mostAsked: article.mostAsked,
        })
      }

      chaptersMeta.push({
        slug: chapterSlug,
        dirName: chapterDirName,
        order: chapterOrder,
        title: chapterConfig.title,
        icon: chapterConfig.icon,
        emoji: chapterConfig.emoji,
        description: chapterConfig.description,
        articleCount: articleFiles.length,
        problemCount: chapterProblems,
      })
    }

    const totalProblems = articles.filter((a) => a.kind === "problem").length
    const handbookMeta: HandbookMeta = {
      id: hbConfig.id,
      name: hbConfig.name,
      tagline: hbConfig.tagline,
      icon: hbConfig.icon,
      iconSvg: resolveDeviconSvg(hbConfig.icon),
      accent: hbConfig.accent,
      accent2: hbConfig.accent2,
      version: hbConfig.version,
      chapterCount: chaptersMeta.length,
      articleCount: articles.length,
      problemCount: totalProblems,
      chapters: chaptersMeta,
    }

    handbooks.push(handbookMeta)
    bundles[hbConfig.id] = { handbook: handbookMeta, articles }
  }

  for (const check of relatedChecks) {
    for (const relId of check.relatedIds) {
      if (!allArticleIds.has(relId)) {
        throw new ContentValidationError(
          check.filePath,
          "related",
          `related article id "${relId}" does not exist`
        )
      }
    }
  }

  if (options?.singleHandbook) {
    const selected = options.singleHandbook
    if (!bundles[selected]) {
      throw new ContentValidationError(
        path.join(contentRoot, selected),
        "HANDBOOK",
        `selected single handbook "${selected}" was not found. Available: ${handbooks.map((h) => h.id).join(", ")}`
      )
    }
    return {
      handbooks: handbooks.filter((h) => h.id === selected),
      bundles: { [selected]: bundles[selected] },
      search: { [selected]: search[selected] ?? [] },
      warnings,
    }
  }

  return { handbooks, bundles, search, warnings }
}

export interface HandbookContentPluginOptions {
  contentDir?: string
  singleHandbook?: string
}

export function handbookContentPlugin(
  options: HandbookContentPluginOptions = {}
): Plugin {
  let rootDir = process.cwd()
  let contentDir = options.contentDir ?? path.resolve(rootDir, "content")
  let isSingleMode = false
  let cached: LoadedHandbookData | null = null
  let loadingPromise: Promise<LoadedHandbookData> | null = null

  const getData = async (): Promise<LoadedHandbookData> => {
    if (cached) return cached
    if (!loadingPromise) {
      loadingPromise = loadAllHandbooks(contentDir, {
        singleHandbook: isSingleMode
          ? options.singleHandbook || process.env.HANDBOOK || undefined
          : undefined,
      })
        .then((data) => {
          for (const w of data.warnings) {
            console.warn(
              `[handbook-content] Warning in ${w.filePath} [${w.field}]: ${w.message}`
            )
          }
          cached = data
          return data
        })
        .finally(() => {
          loadingPromise = null
        })
    }
    return loadingPromise
  }

  const invalidateCache = (): void => {
    cached = null
  }

  return {
    name: "handbook-content",
    configResolved(config) {
      rootDir = config.root
      contentDir = options.contentDir ?? path.resolve(rootDir, "content")
      isSingleMode = config.mode === "single"
    },
    async buildStart() {
      await getData()
    },
    configureServer(server) {
      if (fs.existsSync(contentDir)) {
        server.watcher.add(contentDir)
      }
      const onFsEvent = (changedFile: string): void => {
        const normalizedChanged = path.resolve(changedFile)
        const normalizedContent = path.resolve(contentDir)
        if (
          normalizedChanged.startsWith(normalizedContent + path.sep) &&
          (normalizedChanged.endsWith(".md") ||
            normalizedChanged.endsWith(".yml") ||
            normalizedChanged.endsWith(".yaml"))
        ) {
          invalidateCache()
        }
      }
      server.watcher.on("add", onFsEvent)
      server.watcher.on("unlink", onFsEvent)
    },
    async hotUpdate({ file }) {
      const normalizedFile = path.resolve(file)
      const normalizedContent = path.resolve(contentDir)
      if (!normalizedFile.startsWith(normalizedContent + path.sep)) {
        return
      }
      invalidateCache()

      const env: DevEnvironment = this.environment
      const targets: EnvironmentModuleNode[] = []

      const collectVirtual = (virtualId: string): void => {
        const mod = env.moduleGraph.getModuleById(RESOLVED_PREFIX + virtualId)
        if (mod) {
          env.moduleGraph.invalidateModule(mod)
          targets.push(mod)
        }
      }

      collectVirtual(VIRTUAL_HANDBOOKS)
      collectVirtual(VIRTUAL_LOADERS)

      const data = await getData()
      for (const hb of data.handbooks) {
        collectVirtual(VIRTUAL_HANDBOOK_PREFIX + hb.id)
        collectVirtual(VIRTUAL_SEARCH_PREFIX + hb.id)
      }

      return targets
    },
    resolveId(id) {
      if (
        id === VIRTUAL_HANDBOOKS ||
        id === VIRTUAL_LOADERS ||
        id.startsWith(VIRTUAL_HANDBOOK_PREFIX) ||
        id.startsWith(VIRTUAL_SEARCH_PREFIX)
      ) {
        return RESOLVED_PREFIX + id
      }
      return undefined
    },
    async load(id) {
      if (!id.startsWith(RESOLVED_PREFIX)) return undefined
      const virtualId = id.slice(RESOLVED_PREFIX.length)
      const data = await getData()

      if (virtualId === VIRTUAL_HANDBOOKS) {
        return `export const handbooks = ${JSON.stringify(data.handbooks)};\nexport default handbooks;\n`
      }

      if (virtualId === VIRTUAL_LOADERS) {
        if (isSingleMode) {
          const imports: string[] = []
          const hbEntries: string[] = []
          const searchEntries: string[] = []
          for (const hb of data.handbooks) {
            const safeVar = hb.id.replace(/[^a-zA-Z0-9_]/g, "_")
            imports.push(
              `import __hb_${safeVar} from "${VIRTUAL_HANDBOOK_PREFIX}${hb.id}";`
            )
            imports.push(
              `import __sr_${safeVar} from "${VIRTUAL_SEARCH_PREFIX}${hb.id}";`
            )
            hbEntries.push(
              `${JSON.stringify(hb.id)}: () => Promise.resolve(__hb_${safeVar})`
            )
            searchEntries.push(
              `${JSON.stringify(hb.id)}: () => Promise.resolve({ entries: __sr_${safeVar} })`
            )
          }
          return [
            ...imports,
            `export const handbookLoaders = { ${hbEntries.join(", ")} };`,
            `export const searchLoaders = { ${searchEntries.join(", ")} };`,
          ].join("\n")
        }

        const hbEntries = data.handbooks.map(
          (hb) =>
            `${JSON.stringify(hb.id)}: () => import("${VIRTUAL_HANDBOOK_PREFIX}${hb.id}").then((m) => m.default)`
        )
        const searchEntries = data.handbooks.map(
          (hb) =>
            `${JSON.stringify(hb.id)}: () => import("${VIRTUAL_SEARCH_PREFIX}${hb.id}")`
        )
        return [
          `export const handbookLoaders = { ${hbEntries.join(", ")} };`,
          `export const searchLoaders = { ${searchEntries.join(", ")} };`,
        ].join("\n")
      }

      if (virtualId.startsWith(VIRTUAL_HANDBOOK_PREFIX)) {
        const hbId = virtualId.slice(VIRTUAL_HANDBOOK_PREFIX.length)
        const bundle = data.bundles[hbId]
        if (!bundle) {
          throw new ContentValidationError(
            path.join(contentDir, hbId),
            "handbook",
            `unknown handbook "${hbId}"`
          )
        }
        return [
          `export const handbook = ${JSON.stringify(bundle.handbook)};`,
          `export const articles = ${JSON.stringify(bundle.articles)};`,
          `const bundle = { handbook, articles };`,
          `export default bundle;`,
          `if (import.meta.hot) {`,
          `  import.meta.hot.accept((newMod) => {`,
          `    if (newMod) {`,
          `      window.dispatchEvent(new CustomEvent("ihb:handbook-hmr", { detail: { id: ${JSON.stringify(hbId)}, bundle: newMod.default } }));`,
          `    }`,
          `  });`,
          `}`,
        ].join("\n")
      }

      if (virtualId.startsWith(VIRTUAL_SEARCH_PREFIX)) {
        const hbId = virtualId.slice(VIRTUAL_SEARCH_PREFIX.length)
        const entries = data.search[hbId]
        if (!entries) {
          throw new ContentValidationError(
            path.join(contentDir, hbId),
            "search",
            `unknown handbook "${hbId}" for search index`
          )
        }
        return `export const entries = ${JSON.stringify(entries)};\nexport default entries;\n`
      }

      return undefined
    },
  }
}
