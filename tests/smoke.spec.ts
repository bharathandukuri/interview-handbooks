import { expect, test } from "@playwright/test"

test.describe("Interview Handbooks learning platform smoke flow", () => {
  test("navigates articles with right-hand TOC, solves Codeforces-style problem, and persists progress", async ({
    page,
  }) => {
    test.setTimeout(60_000)
    await page.goto("/#/demo")

    await expect(
      page.getByRole("heading", { name: "Demo Handbook Learning Track" })
    ).toBeVisible()

    // Open the first featured article
    await page
      .getByRole("link", {
        name: /Variables, References, and Mutability/i,
      })
      .first()
      .click()

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Variables, References, and Mutability",
      })
    ).toBeVisible()

    // Right-hand Table of Contents is sticky on scroll and displays article sections
    const toc = page.locator('[data-slot="article-toc"]')
    await expect(toc).toBeVisible()
    await expect(
      toc.getByRole("button", { name: "Names Bind to Objects" })
    ).toBeVisible()
    await expect(
      toc.getByRole("button", { name: "Mutable vs Immutable & Pitfalls" })
    ).toBeVisible()

    await page.locator("[data-article-section]").last().scrollIntoViewIfNeeded()
    await page.waitForTimeout(100)
    const tocBox = await toc.boundingBox()
    expect(tocBox).not.toBeNull()
    expect(tocBox!.y).toBeGreaterThanOrEqual(60)
    expect(tocBox!.y).toBeLessThanOrEqual(110)

    await toc
      .getByRole("button", { name: "Mutable vs Immutable & Pitfalls" })
      .click()

    // Interactive QA block inside article section reveals answer
    const qaToggle = page
      .locator('[data-slot="qa-block"] button[aria-expanded]')
      .first()
    await expect(qaToggle).toHaveAttribute("aria-expanded", "false")
    await qaToggle.click()
    await expect(qaToggle).toHaveAttribute("aria-expanded", "true")

    // Mark as Completed and Bookmark
    const statusGroup = page.locator('[data-slot="status-toggle"]')
    const completedButton = statusGroup.getByRole("button", {
      name: /^Completed/i,
    })
    await completedButton.click()
    await expect(completedButton).toHaveAttribute("aria-pressed", "true")

    const bookmarkButton = page.getByRole("button", {
      name: /Bookmark article/i,
    })
    await bookmarkButton.click()
    await expect(
      page.getByRole("button", { name: /Remove bookmark/i })
    ).toHaveAttribute("aria-pressed", "true")

    // Reload and verify status + bookmark persist
    await page.reload()
    await expect(
      page
        .locator('[data-slot="status-toggle"]')
        .getByRole("button", { name: /^Completed/i })
    ).toHaveAttribute("aria-pressed", "true")
    await expect(
      page.getByRole("button", { name: /Remove bookmark/i })
    ).toHaveAttribute("aria-pressed", "true")

    // Verify Bookmarks view lists article and allows unbookmarking
    await page.goto("/#/demo/bookmarks")
    await expect(
      page.getByText(/1 saved article in Demo Handbook/i)
    ).toBeVisible()
    await page
      .getByRole("button", {
        name: /Remove bookmark for Variables, References, and Mutability/i,
      })
      .click()
    await expect(page.getByText(/No bookmarks yet\./i)).toBeVisible()

    // Open a Codeforces-style Coding Problem and verify constraints, examples, hints, solution
    await page.goto("/#/demo/a/demo.coding-problems.two-sum-pairs")
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /A\. Two Sum & Target Pair/i,
      })
    ).toBeVisible()
    await expect(page.getByText(/1\.0s/)).toBeVisible()
    await expect(page.getByText(/256 MB/)).toBeVisible()
    await expect(page.getByText(/stdin \/ stdout/)).toBeVisible()
    await expect(page.getByText("Example 1")).toBeVisible()

    await page.getByRole("button", { name: /Show hint/i }).click()
    await expect(page.getByText(/Hint 1:/i)).toBeVisible()

    await page.getByRole("button", { name: /Reveal solution/i }).click()
    await expect(page.getByText(/Walkthrough/i)).toBeVisible()

    // Flag problem as Revisit and check Progress view
    await page
      .locator('[data-slot="status-toggle"]')
      .getByRole("button", { name: /^Revisit/i })
      .click()

    await page.goto("/#/demo/progress")
    await expect(page.getByText(/1 completed · 1 revisit/i)).toBeVisible()

    // Export JSON backup before reset
    const downloadPromise = page.waitForEvent("download")
    await page.getByRole("button", { name: /Export JSON/i }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toBe("demo-progress.json")
    const downloadPath = await download.path()
    expect(downloadPath).not.toBeNull()

    // Reset with confirmation dialog
    await page.getByRole("button", { name: /Reset progress/i }).click()
    await expect(
      page.getByRole("heading", { name: /Reset all reading progress\?/i })
    ).toBeVisible()
    await page.getByRole("button", { name: /Reset everything/i }).click()
    await expect(page.getByText(/0 completed · 0 revisit/i)).toBeVisible()

    // Import backup file
    await page
      .locator('input[type="file"][aria-label="Import progress JSON file"]')
      .setInputFiles(downloadPath!)
    await expect(
      page.getByRole("heading", { name: /Replace progress from backup\?/i })
    ).toBeVisible()
    await page.getByRole("button", { name: /Import & replace/i }).click()
    await expect(page.getByText(/1 completed · 1 revisit/i)).toBeVisible()
  })

  test("opens command palette via Mod+K, searches sections/articles, and resets chapter filters", async ({
    page,
  }) => {
    await page.goto("/#/demo")
    await expect(
      page.getByRole("heading", { name: "Demo Handbook Learning Track" })
    ).toBeVisible()

    await page.keyboard.press("Control+k")
    const searchInput = page.getByPlaceholder(
      "Search articles, sections, tags, chapters, or actions..."
    )
    await expect(searchInput).toBeVisible()

    await searchInput.fill("Subarray Sum Equals K")
    const targetResult = page
      .getByRole("dialog")
      .getByText(/Subarray Sum Equals K/i)
      .first()
    await expect(targetResult).toBeVisible()
    await targetResult.click()

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /C\. Subarray Sum Equals K/i,
      })
    ).toBeVisible()

    // Open chapter with active filter and reset via Command Palette
    await page.goto("/#/demo/c/foundations?mostAsked=1")
    await expect(
      page.locator("main").getByText("1/2", { exact: true })
    ).toBeVisible()

    await page.keyboard.press("Control+k")
    await expect(searchInput).toBeVisible()
    await searchInput.fill("Reset filters")
    const resetAction = page
      .getByRole("dialog")
      .getByText(/Reset filters/i)
      .first()
    await expect(resetAction).toBeVisible()
    await resetAction.click()

    await expect(
      page.locator("main").getByText("2/2", { exact: true })
    ).toBeVisible()
  })

  test("supports keyboard shortcuts (ArrowRight/N, ArrowLeft/P, B, ?) and printable revision", async ({
    page,
  }) => {
    await page.goto("/#/demo/a/demo.foundations.complexity-and-big-o")

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Asymptotic Complexity & Constraint Sizing",
      })
    ).toBeVisible()

    await page.keyboard.press("ArrowLeft")
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Variables, References, and Mutability",
      })
    ).toBeVisible()

    await page.keyboard.press("ArrowRight")
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Asymptotic Complexity & Constraint Sizing",
      })
    ).toBeVisible()

    await page.keyboard.press("p")
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Variables, References, and Mutability",
      })
    ).toBeVisible()

    await page.keyboard.press("n")
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Asymptotic Complexity & Constraint Sizing",
      })
    ).toBeVisible()

    await page.keyboard.press("b")
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Core Foundations",
      })
    ).toBeVisible()

    await page.keyboard.press("?")
    const dialog = page.getByRole("dialog", { name: /Keyboard shortcuts/i })
    await expect(dialog).toBeVisible()
    await expect(
      dialog.getByText("Article reader", { exact: true })
    ).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()

    await page.goto("/#/demo/revision")
    await expect(
      page.getByRole("heading", { name: /Demo Handbook Cheatsheet/i })
    ).toBeVisible()
    await page.emulateMedia({ media: "print" })
    await expect(page.locator('[data-slot="topbar"]')).toBeHidden()
    await expect(page.locator('[data-print-hide="true"]')).toBeHidden()
    await page.emulateMedia({ media: "screen" })
  })
})
