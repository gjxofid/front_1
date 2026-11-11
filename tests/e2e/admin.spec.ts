import { expect, test } from "@playwright/test";
import { ADMIN, alert, login } from "./helpers";

test("anonymous and non-admin users are blocked", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByText("관리자 계정으로 로그인해 주세요.")).toBeVisible();
  await expect(page.getByRole("button", { name: "서점 등록" })).toHaveCount(0);

  await login(page, "user@example.com", "/admin");
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByText("지금 계정에는 관리자 권한이 없어요.")).toBeVisible();
  await expect(page.getByRole("button", { name: "서점 등록" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "관리", exact: true })).toHaveCount(0);
});

test("admin can add, edit and delete a shop and delete a review", async ({ page }) => {
  await login(page, ADMIN, "/admin");
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "서점 20곳" })).toBeVisible();

  // add (with validation)
  await page.getByRole("button", { name: "서점 등록" }).click();
  await page.getByRole("button", { name: "등록하기" }).click();
  await expect(alert(page)).toContainText("모두 적어 주세요");
  await page.getByLabel("이름").fill("테스트책방");
  await page.getByLabel("지역 (구)").fill("중구");
  await page.getByLabel("주소").fill("서울 중구 테스트로 1");
  await page.getByLabel("영업시간").fill("매일 10:00–20:00");
  await page.getByLabel("소개").fill("E2E 테스트로 만든 서점.");
  await page.getByRole("button", { name: "등록하기" }).click();
  await expect(page.getByRole("status").filter({ hasText: "테스트책방을(를) 등록했어요." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "서점 21곳" })).toBeVisible();

  // new shop is public
  await page.goto("/shops?q=" + encodeURIComponent("테스트책방"));
  await expect(page.getByText("서점 1곳")).toBeVisible();
  await page.goto("/admin");

  // edit
  await page.getByRole("button", { name: "테스트책방 수정" }).click();
  await page.getByLabel("이름").fill("고친책방");
  await page.getByRole("button", { name: "수정 저장" }).click();
  await expect(page.getByRole("link", { name: "고친책방" })).toBeVisible();

  // delete shop (confirm dialog; cancel first)
  await page.getByRole("button", { name: "고친책방 삭제" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "취소" }).click();
  await expect(page.getByRole("link", { name: "고친책방" })).toBeVisible();
  await page.getByRole("button", { name: "고친책방 삭제" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "삭제하기" }).click();
  await expect(page.getByRole("link", { name: "고친책방" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "서점 20곳" })).toBeVisible();

  // delete someone else's review
  await expect(page.getByRole("heading", { name: "리뷰 10개" })).toBeVisible();
  await page.getByRole("button", { name: "조용히님 리뷰 삭제" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "삭제하기" }).click();
  await expect(page.getByRole("heading", { name: "리뷰 9개" })).toBeVisible();
  await page.goto("/shops/sori");
  await expect(page.getByText("아직 리뷰가 없어요.", { exact: false }).first()).toBeVisible();
});
