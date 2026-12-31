import { BookOpenCheck, PenLine, Sparkles } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Tempel Tugas",
    description:
      "Salin jawaban AI atau draf tugasmu ke Ruang Kerja Publik. Pilih jenjang Kuliah atau SMA, atau mulai dari contoh yang tersedia.",
    Icon: PenLine,
  },
  {
    number: "02",
    title: "Bedah & Validasi",
    description:
      "Pointar memecah argumen, memetakan hubungan konsep, dan menandai klaim yang belum didukung bukti.",
    Icon: Sparkles,
  },
  {
    number: "03",
    title: "Kuasai & Siap Presentasi",
    description:
      "Latih jawabanmu lewat pertanyaan susulan, lalu buka ruang kerja lengkap untuk unggah file dan analisis mendalam.",
    Icon: BookOpenCheck,
  },
] as const;

export function HowItWorks() {
  return (
    <section
      id="alur-kerja"
      className="scroll-mt-16 border-b border-hairline bg-surface/60 py-20 sm:py-24"
      aria-labelledby="how-it-works-title"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.18em] text-neutral-600 uppercase">
            <span className="h-px w-6 bg-spark" aria-hidden="true" />
            Alur Kerja
            <span className="h-px w-6 bg-spark" aria-hidden="true" />
          </p>
          <h2
            id="how-it-works-title"
            className="font-poppins mt-4 text-3xl font-extrabold tracking-[-0.02em] text-ink sm:text-4xl"
          >
            Tiga langkah, dari jawaban AI ke pemahamanmu sendiri.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-neutral-600">
            Tanpa menulis prompt rumit. Cukup tempel jawaban, validasi, lalu kuasai materinya.
          </p>
        </div>

        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="relative flex flex-col rounded-2xl border border-hairline bg-white p-6 shadow-[0_1px_2px_rgb(10_10_10/0.04)] sm:p-7"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-4xl font-bold tracking-tight text-amber-600">
                  {step.number}
                </span>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-hairline bg-surface text-ink">
                  <step.Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <h3 className="font-poppins mt-6 text-xl font-bold tracking-tight text-ink">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
