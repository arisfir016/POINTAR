"use client";

import { LIMITS } from "@/lib/documents/limits";
import type { DocumentKind, Segment } from "@/lib/schemas/document";

type SegmentSelectorProps = {
  segments: Segment[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  kind: DocumentKind;
};

/**
 * SegmentSelector: aktif saat total > batas. Checkbox per segmen, penghitung langsung,
 * tombol analisis nonaktif selama masih melebihi (dikendalikan di parent).
 */
export function SegmentSelector({
  segments,
  selectedIds,
  onToggle,
  onSelectAll,
  kind,
}: SegmentSelectorProps) {
  if (segments.length === 0) return null;

  const limit = kind === "code" ? LIMITS.maxCodeChars : LIMITS.maxAnalysisChars;
  const totalLength = segments.reduce((n, s) => n + s.text.length, 0);
  const selectedTextLength = segments
    .filter((s) => selectedIds.includes(s.id))
    .reduce((n, s) => n + s.text.length, 0);

  const isOverLimit = selectedTextLength > limit;
  const needsSelection = totalLength > limit;

  return (
    <div className="mt-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Total dipilih:{" "}
          <span
            className={
              isOverLimit
                ? "font-semibold text-destructive"
                : "font-medium text-foreground"
            }
          >
            {selectedTextLength.toLocaleString("id-ID")}
          </span>{" "}
          / {limit.toLocaleString("id-ID")} karakter
        </p>
        {needsSelection && (
          <button
            type="button"
            onClick={onSelectAll}
            className="text-sm text-primary hover:underline"
          >
            Pilih semua
          </button>
        )}
      </div>

      {isOverLimit && (
        <p role="alert" className="text-sm text-destructive">
          Teks yang dipilih melebihi batas. Kurangi pilihan agar bisa dianalisis.
        </p>
      )}

      {needsSelection && (
        <>
          <p className="text-sm text-muted-foreground">
            Dokumen melebihi batas. Pilih bagian yang ingin dianalisis.
          </p>
          <div className="flex flex-col gap-1">
            {segments.map((seg) => {
              const checked = selectedIds.includes(seg.id);
              return (
                <label key={seg.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggle(seg.id)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span className="text-foreground">{seg.label}</span>
                  <span className="text-muted-foreground">
                    ({seg.text.length} char)
                  </span>
                </label>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
