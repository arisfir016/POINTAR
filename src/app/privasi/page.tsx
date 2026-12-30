import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page-container";

export const metadata: Metadata = {
  title: "Kebijakan Privasi — Pointar",
  description: "Cara Pointar menangani dokumen dan data analisis.",
};

const POINTS = [
  "File asli tidak diunggah ke server Pointar; ekstraksi terjadi di perangkatmu.",
  "Teks yang dianalisis dikirim ke penyedia AI (DeepSeek). Kebijakan privasi DeepSeek yang berlaku, termasuk lokasi penyimpanan data, dituliskan apa adanya sebelum rilis.",
  "Jangan unggah data pribadi, rahasia, atau dokumen yang tidak boleh dibagikan.",
  "Hasil analisis disimpan di browser ini dan bisa dihapus kapan saja.",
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
