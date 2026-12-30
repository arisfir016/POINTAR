import { z } from "zod";

export const ReviewSchema = z.object({
  claims: z
    .array(
      z.object({
        category: z.enum([
          "klaim-tanpa-bukti",
          "perlu-verifikasi",
          "terlalu-umum",
          "argumen-lemah",
          "rawan-ditanya",
        ]),
        segmentId: z.string(),
        quote: z.string().max(200),
        reason: z.string(),
        suggestion: z.string(),
      }),
    )
    .transform((a) => a.slice(0, 8)),
  writing: z
    .array(
      z.object({
        type: z.enum(["repetitif", "minim-informasi", "terlalu-generik", "kata-berlebihan", "kurang-jelas"]),
        segmentId: z.string(),
        quote: z.string().max(200),
        suggestion: z.string(),
      }),
    )
    .transform((a) => a.slice(0, 8)),
});

export type Review = z.infer<typeof ReviewSchema>;
