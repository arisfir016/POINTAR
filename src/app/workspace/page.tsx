"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dropzone } from "@/components/workspace/dropzone";
import { PasteInput } from "@/components/workspace/paste-input";
import { LevelSelect } from "@/components/workspace/level-select";
import { PrivacyNotice } from "@/components/workspace/privacy-notice";
import { DocumentPreview } from "@/components/workspace/document-preview";
import { SegmentSelector } from "@/components/workspace/segment-selector";
import { SessionList } from "@/components/workspace/session-list";
import { ProcessingView } from "@/components/dashboard/processing-view";
import { LIMITS } from "@/lib/documents/limits";
import { computeContentHash } from "@/lib/documents/hash";
import { useWorkspaceStore } from "@/store/workspace-store";
import { useAnalysis } from "@/hooks/use-analysis";
import { findCached, listSessions, saveSession, type SessionRecord } from "@/lib/client/session-storage";
import { getSample } from "@/lib/samples";
import { ERROR_MESSAGE } from "@/lib/schemas/api";
import type { DocumentPayload, EducationLevel, Segment } from "@/lib/schemas/document";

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

type ParseErrorCode = "UNSUPPORTED_TYPE" | "FILE_TOO_LARGE" | "FILE_CORRUPT" | "FILE_ENCRYPTED" | "NO_TEXT";

const ERROR_MESSAGES: Record<string, { message: string; action: string }> = {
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
  TEXT_TOO_LONG: {
    message: "Teks melebihi 40.000 karakter. Pilih bagian yang ingin dianalisis.",
    action: "Pilih bagian",
  },
  DEMO_SAMPLE_ONLY: {
    message: "Mode demo hanya menganalisis dokumen contoh.",
    action: "Coba dengan contoh",
  },
  ACCESS_CODE_REQUIRED: {
    message: "Masukkan kode akses demo untuk memakai AI.",
    action: "Isi kode",
  },
  DUPLICATE_REQUEST: {
    message: "Dokumen ini sedang dianalisis. Tunggu sampai selesai.",
    action: "Tunggu",
  },
  RATE_LIMITED: {
    message: "Batas pemakaian tercapai. Coba lagi dalam beberapa menit.",
    action: "Lihat contoh",
  },
  BUDGET_EXCEEDED: {
    message: "Kuota AI hari ini habis. Kamu masih bisa membuka hasil sebelumnya dan mencoba contoh.",
    action: "Coba dengan contoh",
  },
  AI_TIMEOUT: {
    message: "Analisis terlalu lama. Coba lagi dengan bagian yang lebih sedikit.",
    action: "Coba lagi",
  },
  AI_BAD_RESPONSE: {
    message: "Hasil AI tidak lengkap. Coba lagi.",
    action: "Coba lagi",
  },
  AI_UNAVAILABLE: {
    message: "Layanan AI sedang tidak tersedia. Coba beberapa menit lagi.",
    action: "Coba lagi",
  },
  NETWORK: {
    message: "Koneksi terputus. Cek internetmu, lalu coba lagi.",
    action: "Coba lagi",
  },
  VALIDATION_ERROR: {
    message: ERROR_MESSAGE.VALIDATION_ERROR,
    action: "Coba lagi",
  },
  INPUT_TOO_LARGE: {
    message: "Teks terlalu panjang. Pilih bagian yang lebih sedikit.",
    action: "Pilih bagian",
  },
};

function isParseErrorCode(code: string | null): code is ParseErrorCode {
  return (
    code === "UNSUPPORTED_TYPE" ||
    code === "FILE_TOO_LARGE" ||
    code === "FILE_CORRUPT" ||
    code === "FILE_ENCRYPTED" ||
    code === "NO_TEXT"
  );
}

function splitPastedText(text: string): Segment[] {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const segments: Segment[] = [];
  let current = "";
  for (const p of paragraphs) {
    if (current && current.length + p.length + 2 > LIMITS.targetSegmentChars) {
      segments.push({ id: `S${segments.length + 1}`, label: `Paragraf ${segments.length + 1}`, text: current.slice(0, LIMITS.maxSegmentChars) });
      current = p;
    } else {
      current = current ? `${current}\n\n${p}` : p;
    }
  }
  if (current) {
    segments.push({ id: `S${segments.length + 1}`, label: `Paragraf ${segments.length + 1}`, text: current.slice(0, LIMITS.maxSegmentChars) });
  }
  return segments;
}

