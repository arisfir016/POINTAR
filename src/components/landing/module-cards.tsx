import type { WorkspaceTab } from "@/lib/landing/public-analysis";

const ARROW_PATH = "M7 17L17 7M17 7H8M17 7V16";

type ModuleCardsProps = {
  onSelect: (tab: WorkspaceTab) => void;
};

export function ModuleCards({ onSelect }: ModuleCardsProps) {
  return (
    <section id="modul" className="scroll-mt-16 border-b border-hairline bg-surface py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-xs font-bold tracking-widest text-neutral-600 uppercase">
            Empat Modul Inti
          </span>
          <h2 className="font-poppins mt-2 text-2xl font-extrabold tracking-[-0.015em] text-ink sm:text-3xl">
            Semua yang Dibutuhkan untuk Menguasai Tugasmu
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
          {/* Card 1: Putih — Bedah Poin */}
          <button
            type="button"
            onClick={() => onSelect("breakdown")}
            className="group relative flex min-h-[225px] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-neutral-200/80 bg-white p-7 text-left shadow-[0_12px_32px_-16px_rgba(10,10,10,0.12)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_-14px_rgba(10,10,10,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:p-8"
          >
            <div className="relative z-10 max-w-[60%]">
              <h3 className="font-poppins text-2xl leading-[1.12] tracking-tight sm:text-[28px]">
                <span className="block font-extrabold text-ink">Bedah</span>
                <span className="block font-normal text-neutral-500">Poin</span>
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-neutral-500 sm:text-sm">
                Memecah esai panjang jadi kerangka sederhana.
              </p>
            </div>
            <div className="relative z-10 mt-6 inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-white transition-transform group-hover:scale-105">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={ARROW_PATH} />
                </svg>
              </span>
              <span className="text-[11px] font-bold tracking-[0.08em] text-ink uppercase">
                Buka Modul
              </span>
            </div>
            {/* 3D-styled minimalist SVG */}
            <svg
              className="pointer-events-none absolute -right-6 -bottom-5 h-48 w-48 transition-transform duration-300 select-none group-hover:-translate-x-1 group-hover:scale-105 sm:h-52 sm:w-52"
              viewBox="0 0 220 220"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="m1Dark" x1="60" y1="30" x2="195" y2="185" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#3F3F46" />
                  <stop offset="1" stopColor="#0A0A0A" />
                </linearGradient>
                <linearGradient id="m1Light" x1="35" y1="75" x2="155" y2="195" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#FFFFFF" />
                  <stop offset="1" stopColor="#E4E4E7" />
                </linearGradient>
              </defs>
              <rect x="86" y="42" width="110" height="130" rx="22" transform="rotate(8 86 42)" fill="url(#m1Dark)" />
              <rect
                x="44"
                y="88"
                width="106"
                height="102"
                rx="20"
                transform="rotate(-7 44 88)"
                fill="url(#m1Light)"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <rect x="64" y="114" width="58" height="10" rx="5" transform="rotate(-7 64 114)" fill="#18181B" />
              <rect x="67" y="134" width="46" height="8" rx="4" transform="rotate(-7 67 134)" fill="#A1A1AA" />
              <path
                d="M108 18L114.5 39.5L136 46L114.5 52.5L108 74L101.5 52.5L80 46L101.5 39.5L108 18Z"
                fill="#F5B727"
              />
            </svg>
          </button>

          {/* Card 2: Gradien Amber-Emas — Peta Konsep */}
          <button
            type="button"
            onClick={() => onSelect("map")}
            className="group relative flex min-h-[225px] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#F59E0B] via-[#FBBF24] to-[#D97706] p-7 text-left shadow-[0_14px_34px_-14px_rgba(217,119,6,0.45)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-12px_rgba(217,119,6,0.58)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:p-8"
          >
            <div className="relative z-10 max-w-[60%]">
              <h3 className="font-poppins text-2xl leading-[1.12] tracking-tight sm:text-[28px]">
                <span className="block font-extrabold text-white">Peta</span>
                <span className="block font-normal text-white/80">Konsep</span>
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-white/90 sm:text-sm">
                Visualisasi hubungan antar-konsep otomatis.
              </p>
            </div>
            <div className="relative z-10 mt-6 inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#D97706] shadow-sm transition-transform group-hover:scale-105">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={ARROW_PATH} />
                </svg>
              </span>
              <span className="text-[11px] font-bold tracking-[0.08em] text-white uppercase">
                Buka Modul
              </span>
            </div>
            {/* 3D-styled minimalist SVG arrow/node */}
            <svg
              className="pointer-events-none absolute -right-5 -bottom-6 h-48 w-48 transition-transform duration-300 select-none group-hover:-translate-x-1 group-hover:scale-105 sm:h-52 sm:w-52"
              viewBox="0 0 220 220"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M186 42L62 118L116 136L98 194L132 204L149 147L196 168L186 42Z"
                fill="#92400E"
                opacity="0.28"
                transform="translate(0, 10)"
              />
              <path
                d="M184 36L56 114L114 132L96 190L130 200L148 143L196 162L184 36Z"
                fill="#FFFFFF"
                stroke="#FEF3C7"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <circle cx="56" cy="114" r="10" fill="#FFFFFF" />
              <circle cx="196" cy="162" r="9" fill="#FFFBEB" />
            </svg>
          </button>

          {/* Card 3: Hitam Karbon — Cek Celah & Klaim */}
          <button
            type="button"
            onClick={() => onSelect("risks")}
            className="group relative flex min-h-[225px] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-neutral-800 bg-gradient-to-br from-[#0A0A0A] via-[#171717] to-[#1C1C1E] p-7 text-left shadow-[0_14px_34px_-14px_rgba(10,10,10,0.45)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-12px_rgba(10,10,10,0.62)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark sm:p-8"
          >
            <div className="relative z-10 max-w-[60%]">
              <h3 className="font-poppins text-2xl leading-[1.12] tracking-tight sm:text-[28px]">
                <span className="block font-extrabold text-white">Cek Celah</span>
                <span className="block font-normal text-neutral-400">&amp; Klaim</span>
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-neutral-400 sm:text-sm">
                Menandai klaim tanpa dasar atau rawan dikritisi dosen.
              </p>
            </div>
            <div className="relative z-10 mt-6 inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink transition-transform group-hover:scale-105">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={ARROW_PATH} />
                </svg>
              </span>
              <span className="text-[11px] font-bold tracking-[0.08em] text-white uppercase">
                Buka Modul
              </span>
            </div>
            {/* 3D-styled target & amber dart */}
            <svg
              className="pointer-events-none absolute -right-6 -bottom-6 h-48 w-48 transition-transform duration-300 select-none group-hover:-translate-x-1 group-hover:scale-105 sm:h-52 sm:w-52"
              viewBox="0 0 220 220"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="178" cy="176" r="78" fill="#E4E4E7" />
              <circle cx="178" cy="176" r="56" fill="#18181B" />
              <circle cx="178" cy="176" r="36" fill="#F4F4F5" />
              <circle cx="178" cy="176" r="18" fill="#F5B727" />
              <path d="M108 78L176 172" stroke="#FAFAFA" strokeWidth="6.5" strokeLinecap="round" />
              <path d="M98 46L122 86L102 92L74 62L98 46Z" fill="#F5B727" />
              <path d="M126 32L134 74L116 86L104 48L126 32Z" fill="#FBBF24" />
              <circle cx="176" cy="172" r="5" fill="#FFFFFF" />
            </svg>
          </button>

          {/* Card 4: Putih — Simulasi Tanya-Jawab */}
          <button
            type="button"
            onClick={() => onSelect("quiz")}
            className="group relative flex min-h-[225px] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-neutral-200/80 bg-white p-7 text-left shadow-[0_12px_32px_-16px_rgba(10,10,10,0.12)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_-14px_rgba(10,10,10,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:p-8"
          >
            <div className="relative z-10 max-w-[60%]">
              <h3 className="font-poppins text-2xl leading-[1.12] tracking-tight sm:text-[28px]">
                <span className="block font-extrabold text-ink">Simulasi</span>
                <span className="block font-normal text-neutral-500">Tanya-Jawab</span>
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-neutral-500 sm:text-sm">
                Latihan pertanyaan kritis ala dosen atau penguji.
              </p>
            </div>
            <div className="relative z-10 mt-6 inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-white transition-transform group-hover:scale-105">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={ARROW_PATH} />
                </svg>
              </span>
              <span className="text-[11px] font-bold tracking-[0.08em] text-ink uppercase">
                Buka Modul
              </span>
            </div>
            {/* 3D-styled magnifying glass */}
            <svg
              className="pointer-events-none absolute -right-5 -bottom-6 h-48 w-48 transition-transform duration-300 select-none group-hover:-translate-x-1 group-hover:scale-105 sm:h-52 sm:w-52"
              viewBox="0 0 220 220"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect x="89" y="138" width="24" height="86" rx="12" transform="rotate(19 89 138)" fill="#18181B" />
              <circle cx="132" cy="96" r="56" fill="#0A0A0A" />
              <circle cx="132" cy="96" r="42" fill="#E4E4E7" />
              <path d="M104 82C108 66 123 58 140 60" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
              <circle cx="150" cy="116" r="5" fill="#F5B727" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
