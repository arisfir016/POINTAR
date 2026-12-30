// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useParams: () => ({ sessionId: "x" }),
}));

import { useCountdown } from "@/hooks/use-countdown";
import { FlashcardDeck } from "@/components/presentation/flashcard-deck";
import { PracticeTimer } from "@/components/presentation/practice-timer";
import { KeyPointCard } from "@/components/material/key-point-card";
import { EvaluationCard } from "@/components/quiz/evaluation-card";
import { SourcePanel } from "@/components/shared/source-panel";
import { getSample } from "@/lib/samples";
import type { EvaluationResult } from "@/lib/schemas/evaluation";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function CountdownHarness({ seconds }: { seconds: number }) {
  const c = useCountdown(seconds);
  return (
    <div>
      <span data-testid="remaining">{c.remaining}</span>
      <span data-testid="running">{String(c.running)}</span>
      <button onClick={c.start}>start</button>
      <button onClick={c.pause}>pause</button>
      <button onClick={c.reset}>reset</button>
    </div>
  );
}

describe("useCountdown", () => {
  it("berjalan berbasis timestamp, pause, dan reset", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    render(<CountdownHarness seconds={5} />);
    expect(screen.getByTestId("remaining").textContent).toBe("5");
    fireEvent.click(screen.getByText("start"));
    expect(screen.getByTestId("running").textContent).toBe("true");
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId("remaining").textContent).toBe("3");
    fireEvent.click(screen.getByText("pause"));
    expect(screen.getByTestId("running").textContent).toBe("false");
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId("remaining").textContent).toBe("3");
    fireEvent.click(screen.getByText("start"));
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByTestId("remaining").textContent).toBe("0");
    expect(screen.getByTestId("running").textContent).toBe("false");
    fireEvent.click(screen.getByText("reset"));
    expect(screen.getByTestId("remaining").textContent).toBe("5");
  });

  it("mengatur ulang saat durasi berubah", () => {
    const { rerender } = render(<CountdownHarness seconds={10} />);
    fireEvent.click(screen.getByText("start"));
    rerender(<CountdownHarness seconds={20} />);
    expect(screen.getByTestId("remaining").textContent).toBe("20");
    expect(screen.getByTestId("running").textContent).toBe("false");
  });
});

