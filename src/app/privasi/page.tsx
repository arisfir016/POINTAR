import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page-container";

export const metadata: Metadata = {
  title: "Kebijakan Privasi - Pointar",
  description: "Cara Pointar menangani dokumen dan data analisis.",
};

const POINTS = [
  "File asli tidak diunggah ke server Pointar; ekstraksi dan pembacaan dokumen terjadi di perangkatmu (browser).",
  "Saat kamu meminta analisis, evaluasi jawaban, atau perbaikan paragraf, teks yang relevan beserta jenjang pendidikan dikirim ke penyedia AI yang dikonfigurasi server. Pada mode live, penyedia saat ini adalah DeepSeek (API di deepseek.com) melalui server aplikasi; data diproses di luar perangkat dan dapat berada di luar Indonesia sesuai kebijakan penyedia tersebut. Pada mode demo, tidak ada panggilan ke penyedia eksternal; hasil berasal dari data contoh di aplikasi.",
  "Untuk setiap analisis, yang dikirim adalah teks bagian dokumen yang dipilih. Untuk evaluasi jawaban, yang dikirim adalah pertanyaan, poin kunci, maksimal tiga kutipan sumber, dan jawabanmu, bukan seluruh dokumen. Untuk perbaikan paragraf, hanya paragraf yang kamu tempel yang dikirim.",
  "Server memakai hash IP (dengan salt) untuk rate limit, penghitung singkat di memori atau Upstash Redis untuk kuota, serta tidak menyimpan isi dokumen secara permanen. Log server hanya mencatat kode kesalahan, bukan isi teks.",
  "Jangan unggah data pribadi, rahasia, kata sandi, atau dokumen yang tidak boleh dibagikan ke pihak lain.",
  "Hasil analisis, riwayat jawaban, dan daftar sesi disimpan di browser ini (IndexedDB) dan bisa dihapus kapan saja lewat tombol \"Hapus riwayat di perangkat ini\" di halaman analisis dokumen.",
  "Kebijakan privasi penyedia AI (DeepSeek) perlu ditinjau sebelum produk dipakai luas; halaman ini akan diperbarui bila penyedia atau konfigurasi berubah.",
  "Tinjau kewajiban UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi sebelum produk dipakai luas. Halaman ini bukan nasihat hukum.",
] as const;

export default function PrivasiPage() {
  return (
    <PageContainer size="read" className="py-10">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">Kebijakan Privasi</h1>
      <p className="mt-2 text-muted-foreground">
        Ringkasan cara Pointar menangani dokumen dan data analisis.
      </p>
      <ul className="mt-6 list-disc space-y-3 pl-5 text-foreground marker:text-primary">
        {POINTS.map((point) => (
          <li key={point} className="text-base leading-relaxed">
            {point}
          </li>
        ))}
      </ul>
    </PageContainer>
  );
}
