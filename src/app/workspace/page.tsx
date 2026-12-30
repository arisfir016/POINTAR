"use client";

import * as React from "react";
import { PageContainer } from "@/components/layout/page-container";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Dropzone } from "@/components/workspace/dropzone";
import { PasteInput } from "@/components/workspace/paste-input";
import { LevelSelect } from "@/components/workspace/level-select";
import { PrivacyNotice } from "@/components/workspace/privacy-notice";
import { DocumentPreview } from "@/components/workspace/document-preview";
import { SegmentSelector } from "@/components/workspace/segment-selector";
import { LIMITS } from "@/lib/documents/limits";
import { useWorkspaceStore } from "@/store/workspace-store";
import { DocumentPayloadSchema } from "@/lib/schemas/document";
import type { EducationLevel } from "@/lib/schemas/document";

type LevelLabel = "SMP" | "SMA/SMK" | "D3" | "S1" | "S2";

const LEVEL_TO_LABEL: Record<EducationLevel, LevelLabel> = {
  smp: "SMP",
  sma: "SMA/SMK",
  d3: "D3",
  s1: "S1",
  s2: "S2",
};

const LABEL_TO_LEVEL: Record<LevelLabel, EducationLevel> = {
  SMP: "smp",
  "SMA/SMK": "sma",
  D3: "d3",
  S1: "s1",
  S2: "s2",
};

type ErrorCode =
  | "UNSUPPORTED_TYPE"
  | "FILE_TOO_LARGE"
  | "FILE_CORRUPT"
  | "FILE_ENCRYPTED"
  | "NO_TEXT";

const ERROR_MESSAGES: Record<ErrorCode, { message: string; action: string }> = {
  UNSUPPORTED_TYPE: {
    message: "Format file ini belum didukung. Gunakan PDF, DOCX, PPTX, TXT, MD, atau file kode.",
    action: "Pilih file lain",
  },
  FILE_TOO_LARGE: {
    message: "Ukuran file lebih dari 10 MB. Kompres atau pecah dokumennya.",
    action: "Pilih file lain",
  },
  FILE_CORRUPT: {
    message: "File ini tidak bisa dibuka. Simpan ulang dari aplikasi asalnya, lalu unggah lagi.",
    action: "Pilih file lain",
  },
  FILE_ENCRYPTED: {
    message: "PDF ini dikunci kata sandi. Hapus kuncinya, lalu unggah lagi.",
    action: "Pilih file lain",
  },
  NO_TEXT: {
    message: "Tidak ada teks yang bisa dibaca, mungkin hasil pindai. Tempel teksnya secara manual.",
    action: "Tempel teks",
  },
};

function isErrorCode(code: string | null): code is ErrorCode {
  return code !== null && code in ERROR_MESSAGES;
}

export default function WorkspacePage() {
  const {
    status,
    kind,
    segments,
    selectedIds,
    level,
    errorCode,
    loadFile,
    toggleSegment,
    selectAll,
    setLevel,
    reset,
  } = useWorkspaceStore();

  const [tab, setTab] = React.useState<"upload" | "paste">("upload");
  const [pasteText, setPasteText] = React.useState("");
  const [notice, setNotice] = React.useState<string | null>(null);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [dropError, setDropError] = React.useState<ErrorCode | null>(null);

  const validFile =
    status === "ready" && kind !== null && errorCode === null && segments.length > 0;
  const validText =
    pasteText.trim().length >= LIMITS.minDocumentChars &&
    pasteText.length <= LIMITS.maxAnalysisChars;
  const canAnalyze =
    tab === "upload" ? validFile && selectedIds.length > 0 : validText;

  const activeError: ErrorCode | null = dropError ?? (isErrorCode(errorCode) ? errorCode : null);

  const handleFile = (file: File) => {
    setSelectedFile(file);
    setDropError(null);
    setNotice(null);
    void loadFile(file);
  };

  const handleReject = (code: ErrorCode) => {
    reset();
    setSelectedFile(null);
    setDropError(code);
  };

  const handleClear = () => {
    reset();
    setSelectedFile(null);
    setDropError(null);
  };

  const handleAnalyze = () => {
    if (tab === "upload") {
      DocumentPayloadSchema.parse({
        fileName: selectedFile?.name ?? "uploaded",
        kind: kind ?? "pdf",
        segments: segments.filter((s) => selectedIds.includes(s.id)),
      });
    } else {
      DocumentPayloadSchema.parse({
        fileName: "Pasted text",
        kind: "paste",
        segments: [{ id: "S1", label: "Tempel teks", text: pasteText }],
      });
    }
    setNotice("Pemrosesan dibuat pada fase berikutnya.");
  };

  return (
    <PageContainer size="read" className="py-10">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">Analisis dokumen</h1>
      <p className="mt-2 text-muted-foreground">
        Unggah file atau tempel teks. Pilih jenjang jika perlu.
      </p>

      <div className="mt-8 flex flex-col gap-6">
        <Tabs value={tab} onValueChange={(v) => setTab(String(v) as "upload" | "paste")}>
          <TabsList>
            <TabsTrigger value="upload">Unggah file</TabsTrigger>
            <TabsTrigger value="paste">Tempel teks</TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="mt-4">
            <Dropzone
              file={selectedFile}
              onFile={handleFile}
              onReject={handleReject}
              onClear={handleClear}
            />

            {status === "parsing" && (
              <div className="mt-4 flex flex-col gap-2" aria-busy="true">
                <p className="text-sm text-muted-foreground">Membaca dokumen...</p>
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                <Button variant="outline" size="sm" onClick={handleClear} type="button">
                  Batal
                </Button>
              </div>
            )}

            {status === "ready" && kind && segments.length > 0 && (
              <>
                <DocumentPreview segments={segments} />
                <SegmentSelector
                  segments={segments}
                  selectedIds={selectedIds}
                  onToggle={toggleSegment}
                  onSelectAll={selectAll}
                  kind={kind}
                />
              </>
            )}

            {activeError && (
              <div
                role="alert"
                data-error-code={activeError}
                className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                <p>{ERROR_MESSAGES[activeError].message}</p>
                <p className="mt-1 font-medium">{ERROR_MESSAGES[activeError].action}</p>
              </div>
            )}

            <div className="mt-4">
              <LevelSelect
                level={LEVEL_TO_LABEL[level]}
                onChange={(label) => setLevel(LABEL_TO_LEVEL[label])}
              />
            </div>
          </TabsContent>

          <TabsContent value="paste" className="mt-4">
            <PasteInput value={pasteText} onChange={setPasteText} />
            <div className="mt-4">
              <LevelSelect
                level={LEVEL_TO_LABEL[level]}
                onChange={(label) => setLevel(LABEL_TO_LEVEL[label])}
              />
            </div>
          </TabsContent>
        </Tabs>

        <PrivacyNotice />

        <div className="flex flex-col gap-3">
          <Button onClick={handleAnalyze} disabled={!canAnalyze}>
            Analisis dokumen
          </Button>
          {notice && (
            <p role="status" className="text-sm text-muted-foreground">
              {notice}
            </p>
          )}
        </div>
      </div>
    </PageContainer>
  );
}
