import { expect, test } from "vitest";
import { cn } from "@/lib/utils";

test("cn menggabungkan kelas aktif sesuai urutan tanpa spasi tambahan", () => {
  expect(cn("flex", false, "", null, "gap-2", undefined)).toBe("flex gap-2");
  expect(cn()).toBe("");
});
