import { expect, test } from "@playwright/test";

test("keyboard: login, bookmark and review without a mouse", async ({ page }) => {
  await page.goto("/login?next=/shops/oreun");
  await page.getByLabel("이메일").focus();
  await page.keyboard.type("kbd@example.com");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/shops\/oreun$/);

  const save = page.getByRole("button", { name: "저장하기" });
  await save.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "저장됨" })).toBeVisible();

  // radio group: focus first star, arrow to 3
  await page.getByText("1점").locator("..").locator("input").focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("리뷰", { exact: true })).toBeFocused();
  await page.keyboard.type("키보드로 썼어요.");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByText("리뷰를 올렸어요.")).toBeVisible();
  await expect(page.getByText("별점 3점").first()).toBeAttached();
});

test("keyboard: tabbing from top reaches main nav with visible focus", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const first = page.locator(":focus");
  await expect(first).toBeVisible();
  // a skip link or the logo should come first
  await expect(first).toHaveText(/본문|책방지도/);
  for (let i = 0; i < 6; i++) await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => {
    const s = getComputedStyle(document.activeElement as Element);
    return s.outlineStyle !== "none" || s.boxShadow !== "none";
  });
  expect(outline, "focused element has a visible focus indicator").toBe(true);
});

test("keyboard: mobile menu opens and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "메뉴 열기" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "메뉴 닫기" })).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveText("서점 찾기");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/shops$/);
});

test("keyboard: /shops mood chips toggle with Space", async ({ page }) => {
  await page.goto("/shops");
  await page.getByRole("checkbox", { name: "시집" }).focus();
  await page.keyboard.press("Space");
  await expect(page.getByText(/^서점 \d+곳$/)).toHaveText("서점 4곳");
});
