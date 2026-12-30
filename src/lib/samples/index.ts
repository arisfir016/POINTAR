import { AnalysisResultSchema } from "@/lib/schemas/analysis";
import { DocumentPayloadSchema } from "@/lib/schemas/document";
import { basisDataDocument, basisDataResult } from "@/lib/samples/basis-data";
import { kodeLoginDocument, kodeLoginResult } from "@/lib/samples/kode-login";

export const samples = {
  "basis-data": { document: basisDataDocument, result: AnalysisResultSchema.parse(basisDataResult) },
  "kode-login": { document: kodeLoginDocument, result: AnalysisResultSchema.parse(kodeLoginResult) },
} as const;

export type SampleId = keyof typeof samples;

for (const sample of Object.values(samples)) {
  DocumentPayloadSchema.parse(sample.document);
}

export function getSample(id: string | undefined) {
  if (!id) return null;
  return samples[id as SampleId] ?? null;
}
