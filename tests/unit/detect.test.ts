import { describe, it, expect } from "vitest";
import { kindFromExtension, detectCode, containsNul, magicBytesOf } from "@/lib/documents/detect";

describe("kindFromExtension", () => {
  it("maps dokumen extensions", () => {
    expect(kindFromExtension("pdf")).toBe("pdf");
    expect(kindFromExtension("docx")).toBe("docx");
    expect(kindFromExtension("pptx")).toBe("pptx");
    expect(kindFromExtension("txt")).toBe("txt");
    expect(kindFromExtension("md")).toBe("md");
  });

  it("maps kode extensions", () => {
    expect(kindFromExtension("js")).toBe("code");
    expect(kindFromExtension("tsx")).toBe("code");
    expect(kindFromExtension("py")).toBe("code");
  });

  it("returns null for unknown extension", () => {
    expect(kindFromExtension("exe")).toBeNull();
    expect(kindFromExtension("xyz")).toBeNull();
  });
});

describe("detectCode", () => {
  it("mengidentifikasi kode", () => {
    expect(
      detectCode("function foo() {\n  const x = 1;\n  return x;\n}")
    ).toBe(true);
  });

  it("mengidentifikasi prosa Indonesia", () => {
    expect(detectCode("Halo ini adalah teks biasa tentang sejarah Indonesia.")).toBe(false);
  });
});

describe("containsNul", () => {
  it("returns true when byte NUL present", () => {
    expect(containsNul(new Uint8Array([1, 2, 0, 3]))).toBe(true);
    expect(containsNul(new Uint8Array([1, 2, 3]))).toBe(false);
  });
});

describe("magicBytesOf", () => {
  it("reads %PDF header", () => {
    expect(magicBytesOf(new Uint8Array([0x25, 0x50, 0x44, 0x46]))).toBe("%PDF");
  });

  it("reads PK ZIP header", () => {
    expect(magicBytesOf(new Uint8Array([0x50, 0x4b, 0x03, 0x04]))).toBe("PK\x03\x04");
  });
});
