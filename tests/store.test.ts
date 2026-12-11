import { beforeEach, describe, expect, it } from "vitest"

interface MockStorage {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
  clear: () => void
}

const BackingMap = new Map<string, string>()

const mockLocalStorage: MockStorage = {
  getItem: (key) => BackingMap.get(key) ?? null,
  setItem: (key, value) => {
    BackingMap.set(key, value)
  },
  removeItem: (key) => {
    BackingMap.delete(key)
  },
  clear: () => {
    BackingMap.clear()
  },
}

Object.defineProperty(globalThis, "localStorage", {
  value: mockLocalStorage,
  configurable: true,
  writable: true,
})

const { parseProgressBackup, useProgressStore } =
  await import("../src/store/useProgressStore.ts")
const {
  clampSidebarWidth,
  DEFAULT_SIDEBAR_WIDTH,
  resolveTheme,
  useSettingsStore,
} = await import("../src/store/useSettingsStore.ts")

describe("useProgressStore", () => {
  beforeEach(() => {
    BackingMap.clear()
    useProgressStore.getState().reset()
  })

  it("persists status, bookmarks, and lastVisited under ihb:v1 without persisting revealed", () => {
    const store = useProgressStore.getState()
    store.setStatus("demo.foundations.variables-and-references", "completed")
    store.setStatus("demo.foundations.complexity-and-big-o", "revisit")
    store.toggleBookmark("demo.foundations.variables-and-references")
    store.setLastVisited("demo", "demo.foundations.variables-and-references")
    store.setRevealed("demo.foundations.variables-and-references", true)

    expect(useProgressStore.getState().revealed).toEqual({
      "demo.foundations.variables-and-references": true,
    })

    const raw = BackingMap.get("ihb:v1")
    expect(raw).toBeDefined()
    const persisted = JSON.parse(raw!) as {
      state: Record<string, unknown>
      version: number
    }
    expect(persisted.version).toBe(1)
    expect(persisted.state).toEqual({
      status: {
        "demo.foundations.variables-and-references": "completed",
        "demo.foundations.complexity-and-big-o": "revisit",
      },
      bookmarks: ["demo.foundations.variables-and-references"],
      lastVisited: { demo: "demo.foundations.variables-and-references" },
    })
    expect(persisted.state.revealed).toBeUndefined()

    store.setStatus("demo.foundations.variables-and-references", undefined)
    store.toggleBookmark("demo.foundations.variables-and-references")
    expect(useProgressStore.getState().status).toEqual({
      "demo.foundations.complexity-and-big-o": "revisit",
    })
    expect(useProgressStore.getState().bookmarks).toEqual([])
  })

  it("exports and imports JSON (including legacy 'known' -> 'completed') and rejects malformed backups", () => {
    const store = useProgressStore.getState()
    store.setStatus("demo.foundations.a", "completed")
    store.toggleBookmark("demo.foundations.a")
    store.setLastVisited("demo", "demo.foundations.a")

    const snapshot = store.exportJSON()
    expect(parseProgressBackup(snapshot).ok).toBe(true)

    store.reset()
    expect(useProgressStore.getState().status).toEqual({})

    const importOk = useProgressStore.getState().importJSON(snapshot)
    expect(importOk).toEqual({ ok: true })
    expect(useProgressStore.getState().status).toEqual({
      "demo.foundations.a": "completed",
    })

    const legacyImport = useProgressStore.getState().importJSON(
      JSON.stringify({
        version: 1,
        status: { "demo.foundations.legacy": "known" },
        bookmarks: [],
        lastVisited: {},
      })
    )
    expect(legacyImport).toEqual({ ok: true })
    expect(useProgressStore.getState().status).toEqual({
      "demo.foundations.legacy": "completed",
    })

    expect(useProgressStore.getState().importJSON("{not-json").ok).toBe(false)
    expect(
      useProgressStore.getState().importJSON(
        JSON.stringify({
          version: 2,
          status: {},
          bookmarks: [],
          lastVisited: {},
        })
      ).ok
    ).toBe(false)
    expect(
      useProgressStore.getState().importJSON(
        JSON.stringify({
          version: 1,
          status: { "demo.foundations.a": "archived" },
          bookmarks: [],
          lastVisited: {},
        })
      ).ok
    ).toBe(false)
  })

  it("rehydrates and migrates legacy 'known' and corrupted storage cleanly", async () => {
    BackingMap.set(
      "ihb:v1",
      JSON.stringify({
        version: 0,
        state: {
          status: {
            "demo.foundations.a": "known",
            "demo.foundations.bad": "invalid",
          },
          bookmarks: ["demo.foundations.a", 123, "demo.foundations.a"],
          lastVisited: { demo: "demo.foundations.a", invalid: 42 },
        },
      })
    )

    await useProgressStore.persist.rehydrate()
    const hydrated = useProgressStore.getState()
    expect(hydrated.status).toEqual({ "demo.foundations.a": "completed" })
    expect(hydrated.bookmarks).toEqual(["demo.foundations.a"])
    expect(hydrated.lastVisited).toEqual({ demo: "demo.foundations.a" })
  })
})

describe("useSettingsStore", () => {
  beforeEach(() => {
    BackingMap.clear()
    useSettingsStore.getState().resetSettings()
  })

  it("persists theme, fontScale, collapsedChapters, and clamped sidebarWidth under ihb:settings:v1", () => {
    expect(clampSidebarWidth(100)).toBe(220)
    expect(clampSidebarWidth(900)).toBe(420)
    expect(clampSidebarWidth(305.6)).toBe(306)

    const settings = useSettingsStore.getState()
    settings.toggleTheme()
    expect(useSettingsStore.getState().theme).toBe("light")

    settings.setFontScale(1.1)
    settings.setSidebarWidth(500)
    settings.setChapterCollapsed("demo:foundations", true)

    expect(useSettingsStore.getState().sidebarWidth).toBe(420)
    expect(resolveTheme("system")).toBe("dark")

    const raw = BackingMap.get("ihb:settings:v1")
    expect(raw).toBeDefined()
    const parsed = JSON.parse(raw!) as {
      state: { theme: string; fontScale: number; sidebarWidth: number }
      version: number
    }
    expect(parsed.version).toBe(2)
    expect(parsed.state.theme).toBe("light")
    expect(parsed.state.fontScale).toBe(1.1)
    expect(parsed.state.sidebarWidth).toBe(420)

    useSettingsStore.getState().resetSettings()
    expect(useSettingsStore.getState().theme).toBe("dark")
    expect(useSettingsStore.getState().sidebarWidth).toBe(DEFAULT_SIDEBAR_WIDTH)
  })

  it("sanitizes invalid persisted settings during migrate", async () => {
    BackingMap.set(
      "ihb:settings:v1",
      JSON.stringify({
        version: 1,
        state: {
          theme: "sepia",
          fontScale: 3,
          reducedMotion: "yes",
          sidebarWidth: 9999,
        },
      })
    )

    await useSettingsStore.persist.rehydrate()
    const state = useSettingsStore.getState()
    expect(state.theme).toBe("dark")
    expect(state.fontScale).toBe(1)
    expect(state.reducedMotion).toBeNull()
    expect(state.sidebarWidth).toBe(420)
  })
})
