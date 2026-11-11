import { expect, test } from "@playwright/test";
import { alert } from "./helpers";

test("shows the missing-key message when AI Gateway is not configured", async ({ page }) => {
  await page.goto("/recommend");
  await page.getByRole("button", { name: "추천 받기" }).click();
  await expect(alert(page)).toContainText("한 줄 이상");
  await page.getByRole("button", { name: /비 오는 오후/ }).click();
  await page.getByRole("button", { name: "추천 받기" }).click();
  await expect(alert(page)).toContainText("AI Gateway 키가 필요해요");
});
