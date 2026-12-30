import { z } from "zod";

export const DocumentKindSchema = z.enum(["pdf", "docx", "pptx", "txt", "md", "code", "paste"]);
export const EducationLevelSchema = z.enum(["smp", "sma", "d3", "s1", "s2"]);

export const SegmentSchema = z.strictObject({
  id: z.string().regex(/^S\d{1,3}$/),
  label: z.string().min(1).max(80),
  text: z.string().min(1).max(6000),
});

export const DocumentPayloadSchema = z
  .strictObject({
    fileName: z.string().min(1).max(200),
    kind: DocumentKindSchema,
    codeLanguage: z.string().max(30).optional(),
    segments: z.array(SegmentSchema).min(1).max(200),
  })
  .refine((d) => d.segments.reduce((n, s) => n + s.text.length, 0) <= (d.kind === "code" ? 30_000 : 40_000), {
    message: "TEXT_TOO_LONG",
  });

export type DocumentKind = z.infer<typeof DocumentKindSchema>;
export type EducationLevel = z.infer<typeof EducationLevelSchema>;
export type Segment = z.infer<typeof SegmentSchema>;
export type DocumentPayload = z.infer<typeof DocumentPayloadSchema>;
