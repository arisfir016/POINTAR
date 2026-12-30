export function encodeNdjson(events: unknown[]): Uint8Array {
  const text = events.map((e) => JSON.stringify(e)).join("\n") + "\n";
  return new TextEncoder().encode(text);
}

export function ndjsonResponse(stream: ReadableStream<Uint8Array>, status = 200): Response {
  return new Response(stream, {
    status,
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export function jsonError(status: number, code: string, message: string, extra?: Record<string, unknown>) {
  return Response.json({ ok: false, error: { code, message, ...extra } }, { status });
}
