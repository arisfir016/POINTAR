export type WorkspaceTab = "breakdown" | "map" | "risks" | "quiz";

export type Level = "Kuliah" | "SMA";

export type RiskSeverity = "Tinggi" | "Sedang" | "Rendah";

export type BreakdownPoint = {
  label: string;
  value: string;
};

export type RiskItem = {
  severity: RiskSeverity;
  title: string;
  detail: string;
};

export type QuizPrompt = {
  question: string;
  hint: string;
  keywords: string[];
};

export type PublicAnalysis = {
  text: string;
  breakdown: BreakdownPoint[];
  mermaid: string;
  risks: RiskItem[];
  quiz: QuizPrompt;
};

export type PresetKey = "economy" | "ethics";

export const PRESET_LABELS: Record<PresetKey, string> = {
  economy: "Ekonomi Digital",
  ethics: "Etika Akademik AI",
};

export const PRESETS: Record<PresetKey, PublicAnalysis> = {
  economy: {
    text: "Digitalisasi UMKM meningkatkan omzet usaha kecil karena memperluas jangkauan pasar tanpa biaya sewa toko fisik. Namun, banyak pelaku usaha mengalami penurunan margin akibat ketergantungan pada promosi diskon platform. Oleh karena itu, strategi keberlanjutan harus menyeimbangkan kanal digital dengan pengelolaan arus kas dan loyalitas pelanggan langsung.",
    breakdown: [
      {
        label: "Ide Utama",
        value:
          "Digitalisasi memperluas pasar UMKM, tetapi margin dapat tergerus oleh ketergantungan promo diskon.",
      },
      {
        label: "Argumen Pendukung",
        value:
          "Biaya awal toko fisik berkurang, namun biaya iklan dan komisi platform tetap perlu dihitung.",
      },
      {
        label: "Kesimpulan",
        value:
          "Strategi berkelanjutan membutuhkan keseimbangan kanal digital, kontrol arus kas, dan retensi pelanggan langsung.",
      },
    ],
    mermaid:
      "flowchart LR\n  A[Digitalisasi UMKM] --> B[Tekanan Margin]\n  B --> C[Kontrol Kas & Retensi]",
    risks: [
      {
        severity: "Tinggi",
        title: "Belum ada data pembanding",
        detail:
          "Klaim penurunan margin belum menyebutkan sektor, wilayah, atau periode data yang bisa diverifikasi.",
      },
      {
        severity: "Sedang",
        title: "Biaya pengganti belum dibahas",
        detail:
          "Penghematan sewa toko fisik sering teralihkan ke biaya logistik, kemasan, dan promosi berbayar.",
      },
    ],
    quiz: {
      question:
        "Jika dosen bertanya: bagaimana UMKM bisa menjaga loyalitas pelanggan tanpa ikut perang diskon?",
      hint: "Sebutkan nilai non-harga seperti kualitas produk yang konsisten, layanan purna jual, atau program membership.",
      keywords: ["loyalitas", "kualitas", "layanan", "nilai", "retensi", "komunitas"],
    },
  },
  ethics: {
    text: "Penggunaan AI generatif dalam penulisan akademik mempercepat sintesis literatur, tetapi berisiko menurunkan orisinalitas berpikir jika mahasiswa tidak memverifikasi rujukan. Kebijakan kampus sebaiknya mengatur transparansi bantuan AI secara proporsional disertai penilaian proses berpikir.",
    breakdown: [
      {
        label: "Ide Utama",
        value:
          "AI mempercepat sintesis literatur, namun verifikasi sumber dan penalaran kritis tetap wajib.",
      },
      {
        label: "Argumen Pendukung",
        value:
          "Risiko utama terletak pada rujukan yang tidak akurat dan berkurangnya keterlibatan analisis mandiri.",
      },
      {
        label: "Kesimpulan",
        value:
          "Aturan akademik sebaiknya menekankan transparansi penggunaan AI dan evaluasi proses pengerjaan.",
      },
    ],
    mermaid:
      "flowchart LR\n  A[AI Generatif] --> B[Risiko Verifikasi]\n  B --> C[Transparansi & Asesmen]",
    risks: [
      {
        severity: "Sedang",
        title: "Istilah proporsional masih umum",
        detail:
          "Perjelas batas penggunaan yang diperbolehkan, misalnya penyuntingan bahasa vs penyusunan argumen utama.",
      },
      {
        severity: "Rendah",
        title: "Kurang konteks mata kuliah",
        detail: "Tambahkan contoh konkret pada tugas esai teori atau laporan praktikum.",
      },
    ],
    quiz: {
      question:
        "Mengapa larangan total penggunaan AI sering sulit diterapkan secara efektif di kelas modern?",
      hint: "Kaitkan dengan fitur AI bawaan pada pengolah kata, pemeriksa tata bahasa, dan mesin pencari.",
      keywords: ["bawaan", "sulit", "deteksi", "proses", "transparansi", "alat"],
    },
  },
};

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
}

export function sanitizeLabel(str: string, fallback: string): string {
  const cleaned = str
    .replace(/["[\]{}]/g, "")
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .join(" ");
  return cleaned || fallback;
}

export function buildLocalAnalysis(text: string, level: Level = "Kuliah"): PublicAnalysis {
  const examiner = level === "SMA" ? "guru" : "dosen";
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const main = sentences[0] || text.trim();
  const support =
    sentences[1] ||
    "Pastikan ada alasan pendukung yang terukur serta sumber referensi yang jelas.";
  const closing =
    sentences[sentences.length - 1] ||
    "Tutup argumen dengan kesimpulan yang selaras dengan ide utama.";

  const n1 = sanitizeLabel(main, "Ide Utama");
  const n2 = sanitizeLabel(support, "Analisis");
  const n3 = sanitizeLabel(closing, "Kesimpulan");

  return {
    text,
    breakdown: [
      { label: "Ide Utama", value: main },
      { label: "Argumen Pendukung", value: support },
      { label: "Kesimpulan", value: closing },
    ],
    mermaid: `flowchart LR\n  A["${n1}"] --> B["${n2}"]\n  B --> C["${n3}"]`,
    risks: [
      {
        severity: sentences.length < 3 ? "Tinggi" : "Sedang",
        title: "Kelengkapan rujukan & bukti",
        detail:
          "Periksa apakah setiap klaim utama, angka, atau istilah teknis sudah memiliki sumber primer yang dapat dipertanggungjawabkan.",
      },
      {
        severity: "Sedang",
        title: "Kejelasan batasan konteks",
        detail:
          `Tegaskan ruang lingkup pembahasan agar argumen tidak terlalu umum saat diuji ${examiner}.`,
      },
    ],
    quiz: {
      question: `Jika ${examiner} menanyakan bagian mana yang paling perlu diperkuat dari jawaban ini, poin apa yang akan kamu perbaiki terlebih dahulu?`,
      hint: "Sebutkan keterbatasan data, asumsi yang belum teruji, atau rujukan yang perlu ditambahkan.",
      keywords: ["data", "sumber", "rujukan", "bukti", "asumsi", "batasan"],
    },
  };
}

export type QuizCheck = {
  kind: "too-short" | "matched" | "unclear";
  matched: string[];
};

export function checkQuizAnswer(answer: string, keywords: string[]): QuizCheck {
  const normalized = answer.toLowerCase();
  const matched = keywords.filter((keyword) => normalized.includes(keyword.toLowerCase()));
  if (answer.trim().length < 12) {
    return { kind: "too-short", matched };
  }
  if (matched.length >= 1) {
    return { kind: "matched", matched };
  }
  return { kind: "unclear", matched };
}
