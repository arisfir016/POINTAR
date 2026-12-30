import { z } from "zod";
import { ReviewSchema } from "@/lib/schemas/review";

const capped = <T extends z.ZodType>(item: T, max: number, min = 0) =>
  z.array(item).min(min).transform((a) => a.slice(0, max));

const Text = z.string().trim().min(1);
const Refs = capped(z.string(), 8).default([]);

export const MaterialSchema = z.object({
  summary: Text,
  mainIdea: Text,
  keyPoints: capped(
    z.object({
      title: Text,
      explanation: Text,
      simpleExplanation: Text,
      supportingReason: Text,
      example: Text,
      sourceRefs: Refs,
    }),
    7,
    1,
  ),
  terms: capped(z.object({ term: Text, definition: Text, sourceRefs: Refs }), 10),
  conclusion: Text,
});

export const PresentationSchema = z.object({
  opening: Text,
  sections: capped(
    z.object({
      title: Text,
      talkingPoints: capped(Text, 5, 1),
      explanation: Text,
      transition: z.string().default(""),
      estimatedSeconds: z.number().int().min(10).max(600),
      sourceRefs: Refs,
    }),
    12,
    1,
  ),
  closing: Text,
  flashcards: capped(z.object({ cue: Text, answer: Text, sourceRefs: Refs }), 10, 1),
});

export const FlowGraphSchema = z.object({
  nodes: capped(
    z.object({
      id: z.string().regex(/^[A-Za-z0-9_]{1,20}$/),
      label: z.string().min(1).max(80),
      shape: z.enum(["start", "process", "decision", "io", "end"]),
    }),
    18,
    2,
  ),
  edges: capped(z.object({ from: z.string(), to: z.string(), label: z.string().max(30).optional() }), 28),
});

export const CodeSchema = z.object({
  language: Text,
  overview: Text,
  input: Text,
  process: Text,
  output: Text,
  blocks: capped(
    z.object({
      startLine: z.number().int().min(1),
      endLine: z.number().int().min(1),
      title: Text,
      explanation: Text,
      sourceRefs: Refs,
    }),
    20,
    1,
  ),
  symbols: capped(
    z.object({
      name: Text,
      kind: z.enum(["function", "variable", "class"]),
      purpose: Text,
      usedBy: capped(z.string(), 6).default([]),
    }),
    20,
  ),
  relations: capped(z.object({ from: Text, to: Text, description: Text }), 15),
  flow: FlowGraphSchema,
  presentationTips: capped(Text, 6),
});

export const MindmapSchema = z.object({
  root: z.string().min(1).max(60),
  nodes: capped(
    z.object({
      id: z.string().regex(/^[A-Za-z0-9_]{1,20}$/),
      label: z.string().min(1).max(60),
      parentId: z.string().nullable(),
    }),
    24,
    1,
  ),
});

export const QuestionSchema = z.object({
  id: z.string().regex(/^Q\d$/),
  topic: z.string().min(1).max(60),
  difficulty: z.enum(["mudah", "sedang", "sulit"]),
  question: Text,
  keyPoints: capped(z.string().min(1).max(200), 5, 2),
  sourceRefs: Refs,
});

export const AnalysisResultSchema = z.object({
  schemaVersion: z.literal(1),
  documentType: z.enum(["materi", "makalah", "slide", "kode", "campuran", "lainnya"]),
  title: z.string().min(1).max(120),
  material: MaterialSchema,
  presentation: PresentationSchema.nullable(),
  code: CodeSchema.nullable(),
  mindmap: MindmapSchema.nullable(),
  questions: capped(QuestionSchema, 5, 3),
  failedModules: z.array(z.enum(["presentation", "code", "mindmap", "review"])).default([]),
  review: ReviewSchema.nullable().default(null),
});

export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;
export type FlowGraph = z.infer<typeof FlowGraphSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type Material = z.infer<typeof MaterialSchema>;
export type Presentation = z.infer<typeof PresentationSchema>;