export default function WorkspacePage() {
  const router = useRouter();
  const {
    status,
    kind,
    codeLanguage,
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
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [dropError, setDropError] = React.useState<ParseErrorCode | null>(null);
  const [apiError, setApiError] = React.useState<{ code: string; retryAfterSec?: number } | null>(null);
  const [accessCode, setAccessCode] = React.useState("");
  const lastRequest = React.useRef<DocumentPayload | null>(null);
  const autoRan = React.useRef(false);
  const { status: analysisStatus, receivedChars, error: analysisError, analyze, cancel, reset: resetAnalysis } = useAnalysis();

  const analyzing = ["validating", "sending", "generating", "verifying"].includes(analysisStatus);

  const validFile = status === "ready" && kind !== null && errorCode === null && segments.length > 0;
  const validText =
    pasteText.trim().length >= LIMITS.minDocumentChars && pasteText.length <= LIMITS.maxAnalysisChars;
  const canAnalyze = (tab === "upload" ? validFile && selectedIds.length > 0 : validText) && !analyzing;

  const activeParseError = dropError ?? (isParseErrorCode(errorCode) ? errorCode : null);
  const activeError = apiError ?? (analysisError && analysisStatus === "error" ? analysisError : null);
  const errorCopy = activeError ? ERROR_MESSAGES[activeError.code] ?? ERROR_MESSAGES.NETWORK : null;

  const runAnalysis = React.useCallback(
    async (payload: DocumentPayload, sampleId?: string) => {
      lastRequest.current = payload;
      setApiError(null);
      const contentHash = await computeContentHash(payload.segments, payload.kind);
      if (!sampleId) {
        try {
          const cached = findCached(await listSessions(), contentHash, level);
          if (cached) {
            router.push(`/analisis/${cached.id}`);
            return;
          }
        } catch {
          /* cache unavailable */
        }
      }
      const res = await analyze({ document: payload, level, contentHash, ...(sampleId ? { sampleId } : {}) });
      if (!res.ok) {
        setApiError({ code: res.error.code, retryAfterSec: res.error.retryAfterSec });
        return;
      }
      const record: SessionRecord = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        level,
        contentHash,
        document: payload,
        result: res.data.data,
        attempts: [],
        simulated: res.data.meta.mode === "demo",
        mode: res.data.meta.mode,
      } as SessionRecord;
      await saveSession(record);
      router.push(`/analisis/${record.id}`);
    },
    [analyze, level, router],
  );

  const runSample = React.useCallback(
    (sampleId: string) => {
      const sample = getSample(sampleId);
      if (!sample) return;
      void runAnalysis(sample.document, sampleId);
    },
    [runAnalysis],
  );

  React.useEffect(() => {
    if (autoRan.current) return;
    const sampleId = new URLSearchParams(window.location.search).get("contoh");
    if (sampleId && getSample(sampleId)) {
      autoRan.current = true;
      const timer = window.setTimeout(() => runSample(sampleId), 0);
      return () => window.clearTimeout(timer);
    }
  }, [runSample]);

  const handleFile = (file: File) => {
    setSelectedFile(file);
    setDropError(null);
    setApiError(null);
    resetAnalysis();
    void loadFile(file);
  };

  const handleReject = (code: ParseErrorCode) => {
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
    setApiError(null);
    if (tab === "upload") {
      if (!kind || !selectedFile) return;
      const payload: DocumentPayload = {
        fileName: selectedFile.name,
        kind,
        ...(codeLanguage ? { codeLanguage } : {}),
        segments: segments.filter((s) => selectedIds.includes(s.id)),
      };
      void runAnalysis(payload);
    } else {
      const segs = splitPastedText(pasteText);
      if (segs.length === 0) return;
      const payload: DocumentPayload = { fileName: "Tempel teks", kind: "paste", segments: segs };
      void runAnalysis(payload);
    }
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
            <Dropzone file={selectedFile} onFile={handleFile} onReject={handleReject} onClear={handleClear} />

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

            {activeParseError && (
              <div
                role="alert"
                data-error-code={activeParseError}
                className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                <p>{ERROR_MESSAGES[activeParseError]?.message}</p>
                <p className="mt-1 font-medium">{ERROR_MESSAGES[activeParseError]?.action}</p>
              </div>
            )}

            <div className="mt-4">
              <LevelSelect level={LEVEL_TO_LABEL[level]} onChange={(label) => setLevel(LABEL_TO_LEVEL[label])} />
            </div>
          </TabsContent>

          <TabsContent value="paste" className="mt-4">
            <PasteInput value={pasteText} onChange={setPasteText} />
            <div className="mt-4">
              <LevelSelect level={LEVEL_TO_LABEL[level]} onChange={(label) => setLevel(LABEL_TO_LEVEL[label])} />
            </div>
          </TabsContent>
        </Tabs>

        <PrivacyNotice />

        <div className="flex flex-col gap-3">
          <Button onClick={handleAnalyze} disabled={!canAnalyze} aria-busy={analyzing}>
            {analyzing ? "Memproses..." : "Analisis dokumen"}
          </Button>
          {tab === "paste" && pasteText.length < LIMITS.minDocumentChars && pasteText.length > 0 && (
            <p className="text-xs text-muted-foreground">Minimal {LIMITS.minDocumentChars} karakter untuk analisis.</p>
          )}
          {activeError && errorCopy && (
            <div role="alert" data-api-error={activeError.code} className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <p>{activeError.code === "RATE_LIMITED" && activeError.retryAfterSec ? `Batas pemakaian tercapai. Coba lagi dalam ${Math.max(1, Math.ceil(activeError.retryAfterSec / 60))} menit.` : errorCopy.message}</p>
              <p className="mt-1 font-medium">{errorCopy.action}</p>
              {activeError.code === "ACCESS_CODE_REQUIRED" && (
                <div className="mt-2 flex flex-wrap items-end gap-2">
                  <div>
                    <label htmlFor="access-code" className="text-sm font-medium text-foreground">Kode akses demo</label>
                    <Input
                      id="access-code"
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value)}
                      className="mt-1 bg-background text-foreground"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      sessionStorage.setItem("pointar_access", accessCode);
                      if (lastRequest.current) void runAnalysis(lastRequest.current);
                    }}
                  >
                    Simpan kode
                  </Button>
                </div>
              )}
              {activeError.code === "DEMO_SAMPLE_ONLY" && (
                <Button type="button" variant="outline" className="mt-2" onClick={() => runSample("basis-data")}>
                  Coba dengan contoh
                </Button>
              )}
            </div>
          )}
        </div>

        {analyzing && <ProcessingView status={analysisStatus} receivedChars={receivedChars} onCancel={cancel} />}
      </div>

      <SessionList />
    </PageContainer>
  );
}
