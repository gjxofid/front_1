import { expect, test } from "@playwright/test";
import { login } from "./helpers";

const EVIL = ["//evil.com", "/\\evil.com", "https://evil.com", "javascript:alert(1)", "/%2F%2Fevil.com", "\\\\evil.com", "/\t/evil.com"];

for (const next of EVIL) {
  test(`login rejects external next=${JSON.stringify(next)}`, async ({ page, baseURL }) => {
    await login(page, "safe@example.com", next);
    await page.waitForURL((u) => !u.pathname.startsWith("/login"));
    const url = new URL(page.url());
    expect(url.host).toBe(new URL(baseURL!).host);
  });
}

test("login honors same-site next", async ({ page }) => {
  await login(page, "safe@example.com", "/shops/solip");
  await expect(page).toHaveURL(/\/shops\/solip$/);
});

test("login without next goes to /me", async ({ page }) => {
  await login(page, "safe@example.com");
  await expect(page).toHaveURL(/\/me$/);
});
