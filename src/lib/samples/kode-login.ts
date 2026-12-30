import type { DocumentPayload } from "@/lib/schemas/document";
import type { AnalysisResult } from "@/lib/schemas/analysis";

const lines = [
  "def login(username, password, users):",
  "    if not username or not password:",
  "        return False",
  "    record = users.get(username)",
  "    if record is None:",
  "        return False",
  "    if record['failed'] >= 3:",
  "        return False",
  "    if record['password'] == password:",
  "        record['failed'] = 0",
  "        return True",
  "    record['failed'] += 1",
  "    return False",
];

const numbered = lines.map((line, i) => `${i + 1}| ${line}`).join("\n");

export const kodeLoginDocument: DocumentPayload = {
  fileName: "login.py",
  kind: "code",
  codeLanguage: "python",
  segments: [{ id: "S1", label: "login.py", text: numbered }],
};

export const kodeLoginResult: AnalysisResult = {
  schemaVersion: 1,
  documentType: "kode",
  title: "Fungsi validasi login",
  material: {
    summary: "Fungsi login menolak input kosong, pengguna tak dikenal, dan akun yang gagal tiga kali.",
    mainIdea: "Keputusan diterima atau ditolak dibuat berurutan sebelum membandingkan kata sandi.",
    keyPoints: [
      {
        title: "Pemeriksaan awal",
        explanation: "Username atau password kosong langsung ditolak.",
        simpleExplanation: "Tidak ada data, tidak ada percobaan.",
        supportingReason: "Baris 2 sampai 3 mengembalikan False.",
        example: "login('', 'rahasia', users) mengembalikan False.",
        sourceRefs: ["S1"],
      },
      {
        title: "Batas gagal",
        explanation: "Jika failed sudah 3 atau lebih, fungsi menolak tanpa membandingkan sandi.",
        simpleExplanation: "Akun dikunci setelah tiga salah.",
        supportingReason: "Penghitung naik hanya saat sandi tidak cocok.",
        example: "record failed 3 membuat return False di baris 8.",
        sourceRefs: ["S1"],
      },
      {
        title: "Perbandingan sandi",
        explanation: "Sandi dibandingkan dengan operator sama dengan pada string.",
        simpleExplanation: "Cocok maka failed direset, tidak cocok maka failed bertambah.",
        supportingReason: "Tidak ada hash di cuplikan ini.",
        example: "Kemungkinan yang perlu diperiksa: sandi tersimpan apa adanya.",
        sourceRefs: ["S1"],
      },
    ],
    terms: [{ term: "failed", definition: "Penghitung percobaan gagal pada record pengguna.", sourceRefs: ["S1"] }],
    conclusion: "Alur pendek: validasi input, cari record, kunci akun, baru bandingkan sandi.",
  },
  presentation: {
    opening: "Saya akan menelusuri fungsi login dari atas ke bawah, tanpa menjalankan program.",
    sections: [
      {
        title: "Alur keputusan",
        talkingPoints: ["Input kosong ditolak", "Pengguna harus ada", "Tiga gagal mengunci", "Sandi cocok mereset penghitung"],
        explanation: "Setiap cabang mengembalikan boolean.",
        transition: "Lalu sebut risiko penyimpanan sandi.",
        estimatedSeconds: 70,
        sourceRefs: ["S1"],
      },
    ],
    closing: "Fungsi ini mengunci akun, tetapi menyimpan sandi sebagai teks polos di cuplikan.",
    flashcards: [
      { cue: "Kapan login mengembalikan True?", answer: "Jika sandi sama dengan record dan gagal di bawah 3.", sourceRefs: ["S1"] },
      { cue: "Apa yang terjadi saat sandi salah?", answer: "failed bertambah satu lalu False.", sourceRefs: ["S1"] },
      { cue: "Di mana penguncian akun?", answer: "Jika failed sudah >= 3.", sourceRefs: ["S1"] },
      { cue: "Apa input fungsi?", answer: "username, password, dan kamus users.", sourceRefs: ["S1"] },
      { cue: "Risiko yang terlihat?", answer: "Sandi dibandingkan dan disimpan tanpa hash.", sourceRefs: ["S1"] },
      { cue: "Apa keluaran fungsi?", answer: "True atau False.", sourceRefs: ["S1"] },
    ],
  },
  code: {
    language: "python",
    overview: "Satu fungsi memvalidasi login terhadap kamus pengguna.",
    input: "username, password, dan users.",
    process: "Cek kosong, cari record, cek batas gagal, bandingkan sandi, perbarui failed.",
    output: "True jika diterima, selain itu False.",
    blocks: [
      {
        startLine: 1,
        endLine: 3,
        title: "Tolak input kosong",
        explanation: "Jika username atau password kosong, fungsi berhenti.",
        sourceRefs: ["S1"],
      },
      {
        startLine: 4,
        endLine: 8,
        title: "Cari pengguna dan kunci",
        explanation: "Record yang tidak ada atau sudah gagal tiga kali ditolak.",
        sourceRefs: ["S1"],
      },
      {
        startLine: 9,
        endLine: 13,
        title: "Bandingkan sandi",
        explanation: "Cocok mereset failed; tidak cocok menaikkan failed.",
        sourceRefs: ["S1"],
      },
    ],
    symbols: [
      { name: "login", kind: "function", purpose: "Memutuskan apakah kredensial diterima.", usedBy: [] },
      { name: "users", kind: "variable", purpose: "Kamus username ke record.", usedBy: ["login"] },
    ],
    relations: [{ from: "login", to: "users", description: "Membaca dan mengubah record di kamus." }],
    flow: {
      nodes: [
        { id: "start", label: "Mulai", shape: "start" },
        { id: "empty", label: "Input kosong?", shape: "decision" },
        { id: "lock", label: "Gagal >= 3?", shape: "decision" },
        { id: "ok", label: "Sandi cocok", shape: "process" },
        { id: "done", label: "Selesai", shape: "end" },
      ],
      edges: [
        { from: "start", to: "empty" },
        { from: "empty", to: "done", label: "ya" },
        { from: "empty", to: "lock", label: "tidak" },
        { from: "lock", to: "done", label: "ya" },
        { from: "lock", to: "ok", label: "tidak" },
        { from: "ok", to: "done" },
      ],
    },
    presentationTips: [
      "Jelaskan cabang dari atas ke bawah.",
      "Kemungkinan yang perlu diperiksa: sandi disimpan tanpa hash.",
    ],
  },
  mindmap: {
    root: "login",
    nodes: [
      { id: "a", label: "Validasi", parentId: null },
      { id: "b", label: "Kunci akun", parentId: null },
      { id: "c", label: "Sandi", parentId: "a" },
    ],
  },
  questions: [
    {
      id: "Q1",
      topic: "Alur",
      difficulty: "mudah",
      question: "Kapan fungsi mengembalikan True?",
      keyPoints: ["sandi cocok", "failed di bawah 3"],
      sourceRefs: ["S1"],
    },
    {
      id: "Q2",
      topic: "Kunci",
      difficulty: "sedang",
      question: "Apa yang terjadi jika failed sudah 3?",
      keyPoints: ["fungsi mengembalikan False", "sandi tidak dibandingkan"],
      sourceRefs: ["S1"],
    },
    {
      id: "Q3",
      topic: "Risiko",
      difficulty: "sulit",
      question: "Risiko apa yang terlihat pada penyimpanan sandi?",
      keyPoints: ["perbandingan teks polos", "bukan hash"],
      sourceRefs: ["S1"],
    },
  ],
  failedModules: [],
  review: null,
};
