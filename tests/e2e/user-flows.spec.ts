import { expect, test } from "@playwright/test";
import { alert, login } from "./helpers";

test("bookmark requires login, redirects back, then shows in /me", async ({ page }) => {
  await page.goto("/shops/solip");
  await page.getByRole("button", { name: "저장하기" }).click();
  await expect(page).toHaveURL(/\/login\?next=/);
  await page.getByLabel("이메일").fill("reader@example.com");
  await page.getByRole("button", { name: "이메일로 로그인" }).click();
  await expect(page).toHaveURL(/\/shops\/solip$/);

  await page.getByRole("button", { name: "저장하기" }).click();
  await expect(page.getByRole("button", { name: "저장됨" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("status").filter({ hasText: "내 서재에 저장했어요." })).toBeVisible();

  await page.goto("/me");
  await expect(page.getByRole("heading", { name: "reader님의 서재" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "저장한 서점 1곳" })).toBeVisible();
  await expect(page.getByRole("link", { name: "솔잎책방" })).toBeVisible();
});

test("write review requires login, then appears on shop and /me; can delete own", async ({ page }) => {
  await page.goto("/shops/darak");
  await page.getByRole("link", { name: "로그인", exact: true }).last().click();
  await expect(page).toHaveURL(/\/login\?next=%2Fshops%2Fdarak|\/login\?next=\/shops\/darak/);
  await page.getByLabel("이메일").fill("writer@example.com");
  await page.getByRole("button", { name: "이메일로 로그인" }).click();
  await expect(page).toHaveURL(/\/shops\/darak$/);

  await page.getByRole("button", { name: "리뷰 올리기" }).click();
  await expect(alert(page)).toHaveText("별점을 골라 주세요.");
  await page.locator("label").filter({ hasText: "4점" }).click();
  await page.getByLabel("리뷰", { exact: true }).fill("문고본이 정말 많아요.");
  await page.getByRole("button", { name: "리뷰 올리기" }).click();
  await expect(page.getByText("리뷰를 올렸어요.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "리뷰 1개" })).toBeVisible();
  await expect(page.getByText("문고본이 정말 많아요.")).toBeVisible();

  await page.goto("/me");
  await expect(page.getByRole("heading", { name: "내가 쓴 리뷰 1개" })).toBeVisible();
  await expect(page.getByText("문고본이 정말 많아요.")).toBeVisible();

  // persisted across reload
  await page.reload();
  await expect(page.getByText("문고본이 정말 많아요.")).toBeVisible();

  await page.getByRole("button", { name: "다락방문고 리뷰 삭제" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "삭제하기" }).click();
  await expect(page.getByRole("heading", { name: "내가 쓴 리뷰 0개" })).toBeVisible();
});

test("logout returns to anonymous state", async ({ page }) => {
  await login(page, "bye@example.com");
  await expect(page).toHaveURL(/\/me$/);
  await page.getByRole("button", { name: "로그아웃" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/me");
  await expect(page.getByRole("link", { name: "로그인하러 가기" })).toBeVisible();
});

test("invalid email shows an error", async ({ page }) => {
  await login(page, "not-an-email");
  await expect(alert(page)).toContainText("example@domain.com");
  await expect(page).toHaveURL(/\/login/);
});
