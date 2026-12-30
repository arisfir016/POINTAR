"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LIMITS } from "@/lib/documents/limits";

type PasteInputProps = {
  value: string;
  onChange: (value: string) => void;
};

export function PasteInput({ value, onChange }: PasteInputProps) {
  const len = value.length;
  const belowMin = len > 0 && len < LIMITS.minDocumentChars;
  const tooLong = len > LIMITS.maxAnalysisChars;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="paste-input">Tempel teks dokumen atau kode di sini</Label>
      <Textarea
        id="paste-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Tempel materi, catatan, atau source code di sini..."
        className={cn("resize-y", tooLong ? "border-destructive" : "")}
      />
      <div className="flex justify-between gap-2 text-xs">
        <span
          className={cn(
            "text-muted-foreground",
            belowMin && "text-warning font-medium",
            tooLong && "text-destructive font-medium"
          )}
        >
          {belowMin
            ? `Minimal ${LIMITS.minDocumentChars} karakter (${LIMITS.minDocumentChars - len} lagi)`
            : `${len.toLocaleString("id-ID")} / ${LIMITS.maxAnalysisChars.toLocaleString("id-ID")} karakter`}
        </span>
        {tooLong && (
          <span className="text-destructive">
            Teks melebihi batas. Pilih bagian yang ingin dianalisis.
          </span>
        )}
      </div>
      {belowMin && (
        <p role="status" className="text-xs text-warning">
          Masukkan setidaknya {LIMITS.minDocumentChars} karakter agar analisis lebih akurat.
        </p>
      )}
    </div>
  );
}
