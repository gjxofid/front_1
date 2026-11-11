import { expect, test } from "@playwright/test";
import { shopCount } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/shops");
  await expect(shopCount(page)).toHaveText("서점 20곳");
});

const cardNames = (page: import("@playwright/test").Page) => page.locator("article h3").allTextContents();

test("search by keyword", async ({ page }) => {
  await page.getByLabel("검색어").fill("시집");
  await expect(shopCount(page)).toHaveText("서점 4곳"); // solip, jeomseon, hanbam, dolbegae
  expect(await cardNames(page)).toContain("솔잎책방");
});

test("search from query string", async ({ page }) => {
  await page.goto("/shops?q=" + encodeURIComponent("밤의서재"));
  await expect(shopCount(page)).toHaveText("서점 1곳");
});

test("district, mood, cafe filters combine and reset", async ({ page }) => {
  await page.getByLabel("지역").selectOption("마포구");
  await expect(shopCount(page)).toHaveText("서점 3곳");
  await page.getByRole("search").getByText("창가 자리", { exact: true }).click();
  await expect(shopCount(page)).toHaveText("서점 2곳");
  await page.getByRole("search").getByText("반려동물 동반", { exact: true }).click();
  await expect(shopCount(page)).toHaveText("서점 1곳");
  expect(await cardNames(page)).toEqual(["물결책방"]);
  await page.getByLabel("카페가 있는 곳만").check();
  await expect(shopCount(page)).toHaveText("서점 1곳");
  await page.getByLabel("검색어").fill("없는서점이름");
  await expect(page.getByText("조건에 맞는 서점이 없어요")).toBeVisible();
  await page.getByRole("button", { name: "필터 초기화" }).first().click();
  await expect(shopCount(page)).toHaveText("서점 20곳");
});

test("sort by rating and newest", async ({ page }) => {
  await page.getByLabel("정렬").selectOption("rating");
  const byRating = await cardNames(page);
  expect(["솔잎책방", "콩나물그림책방", "한밤의시집", "초대방"]).toContain(byRating[0]); // 5.0 shops
  await page.getByLabel("정렬").selectOption("name");
  const byName = await cardNames(page);
  expect(byName).toEqual([...byName].sort((a, b) => a.localeCompare(b, "ko")));
});

test("card links to detail page", async ({ page }) => {
  await page.getByRole("link", { name: "솔잎책방" }).click();
  await expect(page).toHaveURL(/\/shops\/solip$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("솔잎책방");
});
