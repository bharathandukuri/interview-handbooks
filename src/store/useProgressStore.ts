import { z } from "zod"
import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import type { ArticleStatus } from "../lib/types.ts"
import { createSafeStorage } from "./storage.ts"

function normalizeStatus(raw: unknown): ArticleStatus | undefined {
  if (raw === "completed" || raw === "known") return "completed"
  if (raw === "revisit") return "revisit"
  return undefined
}

export const exportedProgressSchema = z.object({
  version: z.literal(1),
  status: z.record(z.string(), z.enum(["completed", "known", "revisit"])),
  bookmarks: z.array(z.string()),
  lastVisited: z.record(z.string(), z.string()),
})

export type ExportedProgress = {
  version: 1
  status: Record<string, ArticleStatus>
  bookmarks: string[]
  lastVisited: Record<string, string>
}

export function parseProgressBackup(
  raw: string
): { ok: true; data: ExportedProgress } | { ok: false; error: string } {
  try {
    const parsedJson: unknown = JSON.parse(raw)
    const validated = exportedProgressSchema.safeParse(parsedJson)
    if (!validated.success) {
      return {
        ok: false,
        error: validated.error.issues[0]?.message ?? "Invalid progress format",
      }
    }

    const normalizedStatus: Record<string, ArticleStatus> = {}
    for (const [k, v] of Object.entries(validated.data.status)) {
      const s = normalizeStatus(v)
      if (s) normalizedStatus[k] = s
    }

    return {
      ok: true,
      data: {
        version: 1,
        status: normalizedStatus,
        bookmarks: Array.from(new Set(validated.data.bookmarks)),
        lastVisited: validated.data.lastVisited,
      },
    }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to parse JSON file",
    }
  }
}

export interface ProgressState {
  status: Record<string, ArticleStatus>
  bookmarks: string[]
  lastVisited: Record<string, string>
  revealed: Record<string, boolean>
  setStatus: (articleId: string, status: ArticleStatus | undefined) => void
  toggleBookmark: (articleId: string) => void
  setLastVisited: (handbookId: string, articleId: string) => void
  setRevealed: (key: string, revealed: boolean) => void
  exportJSON: () => string
  importJSON: (raw: string) => { ok: true } | { ok: false; error: string }
  reset: () => void
}

const DEFAULT_PERSISTED = {
  status: {} as Record<string, ArticleStatus>,
  bookmarks: [] as string[],
  lastVisited: {} as Record<string, string>,
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_PERSISTED,
      revealed: {},

      setStatus: (articleId, nextStatus) =>
        set((state) => {
          const next = { ...state.status }
          if (nextStatus === undefined) {
            delete next[articleId]
          } else {
            next[articleId] = nextStatus
          }
          return { status: next }
        }),

      toggleBookmark: (articleId) =>
        set((state) => {
          const exists = state.bookmarks.includes(articleId)
          return {
            bookmarks: exists
              ? state.bookmarks.filter((id) => id !== articleId)
              : [...state.bookmarks, articleId],
          }
        }),

      setLastVisited: (handbookId, articleId) =>
        set((state) => {
          if (state.lastVisited[handbookId] === articleId) return state
          return {
            lastVisited: {
              ...state.lastVisited,
              [handbookId]: articleId,
            },
          }
        }),

      setRevealed: (key, isRevealed) =>
        set((state) => ({
          revealed: {
            ...state.revealed,
            [key]: isRevealed,
          },
        })),

      exportJSON: () => {
        const { status, bookmarks, lastVisited } = get()
        return JSON.stringify(
          {
            version: 1,
            exportedAt: new Date().toISOString(),
            status,
            bookmarks,
            lastVisited,
          },
          null,
          2
        )
      },

      importJSON: (raw) => {
        const parsed = parseProgressBackup(raw)
        if (!parsed.ok) return parsed
        set({
          status: parsed.data.status,
          bookmarks: parsed.data.bookmarks,
          lastVisited: parsed.data.lastVisited,
        })
        return { ok: true }
      },

      reset: () =>
        set({
          ...DEFAULT_PERSISTED,
          revealed: {},
        }),
    }),
    {
      name: "ihb:v1",
      version: 1,
      storage: createJSONStorage(() => createSafeStorage()),
      partialize: (state) => ({
        status: state.status,
        bookmarks: state.bookmarks,
        lastVisited: state.lastVisited,
      }),
      migrate: (persistedState) => {
        const raw = (persistedState ?? {}) as Partial<{
          status: Record<string, unknown>
          bookmarks: unknown[]
          lastVisited: Record<string, unknown>
        }>
        const status: Record<string, ArticleStatus> = {}
        if (raw.status && typeof raw.status === "object") {
          for (const [k, v] of Object.entries(raw.status)) {
            const s = normalizeStatus(v)
            if (s) status[k] = s
          }
        }
        const bookmarks = Array.isArray(raw.bookmarks)
          ? Array.from(
              new Set(
                raw.bookmarks.filter((x): x is string => typeof x === "string")
              )
            )
          : []
        const lastVisited: Record<string, string> = {}
        if (raw.lastVisited && typeof raw.lastVisited === "object") {
          for (const [k, v] of Object.entries(raw.lastVisited)) {
            if (typeof v === "string") lastVisited[k] = v
          }
        }
        return { status, bookmarks, lastVisited }
      },
    }
  )
)
