export type ArticleKind = "article" | "problem"

export type Difficulty = "easy" | "medium" | "hard"

export type ArticleStatus = "completed" | "revisit"

export interface RelatedArticleInfo {
  id: string
  title: string
  kind: ArticleKind
}

export type DirectiveVariant =
  "tip" | "note" | "pitfall" | "insight" | "complexity" | "warning"

export type SectionRole =
  | "standard"
  | "statement"
  | "input"
  | "output"
  | "constraints"
  | "examples"
  | "note"
  | "hints"
  | "solution"
  | "walkthrough"

export interface ArticleSubheading {
  id: string
  title: string
}

export interface ProseBlock {
  id: string
  kind: "prose"
  html: string
}

export interface CodeBlockItem {
  id: string
  kind: "code"
  title?: string
  language: string
  html: string
  rawCode: string
  outputHtml?: string
  outputText?: string
  captionHtml?: string
}

export interface CalloutBlock {
  id: string
  kind: "callout"
  variant: DirectiveVariant
  title?: string
  html: string
}

export interface DiagramBlock {
  id: string
  kind: "diagram"
  title?: string
  code: string
}

export interface CompareBlock {
  id: string
  kind: "compare"
  title?: string
  left: string
  right: string
  tableHtml: string
  tableHeaders?: string[]
  tableRows?: string[][]
  verdictHtml?: string
}

export interface PitfallBlock {
  id: string
  kind: "pitfall"
  title?: string
  trapHtml: string
  fixHtml: string
  whyHtml?: string
}

export interface PredictBlock {
  id: string
  kind: "predict"
  title?: string
  introHtml?: string
  codeHtml: string
  outputHtml: string
  outputText: string
  explanationHtml?: string
  options?: string[]
  answer?: number
}

export interface QaBlock {
  id: string
  kind: "qa"
  question: string
  difficulty?: Difficulty
  defaultOpen?: boolean
  answerHtml: string
  whyHtml?: string
  followUpsHtml?: string
  codeHtml?: string
}

export interface TestCaseBlock {
  id: string
  kind: "testcase"
  title: string
  input: string
  output: string
  explanationHtml?: string
}

export interface ConstraintsBlock {
  id: string
  kind: "constraints"
  title?: string
  itemsHtml: string[]
  rawHtml: string
}

export interface HintsBlock {
  id: string
  kind: "hints"
  title?: string
  hints: string[]
}

export interface SolutionBlock {
  id: string
  kind: "solution"
  title?: string
  approach?: string
  complexity?: {
    time: string
    space: string
  }
  bodyHtml: string
  walkthroughHtml?: string
}

export type ArticleBlock =
  | ProseBlock
  | CodeBlockItem
  | CalloutBlock
  | DiagramBlock
  | CompareBlock
  | PitfallBlock
  | PredictBlock
  | QaBlock
  | TestCaseBlock
  | ConstraintsBlock
  | HintsBlock
  | SolutionBlock

export interface ArticleSection {
  id: string
  title: string
  order: number
  role: SectionRole
  subheadings: ArticleSubheading[]
  blocks: ArticleBlock[]
}

export interface ProblemMeta {
  code?: string
  timeLimit?: string
  memoryLimit?: string
  inputSource?: string
  outputSource?: string
  approach?: string
  complexity?: {
    time: string
    space: string
  }
}

export interface ChapterMeta {
  slug: string
  dirName: string
  order: number
  title: string
  icon?: string
  emoji?: string
  description: string
  articleCount: number
  problemCount: number
}

export interface HandbookMeta {
  id: string
  name: string
  tagline: string
  icon: string
  iconSvg?: string
  accent: string
  accent2: string
  version: number
  chapterCount: number
  articleCount: number
  problemCount: number
  chapters: ChapterMeta[]
}

export interface Article {
  id: string
  handbook: string
  chapter: string
  order: number
  kind: ArticleKind
  title: string
  summary: string
  difficulty: Difficulty
  tags: string[]
  mostAsked: boolean
  readTime: number
  sectionCount: number
  blockCount: number
  related: string[]
  revision: string[]
  sections: ArticleSection[]
  problem?: ProblemMeta
  searchText: string
}

export interface HandbookBundle {
  handbook: HandbookMeta
  articles: Article[]
}

export interface SearchEntry {
  id: string
  title: string
  summary: string
  tags: string[]
  sectionTitles: string[]
  searchText: string
  chapter: string
  chapterTitle: string
  kind: ArticleKind
  difficulty: Difficulty
  mostAsked: boolean
}

export interface ContentWarning {
  filePath: string
  field: string
  message: string
}

export interface LoadedHandbookData {
  handbooks: HandbookMeta[]
  bundles: Record<string, HandbookBundle>
  search: Record<string, SearchEntry[]>
  warnings: ContentWarning[]
}
