# POINTAR

Pointar adalah asisten belajar untuk mahasiswa dan pelajar: unggah materi (PDF, DOCX, PPTX, TXT, Markdown, atau file kode), lalu dapatkan ringkasan materi, panduan presentasi, flashcard, latihan tanya jawab dengan skor pemahaman, penjelasan kode, peta konsep, serta kritik tulisan. Bahasa antarmuka Indonesia.

> Hasil AI bisa keliru. Selalu cocokkan dengan sumber asli. Skor latihan bukan nilai akademik.

## Menjalankan proyek dari nol

Prasyarat: Node.js 24.x (lihat `.nvmrc`) dan npm.

```bash
npm ci
cp .env.example .env.local   # di Windows: copy .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`.

- Mode default adalah **mock/demo** tanpa API key: hanya dokumen contoh (`/workspace?contoh=basis-data` dan `/workspace?contoh=kode-login`) yang bisa dianalisis, dan hasil evaluasi diberi label "Penilaian simulasi".
- Tanpa `.env.local` pun aplikasi berjalan dengan `AI_PROVIDER=mock`.

Perintah penting:

```bash
npm run check       # lint + typecheck + unit test (Vitest)
npm run build       # build production
npm run start       # jalankan hasil build
npm run test:e2e    # Playwright (Chromium desktop + WebKit iPhone 13), build + start port 3100
npx vitest run --coverage
npx playwright test --repeat-each=3
```

## Environment

| Variabel | Kegunaan | Default |
|---|---|---|
| `AI_PROVIDER` | `mock` (demo) atau `deepseek` (live) | `mock` |
| `DEEPSEEK_API_KEY` | Kunci API DeepSeek; wajib untuk mode live | kosong |
| `DEEPSEEK_BASE_URL` | Endpoint API DeepSeek | `https://api.deepseek.com` |
| `DEEPSEEK_MODEL` | Nama model DeepSeek | `deepseek-flash` |
| `UPSTASH_REDIS_REST_URL` | URL REST Upstash Redis untuk rate limit, kunci, dan budget di production | kosong |
| `UPSTASH_REDIS_REST_TOKEN` | Token REST Upstash Redis | kosong |
| `BUDGET_TOTAL_IDR` | Batas belanja total (Rupiah) | `40000` |
| `BUDGET_DAILY_IDR` | Batas belanja harian (Rupiah) | `5000` |
| `USD_IDR_RATE` | Kurs Rupiah per USD untuk estimasi biaya | `19000` |
| `HASH_SALT` | String acak panjang untuk hash IP pada rate limit | kosong |
| `DEMO_ACCESS_CODE` | Kode akses opsional (header `x-access-code`); kosong = tanpa kode | kosong |

Tanpa Upstash dan API key, aplikasi tetap berjalan dalam mode demo lokal (penghitung di memori). Mode live untuk production memerlukan `AI_PROVIDER=deepseek`, `DEEPSEEK_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, dan `HASH_SALT`. Jangan menaruh rahasia di repository atau source code; isi lewat dashboard Vercel atau `.env.local` (sudah diabaikan git).

## Mode demo

- `/workspace?contoh=basis-data` menjalankan analisis contoh materi basis data.
- `/workspace?contoh=kode-login` menjalankan analisis contoh kode login dan menampilkan tab Kode.
- Di mode demo, endpoint `POST /api/analyze` hanya menerima `sampleId` yang valid; dokumen lain ditolak dengan `DEMO_SAMPLE_ONLY`. Evaluasi jawaban dan rewrite memakai provider mock dengan label "Penilaian simulasi".
- Hasil analisis disimpan di IndexedDB browser (maksimal 10 sesi) dan daftarnya muncul di halaman workspace dengan tombol "Hapus riwayat di perangkat ini".

## Arsitektur ringkas

- **Next.js 16 App Router** (React 19, TypeScript strict, Tailwind CSS 4, Base UI + komponen shadcn).
- **Parsing dokumen di browser** (`src/lib/documents`): PDF (`unpdf`), DOCX (`mammoth`), PPTX (`jszip`), teks/Markdown/kode dibaca lokal. File asli tidak diunggah; hanya teks terpilih yang dikirim ke API analisis.
- **API route** (`src/app/api`): `/api/analyze` (NDJSON streaming: `accepted`, `progress`, `result`, `error`), `/api/evaluate`, `/api/rewrite`, `/api/health`.
- **AI provider** (`src/lib/ai`): antarmuka `AIProvider` dengan dua implementasi, `MockProvider` (demo) dan `DeepSeekProvider` (live, SSE + JSON tervalidasi Zod). Prompt memisahkan data pengguna dari instruksi dan referensi segmen divalidasi ulang.
- **Keamanan server** (`src/lib/server`): rate limit, kunci duplikat, budget guard (total & harian), penyimpanan memori atau Upstash, error code sesuai `plan.md` Bagian 4.10, CSP ketat dan header keamanan di `next.config.ts`.
- **Penilaian** (`src/lib/scoring`): skor jawaban 0–100 (cakupan poin kunci 50, ketepatan 25, kejelasan 15, alasan/contoh 10; jawaban salinan membatasi kejelasan), skor pemahaman berbobot kesulitan, ambang 75/50, status sementara sampai minimal 3 soal dijawab.
- **Fitur**: dashboard `/analisis/[sessionId]` dengan tab Materi, Presentasi (panduan, flashcard, latihan timer), Kode (untuk dokumen kode), Peta Konsep (Mermaid dirender dengan `securityLevel: "strict"`), Latihan (kuis + skor + rubrik), Kritik & Tulisan (klaim, indikator tulisan, perbandingan rewrite).
- **Dokumen & privasi**: lihat `/privasi`.

## Batasan yang diketahui

- Mode demo tidak menganalisis dokumen bebas; diperlukan mode live dengan API key dan Upstash.
- Kualitas hasil mode live bergantung pada model DeepSeek dan belum diuji mutunya pada 3 dokumen nyata dalam repository ini (perlu izin dan key pengguna).
- Peta konsep dan diagram alur memakai Mermaid; pada perangkat sangat lama atau saat render gagal, tampilan teks cadangan tetap tersedia.
- Hasil analisis hanya tersimpan di browser yang dipakai; tidak ada sinkronisasi akun.
- Uji manual lintas perangkat fisik (Android Chrome, iPhone Safari, Windows Chrome/Edge, Firefox) belum dilakukan dan tercatat sebagai langkah pengguna di `plan.md`.
- Deploy production, pembuatan database Upstash, dan pengisian secret belum dilakukan; lihat `plan.md` Fase 12 untuk langkahnya.

## Naskah demo 5 menit

Lihat [`docs/demo-5-menit.md`](docs/demo-5-menit.md).
