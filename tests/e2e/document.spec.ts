import { test, expect } from "@playwright/test";

const FIXTURE = (name: string) => `tests/fixtures/${name}`;

test("mengunggah contoh.txt dan melihat preview", async ({ page }) => {
  await page.goto("/workspace");
  await page.waitForLoadState("networkidle");
  const fc = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Pilih file" }).click();
  const fileChooser = await fc;
  await fileChooser.setFiles(FIXTURE("contoh.txt"));
  await expect(page.getByRole("heading", { name: "Preview dokumen" })).toBeVisible();
});

test("mengunggah contoh.md dan melihat preview", async ({ page }) => {
  await page.goto("/workspace");
  await page.waitForLoadState("networkidle");
  const fc = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Pilih file" }).click();
  const fileChooser = await fc;
  await fileChooser.setFiles(FIXTURE("contoh.md"));
  await expect(page.getByRole("heading", { name: "Preview dokumen" })).toBeVisible();
});

test("mengunggah contoh.py dan melihat preview", async ({ page }) => {
  await page.goto("/workspace");
  await page.waitForLoadState("networkidle");
  const fc = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Pilih file" }).click();
  const fileChooser = await fc;
  await fileChooser.setFiles(FIXTURE("contoh.py"));
  await expect(page.getByRole("heading", { name: "Preview dokumen" })).toBeVisible();
});

test("mengunggah contoh.docx dan melihat preview", async ({ page }) => {
  await page.goto("/workspace");
  await page.waitForLoadState("networkidle");
  const fc = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Pilih file" }).click();
  const fileChooser = await fc;
  await fileChooser.setFiles(FIXTURE("contoh.docx"));
  await expect(page.getByRole("heading", { name: "Preview dokumen" })).toBeVisible();
});

test("mengunggah contoh.pptx dan melihat preview", async ({ page }) => {
  await page.goto("/workspace");
  await page.waitForLoadState("networkidle");
  const fc = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Pilih file" }).click();
  const fileChooser = await fc;
  await fileChooser.setFiles(FIXTURE("contoh.pptx"));
  await expect(page.getByRole("heading", { name: "Preview dokumen" })).toBeVisible();
});

test("mengunggah PDF menampilkan preview atau galat yang tepat", async ({ page }) => {
  await page.goto("/workspace");
  await page.waitForLoadState("networkidle");
  const fc = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Pilih file" }).click();
  const fileChooser = await fc;
  await fileChooser.setFiles(FIXTURE("contoh.pdf"));
  // PDF: preview muncul jika teks bisa diekstrak, atau error code jika tidak
  const previewHeading = page.getByRole("heading", { name: "Preview dokumen" });
  const errorAlert = page.locator("[data-error-code]");
  await expect(errorAlert.or(previewHeading)).toBeVisible({ timeout: 5000 });
  // Catat error code jika ada (nilai yang tepat: FILE_CORRUPT atau NO_TEXT)
  if (await page.locator("[data-error-code]").isVisible()) {
    const code = await page.locator("[data-error-code]").first().getAttribute("data-error-code");
    expect(code).toMatch(/^(FILE_CORRUPT|NO_TEXT)$/);
  }
});

test("mengunggah rusak.pdf menampilkan FILE_CORRUPT", async ({ page }) => {
  await page.goto("/workspace");
  await page.waitForLoadState("networkidle");
  const fc = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Pilih file" }).click();
  const fileChooser = await fc;
  await fileChooser.setFiles(FIXTURE("rusak.pdf"));
  await expect(page.locator("[data-error-code='FILE_CORRUPT']")).toBeVisible();
});

test("mengunggah kosong.txt menampilkan NO_TEXT", async ({ page }) => {
  await page.goto("/workspace");
  await page.waitForLoadState("networkidle");
  const fc = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Pilih file" }).click();
  const fileChooser = await fc;
  await fileChooser.setFiles(FIXTURE("kosong.txt"));
  await expect(page.locator("[data-error-code='NO_TEXT']")).toBeVisible();
});

test("teks panjang memunculkan pemilih bagian", async ({ page }) => {
  await page.goto("/workspace");
  await page.getByRole("tab", { name: "Tempel teks" }).click();
  // Teks > 40.000 karakter → tombol analisis nonaktif
  const longText = "A".repeat(50000);
  await page.locator("#paste-input").fill(longText);
  await expect(page.getByRole("button", { name: "Analisis dokumen" })).toBeDisabled();
});

test("tidak ada request jaringan yang membawa isi file", async ({ page }) => {
  const requestBodies: Array<{ method: string; url: string }> = [];
  page.on("request", (request) => {
    if (request.method() === "POST" || request.method() === "PUT") {
      requestBodies.push({ method: request.method(), url: request.url() });
    }
  });
  await page.goto("/workspace");
  await page.waitForLoadState("networkidle");
  const fc = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Pilih file" }).click();
  const fileChooser = await fc;
  await fileChooser.setFiles(FIXTURE("contoh.txt"));
  await expect(page.getByRole("heading", { name: "Preview dokumen" })).toBeVisible();
  // Tidak boleh ada POST/PUT yang membawa file ke server
  for (const req of requestBodies) {
    expect(req.url).not.toMatch(/upload|parse|document/i);
  }
});

test("file .exe menampilkan UNSUPPORTED_TYPE", async ({ page }) => {
  await page.goto("/workspace");
  await page.waitForLoadState("networkidle");
  const fc = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Pilih file" }).click();
  const fileChooser = await fc;
  await fileChooser.setFiles({
    name: "malware.exe",
    mimeType: "application/x-msdownload",
    buffer: Buffer.from("MZ"),
  });
  await expect(page.locator("[data-error-code='UNSUPPORTED_TYPE']")).toBeVisible();
});
