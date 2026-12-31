import Link from "next/link";
import { HeroShowcase } from "@/components/landing/hero-showcase";

const STUDENTS = [
  { initials: "AR", tone: "bg-amber-200 text-amber-900" },
  { initials: "ND", tone: "bg-emerald-200 text-emerald-900" },
  { initials: "RK", tone: "bg-sky-200 text-sky-900" },
  { initials: "SP", tone: "bg-ink text-spark" },
] as const;

const COMMUNITIES = ["BEM & Himpunan", "Study Club", "Komunitas Riset", "Kelas Praktikum"] as const;

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="bg-canvas px-4 pt-14 pb-16 sm:px-6 sm:pt-18 sm:pb-20 lg:px-8"
    >
      <div className="mx-auto max-w-3xl text-center">
        {/* Status Badge Kuning Lembut */}
        <div className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-100/90 px-3.5 py-1.5 text-[12px] font-semibold text-amber-900">
          <span aria-hidden="true">✨</span>
          <span>Platform Belajar AI yang Mudah Dipahami</span>
        </div>

        {/* Headline Besar 2 Baris */}
        <h1
          id="hero-title"
          className="font-montserrat text-4xl leading-[1.08] font-extrabold tracking-[-0.02em] text-ink sm:text-5xl lg:text-[54px]"
        >
          Era Baru Memahami{" "}
          <br className="hidden sm:block" />
          Tugas Buatan AI
        </h1>

        {/* Subheadline Ringkas */}
        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base">
          Pointar membantu pelajar dan mahasiswa membedah esai buatan AI menjadi poin terstruktur,
          peta konsep, cek celah klaim, dan simulasi tanya-jawab.
        </p>

        {/* Single Primary CTA with Amber Glow */}
        <div className="mt-7 flex justify-center">
          <Link
            href="/workspace"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3 text-sm font-semibold text-white shadow-cta-glow transition-all hover:-translate-y-0.5 hover:bg-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <span>Buka Ruang Kerja</span>
            <span className="text-spark" aria-hidden="true">
              →
            </span>
          </Link>
        </div>

        {/* Avatar Stack 500+ Active Users */}
        <div className="mt-5 inline-flex items-center gap-2.5">
          <div className="flex -space-x-2" aria-hidden="true">
            {STUDENTS.map((student) => (
              <span
                key={student.initials}
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-canvas text-[10px] font-bold ${student.tone}`}
              >
                {student.initials}
              </span>
            ))}
          </div>
          <span className="text-xs font-medium text-neutral-600">
            <strong className="font-bold text-ink">500+</strong> Pelajar &amp; Mahasiswa Aktif
          </span>
        </div>
      </div>

      <HeroShowcase />

      {/* Trust Bar */}
      <div className="mx-auto mt-10 max-w-4xl text-center">
        <p className="mb-4 text-[11px] font-semibold tracking-[0.14em] text-neutral-600 uppercase">
          Dipercaya pelajar &amp; mahasiswa dari berbagai komunitas belajar
        </p>
        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2.5 text-sm font-bold text-neutral-600">
          {COMMUNITIES.map((community) => (
            <li key={community}>{community}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
