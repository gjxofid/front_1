import { expect, type Page } from "@playwright/test";

export const ADMIN = "admin@chaekbang.kr";

/** Logs in through the real form; `next` is passed through untouched. */
export async function login(page: Page, email: string, next?: string) {
  await page.goto(next === undefined ? "/login" : `/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("이메일").fill(email);
  await page.getByRole("button", { name: "이메일로 로그인" }).click();
}

export const shopCount = (page: Page) => page.getByText(/^서점 \d+곳$/);

export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, "page scrolls horizontally").toBeLessThanOrEqual(0);
}

/** Alerts inside the page content (Next.js also renders a route-announcer alert). */
export const alert = (page: Page) => page.locator("#main [role=alert]");
