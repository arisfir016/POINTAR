import { AnalysisResultSchema, type AnalysisResult } from "@/lib/schemas/analysis";
import { CodeSchema, MaterialSchema, MindmapSchema, PresentationSchema, QuestionSchema } from "@/lib/schemas/analysis";
import { EvaluationAISchema, type EvaluationAI } from "@/lib/schemas/evaluation";
import { ReviewSchema } from "@/lib/schemas/review";

export class BadAiResponse extends Error {
  code = "AI_BAD_RESPONSE" as const;
}

function parseJson(text: string): unknown {
  const trimmed = text.trim();
  if (!trimmed) throw new BadAiResponse("empty");
  return JSON.parse(trimmed);
}

export function parseAnalysis(text: string): AnalysisResult {
  const raw = parseJson(text) as Record<string, unknown>;
  const material = MaterialSchema.safeParse(raw.material);
  const questions = zQuestions(raw.questions);
  if (!material.success || !questions.success) throw new BadAiResponse("required module");
  const failed: AnalysisResult["failedModules"] = [];
  const presentation = PresentationSchema.safeParse(raw.presentation);
  const code = raw.code == null ? { success: true as const, data: null } : CodeSchema.safeParse(raw.code);
  const mindmap = MindmapSchema.safeParse(raw.mindmap);
  const review = raw.review == null ? { success: true as const, data: null } : ReviewSchema.safeParse(raw.review);
  if (!presentation.success) failed.push("presentation");
  if (!code.success) failed.push("code");
  if (!mindmap.success) failed.push("mindmap");
  if (!review.success) failed.push("review");
  return AnalysisResultSchema.parse({
    schemaVersion: 1,
    documentType: raw.documentType ?? "lainnya",
    title: raw.title,
    material: material.data,
    presentation: presentation.success ? presentation.data : null,
    code: code.success ? code.data : null,
    mindmap: mindmap.success ? mindmap.data : null,
    questions: questions.data,
    failedModules: failed,
    review: review.success ? review.data : null,
  });
}

function zQuestions(value: unknown) {
  return QuestionSchema.array().min(3).safeParse(value);
}

export function parseEvaluation(text: string): EvaluationAI {
  return EvaluationAISchema.parse(parseJson(text));
}
