import { z } from "zod";
import { EducationLevelSchema } from "./document";

export const EvaluateRequestSchema = z.strictObject({
  contentHash: z.string().regex(/^[a-f0-9]{64}$/),
  level: EducationLevelSchema,
  question: z.strictObject({
    id: z.string().max(10),
    question: z.string().min(1).max(500),
    keyPoints: z.array(z.string().min(1).max(200)).min(1).max(5),
  }),
  excerpts: z.array(z.string().max(1500)).max(3),
  answer: z.string().trim().min(1).max(1500),
  isFollowUp: z.boolean(),
});

const Scale = z.number().int().min(0).max(4);

export const EvaluationAISchema = z.object({
  keyPointResults: z.array(
    z.object({
      index: z.number().int().min(0).max(4),
      status: z.enum(["covered", "partial", "missing"]),
      note: z.string(),
    }),
  ),
  accuracy: Scale,
  clarity: Scale,
  reasoning: Scale,
  feedback: z.string().min(1),
  improvement: z.string().min(1),
  followUpQuestion: z.string().nullable(),
});

export const RewriteRequestSchema = z.strictObject({
  paragraph: z.string().trim().min(1).max(1500),
  level: EducationLevelSchema,
  style: z.literal("akademik"),
  terms: z.array(z.string()).max(20).optional(),
});

export type EvaluateRequest = z.infer<typeof EvaluateRequestSchema>;
export type EvaluationAI = z.infer<typeof EvaluationAISchema>;
export type EvaluationResult = EvaluationAI & {
  score: number;
  copiedFromSource: boolean;
  simulated: boolean;
};
export type Attempt = {
  questionId: string;
  isFollowUp: boolean;
  answer: string;
  createdAt: string;
  evaluation: EvaluationResult;
};
