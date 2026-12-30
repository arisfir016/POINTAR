import type { DocumentPayload } from "@/lib/schemas/document";
import type { AnalysisResult } from "@/lib/schemas/analysis";

const segs: Array<[string, string]> = [
  ["S1", "Normalisasi basis data menata tabel agar satu fakta disimpan di satu tempat."],
  ["S2", "Anomali update terjadi bila data yang sama di banyak baris harus diubah di semua baris. Nomor HP dosen tersimpan di tiap baris KRS."],
  ["S3", "1NF mensyaratkan setiap kolom berisi satu nilai tunggal, bukan daftar."],
  ["S4", "2NF menghilangkan ketergantungan parsial pada kunci gabungan."],
  ["S5", "3NF menghilangkan ketergantungan transitif antar atribut non-kunci."],
  ["S6", "Anomali insert: fakta baru tidak bisa disimpan sebelum ada baris induk."],
  ["S7", "Anomali delete: menghapus satu baris ikut menghapus fakta lain yang masih dibutuhkan."],
  ["S8", "Kesimpulan: normalisasi mengurangi pengulangan dan ketiga jenis anomali."],
];

export const basisDataDocument: DocumentPayload = {
  fileName: "basis-data.pptx",
  kind: "pptx",
  segments: segs.map(([id, text], i) => ({ id, label: `Slide ${i + 1}`, text })),
};

const kp = (
  title: string,
  explanation: string,
  simple: string,
  reason: string,
  example: string,
  refs: string[],
) => ({
  title,
  explanation,
  simpleExplanation: simple,
  supportingReason: reason,
  example,
  sourceRefs: refs,
});

