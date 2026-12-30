import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function openSample(page: import("@playwright/test").Page, sample: "basis-data" | "kode-login") {
  await page.goto(`/workspace?contoh=${sample}`);
  await page.waitForURL(/\/analisis\//, { timeout: 30_000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

test.describe("analisis contoh basis data", () => {
  test("membuka dashboard dan menampilkan tab sesuai jenis dokumen", async ({ page }) => {
    await openSample(page, "basis-data");
    for (const name of ["Materi", "Presentasi", "Peta Konsep", "Latihan", "Kritik & Tulisan"]) {
      await expect(page.getByRole("tab", { name, exact: true })).toBeVisible();
    }
    await expect(page.getByRole("tab", { name: "Kode", exact: true })).toHaveCount(0);
    await expect(page.getByText("Hasil AI bisa keliru. Cocokkan dengan sumber.")).toBeVisible();
  });

  test("membuka sumber dari poin penting lalu menutup panel", async ({ page }) => {
    await openSample(page, "basis-data");
    const chip = page.locator("[data-source-chip]").first();
    await expect(chip).toBeVisible();
    await chip.click();
    const panel = page.locator("[data-source-panel]");
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
  });

  test("flashcard dapat dibalik dan latihan punya timer", async ({ page }) => {
    await openSample(page, "basis-data");
    await page.getByRole("tab", { name: "Presentasi", exact: true }).click();
    await page.getByRole("tab", { name: "Flashcard", exact: true }).click();
    await expect(page.getByText(/1 dari \d+/)).toBeVisible();
    await page.getByRole("button", { name: "Balik" }).click();
    await expect(page.getByText("Jawaban", { exact: true })).toBeVisible();
    await page.getByRole("tabpanel", { name: "Presentasi" }).getByRole("tab", { name: "Latihan", exact: true }).click();
    await expect(page.getByRole("timer")).toBeVisible();
    await expect(page.getByRole("button", { name: "Mulai" })).toBeVisible();
  });

  test("menjawab pertanyaan menampilkan kartu evaluasi dan skor", async ({ page }) => {
    await openSample(page, "basis-data");
    await page.getByRole("tab", { name: "Latihan", exact: true }).click();
    const textarea = page.locator("textarea").first();
    await textarea.fill("terlalu pendek");
    await page.getByRole("button", { name: "Nilai jawabanku" }).click();
    await expect(page.locator("[data-evaluation-card]")).toBeVisible();
    await expect(page.locator("[data-evaluation-card]")).toContainText("Skor: 0");

    await page.getByRole("button", { name: "Latih ulang" }).click();
    await page.locator("textarea").first().fill(
      "Anomali update terjadi karena data yang sama ditulis berulang di banyak baris sehingga perubahan sebagian membuat data tidak konsisten, misalnya nomor HP dosen tersimpan di setiap baris KRS.",
    );
    await page.getByRole("button", { name: "Nilai jawabanku" }).click();
    await expect(page.locator("[data-evaluation-card]")).toBeVisible();
    await expect(page.locator("[data-evaluation-card]")).toContainText("Penilaian simulasi");
    await expect(page.locator("[data-evaluation-card]")).toContainText("Latih ulang");

    await page.getByRole("tab", { name: "Skor", exact: true }).click();
    await expect(page.getByText(/1 dari 5 dijawab/)).toBeVisible();
    await expect(page.getByText("Sementara").first()).toBeVisible();
  });

  test("kritik menampilkan indikator tulisan dan memperbaiki paragraf", async ({ page }) => {
    await openSample(page, "basis-data");
    await page.getByRole("tab", { name: "Kritik & Tulisan", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Indikator tulisan" })).toBeVisible();
    await page.locator("#rewrite-input").fill("Normalisasi   basis data menata tabel agar satu fakta disimpan di satu tempat.");
    await page.getByRole("button", { name: "Perbaiki paragraf" }).click();
    await expect(page.getByText("Sebelum", { exact: true })).toBeVisible();
    await expect(page.getByText("Sesudah", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Salin" })).toBeVisible();
  });

  test("riwayat tersimpan dan bisa dihapus", async ({ page }) => {
    await openSample(page, "basis-data");
    const url = page.url();
    await page.goto("/workspace");
    await expect(page.getByText("Analisis terakhir di perangkat ini")).toBeVisible();
    await page.getByRole("button", { name: "Hapus riwayat di perangkat ini" }).click();
    await expect(page.getByText("Analisis terakhir di perangkat ini")).toHaveCount(0);
    await page.goto(url);
    await expect(page.getByText("Belum ada analisis di perangkat ini. Unggah dokumen untuk mulai.")).toBeVisible();
  });

  test("axe pada tiap tab dashboard", async ({ page }) => {
    await openSample(page, "basis-data");
    for (const name of ["Materi", "Presentasi", "Peta Konsep", "Latihan", "Kritik & Tulisan"]) {
      await page.getByRole("tab", { name, exact: true }).click();
      await page.waitForTimeout(300);
      const results = await new AxeBuilder({ page }).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious, `tab ${name}`).toEqual([]);
    }
  });
});

test.describe("analisis contoh kode", () => {
  test("menampilkan tab Kode dan peta konsep", async ({ page }) => {
    await openSample(page, "kode-login");
    await expect(page.getByRole("tab", { name: "Kode", exact: true })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Kritik & Tulisan", exact: true })).toHaveCount(0);
    await page.getByRole("tab", { name: "Kode", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Penjelasan kode" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Alur program" })).toBeVisible();
    await page.getByRole("tab", { name: "Peta Konsep", exact: true }).click();
    await expect(page.getByRole("region", { name: "Peta konsep" })).toBeVisible();
  });
});

test.describe("galat dan batas", () => {
  test("galat API saat analisis ditampilkan dengan pesan yang tepat", async ({ page }) => {
    await page.route("**/api/analyze", (route) =>
      route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ ok: false, error: { code: "AI_UNAVAILABLE", message: "down" } }),
      }),
    );
    await page.goto("/workspace?contoh=basis-data");
    await expect(page.locator("[data-api-error='AI_UNAVAILABLE']")).toBeVisible();
    await expect(page.getByText("Layanan AI sedang tidak tersedia. Coba beberapa menit lagi.")).toBeVisible();
  });

  test("budget habis menampilkan pesan kuota", async ({ page }) => {
    await page.route("**/api/analyze", (route) =>
      route.fulfill({
        status: 429,
        contentType: "application/json",
        body: JSON.stringify({ ok: false, error: { code: "BUDGET_EXCEEDED", message: "habis" } }),
      }),
    );
    await page.goto("/workspace?contoh=basis-data");
    await expect(page.locator("[data-api-error='BUDGET_EXCEEDED']")).toBeVisible();
    await expect(page.getByText("Kuota AI hari ini habis. Kamu masih bisa membuka hasil sebelumnya dan mencoba contoh.")).toBeVisible();
  });

  test("mode demo menolak dokumen non-contoh dengan DEMO_SAMPLE_ONLY", async ({ page }) => {
    await page.goto("/workspace");
    await page.getByRole("tab", { name: "Tempel teks" }).click();
    const longText = Array.from({ length: 8 }, (_, i) => `Paragraf ${i + 1}. ` + "Normalisasi basis data menata tabel agar satu fakta disimpan di satu tempat. ".repeat(2)).join("\n\n");
    await page.locator("#paste-input").fill(longText);
    await page.getByRole("button", { name: "Analisis dokumen" }).click();
    await expect(page.locator("[data-api-error='DEMO_SAMPLE_ONLY']")).toBeVisible();
    await expect(page.getByText("Mode demo hanya menganalisis dokumen contoh.")).toBeVisible();
    await page.getByRole("button", { name: "Coba dengan contoh" }).click();
    await page.waitForURL(/\/analisis\//, { timeout: 30_000 });
  });
});
