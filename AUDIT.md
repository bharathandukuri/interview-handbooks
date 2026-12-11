# Visual Hierarchy Audit (`AUDIT.md`)

**Scope:** Read-only Phase 1 baseline audit of `src/`, `index.html`, and `content/demo/handbook.yml` (excluding third-party `node_modules/` and `dist/`). No content or source files were modified.  
**Production vs. Dev Specimen Note:** `src/views/KitView.tsx` and `src/views/kitFixtures.ts` (mounted at `/_kit`) form an internal styleguide/specimen route; counts below separate **production (`prod`)** from **dev kit (`dev`)**.

---

## 1. Gradients

**Total actual gradients: 1** (plus 0 `radial-gradient`, `conic-gradient`, `repeating-linear-gradient`, or `bg-clip-text`).

| File & Line                          | Component        | Usage                                      | Details                                                                                                                                       |
| :----------------------------------- | :--------------- | :----------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/views/HandbookPicker.tsx:47-50` | `HandbookPicker` | Top 4px accent strip on each handbook card | Inline `style={{ backgroundImage: \`linear-gradient(90deg, ${hb.accent}, ${hb.accent2})\` }}` blending blue (`#4A90E2`) to yellow (`#FFD43B`) |

_(Note: pattern searches for `from-`/`clip` also match Tailwind/Radix directional utility classes like `slide-in-from-*` in `ui/dropdown-menu.tsx`, `ui/sheet.tsx`, `ui/tooltip.tsx` and `bg-clip-padding` in `ui/button.tsx` / `ui/sheet.tsx`; those are animation origins/box clipping, not color gradients.)_

---

## 2. Distinct Accent & Bright Colors

The current theme defines **two brand accents** (`--accent` blue and `--accent-2` yellow) plus **three saturated semantic/difficulty hues** (`--easy` green, `--medium` amber, `--hard` red), along with `-soft` translucent background mixes and `-ring` glow mixes in `src/styles/tokens.css`.

### Exact Token & Class Occurrence Counts

| Color / Family                                                           | Palette Values (`dark` / `light`)                                                      |  `prod` | `dev` (`_kit`) | Combined | Primary Usage Sites                                                                                                                                                                                                                                                                                                                                                                        |
| :----------------------------------------------------------------------- | :------------------------------------------------------------------------------------- | ------: | -------------: | -------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Primary Blue Accent** (`--accent*`, `*-brand`, `*-primary`, `#4a90e2`) | `#4A90E2` / `--accent` (`content/demo/handbook.yml:5`, `tokens.css:22`)                | **125** |             16 |      141 | Active nav/TOC, icons (`HandbookIcon`, `ChapterIcon`), links, headings hover, buttons, focus rings, `Callout` (`note`, `insight`), `PredictBlockView`, `ProgressBar`/`ProgressRing`/`ui/progress`, `CompareBlockView` dot, `CodeBlock`/`QaBlockView` labels; + URL-encoded `%234A90E2` in `index.html:9` favicon                                                                           |
| **Secondary Yellow Accent** (`--accent-2`, `brand-2`, `#ffd43b`)         | `#FFD43B` (`content/demo/handbook.yml:6`, `tokens.css:23`)                             |  **13** |              3 |       16 | `HandbookPicker` gradient, `CompareBlockView:48` right-column dot, `FilterBar:307` & `RevisionView:65` active `"Most asked"` border+tint, `MermaidDiagram:50` secondary border                                                                                                                                                                                                             |
| **Green / Emerald** (`--easy`, `--easy-soft`, `*-easy`)                  | `#34D399` / `#059669`                                                                  |  **39** |              8 |       47 | `DifficultyBadge` (`easy`), `StatusToggle` (`Completed`), `Callout` (`tip`), `CodeBlock` (`fix` frame/tint/title), `PredictBlockView` correct answer, `ProgressBar`/`ProgressRing` 100% fill, `ChapterView` completed icon box & label, `Sidebar` completed dot, `Copied` confirmation in `CodeBlock`/`MermaidDiagram`/`ProblemBlocks`                                                     |
| **Amber** (`--medium`, `--medium-soft`, `*-medium`)                      | `#FBBF24` / `#B45309`                                                                  |  **33** |              8 |       41 | `DifficultyBadge` (`medium`), `StatusToggle` (`Revisit`), `Callout` (`warning`, `complexity`), `Most asked` text & `Flame` icon (`ArticleReader`, `ProblemHeader`, `FilterBar`, `RevisionView`), `HintsBlockView` (`Lightbulb` + `Hint N:`), `ProgressView` revisit counter, `ChapterView`/`Sidebar` revisit indicator                                                                     |
| **Red / Coral** (`--hard`, `--hard-soft`, `*-destructive`)               | `#F87171` / `#DC2626`                                                                  |  **68** |              8 |       76 | 37 shadcn `destructive` / `aria-invalid` styles in `ui/` (`badge`, `button`, `dropdown-menu`, `input`, `input-group`, `textarea`, `toggle`); 31 app/token uses (`Callout` `pitfall`, `CodeBlock` `trap` frame/tint/title, `PredictBlockView` wrong state, `DifficultyBadge` `hard`, `FilterBar` dot, `ChapterView`, `MermaidDiagram` error, `ErrorBoundary`, `BookmarksView` hover remove) |
| **Tailwind Default Color Scales** (`blue-500`, `amber-500`, etc.)        | —                                                                                      |   **0** |              0 |        0 | None (all colors go through custom CSS variables/aliases)                                                                                                                                                                                                                                                                                                                                  |
| **Black / White Opacity Overlays** (`bg-black/*`, `ring-white/*`)        | `rgba(0,0,0,*)`, `rgba(255,255,255,*)`                                                 |   **3** |              0 |        3 | `ui/dialog.tsx:42` (`bg-black/55`), `ui/sheet.tsx:38` (`bg-black/10`), `ui/command.tsx:53` (`ring-white/5`)                                                                                                                                                                                                                                                                                |
| **Dev Kit Preview Accents & Specimen Hexes**                             | `#EA580C`, `#F97316`, `#38BDF8`, `#10B981`, `#818CF8`, `#FACC15` + Shiki fixture hexes |   **0** |            144 |      144 | `KitView.tsx` language preview buttons + inline HTML Shiki syntax tokens in `KitView.tsx` / `kitFixtures.ts`                                                                                                                                                                                                                                                                               |

_(Neutral surface/text tokens in `tokens.css` & `base.css`: Dark `#0b0d12` / `#11141b` / `#171b24` / `#232836` / `#e8eaf0` / `#9aa3b5` / `#6b7385`; Light `#fafaf8` / `#ffffff` / `#f3f4f6` / `#e5e7eb` / `#12141a` / `#5b6475` / `#8a93a5`.)_

---

## 3. Stacked Decoration & Nested Bordered Containers

### A. Elements Stacking Multiple Decorations (`border` + `shadow` + background tint + `ring` / `blur`)

1. **Non-floating elements with `border` + `shadow` + surface tint:**
   - `src/components/ui/handbook-icon.tsx:85` (`HandbookIcon`): `rounded-lg border border-border bg-surface-2 shadow-xs` + colored icon inside.
   - `src/views/NotFound.tsx:24-25`: outer `border border-border bg-surface shadow-(--shadow-card)` card around `border border-border bg-surface-2 text-brand` icon square.
   - `src/app/ErrorBoundary.tsx:38`: `rounded-xl border border-border bg-card shadow-(--shadow-card)`.
   - `src/routes/[_]kit.tsx:13`: `rounded-2xl border border-border bg-surface shadow-(--shadow-card)`.
   - `src/views/KitView.tsx` (15+ showcase boxes): stack `border border-border bg-surface shadow-(--shadow-card)` + hover `shadow-(--shadow-card-hover)`.
   - `src/styles/tokens.css:82-84,107-109,125-128`: `--shadow-card` (`0 0 0 1px var(--border)` in dark mode) duplicates Tailwind `border`, and `--shadow-card-hover` adds an accent glow (`0 0 0 1px var(--accent-ring), 0 10px 28px -12px var(--accent-soft)`).
   - `src/components/ui/sidebar.tsx:242,534`: floating sidebar stacks `rounded-lg shadow-sm ring-1`; `outline` button variant uses `shadow-[0_0_0_1px_var(--sidebar-border)]`.
2. **Non-floating reading/UI elements stacking `border` + colored/tinted background + saturated text:**
   - `src/components/features/CodeBlock.tsx:68-71`: outer `rounded-xl border` + tinted `bg` (`--hard-soft`/`--easy-soft` over `--surface-2` for `trap`/`fix`, or `bg-surface-2`) + inner `border-b` header + inner `bg-surface` language badge.
   - `src/components/ui/difficulty-badge.tsx:38-45`: `border` (`color-mix` 40%) + `--*-soft` `backgroundColor` + colored dot + colored label.
   - `src/components/features/StatusToggle.tsx:54,75`: active state stacks colored `border` (`55%` `--easy`/`--medium`) + `--easy-soft`/`--medium-soft` bg + colored icon/text; inactive stacks `border-border bg-surface-2`.
   - `src/components/features/FilterBar.tsx:307` & `src/views/RevisionView.tsx:65`: active `"Most asked"` button stacks yellow `--accent-2` border + `--accent-2` 14% tint + amber `Flame` icon.
   - `src/components/article/PredictBlockView.tsx:85-90`: answer options combine `border` + surface/semantic fill (`--easy-soft`, `--hard-soft`, `--accent-soft`, or `bg-surface`).
   - `src/components/ui/callout.tsx:84-87`: 3px colored `border-l-3` + `color-mix` 55% semantic fill + colored icon & label.
   - `src/components/layout/TopBar.tsx:60` & `MobileNav.tsx:38`: `border-b`/`border-t` + `bg-*/85-95 backdrop-blur-md`; `TopBar` controls use `border-input bg-surface-2`.
3. **Floating layers (dialogs, menus, command palette):**
   - `ui/command.tsx:53`: `border border-border bg-surface shadow-2xl ring-1 ring-white/5`.
   - `ui/dialog.tsx:64`, `ui/dropdown-menu.tsx:44,246`, `ui/sheet.tsx:63`: `bg-popover` + `shadow-md`/`lg` + `ring-1 ring-foreground/10` (overlay has `backdrop-blur-xs`).

### B. Nested Bordered Containers (Card Inside Card / Border Inside Border)

- **Handbook Picker (`src/views/HandbookPicker.tsx:44-61`):** Bordered `bg-surface` card -> linear-gradient top bar -> bordered `bg-surface-2` `HandbookIcon` box.
- **Grouped List Cards (`ChapterView.tsx:118-139`, `HandbookHome.tsx:187`, `BookmarksView.tsx:54`, `ProgressView.tsx:140,192`, `RevisionView.tsx:125`):** Outer `rounded-xl border border-border bg-surface` container with `divide-y` rows -> rows nest `rounded-lg bg-surface-2`/tinted index boxes (`ChapterView:132`) and bordered inline-code pills (`InlineCodeTitle` / `.prose-card :not(pre) > code`).
- **Article Reading Blocks inside `SectionRenderer` / `QaBlockView` / `PredictBlockView`:**
  - `QaBlockView.tsx:24-79` (`border-y` wrapper) -> `TabsList` (`bg-muted` bordered/pill tabs) -> `TabsContent` (`border-l-2`) -> inner `CodeBlock` or bordered prose `<table>` / `.katex-display`.
  - `PredictBlockView.tsx:32-180` (`border-l-2` block) -> `CodeBlock` (`border bg-surface-2` + `border-b` header + `bg-surface` pill) + bordered option buttons (`border bg-surface`) + `bg-surface-2/70` output card.
  - `PitfallBlockView.tsx:13-25`: 2-column grid of two tinted bordered `CodeBlock` cards (`Avoid` + `Prefer`), each with header bar (`border-b`) and `bg-surface` language pill.
  - `CodeBlock.tsx:86-197`: outer `border bg-surface-2` -> `border-b` header -> `bg-surface` pill -> optional `border-t bg-surface` Output sub-card -> optional `border-t bg-surface` footer.
  - `ProblemBlocks.tsx:88-93` (`TestCaseBlockView`): `rounded-lg border` outer box -> 2-column `divide-x/y` grid -> `border-b bg-surface-2/50` header panes + `bg-surface/60` pre blocks.
  - `MermaidDiagram.tsx:181-262`: `rounded-xl border bg-surface-2/60` -> `border-b` `<figcaption>` -> `bg-surface` language chip -> on error, nested `rounded-lg border bg-surface` `<pre>`.
  - `CompareBlockView.tsx:21-88`: `rounded-lg border` scroll wrapper around `<tr class="border-b">` and `divide-y` rows; fallback markdown tables also inherit `.prose-card th, td { border: 1px solid var(--border) }`.
  - `src/styles/prose.css:59-66,147-156`: `.katex-display` adds a `border` + `bg-surface-2` box around math blocks; `:not(pre) > code` & `InlineCodeTitle.tsx:17` add `border` + `bg-surface-2` boxes around every inline code span (including inside headings, callouts, and tables).
- **Dialogs & Chrome:**
  - `TopBar.tsx:162,179`: `border-b` navbar -> `border-input bg-surface-2` Search/Shortcut/Theme buttons -> `<Kbd>` pill inside Search.
  - `KeyboardShortcutsDialog.tsx:47-70`: `DialogContent` (`ring-1`) -> `border bg-surface-2/40` shortcut list -> `<Kbd className="border bg-surface">` key pills.
  - `ProgressView.tsx:297-317`: `DialogContent` (`ring-1`) -> `rounded-xl border bg-surface-2` import summary box.
  - `CommandPalette.tsx` (`ui/command.tsx:53`): `DialogContent` (`border shadow-2xl ring-1`) -> `border-b` input + `border bg-surface-2` result chapter/tag chips & `<Badge variant="outline">`.
  - `NotFound.tsx:24-25`: outer `border bg-surface shadow-(--shadow-card)` -> inner `border bg-surface-2` icon box.
- **Border Radius Fragmentation:** Production uses **17 distinct radius utilities/overrides** (`rounded-lg`: 27, `rounded-md`: 22, `rounded-xl`: 21, `rounded-full`: 9, `rounded-[min(...)]`: 6, `rounded-2xl`: 4, `rounded-none`: 4, `rounded-[calc(...)]`: 3, plus `rounded`, `rounded-r`, `rounded-b`, `rounded-sm`, `rounded-xs`, `rounded-4xl`, `rounded-[2px]`, `rounded-l`, `rounded-t`, `rounded-[inherit]`).

---

## 4. Badges, Pills, Chips, and Icon-in-Colored-Box Elements

| Element / Component                                       | Locations                                                                                                                                                   | Visual Styling                                                                                                          | Carries Real Info vs. Decoration                                                                      |
| :-------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------- |
| **`DifficultyBadge`** (`ui/difficulty-badge.tsx`)         | `ArticleReader:197`, `ProblemHeader:42`, `KitView`                                                                                                          | Rounded-4xl pill, 40% colored border, `--*-soft` bg, colored dot, colored label                                         | **Real info** (difficulty), **over-styled** (3 hues + border + tint + dot)                            |
| **`Badge variant="outline"`** (`SearchResults:52`)        | `SearchResults.tsx:52`, `KitView`                                                                                                                           | `rounded-4xl border` pill showing `"article"` / `"problem"`                                                             | **Real info**, redundant chrome in dense search rows                                                  |
| **Search metadata chips** (`SearchResults:60,67`)         | `SearchResults.tsx:60,67`                                                                                                                                   | `rounded border bg-surface-2` chapter chip + up to 2 `#tag` chips                                                       | **Chapter chip = heavy framing for plain text; `#tag` chips = noisy decoration** in results           |
| **`HandbookIcon`** (`ui/handbook-icon.tsx:82`)            | `Sidebar:119`, `HandbookPicker:55` (stripped in `HandbookHome:46`)                                                                                          | `rounded-lg border border-border bg-surface-2 shadow-xs` box wrapping brand-colored SVG                                 | **Pure decoration** (classic icon-in-colored/bordered-square)                                         |
| **`NotFound` icon box** (`NotFound:25`)                   | `src/views/NotFound.tsx:25`                                                                                                                                 | `size-11 rounded-xl border bg-surface-2 text-brand`                                                                     | **Pure decoration**                                                                                   |
| **Chapter index / status square** (`ChapterView:131-148`) | `src/views/ChapterView.tsx:131`                                                                                                                             | `size-7 rounded-lg` box (`--easy-soft` green, `--medium-soft` amber, or `bg-surface-2`)                                 | **Status carries info; boxed `01`/`02` & tinted boxes are decorative noise**                          |
| **Language / diagram tag chip**                           | `CodeBlock:110`, `MermaidDiagram:189`                                                                                                                       | `rounded-md bg-surface px-1.5 py-0.5 font-mono`                                                                         | **Minimal info**; competing pill inside header bar                                                    |
| **`Most asked` indicator / toggle**                       | `ArticleReader:202`, `ProblemHeader:46`, `FilterBar:307`, `RevisionView:65`                                                                                 | Amber `--medium` text/`Flame` icon; yellow `--accent-2` border+tint when toggled                                        | **Real info/filter**, uses misleading warning/yellow color styling                                    |
| **`StatusToggle` pills** (`StatusToggle.tsx`)             | `ArticleReader:224`, `ProblemHeader:69`, `KitView`                                                                                                          | Two bordered toggle buttons (`Completed`/`Revisit`) turning green (`--easy`) / amber (`--medium`) with embedded `<Kbd>` | **Real state/action**, overly loud green/amber pills with nested keycaps                              |
| **`FilterBar` colored dots & filter chips**               | `FilterBar:26-29,135,190-362`                                                                                                                               | `ToggleGroup` (with green/amber/red dots) + 4 bordered chip buttons                                                     | **Functional filters**, colored dots & 5 separate button outlines clutter header                      |
| **Compare header dots** (`CompareBlockView:37,47`)        | `CompareBlockView.tsx:37,47`                                                                                                                                | Two `size-1.5 rounded-full` dots in `--accent` blue & `--accent-2` yellow                                               | **Pure decoration**                                                                                   |
| **Sidebar status dots** (`Sidebar:303-312`)               | `src/components/layout/Sidebar.tsx:303`                                                                                                                     | `size-1.5 rounded-full` dots in green, amber, blue, or border gray                                                      | **Real info** (progress + current page), adds visual confetti down sidebar                            |
| **`<Kbd>` keycap chips** (`ui/kbd.tsx`)                   | `TopBar:168,186`, `StatusToggle:61,82`, `ArticleReader:316,338`, `ThemeToggle:77`, `CommandPalette:363-368`, `command.tsx:82`, `KeyboardShortcutsDialog:70` | `rounded-sm bg-muted` (or `border bg-surface`) mono key badges                                                          | **Useful in palette/dialogs/tooltips**; **visual clutter** inside article action & pagination buttons |
| **Inline code bordered pills**                            | `InlineCodeTitle.tsx:17`, `prose.css:59-66`                                                                                                                 | `rounded-md border border-border bg-surface-2` on all inline backticks                                                  | **Inline formatting over-styled** as bordered chips in headings and prose                             |
| **Unread / Kit-only badges**                              | `ui/sidebar.tsx:625` (`SidebarMenuBadge`, unused), `KitView:404,566-598`                                                                                    | Rounded pill specimens                                                                                                  | Kit / unused primitive only                                                                           |

---

## 5. Animations & Transitions

**On-load page/hero entrance animations:** **0** (no mount fade/slide animations on views or cards).  
**Reduced-motion coverage:** `src/app/providers.tsx:199` configures `<MotionConfig reducedMotion={motionPolicy}>`; `src/styles/base.css:91-109` forces `animation-duration` and `transition-duration` to `0.01ms !important` under both `@media (prefers-reduced-motion: reduce)` and `[data-reduced-motion="true"]`.

### A. Continuous / Looping Animations (2)

| File & Line                        | Animation                               | Trigger / Scope                                                                            |
| :--------------------------------- | :-------------------------------------- | :----------------------------------------------------------------------------------------- |
| `src/components/ui/skeleton.tsx:7` | `animate-pulse` (infinite opacity loop) | Async `MermaidDiagram` SVG loading state (`MermaidDiagram.tsx:265`) and `KitView` specimen |
| `src/components/ui/sonner.tsx:25`  | `animate-spin` (infinite rotation)      | Loading-state toast spinner (`Loader2Icon`)                                                |

### B. Framer Motion (`motion/react`) Transitions (5 Call Sites in 4 Files)

| File & Line                                           | Component           | Animation Details                                                                               | Timing             |
| :---------------------------------------------------- | :------------------ | :---------------------------------------------------------------------------------------------- | :----------------- |
| `src/components/article/PredictBlockView.tsx:139-192` | `PredictBlockView`  | `AnimatePresence` + `motion.div`: `opacity: 0 <-> 1`, `height: 0 <-> "auto"` on output reveal   | 200ms cubic-bezier |
| `src/components/article/ProblemBlocks.tsx:162-184`    | `HintsBlockView`    | `AnimatePresence` + `motion.div`: `opacity: 0 -> 1`, `y: 4 -> 0` per revealed hint              | 160ms cubic-bezier |
| `src/components/article/ProblemBlocks.tsx:235-258`    | `SolutionBlockView` | `AnimatePresence` + `motion.div`: `opacity: 0 <-> 1`, `height: 0 <-> "auto"` on reveal          | 200ms cubic-bezier |
| `src/components/article/QaBlockView.tsx:49-84`        | `QaBlockView`       | `AnimatePresence` + `motion.div`: `opacity: 0 <-> 1`, `height: 0 <-> "auto"` on expand/collapse | 200ms cubic-bezier |
| `src/components/features/StatusToggle.tsx:44-84`      | `StatusToggle`      | Two `motion.button` controls with `whileTap={{ scale: 0.98 }}` press feedback                   | 120ms cubic-bezier |

### C. CSS & Radix Transitions (`tw-animate-css` + CSS transitions)

- **Progress fill / SVG stroke transitions (320ms):** `ProgressBar.tsx:41` (`transition-[width,background-color] duration-(--duration-slow)`, includes `motion-reduce:transition-none`), `ProgressRing.tsx:65` (`transition-[stroke-dashoffset,stroke] duration-(--duration-slow)` — lacks `motion-reduce:` class, handled by global rule), `ui/progress.tsx:23` (`transition-all`).
- **Hover icon / button nudges:** `group-hover:translate-x-0.5` on arrows (`HandbookPicker.tsx:63`, `HandbookHome.tsx:148,210`, `ChapterView.tsx:183`), `active:not-aria-[haspopup]:translate-y-px` (`ui/button.tsx:7`).
- **Accordion / chevron rotations (120ms):** `Sidebar.tsx:264`, `ArticleToc.tsx:157`, `QaBlockView.tsx:42`, plus `ui/accordion.tsx:69` (`animate-accordion-down`/`up`).
- **Overlay enter/exit (100–200ms):** `ui/dialog.tsx:42,64` (`fade-in/out`, `zoom-in-95`), `ui/dropdown-menu.tsx:44,246` (`fade`, `zoom-95`, `slide-in-from-*`), `ui/sheet.tsx:38,63` (200ms edge slide), `ui/tooltip.tsx:44` (`fade`, `zoom-95`, `slide-in-from-*`), `ui/sidebar.tsx:218,230,463` (200ms linear width/position).
- **Card shadow hover transitions (200ms):** `KitView.tsx:370,544` (`transition-shadow duration-200 hover:shadow-(--shadow-card-hover)`).

---

## 6. Screen-by-Screen Competition for Attention (Top 3 per Surface)

1. **Sidebar (`Sidebar.tsx`)**
   1. **Boxed icon badge at top** (`HandbookIcon` in bordered `bg-surface-2 shadow-xs` with brand-colored SVG).
   2. **Vertical column of colored article dots** (`--easy` green, `--medium` amber, `brand` blue) plus active `text-brand` highlighting on both `"Learn"` links and article/chapter rows.
   3. **Right-side tabular counts + chevron triggers** (`0/3 >`) competing horizontally with truncated chapter titles.
2. **Navbar (`TopBar.tsx` + `MobileNav.tsx`)**
   1. **Framed `Search...` control** (`bg-surface-2` + border + blue `--accent-ring` hover + `<Kbd>` shortcut pill).
   2. **Two neighboring bordered `bg-surface-2` utility controls** (shortcuts icon button + theme dropdown button with text label).
   3. **Translucent blur bar + accented current-chapter icon** (`bg-background/85 backdrop-blur-md`, `text-brand` `ChapterIcon` in breadcrumbs; blue `text-brand` icons on `MobileNav`).
3. **Chapter Page & Overview Pages (`ChapterView.tsx`, `FilterBar.tsx`, `HandbookHome.tsx`, `HandbookPicker.tsx`)**
   1. **Dense `FilterBar` toolbar** (difficulty `ToggleGroup` with red/amber/green dots + 4 outlined chip/dropdown buttons including yellow `--accent-2` highlighted `Most asked` + counter).
   2. **Double-contained list rows**: bordered `bg-surface` container -> divided rows -> `01`/check index squares (`bg-surface-2`, `--easy-soft`, `--medium-soft`) + bordered inline-code pills in titles.
   3. **Multi-colored row metadata & picker chrome** (`text-brand` `"Problem"`, colored difficulty labels, shifting hover arrows, and on `HandbookPicker`: multi-color linear-gradient top bar + large `HandbookIcon` box).
4. **Content Cards & Reading View (`ArticleReader.tsx`, `CompareBlockView`, `MermaidDiagram`, `QaBlockView`, `prose.css`)**
   1. **Boxed backtick spans everywhere** (`:not(pre) > code` & `InlineCodeTitle` put `1px` bordered `bg-surface-2` chips inside `h1`/`h2`/`h3` headings and body prose).
   2. **Bright micro-accents inside blocks**: blue + yellow `CompareBlockView` dots, uppercase `text-brand` `"REVEAL ANSWER"` headers (`QaBlockView`), bordered `bg-surface-2/60` `MermaidDiagram` wrapper with blue icon & language chip, bordered `.katex-display` math boxes.
   3. **Busy article header**: saturated `DifficultyBadge` pill + amber `"Most asked"` text + `StatusToggle` buttons (`Completed`/`Revisit` with `<Kbd>`) + `Save` button above the `h1`.
5. **Code Blocks (`CodeBlock.tsx`, `PitfallBlockView.tsx`)**
   1. **Trap/Fix full-frame tinting**: `PitfallBlockView` (`Avoid`/`Prefer`) colors the border, tinted background (`color-mix` red/green over `surface-2`), header divider, and title text in `--hard` red / `--easy` green.
   2. **Heavy multi-zone frame**: `border-b` header bar with `bg-surface` language badge + icon buttons (turning `--easy` green on `"Copied"`) + optional `bg-surface border-t` Output sub-panel + footer slot.
   3. **Multi-hue syntax colors inside bordered boxes** + CSS line-number gutters nested inside sections/predict/Q&A tabs.
6. **Callouts / Tips / Warnings (`Callout.tsx`)**
   1. **Thick 3px saturated left rule** (`--easy` green, `--hard` red, `--medium` amber, `--accent` blue).
   2. **Full-width colored tint fill** (`color-mix` 55% of `--*-soft`).
   3. **Saturated header icon + colored title** pulling the eye away from the neutral body text inside.
7. **Progress Indicators (`ProgressBar.tsx`, `ProgressRing.tsx`, `ui/progress.tsx`, `ProgressView.tsx`, `Sidebar.tsx`)**
   1. **Hue flipping on completion**: `ProgressBar`/`ProgressRing` switch from `--accent` blue to `--easy` green at 100%, while `ui/progress.tsx` (`HandbookHome`, `ChapterView`) stays `bg-primary` (inconsistent visual language).
   2. **Redundant multi-format metrics on `ProgressView`**: 64px `ProgressRing` + text counts + chapter `ProgressBar` list inside bordered `bg-surface` box + amber `"N revisit"` callout.
   3. **Always-visible progress chrome** in `Sidebar` (`0/3` counters + green/amber/blue dots on every chapter/article row).
8. **Quiz / Problem Blocks (`ProblemHeader.tsx`, `ProblemBlocks.tsx`, `PredictBlockView.tsx`)**
   1. **Interactive state highlights (`PredictBlockView`)**: blue left accent rule (`border-[var(--accent)]/60`) + nested bordered `CodeBlock` + 2-column option cards lighting up in blue, `--easy-soft` green, or `--hard-soft` red borders/fills + check/X icons.
   2. **Competing colored problem sub-blocks (`ProblemBlocks`)**: amber `Lightbulb` + amber `border-l-2` `"Hint N:"` strips; blue uppercase `"WALKTHROUGH"` heading in `SolutionBlockView`; two-pane bordered Input/Output `TestCaseBlockView` with `bg-surface-2/50` copy headers flashing green `--easy` on copy.
   3. **Header metadata + button strip (`ProblemHeader`)**: `DifficultyBadge` pill + amber `"Most asked"` + monospace limits/IO specs + bordered `StatusToggle` buttons with `<Kbd>` hints.

---

## After (Phase 2 + 3 Refactor)

Verified across all `96` source files in `src/` (`.ts`, `.tsx`, `.css`) after Steps 1–7:

| Metric                                                                               |                     Before (`prod` / `dev`)                     |                After (`prod` / `dev`)                 | Notes                                                                                                                                                                                                                                                                    |
| :----------------------------------------------------------------------------------- | :-------------------------------------------------------------: | :---------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Gradients (`bg-gradient-*`, `linear-gradient`, `bg-clip-text`)**                   |                     `1` (`HandbookPicker`)                      |                        **`0`**                        | Top multi-color strip removed from `HandbookPicker`                                                                                                                                                                                                                      |
| **Brand accents (`--accent*`, `--accent-2*`, `brand-2`)**                            |       `2` accents (`13` prod + `3` dev `--accent-2` refs)       |        **`1` accent (`0` prod `--accent-2`)**         | Only `--accent` (`#4a90e2`) remains in UI; `accent2` kept only in `src/lib/schema.ts:54` & `src/lib/types.ts:204` for YAML compatibility                                                                                                                                 |
| **Primary accent refs (`--accent`, `*-brand`, `*-primary`)**                         |                  `125` prod / `16` dev (`141`)                  |            **`24` prod / `4` dev (`28`)**             | Scoped to tokens, primary CTA buttons/links, active nav/TOC items, progress fills, and `:focus-visible` rings                                                                                                                                                            |
| **Semantic state hues & refs (`--success`, `--warning`, `--danger`, `destructive`)** |           `140` prod (`--easy`, `--medium`, `--hard`)           |   **`36` non-UI prod / `9` `ui/` / `6` dev (`51`)**   | Renamed & muted (`#4ea878`/`#1e7e4e`, `#d4a24c`/`#a16207`, `#d96b6b`/`#b93838`); strictly used for difficulty dots, answer correctness, warning/pitfall callouts, `trap`/`fix` labels, error states, and `ui/` destructive/invalid states                                |
| **Shadow classes & non-floating card shadows**                                       |       `--shadow-card` / `--shadow-card-hover` everywhere        | **`0` card/non-floating shadows (`5` floating-only)** | `shadow-lg` (`3`) & `shadow-md` (`2`) remain solely on floating layers (`command.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `sheet.tsx`); `0` `shadow-2xl`, `0` `ring-1`, `0` `backdrop-blur`                                                                              |
| **Nested / stacked bordered surfaces**                                               | Stacked border + shadow + tint across cards, chrome, and blocks |             **Single containment level**              | Removed boxes around `HandbookIcon`, `NotFound`, `Sidebar`, `TopBar`/`MobileNav` controls, `MermaidDiagram`, `InlineCodeTitle`/inline code, `.katex-display`, prose tables, and `CodeBlock` inner bars                                                                   |
| **Radius utilities (`rounded-*`)**                                                   | `17+` distinct variants (`xl`, `2xl`, `4xl`, `min(...)`, etc.)  |     **3-step scale + `rounded-full` (`5` uses)**      | `rounded-sm` (`25`, `6px`), `rounded-md` (`65`, `8px`), `rounded-lg` (`4`, `12px`), directional edges (`10` total matching the 3 steps), `rounded-full` (`5` total for progress tracks/fills, difficulty dot, scrollbar thumb); `0` `xl`/`2xl`/`4xl`/`xs`/`[calc`/`[min` |
| **Static decorative motion (`translate-x-0.5`, card hover shadow)**                  |            `4` arrow nudges + `2` card shadow hovers            |                        **`0`**                        | Retains only the `5` functional `motion/react` reveal/tap sites, Radix overlay transitions, chevron rotations, progress fill transitions, and `2` loading indicators (`Skeleton` pulse, toast spinner)                                                                   |

---

## Acceptance Verification

- `gradient|accent-2|accent2|brand-2` in `src/`: only `src/lib/schema.ts:54` and `src/lib/types.ts:204` (`handbook.yml` data schema).
- `shadow-(--shadow-card` / `shadow-card` in `src/`: **0 matches**.
- Non-floating elements stacking `border` + `bg-*` + `shadow`: **0 matches**.
- Light & dark visual verification completed across Overview, Chapter list, Article view (Mermaid, Predict blocks, Callouts, Pitfalls, Compare tables, Q&A tabs, Code blocks), Problem view (Problem header, constraints, KaTeX math, Examples, Hints, Walkthrough), Progress view, and `/_kit` specimen.