export const basisDataResult: AnalysisResult = {
  schemaVersion: 1,
  documentType: "slide",
  title: "Normalisasi Basis Data",
  material: {
    summary: "Normalisasi menata tabel agar data tidak berulang dan tidak saling bertentangan.",
    mainIdea: "Setiap fakta sebaiknya disimpan di satu tempat.",
    keyPoints: [
      kp(
        "Anomali update",
        "Data yang sama di banyak baris harus diubah di semua baris.",
        "Ganti satu nomor HP dosen, tetapi harus mengedit sepuluh baris.",
        "Jika satu baris terlewat, data menjadi tidak konsisten.",
        "Nomor HP dosen tersimpan di tiap baris KRS.",
        ["S2"],
      ),
      kp(
        "Bentuk normal",
        "1NF, 2NF, dan 3NF membatasi pengulangan dan ketergantungan.",
        "Satu nilai per kolom, lalu hilangkan ketergantungan yang tidak perlu.",
        "Tanpa aturan ini anomali insert, update, dan delete tetap muncul.",
        "Ilustrasi: daftar nilai dalam satu sel melanggar 1NF.",
        ["S3", "S4", "S5"],
      ),
      kp(
        "Anomali insert dan delete",
        "Insert gagal tanpa baris induk; delete bisa menghapus fakta lain.",
        "Fakta dosen hilang saat satu-satunya mahasiswa dihapus.",
        "Penyimpanan campur aduk membuat satu operasi menyentuh banyak fakta.",
        "Menghapus baris KRS ikut menghapus nomor HP dosen.",
        ["S6", "S7"],
      ),
    ],
    terms: [
      { term: "1NF", definition: "Setiap kolom berisi satu nilai tunggal.", sourceRefs: ["S3"] },
      { term: "2NF", definition: "Tidak ada ketergantungan parsial pada kunci gabungan.", sourceRefs: ["S4"] },
      { term: "3NF", definition: "Tidak ada ketergantungan transitif antar atribut non-kunci.", sourceRefs: ["S5"] },
    ],
    conclusion: "Normalisasi mengurangi pengulangan dan anomali.",
  },
  presentation: {
    opening: "Hari ini kita melihat mengapa tabel yang berulang menyulitkan perubahan data.",
    sections: [
      {
        title: "Anomali",
        talkingPoints: ["Update harus menyentuh semua salinan", "Insert dan delete ikut merusak fakta lain"],
        explanation: "Tiga anomali muncul karena satu fakta disimpan berkali-kali.",
        transition: "Dari situ kita naik ke bentuk normal.",
        estimatedSeconds: 60,
        sourceRefs: ["S2", "S6", "S7"],
      },
      {
        title: "1NF sampai 3NF",
        talkingPoints: ["Satu nilai per sel", "Hilangkan ketergantungan parsial", "Hilangkan ketergantungan transitif"],
        explanation: "Setiap bentuk menambahkan batasan pada kunci dan atribut.",
        transition: "Tutup dengan manfaat praktis.",
        estimatedSeconds: 90,
        sourceRefs: ["S3", "S4", "S5"],
      },
    ],
    closing: "Simpan setiap fakta di satu tempat agar perubahan tidak saling bertentangan.",
    flashcards: [
      { cue: "Apa itu anomali update?", answer: "Perubahan harus diulang di setiap salinan data.", sourceRefs: ["S2"] },
      { cue: "Apa syarat 1NF?", answer: "Setiap kolom berisi satu nilai tunggal.", sourceRefs: ["S3"] },
      { cue: "Apa yang dihilangkan 2NF?", answer: "Ketergantungan parsial pada kunci gabungan.", sourceRefs: ["S4"] },
      { cue: "Apa yang dihilangkan 3NF?", answer: "Ketergantungan transitif.", sourceRefs: ["S5"] },
      { cue: "Contoh anomali delete?", answer: "Menghapus baris ikut menghapus fakta yang masih dipakai.", sourceRefs: ["S7"] },
      { cue: "Tujuan normalisasi?", answer: "Mengurangi pengulangan dan anomali.", sourceRefs: ["S8"] },
    ],
  },
  code: null,
  mindmap: {
    root: "Normalisasi",
    nodes: [
      { id: "n1", label: "Anomali", parentId: null },
      { id: "n2", label: "Bentuk normal", parentId: null },
      { id: "n3", label: "Update", parentId: "n1" },
      { id: "n4", label: "1NF", parentId: "n2" },
    ],
  },
  questions: [
    {
      id: "Q1",
      topic: "Anomali",
      difficulty: "mudah",
      question: "Apa itu anomali update? Beri satu contoh.",
      keyPoints: ["data berulang di banyak baris", "perubahan sebagian membuat data tidak konsisten"],
      sourceRefs: ["S2"],
    },
    {
      id: "Q2",
      topic: "1NF",
      difficulty: "mudah",
      question: "Sebutkan syarat 1NF dengan bahasa sendiri.",
      keyPoints: ["satu nilai tunggal per kolom", "bukan daftar di dalam sel"],
      sourceRefs: ["S3"],
    },
    {
      id: "Q3",
      topic: "2NF",
      difficulty: "sedang",
      question: "Apa yang dihilangkan oleh 2NF?",
      keyPoints: ["ketergantungan parsial", "kunci gabungan"],
      sourceRefs: ["S4"],
    },
    {
      id: "Q4",
      topic: "3NF",
      difficulty: "sedang",
      question: "Bagaimana 3NF mencegah ketergantungan transitif?",
      keyPoints: ["atribut non-kunci tidak bergantung pada atribut non-kunci lain", "fakta dipindah ke tabel sendiri"],
      sourceRefs: ["S5"],
    },
    {
      id: "Q5",
      topic: "Anomali delete",
      difficulty: "sulit",
      question: "Mengapa menghapus satu baris bisa menghilangkan fakta yang masih dibutuhkan?",
      keyPoints: ["fakta tercampur dalam satu baris", "tidak ada tabel terpisah untuk fakta itu"],
      sourceRefs: ["S7"],
    },
  ],
  failedModules: [],
  review: {
    claims: [
      {
        category: "perlu-verifikasi",
        segmentId: "S1",
        quote: "satu fakta disimpan di satu tempat",
        reason: "Prinsip ini umum, tetapi batas denormalisasi sengaja tidak dibahas.",
        suggestion: "Cari contoh di buku ajar kapan denormalisasi dipakai.",
      },
    ],
    writing: [
      {
        type: "kurang-jelas",
        segmentId: "S4",
        quote: "ketergantungan parsial pada kunci gabungan",
        suggestion: "Tambahkan satu contoh kunci gabungan sebelum presentasi.",
      },
    ],
  },
};
