import { describe, it, expect } from "vitest";
import { computeContentHash } from "@/lib/documents/hash";
import type { Segment } from "@/lib/schemas/document";

describe("computeContentHash", () => {
  const segs: Segment[] = [
    { id: "S1", label: "Paragraf 1", text: "Halo dunia" },
    { id: "S2", label: "Paragraf 2", text: "Testing hash" },
  ];

  it("mengembalikan heksadesimal SHA-256", async () => {
    const hash = await computeContentHash(segs, "paste");
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("stabil untuk input yang sama", async () => {
    const a = await computeContentHash(segs, "paste");
    const b = await computeContentHash(segs, "paste");
    expect(a).toBe(b);
  });

  it("berbeda ketika segment berbeda", async () => {
    const a = await computeContentHash(segs, "paste");
    const b = await computeContentHash([...segs, { id: "S3", label: "S3", text: "tambah" }], "paste");
    expect(a).not.toBe(b);
  });

  it("berbeda ketika kind berbeda", async () => {
    const a = await computeContentHash(segs, "paste");
    const b = await computeContentHash(segs, "txt");
    expect(a).not.toBe(b);
  });
});