describe("FlashcardDeck", () => {
  const cards = [
    { cue: "Apa itu 1NF?", answer: "Satu nilai per kolom", sourceRefs: [] },
    { cue: "Apa itu 2NF?", answer: "Hilangkan ketergantungan parsial", sourceRefs: [] },
  ];

  it("menampilkan hitungan, membalik, dan berpindah kartu", () => {
    render(<FlashcardDeck flashcards={cards} />);
    expect(screen.getByText("1 dari 2")).toBeTruthy();
    expect(screen.getByText("Apa itu 1NF?")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Balik" }));
    expect(screen.getByText("Satu nilai per kolom")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(screen.getByText("2 dari 2")).toBeTruthy();
    expect(screen.getByText("Apa itu 2NF?")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Sebelumnya" }));
    expect(screen.getByText("1 dari 2")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Acak" }));
    expect(screen.getByText(/dari 2/)).toBeTruthy();
  });

  it("tombol dinonaktifkan bila hanya satu kartu", () => {
    render(<FlashcardDeck flashcards={[cards[0]!]} />);
    expect((screen.getByRole("button", { name: "Berikutnya" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Acak" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("tombol ruang membalik dan panah berpindah", () => {
    render(<FlashcardDeck flashcards={cards} />);
    const deck = screen.getByLabelText("Flashcard");
    fireEvent.keyDown(deck, { key: " " });
    expect(screen.getByText("Satu nilai per kolom")).toBeTruthy();
    fireEvent.keyDown(deck, { key: "ArrowRight" });
    expect(screen.getByText("2 dari 2")).toBeTruthy();
  });
});

describe("PracticeTimer", () => {
  it("menampilkan peringatan saat sisa 60 detik dan waktu habis", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    render(<PracticeTimer defaultSeconds={60} />);
    fireEvent.click(screen.getByRole("button", { name: "Mulai" }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByRole("status").textContent).toContain("kurang dari 60 detik");
    act(() => {
      vi.advanceTimersByTime(60000);
    });
    expect(screen.getByText(/Waktu habis/)).toBeTruthy();
  });

  it("memanggil onFinish dengan durasi nyata", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const onFinish = vi.fn();
    render(<PracticeTimer defaultSeconds={120} onFinish={onFinish} />);
    fireEvent.click(screen.getByRole("button", { name: "Mulai" }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    fireEvent.click(screen.getByRole("button", { name: "Selesai" }));
    expect(onFinish).toHaveBeenCalledWith(5, 120);
  });
});

describe("KeyPointCard", () => {
  const sample = getSample("basis-data")!;
  const segments = sample.document.segments;

  it("menampilkan chip sumber untuk referensi valid", () => {
    const onOpen = vi.fn();
    const point = sample.result.material.keyPoints[0]!;
    render(<KeyPointCard point={point} segments={segments} onOpenSource={onOpen} />);
    const chip = screen.getByRole("button", { name: /Buka sumber/ });
    fireEvent.click(chip);
    expect(onOpen).toHaveBeenCalledWith(point.sourceRefs[0]);
  });

  it("memberi label Tanpa referensi bila referensi tidak valid", () => {
    const point = { ...sample.result.material.keyPoints[0]!, sourceRefs: ["TIDAK-ADA"] };
    render(<KeyPointCard point={point} segments={segments} onOpenSource={vi.fn()} />);
    expect(screen.getByText("Tanpa referensi, cek ke dokumen asli")).toBeTruthy();
  });

  it("memberi badge Ilustrasi AI untuk contoh berawalan Ilustrasi:", () => {
    const point = {
      ...sample.result.material.keyPoints[0]!,
      example: "Ilustrasi: bayangkan lemari arsip.",
      sourceRefs: ["S1"],
    };
    render(<KeyPointCard point={point} segments={segments} onOpenSource={vi.fn()} />);
    expect(screen.getByText("Ilustrasi AI")).toBeTruthy();
  });
});

describe("EvaluationCard", () => {
  const sample = getSample("basis-data")!;
  const question = sample.result.questions[0]!;
  const evaluation: EvaluationResult = {
    keyPointResults: question.keyPoints.map((_, index) => ({
      index,
      status: index === 0 ? ("covered" as const) : ("missing" as const),
      note: "",
    })),
    accuracy: 2,
    clarity: 2,
    reasoning: 2,
    feedback: "Bagus sebagian.",
    improvement: "Lengkapi poin kedua.",
    followUpQuestion: "Mengapa?",
    score: 55,
    copiedFromSource: true,
    simulated: true,
  };

  it("menampilkan badge simulasi, peringatan salin, dan tombol lanjutan", () => {
    const onFollow = vi.fn();
    const onRetry = vi.fn();
    render(
      <EvaluationCard
        question={question}
        evaluation={evaluation}
        segments={sample.document.segments}
        followUpAllowed
        onFollowUp={onFollow}
        onRetry={onRetry}
        onOpenSource={vi.fn()}
      />,
    );
    expect(screen.getByText("Penilaian simulasi")).toBeTruthy();
    expect(screen.getByText(/hampir sama dengan teks asli/)).toBeTruthy();
    expect(screen.getByText("Skor: 55")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Jawab pertanyaan lanjutan" }));
    expect(onFollow).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Latih ulang" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("menyembunyikan tombol lanjutan bila tidak diizinkan", () => {
    render(
      <EvaluationCard
        question={question}
        evaluation={evaluation}
        segments={sample.document.segments}
        followUpAllowed={false}
        onFollowUp={vi.fn()}
        onRetry={vi.fn()}
        onOpenSource={vi.fn()}
      />,
    );
    expect(screen.queryByRole("button", { name: "Jawab pertanyaan lanjutan" })).toBeNull();
  });
});

describe("SourcePanel", () => {
  const segments = getSample("basis-data")!.document.segments;

  it("menampilkan segmen dan menutup lewat Escape", () => {
    const onClose = vi.fn();
    render(<SourcePanel segmentId="S2" segments={segments} onClose={onClose} />);
    expect(screen.getByRole("dialog", { name: "Sumber" })).toBeTruthy();
    expect(screen.getByText("Slide 2")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("tidak merender apa pun bila tidak ada segmen dipilih", () => {
    const { container } = render(<SourcePanel segmentId={null} segments={segments} onClose={vi.fn()} />);
    expect(container.innerHTML).toBe("");
  });
});
