"use client";

import * as React from "react";
import { streamAnalysis } from "@/lib/client/api-client";
import type { AnalyzeRequest } from "@/lib/schemas/api";
import type { AnalysisResult } from "@/lib/schemas/analysis";

export type AnalysisStatus = "idle" | "validating" | "sending" | "generating" | "verifying" | "done" | "error";

export type AnalysisError = { code: string; message: string; retryAfterSec?: number };

export type AnalysisSuccess = {
  data: AnalysisResult;
  meta: { mode: "demo" | "live"; inputTokens: number; outputTokens: number; costIdr: number };
};

export function useAnalysis() {
  const [status, setStatus] = React.useState<AnalysisStatus>("idle");
  const [progress, setProgress] = React.useState(0);
  const [receivedChars, setReceivedChars] = React.useState(0);
  const [error, setError] = React.useState<AnalysisError | null>(null);
  const abortRef = React.useRef<AbortController | null>(null);

  const cancel = React.useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus("idle");
  }, []);

  const analyze = React.useCallback(
    async (request: AnalyzeRequest): Promise<{ ok: true; data: AnalysisSuccess } | { ok: false; error: AnalysisError }> => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setError(null);
    setReceivedChars(0);
    setProgress(0);
    setStatus("validating");

    let success: AnalysisSuccess | null = null;
    let failure: AnalysisError | null = null;

    try {
      setStatus("sending");
      await streamAnalysis(
        request,
        {
          onEvent: (event) => {
            if (event.type === "accepted") {
              setStatus("generating");
            } else if (event.type === "progress") {
              setStatus("generating");
              setReceivedChars(event.receivedChars);
              setProgress(Math.min(90, 20 + Math.round(event.receivedChars / 100)));
            } else if (event.type === "result") {
              setStatus("verifying");
              setProgress(100);
              success = { data: event.data, meta: event.meta };
            } else if (event.type === "error") {
              failure = event.error;
            }
          },
        },
        controller.signal,
      );
      if (failure) {
        const err = failure as AnalysisError;
        setError(err);
        setStatus("error");
        return { ok: false, error: err };
      }
      if (success) {
        setStatus("done");
        return { ok: true, data: success };
      }
      const network: AnalysisError = { code: "NETWORK", message: "Koneksi terputus. Cek internetmu, lalu coba lagi." };
      setError(network);
      setStatus("error");
      return { ok: false, error: network };
    } catch (err) {
      const e = err as Error & { code?: string; retryAfterSec?: number };
      const failureInfo: AnalysisError = {
        code: e.code ?? "NETWORK",
        message: e.message || "Koneksi terputus. Cek internetmu, lalu coba lagi.",
        retryAfterSec: e.retryAfterSec,
      };
      if (controller.signal.aborted) {
        setStatus("idle");
        return { ok: false, error: { code: "ABORTED", message: "Dibatalkan." } };
      }
      setError(failureInfo);
      setStatus("error");
      return { ok: false, error: failureInfo };
    }
  },
  [],
  );

  const reset = React.useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus("idle");
    setError(null);
    setProgress(0);
    setReceivedChars(0);
  }, []);

  return { status, progress, receivedChars, error, analyze, cancel, reset };
}
