import { z } from "zod"

export const ARTICLE_KINDS = ["article", "problem"] as const

export const DIFFICULTIES = ["easy", "medium", "hard"] as const

export const CALLOUT_DIRECTIVES = [
  "tip",
  "note",
  "pitfall",
  "insight",
  "complexity",
  "warning",
] as const

export const BLOCK_DIRECTIVES = [
  "example",
  "compare",
  "trap-fix",
  "predict",
  "qa",
  "testcase",
  "constraints",
  "hints",
  "solution",
] as const

export const ALLOWED_DIRECTIVES = [
  ...CALLOUT_DIRECTIVES,
  ...BLOCK_DIRECTIVES,
] as const

export const articleKindSchema = z.enum(ARTICLE_KINDS)
export const difficultySchema = z.enum(DIFFICULTIES)

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, {
    message: "must be a valid hex color (e.g. #4A90E2)",
  })

export const handbookYmlSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, {
      message: "must contain only lowercase letters, numbers, and hyphens",
    }),
  name: z.string().trim().min(1, "cannot be empty"),
  tagline: z.string().trim().min(1, "cannot be empty"),
  icon: z.string().trim().min(1, "cannot be empty"),
  accent: hexColorSchema,
  accent2: hexColorSchema,
  version: z.number().int().positive(),
  chapters: z.array(z.string().trim().min(1)).min(1),
})

export const chapterYmlSchema = z
  .object({
    title: z.string().trim().min(1, "cannot be empty"),
    icon: z.string().trim().min(1, "cannot be empty").optional(),
    emoji: z.string().trim().min(1, "cannot be empty").optional(),
    description: z.string().trim().min(1, "cannot be empty"),
  })
  .superRefine((data, ctx) => {
    if (!data.icon && !data.emoji) {
      ctx.addIssue({
        code: "custom",
        path: ["icon"],
        message: "must provide either icon or emoji",
      })
    }
  })

export const problemMetaSchema = z.object({
  code: z.string().trim().min(1).optional(),
  timeLimit: z.string().trim().min(1).optional(),
  memoryLimit: z.string().trim().min(1).optional(),
  inputSource: z.string().trim().min(1).optional(),
  outputSource: z.string().trim().min(1).optional(),
  approach: z.string().trim().min(1).optional(),
  complexity: z
    .object({
      time: z.string().trim().min(1, "cannot be empty"),
      space: z.string().trim().min(1, "cannot be empty"),
    })
    .optional(),
})

const commonArticleFields = {
  title: z.string().trim().min(1, "cannot be empty"),
  summary: z.string().trim().min(1, "cannot be empty").optional(),
  difficulty: difficultySchema,
  tags: z.array(z.string().trim().min(1)).min(1, "must include at least 1 tag"),
  mostAsked: z.boolean().optional().default(false),
  readTime: z.number().int().positive().optional(),
  related: z.array(z.string().trim().min(1)).optional().default([]),
  revision: z.array(z.string().trim().min(1)).optional().default([]),
}

const tutorialArticleSchema = z.object({
  kind: z.literal("article"),
  ...commonArticleFields,
  problem: problemMetaSchema.optional(),
})

const problemArticleSchema = z.object({
  kind: z.literal("problem"),
  ...commonArticleFields,
  problem: problemMetaSchema.optional(),
})

export const articleFrontmatterSchema = z.preprocess(
  (val) =>
    val && typeof val === "object" && !("kind" in val)
      ? { ...(val as Record<string, unknown>), kind: "article" }
      : val,
  z.discriminatedUnion("kind", [tutorialArticleSchema, problemArticleSchema])
)

export type HandbookYml = z.infer<typeof handbookYmlSchema>
export type ChapterYml = z.infer<typeof chapterYmlSchema>
export type ProblemMetaFrontmatter = z.infer<typeof problemMetaSchema>
export type ArticleFrontmatter = z.infer<typeof articleFrontmatterSchema>

export class ContentValidationError extends Error {
  readonly filePath: string
  readonly field: string

  constructor(filePath: string, field: string, message: string) {
    super(
      `Content validation error in ${filePath} [field: ${field}]: ${message}`
    )
    this.name = "ContentValidationError"
    this.filePath = filePath
    this.field = field
  }
}

export function formatZodValidationError(
  filePath: string,
  error: z.ZodError
): ContentValidationError {
  const firstIssue = error.issues[0]
  const field =
    firstIssue && firstIssue.path.length > 0
      ? firstIssue.path.join(".")
      : "frontmatter"
  const message = firstIssue?.message ?? error.message
  return new ContentValidationError(filePath, field, message)
}

export function stripNumericPrefix(name: string): string {
  return name.replace(/\.md$/i, "").replace(/^\d+-/, "")
}

export function parseNumericOrder(name: string, fallback: number): number {
  const match = /^(\d+)-/.exec(name)
  if (!match) return fallback
  return Number.parseInt(match[1], 10)
}

export function slugifyHeading(text: string): string {
  const cleaned = text
    .toLowerCase()
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
  return cleaned || "section"
}

export function estimateReadTime(plainText: string): number {
  const words = plainText.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}
