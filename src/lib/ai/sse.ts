export type SseChunk = {
  choices?: { finish_reason?: string | null; delta?: { content?: string } }[];
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    prompt_cache_hit_tokens?: number;
  };
};

export async function parseSSE(body: ReadableStream<Uint8Array> | null): Promise<{
  content: string;
  finishReason: string | null;
  usage: { inputTokens: number; outputTokens: number; cacheHitTokens: number };
}> {
  if (!body) return { content: "", finishReason: null, usage: { inputTokens: 0, outputTokens: 0, cacheHitTokens: 0 } };
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let content = "";
  let finishReason: string | null = null;
  let usage = { inputTokens: 0, outputTokens: 0, cacheHitTokens: 0 };
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith(":")) continue;
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data === "[DONE]") continue;
      const json = JSON.parse(data) as SseChunk;
      const choice = json.choices?.[0];
      if (choice?.delta?.content) content += choice.delta.content;
      if (choice?.finish_reason) finishReason = choice.finish_reason;
      if (json.usage) {
        usage = {
          inputTokens: json.usage.prompt_tokens ?? 0,
          outputTokens: json.usage.completion_tokens ?? 0,
          cacheHitTokens: json.usage.prompt_cache_hit_tokens ?? 0,
        };
      }
    }
  }
  return { content, finishReason, usage };
}
