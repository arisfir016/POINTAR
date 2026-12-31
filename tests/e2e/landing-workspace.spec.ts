import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("CTA menuju workspace", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name: "Buka Ruang Kerja" }).click();
  await expect(page).toHaveURL(/\/workspace/);
});

test("memilih file .exe menampilkan UNSUPPORTED_TYPE", async ({ page }) => {
  await page.goto("/workspace");
  const fileChooserPromise = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Pilih file" }).click();
  const fileChooser = await fileChooserPromise;
  await fileChooser.setFiles({
    name: "malware.exe",
    mimeType: "application/x-msdownload",
    buffer: Buffer.from("MZ"),
  });
  await expect(page.locator("[data-error-code='UNSUPPORTED_TYPE']")).toBeVisible();
  await expect(page.getByText("Format file ini belum didukung. Gunakan PDF, DOCX, PPTX, TXT, MD, atau file kode.")).toBeVisible();
});

test("file > 10 MB menampilkan FILE_TOO_LARGE", async ({ page }) => {
  await page.goto("/workspace");
  const fileChooserPromise = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Pilih file" }).click();
  const fileChooser = await fileChooserPromise;
  const bigBuf = Buffer.alloc(11 * 1024 * 1024, "x");
  await fileChooser.setFiles({ name: "big.pdf", mimeType: "application/pdf", buffer: bigBuf });
  await expect(page.locator("[data-error-code='FILE_TOO_LARGE']")).toBeVisible();
  await expect(page.getByText("Ukuran file lebih dari 10 MB. Kompres atau pecah dokumennya.")).toBeVisible();
});

test("teks < 200 karakter membuat tombol nonaktif", async ({ page }) => {
  await page.goto("/workspace");
  await page.getByRole("tab", { name: "Tempel teks" }).click();
  await page.locator("#paste-input").fill("Singkat");
  await expect(page.getByRole("button", { name: "Analisis dokumen" })).toBeDisabled();
});

test("dropzone dapat dibuka dengan Enter", async ({ page }) => {
  await page.goto("/workspace");
  const dropzone = page.getByRole("button", { name: "Pilih file" });
  await dropzone.focus();
  const fileChooserPromise = page.waitForEvent("filechooser");
  await dropzone.press("Enter");
  const fileChooser = await fileChooserPromise;
  expect(fileChooser).toBeTruthy();
});

test("axe pada /", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical"
  );
  expect(serious).toEqual([]);
});

test("axe pada /workspace", async ({ page }) => {
  await page.goto("/workspace");
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical"
  );
  expect(serious).toEqual([]);
});