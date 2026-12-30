"use client";

import { create } from "zustand";
import { parseDocument, parsePasted } from "@/lib/documents/parse";
import { computeContentHash } from "@/lib/documents/hash";
import type { DocumentKind, EducationLevel, Segment } from "@/lib/schemas/document";

export type WorkspaceStatus = "idle" | "parsing" | "ready" | "error";

type WorkspaceState = {
  status: WorkspaceStatus;
  fileName: string | null;
  kind: DocumentKind | null;
  codeLanguage: string | undefined;
  segments: Segment[];
  selectedIds: string[];
  level: EducationLevel;
  errorCode: string | null;
  contentHash: string | null;
  loadFile: (file: File) => Promise<void>;
  loadText: (text: string) => Promise<void>;
  toggleSegment: (id: string) => void;
  selectAll: () => void;
  setLevel: (level: EducationLevel) => void;
  reset: () => void;
};

// Untuk membuang hasil parsing lama saat file diganti saat parsing berjalan
let requestSeq = 0;

const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  status: "idle",
  fileName: null,
  kind: null,
  codeLanguage: undefined,
  segments: [],
  selectedIds: [],
  level: "s1",
  errorCode: null,
  contentHash: null,

  loadFile: async (file: File) => {
    const seq = ++requestSeq;
    set({ status: "parsing", fileName: file.name, errorCode: null, contentHash: null });

    try {
      const result = await parseDocument(file);
      if (seq !== requestSeq) return; // discard old request

      if (!result.ok) {
        set({
          status: "error",
          errorCode: result.code,
          segments: [],
          selectedIds: [],
          kind: null,
          codeLanguage: undefined,
          contentHash: null,
        });
        return;
      }

      const selectedIds = result.segments.map((s) => s.id);
      let hash: string | null = null;
      try {
        hash = await computeContentHash(result.segments, result.kind);
      } catch {
        hash = null;
      }
      if (seq !== requestSeq) return;

      set({
        status: "ready",
        fileName: result.fileName,
        kind: result.kind,
        codeLanguage: result.codeLanguage,
        segments: result.segments,
        selectedIds,
        errorCode: null,
        contentHash: hash,
      });
    } catch {
      if (seq !== requestSeq) return;
      set({ status: "error", errorCode: "FILE_CORRUPT", segments: [], selectedIds: [] });
    }
  },

  loadText: async (text: string) => {
    const seq = ++requestSeq;
    set({ status: "parsing", fileName: "Pasted text", errorCode: null, contentHash: null });

    try {
      const result = parsePasted(text);
      if (seq !== requestSeq) return;

      if (!result.ok) {
        set({
          status: "error",
          errorCode: result.code,
          segments: [],
          selectedIds: [],
          kind: null,
          codeLanguage: undefined,
          contentHash: null,
        });
        return;
      }

      const selectedIds = result.segments.map((s) => s.id);
      let hash: string | null = null;
      try {
        hash = await computeContentHash(result.segments, result.kind);
      } catch {
        hash = null;
      }
      if (seq !== requestSeq) return;

      set({
        status: "ready",
        fileName: result.fileName,
        kind: result.kind,
        codeLanguage: result.codeLanguage,
        segments: result.segments,
        selectedIds,
        errorCode: null,
        contentHash: hash,
      });
    } catch {
      if (seq !== requestSeq) return;
      set({ status: "error", errorCode: "FILE_CORRUPT", segments: [], selectedIds: [] });
    }
  },

  toggleSegment: (id: string) => {
    const { selectedIds } = get();
    const idx = selectedIds.indexOf(id);
    const next = idx >= 0 ? selectedIds.filter((s) => s !== id) : [...selectedIds, id];
    set({ selectedIds: next });
  },

  selectAll: () => {
    const { segments } = get();
    set({ selectedIds: segments.map((s) => s.id) });
  },

  setLevel: (level: EducationLevel) => {
    set({ level });
  },

  reset: () => {
    requestSeq++;
    set({
      status: "idle",
      fileName: null,
      kind: null,
      codeLanguage: undefined,
      segments: [],
      selectedIds: [],
      level: "s1",
      errorCode: null,
      contentHash: null,
    });
  },
}));

export { useWorkspaceStore };
