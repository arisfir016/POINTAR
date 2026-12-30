import { expect, test } from "@playwright/test";

test("halaman utama merespons dengan HTTP 200", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("main")).toBeVisible();
});
