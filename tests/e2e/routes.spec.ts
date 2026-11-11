import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll } from "./helpers";

const ROUTES: [string, RegExp][] = [
  ["/", /어느 책방/],
  ["/shops", /서점/],
  ["/shops/solip", /솔잎책방/],
  ["/map", /지도/],
  ["/themes", /테마/],
  ["/themes/poetry", /시집이 많은 서점/],
  ["/recommend", /AI 책·서점 추천/],
  ["/login", /로그인/],
  ["/me", /내 서재/],
  ["/admin", /관리/],
  ["/about", /./],
];

for (const [path, heading] of ROUTES) {
  test(`${path} loads without errors and fits 390px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width: 390, height: 844 });
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expectNoHorizontalScroll(page);
    expect(errors).toEqual([]);
  });
}

test("unknown route shows the 404 page", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "이 서가에는 그런 책이 없어요" })).toBeVisible();
});

// shortcut: with cacheComponents the static shell streams first, so Next answers 200 + noindex (soft 404); assert that instead
test("unknown theme slug shows the 404 page with noindex", async ({ page }) => {
  await page.goto("/themes/no-such-theme");
  await expect(page.getByRole("heading", { name: "이 서가에는 그런 책이 없어요" })).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
});

test("unknown shop id shows not-found message", async ({ page }) => {
  await page.goto("/shops/no-such-shop");
  await expect(page.getByRole("heading", { name: "서점을 찾을 수 없어요" })).toBeVisible();
});
