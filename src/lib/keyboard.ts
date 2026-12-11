import { defineAppHotkeys, type Hotkey } from "@tanstack/react-hotkeys"

export const appHotkeys = defineAppHotkeys({
  "palette.open": {
    hotkey: "Mod+K",
    scope: "global",
    meta: {
      name: "Command palette",
      description: "Open quick search and actions",
    },
    options: {
      preventDefault: true,
      stopPropagation: true,
      ignoreInputs: false,
    },
  },
  "shortcuts.open": {
    hotkey: "Shift+/",
    scope: "global",
    meta: {
      name: "Keyboard shortcuts",
      description: "Open the keyboard shortcuts dialog",
    },
    options: { ignoreInputs: true },
  },
  "theme.toggle": {
    hotkey: "D",
    scope: "global",
    meta: {
      name: "Toggle theme",
      description: "Switch between dark and light theme",
    },
    options: { ignoreInputs: true },
  },
  "article.complete": {
    hotkey: "C",
    scope: "article",
    meta: {
      name: "Mark completed",
      description: "Mark current article as completed",
    },
    options: { ignoreInputs: true },
  },
  "article.revisit": {
    hotkey: "R",
    scope: "article",
    meta: {
      name: "Mark revisit",
      description: "Flag current article for revisit",
    },
    options: { ignoreInputs: true },
  },
  "article.prev": {
    hotkey: "ArrowLeft",
    scope: "article",
    meta: {
      name: "Previous article",
      description: "Navigate to previous article",
    },
    options: { ignoreInputs: true },
  },
  "article.next": {
    hotkey: "ArrowRight",
    scope: "article",
    meta: { name: "Next article", description: "Navigate to next article" },
    options: { ignoreInputs: true },
  },
  "article.back": {
    hotkey: "B",
    scope: "article",
    meta: {
      name: "Back to chapter",
      description: "Return to chapter curriculum",
    },
    options: { ignoreInputs: true },
  },
  "nav.home": {
    hotkey: ["G", "H"],
    scope: "global",
    meta: { name: "Go home", description: "Navigate to handbook overview" },
    options: { ignoreInputs: true, timeout: 800 },
  },
})

const HOTKEY_DISPLAY_OVERRIDES: Record<string, string> = {
  Space: "Space",
  ArrowLeft: "←",
  ArrowRight: "→",
  Backspace: "⌫",
  "Shift+/": "?",
}

export function formatHotkeyLabel(
  hotkey: Hotkey,
  formatForDisplay?: (hk: Hotkey) => string
): string {
  if (typeof hotkey === "string" && hotkey in HOTKEY_DISPLAY_OVERRIDES) {
    return HOTKEY_DISPLAY_OVERRIDES[hotkey]
  }
  const formatted = formatForDisplay
    ? formatForDisplay(hotkey)
    : Array.isArray(hotkey)
      ? hotkey.join(" ")
      : String(hotkey)
  return (
    formatted.trim() ||
    (Array.isArray(hotkey) ? hotkey.join(" ") : String(hotkey))
  )
}

export interface ShortcutItem {
  id: string
  name: string
  description: string
  keys: string[]
  mode: "single" | "sequence" | "alternatives"
}

export interface ShortcutGroup {
  id: string
  title: string
  items: ShortcutItem[]
}

export function getShortcutGroups(
  formatForDisplay?: (hk: Hotkey) => string
): ShortcutGroup[] {
  const fmt = (hk: Hotkey) => formatHotkeyLabel(hk, formatForDisplay)
  const navHomeSeq = appHotkeys["nav.home"].hotkey
  const navHomeKeys = Array.isArray(navHomeSeq)
    ? navHomeSeq.map((part) => fmt(part as Hotkey))
    : [fmt(navHomeSeq ?? "G")]

  return [
    {
      id: "global",
      title: "Global & navigation",
      items: [
        {
          id: "palette.open",
          name: appHotkeys["palette.open"].meta?.name ?? "Command palette",
          description:
            appHotkeys["palette.open"].meta?.description ??
            "Open quick search and actions",
          keys: [fmt(appHotkeys["palette.open"].hotkey ?? "Mod+K")],
          mode: "single",
        },
        {
          id: "shortcuts.open",
          name: appHotkeys["shortcuts.open"].meta?.name ?? "Keyboard shortcuts",
          description:
            appHotkeys["shortcuts.open"].meta?.description ??
            "Open the keyboard shortcuts dialog",
          keys: [fmt(appHotkeys["shortcuts.open"].hotkey ?? "Shift+/")],
          mode: "single",
        },
        {
          id: "theme.toggle",
          name: appHotkeys["theme.toggle"].meta?.name ?? "Toggle theme",
          description:
            appHotkeys["theme.toggle"].meta?.description ??
            "Switch between dark and light theme",
          keys: [fmt(appHotkeys["theme.toggle"].hotkey ?? "D")],
          mode: "single",
        },
        {
          id: "nav.home",
          name: appHotkeys["nav.home"].meta?.name ?? "Go home",
          description:
            appHotkeys["nav.home"].meta?.description ??
            "Navigate to handbook overview",
          keys: navHomeKeys,
          mode: "sequence",
        },
      ],
    },
    {
      id: "article",
      title: "Article reader",
      items: [
        {
          id: "article.complete",
          name: appHotkeys["article.complete"].meta?.name ?? "Mark completed",
          description:
            appHotkeys["article.complete"].meta?.description ??
            "Mark current article as completed",
          keys: [fmt(appHotkeys["article.complete"].hotkey ?? "C")],
          mode: "single",
        },
        {
          id: "article.revisit",
          name: appHotkeys["article.revisit"].meta?.name ?? "Mark revisit",
          description:
            appHotkeys["article.revisit"].meta?.description ??
            "Flag current article for revisit",
          keys: [fmt(appHotkeys["article.revisit"].hotkey ?? "R")],
          mode: "single",
        },
        {
          id: "article.prev",
          name: appHotkeys["article.prev"].meta?.name ?? "Previous article",
          description:
            appHotkeys["article.prev"].meta?.description ??
            "Navigate to previous article",
          keys: [fmt(appHotkeys["article.prev"].hotkey ?? "ArrowLeft"), "P"],
          mode: "alternatives",
        },
        {
          id: "article.next",
          name: appHotkeys["article.next"].meta?.name ?? "Next article",
          description:
            appHotkeys["article.next"].meta?.description ??
            "Navigate to next article",
          keys: [fmt(appHotkeys["article.next"].hotkey ?? "ArrowRight"), "N"],
          mode: "alternatives",
        },
        {
          id: "article.back",
          name: appHotkeys["article.back"].meta?.name ?? "Back to chapter",
          description:
            appHotkeys["article.back"].meta?.description ??
            "Return to chapter curriculum",
          keys: [fmt(appHotkeys["article.back"].hotkey ?? "B")],
          mode: "single",
        },
      ],
    },
  ]
}

export type AppHotkeyKey = keyof typeof appHotkeys
