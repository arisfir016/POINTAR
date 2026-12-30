import type { AnalyzeRequest, StreamEvent } from "@/lib/schemas/api";
import { ERROR_MESSAGE } from "@/lib/schemas/api";
import type { EvaluateRequest, EvaluationResult } from "@/lib/schemas/evaluation";

export class ApiError extends Error {
  code: string;
  retryAfterSec?: number;
  constructor(code: string, message: string, retryAfterSec?: number) {
    super(message);
    this.code = code;
    this.retryAfterSec = retryAfterSec;
  }
}

export async function readNdjson(response: Response, onEvent: (event: StreamEvent) => void) {
  const reader = response.body?.getReader();
  if (!reader) throw new ApiError("NETWORK", ERROR_MESSAGE.NETWORK);
  const decoder = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim()) continue;
      onEvent(JSON.parse(line) as StreamEvent);
    }
  }
  if (buf.trim()) onEvent(JSON.parse(buf) as StreamEvent);
}

export async function streamAnalysis(
  request: AnalyzeRequest,
  handlers: { onEvent: (event: StreamEvent) => void },
  signal?: AbortSignal,
) {
  let response: Response;
  try {
    response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(sessionStorage.getItem("pointar_access")
          ? { "x-access-code": sessionStorage.getItem("pointar_access") ?? "" }
          : {}),
      },
      body: JSON.stringify(request),
      signal,
    });
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    throw new ApiError("NETWORK", ERROR_MESSAGE.NETWORK);
  }
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok || !type.includes("ndjson")) {
    let json: { error?: { code?: string; message?: string; retryAfterSec?: number } } = {};
    try {
      json = (await response.json()) as typeof json;
    } catch {
      /* ignore */
    }
    const code = json.error?.code ?? "NETWORK";
    throw new ApiError(code, json.error?.message ?? ERROR_MESSAGE.NETWORK, json.error?.retryAfterSec);
  }
  await readNdjson(response, handlers.onEvent);
}

export async function evaluateAnswer(request: EvaluateRequest): Promise<{ data: EvaluationResult }> {
  let response: Response;
  try {
    response = await fetch("/api/evaluate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(sessionStorage.getItem("pointar_access")
          ? { "x-access-code": sessionStorage.getItem("pointar_access") ?? "" }
          : {}),
      },
      body: JSON.stringify(request),
    });
  } catch {
    throw new ApiError("NETWORK", ERROR_MESSAGE.NETWORK);
  }
  if (!response.ok) {
    let json: { error?: { code?: string; message?: string } } = {};
    try {
      json = (await response.json()) as typeof json;
    } catch {
      /* ignore */
    }
    throw new ApiError(json.error?.code ?? "NETWORK", json.error?.message ?? ERROR_MESSAGE.NETWORK);
  }
  return response.json();
}

export async function rewriteParagraph(paragraph: string, level: string, terms: string[]) {
  let response: Response;
  try {
    response = await fetch("/api/rewrite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paragraph, level, style: "akademik", terms }),
    });
  } catch {
    throw new ApiError("NETWORK", ERROR_MESSAGE.NETWORK);
  }
  if (!response.ok) {
    let json: { error?: { code?: string; message?: string } } = {};
    try {
      json = (await response.json()) as typeof json;
    } catch {
      /* ignore */
    }
    throw new ApiError(json.error?.code ?? "NETWORK", json.error?.message ?? ERROR_MESSAGE.NETWORK);
  }
  return response.json() as Promise<{
    data: { rewritten: string; changes: { before: string; after: string; reason: string }[] };
  }>;
}

export async function getHealth() {
  const response = await fetch("/api/health");
  return response.json() as Promise<{
    ok: boolean;
    data: { mode: "demo" | "live"; accessCodeRequired: boolean; budgetOk: boolean };
  }>;
}
