// @vitest-environment jsdom

import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StepProgress } from "@/components/shared/step-progress";

afterEach(cleanup);

describe("EmptyState", () => {
  it("renders title dan description", () => {
    render(<EmptyState title="Belum ada analisis" description="Unggah dokumen untuk mulai." />);
    expect(screen.getByText("Belum ada analisis")).toBeTruthy();
    expect(screen.getByText("Unggah dokumen untuk mulai.")).toBeTruthy();
  });

  it("renders action tombol", () => {
    const onClick = vi.fn();
    render(<EmptyState title="X" description="Y" action={{ label: "Unggah", onClick }} />);
    fireEvent.click(screen.getByRole("button", { name: /Unggah/ }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders action tautan", () => {
    render(<EmptyState title="X" description="Y" action={{ label: "Unggah", href: "/workspace" }} />);
    expect(screen.getByRole("link", { name: /Unggah/ })).toBeTruthy();
  });
});

describe("ErrorState", () => {
  it("renders sebagai role alert", () => {
    render(<ErrorState title="Galat" message="Coba lagi." />);
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("Galat")).toBeTruthy();
    expect(screen.getByText("Coba lagi.")).toBeTruthy();
  });

  it("tombol onRetry dipanggil", () => {
    const onRetry = vi.fn();
    render(<ErrorState title="X" message="Y" onRetry={onRetry} />);
    const btn = screen.getByRole("button", { name: /Coba lagi/ });
    expect(btn).toBeTruthy();
    fireEvent.click(btn);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("secondary action tersedia", () => {
    const onSecondary = vi.fn();
    render(<ErrorState title="X" message="Y" secondaryAction={{ label: "Lihat contoh", onClick: onSecondary }} />);
    const btn = screen.getByRole("button", { name: /Lihat contoh/ });
    expect(btn).toBeTruthy();
    fireEvent.click(btn);
    expect(onSecondary).toHaveBeenCalledTimes(1);
  });
});

describe("StepProgress", () => {
  it("renders langkah aktif dengan aria-current=step", () => {
    render(<StepProgress steps={["Materi", "Presentasi", "Latihan"]} currentIndex={1} />);
    expect(screen.getByRole("button", { name: /Langkah 2: Presentasi/ }).getAttribute("aria-current")).toBe("step");
  });

  it("langkah tidak aktif tidak punya aria-current=step", () => {
    render(<StepProgress steps={["Materi", "Presentasi"]} currentIndex={0} />);
    expect(screen.getByRole("button", { name: /Langkah 2: Presentasi/ }).getAttribute("aria-current")).not.toBe("step");
  });
});
