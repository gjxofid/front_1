import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Keep the test offline-safe: tiles are decoration.
  await page.route(/tile\.openstreetmap\.org/, (r) => r.fulfill({ status: 204 }));
  await page.goto("/map");
});

test("renders one pin per shop", async ({ page }) => {
  await expect(page.locator(".leaflet-marker-icon")).toHaveCount(20);
});

test("clicking a pin opens its popup with a detail link", async ({ page }) => {
  await page.locator('.leaflet-marker-icon[title="솔잎책방"]').click();
  const popup = page.locator(".leaflet-popup");
  await expect(popup).toContainText("솔잎책방");
  await popup.getByRole("link", { name: "자세히 보기" }).click();
  await expect(page).toHaveURL(/\/shops\/solip$/);
});

test("list button selects shop and opens popup", async ({ page }) => {
  await page.locator("section").getByRole("button", { name: /^한밤의시집/ }).click();
  await expect(page.locator("section").getByRole("button", { name: /^한밤의시집/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".leaflet-popup")).toContainText("한밤의시집");
});
