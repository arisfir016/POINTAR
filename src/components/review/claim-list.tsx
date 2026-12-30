"use client";

import { SourceChip } from "@/components/shared/source-chip";
import type { Review } from "@/lib/schemas/review";
import type { Segment } from "@/lib/schemas/document";

const CATEGORY_LABEL: Record<Review["claims"][number]["category"], string> = {
  "klaim-tanpa-bukti": "Klaim tanpa bukti",
  "perlu-verifikasi": "Perlu verifikasi",
  "terlalu-umum": "Terlalu umum",
  "argumen-lemah": "Argumen lemah",
  "rawan-ditanya": "Rawan ditanya",
};

const VERIFY_STEP: Record<Review["claims"][number]["category"], string> = {
  "klaim-tanpa-bukti": "Cari sumber primer yang mendukung klaim ini.",
  "perlu-verifikasi": "Cek buku ajar atau sumber resmi sebelum menyebutnya.",
  "terlalu-umum": "Tambahkan angka atau contoh konkret dari dokumen.",
  "argumen-lemah": "Siapkan alasan atau bukti pendukung.",
  "rawan-ditanya": "Siapkan jawaban singkat beserta sumbernya.",
};

type ClaimListProps = {
  claims: Review["claims"];
  segments: Segment[];
  onOpenSource: (segmentId: string) => void;
};

export function ClaimList({ claims, segments, onOpenSource }: ClaimListProps) {
  if (claims.length === 0) {
    return <p className="text-sm text-muted-foreground">Tidak ada klaim yang ditandai untuk diperiksa.</p>;
  }
  return (
    <ul className="flex flex-col gap-3">
      {claims.map((c, i) => {
        const seg = segments.find((s) => s.id === c.segmentId);
        return (
          <li key={i} className="rounded-lg border border-border bg-card p-4">
            <p className="text-xs font-semibold text-warning">{CATEGORY_LABEL[c.category]}</p>
            <blockquote className="mt-2 border-l-2 border-border pl-3 text-sm italic text-foreground">“{c.quote}”</blockquote>
            <p className="mt-2 max-w-[68ch] text-sm text-foreground">{c.reason}</p>
            <p className="mt-1 max-w-[68ch] text-sm text-muted-foreground">Saran: {c.suggestion}</p>
            <p className="mt-1 max-w-[68ch] text-sm text-muted-foreground">Langkah verifikasi: {VERIFY_STEP[c.category]}</p>
            {seg && (
              <div className="mt-2">
                <SourceChip segmentId={c.segmentId} label={seg.label} onOpen={onOpenSource} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
