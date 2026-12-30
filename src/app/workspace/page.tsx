"use client";

import * as React from "react";
import { PageContainer } from "@/components/layout/page-container";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Dropzone } from "@/components/workspace/dropzone";
import { PasteInput } from "@/components/workspace/paste-input";
import { LevelSelect } from "@/components/workspace/level-select";
import { PrivacyNotice } from "@/components/workspace/privacy-notice";
import { LIMITS } from "@/lib/documents/limits";

type ErrorCode = "UNSUPPORTED_TYPE" | "FILE_TOO_LARGE";

const ERROR_MESSAGES: Record<ErrorCode, { message: string; action: string }> = {
  UNSUPPORTED_TYPE: {
    message:
      "Format file ini belum didukung. Gunakan PDF, DOCX, PPTX, TXT, MD, atau file kode.",
    action: "Pilih file lain",
  },
  FILE_TOO_LARGE: {
    message: "Ukuran file lebih dari 10 MB. Kompres atau pecah dokumennya.",
    action: "Pilih file lain",
  },
};

export default function WorkspacePage() {
  const [tab, setTab] = React.useState("upload");
  const [file, setFile] = React.useState<File | null>(null);
  const [text, setText] = React.useState("");
  const [level, setLevel] = React.useState<"SMP" | "SMA/SMK" | "D3" | "S1" | "S2">("S1");
  const [error, setError] = React.useState<ErrorCode | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  const hasValidFile = file !== null && error === null;
  const hasValidText =
    text.trim().length >= LIMITS.minDocumentChars && text.length <= LIMITS.maxAnalysisChars;
  const canAnalyze = tab === "upload" ? hasValidFile : hasValidText;

  const handleFile = (next: File) => {
    setError(null);
    setFile(next);
    setNotice(null);
  };

  const handleReject = (code: ErrorCode) => {
    setFile(null);
    setError(code);
  };

  const handleClear = () => {
    setFile(null);
    setError(null);
  };

  const handleAnalyze = () => {
    setNotice("Pemrosesan dibuat pada fase berikutnya.");
  };

  return (
    <PageContainer size="read" className="py-10">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">Analisis dokumen</h1>
      <p className="mt-2 text-muted-foreground">
        Unggah file atau tempel teks. Pilih jenjang jika perlu.
      </p>

      <div className="mt-8 flex flex-col gap-6">
        <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
          <TabsList>
            <TabsTrigger value="upload">Unggah file</TabsTrigger>
            <TabsTrigger value="paste">Tempel teks</TabsTrigger>
          </TabsList>
          <TabsContent value="upload" className="mt-4">
            <Dropzone file={file} onFile={handleFile} onReject={handleReject} onClear={handleClear} />
          </TabsContent>
          <TabsContent value="paste" className="mt-4">
            <PasteInput value={text} onChange={setText} />
          </TabsContent>
        </Tabs>

        {error && (
          <div
            role="alert"
            data-error-code={error}
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <p>{ERROR_MESSAGES[error].message}</p>
            <p className="mt-1 font-medium">{ERROR_MESSAGES[error].action}</p>
          </div>
        )}

        <LevelSelect level={level} onChange={setLevel} />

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
