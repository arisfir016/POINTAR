"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  FileText,
  Lightbulb,
  MessagesSquare,
  Network,
  SearchCheck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { MermaidView } from "@/components/diagram/mermaid-view";
import { cn } from "@/lib/utils";
import {
  PRESETS,
  PRESET_LABELS,
  buildLocalAnalysis,
  checkQuizAnswer,
  countWords,
  type Level,
  type PresetKey,
  type PublicAnalysis,
  type QuizCheck,
  type RiskSeverity,
  type WorkspaceTab,
} from "@/lib/landing/public-analysis";

const MIN_WORDS = 12;

const TABS: readonly { key: WorkspaceTab; label: string; Icon: typeof FileText }[] = [
  { key: "breakdown", label: "Bedah Jawaban", Icon: FileText },
  { key: "map", label: "Peta Konsep", Icon: Network },
  { key: "risks", label: "Celah Klaim", Icon: SearchCheck },
  { key: "quiz", label: "Latihan Q&A", Icon: MessagesSquare },
];

const LEVELS: readonly Level[] = ["Kuliah", "SMA"];
const PRESET_KEYS: readonly PresetKey[] = ["economy", "ethics"];

const SEVERITY_STYLES: Record<RiskSeverity, string> = {
  Tinggi: "border-red-200 bg-red-50 text-red-700",
  Sedang: "border-amber-200 bg-amber-50 text-amber-800",
  Rendah: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

type PublicWorkspaceProps = {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
};

export function PublicWorkspace({ activeTab, onTabChange }: PublicWorkspaceProps) {
  const [text, setText] = React.useState(PRESETS.economy.text);
  const [level, setLevel] = React.useState<Level>("Kuliah");
  const [presetKey, setPresetKey] = React.useState<PresetKey | null>("economy");
  const [analysis, setAnalysis] = React.useState<PublicAnalysis>(PRESETS.economy);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [quizAnswer, setQuizAnswer] = React.useState("");
  const [quizResult, setQuizResult] = React.useState<QuizCheck | null>(null);

  const tabRefs = React.useRef<Partial<Record<WorkspaceTab, HTMLButtonElement | null>>>({});
  const words = countWords(text);

  const resetQuiz = () => {
    setQuizAnswer("");
    setQuizResult(null);
  };

  const handleTextChange = (value: string) => {
    setText(value);
    setPresetKey(null);
    setError(null);
    setNotice(null);
  };

  const applyPreset = (key: PresetKey) => {
    setPresetKey(key);
    setText(PRESETS[key].text);
    setAnalysis(PRESETS[key]);
    setError(null);
    setNotice(`Contoh "${PRESET_LABELS[key]}" dimuat.`);
    resetQuiz();
  };

  const handleAnalyze = () => {
    const trimmed = text.trim();
    if (countWords(trimmed) < MIN_WORDS) {
      setError(
        `Tulis minimal ${MIN_WORDS} kata agar jawaban bisa dibedah dengan bermakna, atau pilih salah satu contoh di atas.`,
      );
      setNotice(null);
      return;
    }

    const next =
      presetKey && PRESETS[presetKey].text === text
        ? PRESETS[presetKey]
        : buildLocalAnalysis(text, level);

    setAnalysis(next);
    setError(null);
    setNotice("Analisis lokal diperbarui di browser.");
    resetQuiz();
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "Home" && event.key !== "End") {
      return;
    }
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % TABS.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + TABS.length) % TABS.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = TABS.length - 1;
    const nextTab = TABS[nextIndex]?.key ?? TABS[index]?.key;
    if (!nextTab) return;
    onTabChange(nextTab);
    tabRefs.current[nextTab]?.focus();
  };

  const handleQuizCheck = () => {
    setQuizResult(checkQuizAnswer(quizAnswer, analysis.quiz.keywords));
  };

  const quizFeedback = (() => {
    if (!quizResult) return null;
    if (quizResult.kind === "too-short") {
      return {
        tone: "border-amber-200 bg-amber-50 text-amber-900",
        text: "Jawabanmu terlalu singkat. Tambahkan minimal satu kalimat penjelasan.",
      };
    }
    if (quizResult.kind === "matched") {
      return {
        tone: "border-emerald-200 bg-emerald-50 text-emerald-800",
        text: `Bagus! Jawabanmu sudah menyentuh konsep kunci: ${quizResult.matched.join(", ")}.`,
      };
    }
    return {
      tone: "border-amber-200 bg-amber-50 text-amber-900",
      text: `Coba kaitkan jawabanmu dengan konsep kunci seperti: ${analysis.quiz.keywords
        .slice(0, 3)
        .join(", ")}.`,
    };
  })();

  return (
    <section
      id="workspace"
      className="editorial-grid scroll-mt-16 border-b border-hairline bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-neutral-600 uppercase">
              <span className="h-px w-6 bg-spark" aria-hidden="true" />
              Ruang Kerja Publik
            </p>
            <h2 className="font-poppins mt-4 text-3xl font-extrabold tracking-[-0.02em] text-ink sm:text-4xl">
              Uji dulu di sini, tanpa unggah file.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-neutral-600">
              Tempel jawaban AI atau draf tugasmu, lalu lihat bedah argumen, peta konsep, celah
              klaim, dan latihan tanya-jawabnya secara langsung.
            </p>
          </div>

          <Link
            href="/workspace"
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-hairline bg-white px-5 py-3 text-sm font-semibold text-ink shadow-sm transition-colors hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:self-auto"
          >
            Buka Ruang Kerja Lengkap
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 overflow-hidden rounded-3xl border border-hairline bg-white shadow-card">
          <div className="grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
            {/* Input column */}
            <div className="border-b border-hairline bg-surface/60 p-6 sm:p-8 lg:border-r lg:border-b-0">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="draftInput" className="text-sm font-semibold text-ink">
                  Tempel jawaban AI atau draf tugasmu
                </label>
                <span className="shrink-0 text-xs font-medium text-neutral-600" aria-live="polite">
                  {words} kata
                </span>
              </div>

              <textarea
                id="draftInput"
                value={text}
                onChange={(event) => handleTextChange(event.target.value)}
                rows={10}
                className="mt-3 w-full resize-y rounded-2xl border border-hairline bg-white p-4 text-sm leading-relaxed text-ink shadow-inner outline-none transition-shadow placeholder:text-neutral-500 focus:border-neutral-400 focus:ring-4 focus:ring-spark/25"
                placeholder="Tulis atau tempel jawaban tugasmu di sini..."
              />

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-neutral-600">Coba contoh:</span>
                {PRESET_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyPreset(key)}
                    aria-pressed={presetKey === key}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                      presetKey === key
                        ? "border-ink bg-ink text-white"
                        : "border-hairline bg-white text-neutral-700 hover:border-neutral-400 hover:text-ink",
                    )}
                  >
                    {PRESET_LABELS[key]}
                  </button>
                ))}
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                <div>
                  <label htmlFor="levelSelect" className="text-xs font-semibold text-neutral-600">
                    Jenjang
                  </label>
                  <select
                    id="levelSelect"
                    value={level}
                    onChange={(event) => setLevel(event.target.value as Level)}
                    className="mt-1.5 w-full rounded-xl border border-hairline bg-white px-3.5 py-2.5 text-sm font-medium text-ink outline-none focus:border-neutral-400 focus:ring-4 focus:ring-spark/25 sm:w-44"
                  >
                    {LEVELS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleAnalyze}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <Sparkles className="h-4 w-4 text-spark" aria-hidden="true" />
                  Analisis Sekarang
                </button>
              </div>

              <div aria-live="polite" className="mt-3 min-h-6">
                {error ? (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {error}
                  </p>
                ) : notice ? (
                  <p className="text-xs font-medium text-emerald-700">{notice}</p>
                ) : null}
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-hairline bg-white p-4">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-neutral-600" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-neutral-600">
                  <strong className="font-semibold text-neutral-800">Mode pratinjau lokal.</strong>{" "}
                  Analisis di bagian ini berjalan di browser untuk teks yang kamu tempel. Untuk
                  unggah PDF, DOCX, PPTX, atau kode dengan analisis AI lengkap, gunakan ruang kerja
                  penuh.
                </p>
              </div>
            </div>

            {/* Result column */}
            <div className="flex min-w-0 flex-col p-6 sm:p-8">
              <div
                role="tablist"
                aria-label="Modul analisis"
                className="flex flex-wrap gap-2"
              >
                {TABS.map((tab, index) => {
                  const selected = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      ref={(node) => {
                        tabRefs.current[tab.key] = node;
                      }}
                      id={`public-tab-${tab.key}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`public-panel-${tab.key}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => onTabChange(tab.key)}
                      onKeyDown={(event) => handleTabKeyDown(event, index)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:text-sm",
                        selected
                          ? "border-ink bg-ink text-white"
                          : "border-hairline bg-white text-neutral-600 hover:border-neutral-300 hover:text-ink",
                      )}
                    >
                      <tab.Icon
                        className={cn("h-4 w-4", selected ? "text-spark" : "text-neutral-400")}
                        aria-hidden="true"
                      />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {TABS.map((tab) => (
                <div
                  key={tab.key}
                  id={`public-panel-${tab.key}`}
                  role="tabpanel"
                  aria-labelledby={`public-tab-${tab.key}`}
                  tabIndex={activeTab === tab.key ? 0 : -1}
                  hidden={activeTab !== tab.key}
                  className="mt-6 min-w-0 flex-1 rounded-2xl border border-hairline bg-surface/40 p-5 outline-none focus-visible:ring-4 focus-visible:ring-spark/25 sm:p-6"
                >
                {tab.key === "breakdown" && (
                  <div>
                    <h3 className="text-sm font-semibold tracking-wide text-neutral-600 uppercase">
                      Struktur argumen
                    </h3>
                    <ol className="mt-4 space-y-3">
                      {analysis.breakdown.map((point, index) => (
                        <li
                          key={point.label}
                          className="flex gap-4 rounded-2xl border border-hairline bg-white p-4"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-spark/20 font-mono text-xs font-bold text-ink">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold tracking-wide text-amber-700 uppercase">
                              {point.label}
                            </p>
                            <p className="mt-1 text-sm leading-relaxed text-neutral-800">
                              {point.value}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {tab.key === "map" && (
                  <div>
                    <h3 className="text-sm font-semibold tracking-wide text-neutral-600 uppercase">
                      Hubungan antar konsep
                    </h3>
                    <div className="mt-4 rounded-2xl border border-hairline bg-white p-4 [&_.bg-card]:bg-white [&_.bg-muted]:bg-neutral-100 [&_.border-border]:border-hairline [&_.text-foreground]:text-ink [&_.text-muted-foreground]:text-neutral-600">
                      <MermaidView
                        definition={analysis.mermaid}
                        textFallback={analysis.breakdown.map(
                          (point) => `${point.label}: ${point.value}`,
                        )}
                        ariaLabel="Peta konsep jawaban"
                      />
                    </div>
                    <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-neutral-600">
                      <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" aria-hidden="true" />
                      Diagram menunjukkan alur ide utama menuju argumen pendukung dan kesimpulan.
                    </p>
                  </div>
                )}

                {tab.key === "risks" && (
                  <div>
                    <h3 className="text-sm font-semibold tracking-wide text-neutral-600 uppercase">
                      Klaim yang perlu diperiksa
                    </h3>
                    <ul className="mt-4 space-y-3">
                      {analysis.risks.map((risk) => (
                        <li key={risk.title} className="rounded-2xl border border-hairline bg-white p-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                                SEVERITY_STYLES[risk.severity],
                              )}
                            >
                              {risk.severity}
                            </span>
                            <h4 className="text-sm font-semibold text-ink">{risk.title}</h4>
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-neutral-700">{risk.detail}</p>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-neutral-600">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" aria-hidden="true" />
                      Hasil ini adalah pratinjau lokal. Selalu cocokkan klaim dengan sumber asli
                      sebelum mengumpulkan tugas.
                    </p>
                  </div>
                )}

                {tab.key === "quiz" && (
                  <div>
                    <h3 className="text-sm font-semibold tracking-wide text-neutral-600 uppercase">
                      Pertanyaan susulan
                    </h3>
                    <p className="mt-3 text-base leading-relaxed font-semibold text-ink">
                      {analysis.quiz.question}
                    </p>

                    <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                      <p className="text-xs leading-relaxed text-amber-900">
                        <strong className="font-semibold">Petunjuk:</strong> {analysis.quiz.hint}
                      </p>
                    </div>

                    <label htmlFor="quizAnswer" className="mt-5 block text-sm font-semibold text-ink">
                      Jawabanmu
                    </label>
                    <textarea
                      id="quizAnswer"
                      value={quizAnswer}
                      onChange={(event) => {
                        setQuizAnswer(event.target.value);
                        setQuizResult(null);
                      }}
                      rows={3}
                      placeholder="Tulis jawabanmu dalam satu atau dua kalimat..."
                      className="mt-2 w-full resize-y rounded-2xl border border-hairline bg-white p-3.5 text-sm leading-relaxed text-ink outline-none placeholder:text-neutral-500 focus:border-neutral-400 focus:ring-4 focus:ring-spark/25"
                    />

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={handleQuizCheck}
                        disabled={quizAnswer.trim().length === 0}
                        className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Cek Jawaban
                        <ArrowRight className="h-4 w-4 text-spark" aria-hidden="true" />
                      </button>
                      <span className="text-xs text-neutral-600">
                        Umpan balik instan berdasarkan kata kunci konsep.
                      </span>
                    </div>

                    <div aria-live="polite">
                      {quizFeedback && (
                        <p
                          role="status"
                          className={cn(
                            "mt-4 rounded-2xl border p-3.5 text-sm leading-relaxed",
                            quizFeedback.tone,
                          )}
                        >
                          {quizFeedback.text}
                        </p>
                      )}
                    </div>
                  </div>
                )}
                </div>
              ))}

              <p className="mt-5 text-xs leading-relaxed text-neutral-600">
                Ingin menganalisis file kuliahmu sendiri?{" "}
                <Link
                  href="/workspace"
                  className="font-semibold text-ink underline decoration-spark decoration-2 underline-offset-4 hover:text-amber-700"
                >
                  Mulai analisis filemu
                </Link>{" "}
                di ruang kerja lengkap.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
