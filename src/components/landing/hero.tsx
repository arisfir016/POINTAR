import type { CSSProperties } from "react";

const rotate = (value: string) => ({ "--r": value }) as CSSProperties;

export function Hero() {
  return (
    <section className="editorial-grid relative overflow-hidden border-b border-hairline bg-white">
      {/* Atmospheric "Big Bang" radial scatter background layer */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        {/* Subtle central glow so the headline stays crisp */}
        <div className="absolute top-1/2 left-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80 blur-3xl" />

        {/* 1. 3D cartoon brain (top left, far) */}
        <div
          className="bb-float-a bb-blur-far absolute top-[8%] -left-4 w-24 opacity-45 sm:left-[4%] sm:w-32 lg:w-36"
          style={rotate("-14deg")}
        >
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient
                id="bbBrainL"
                x1="15"
                y1="20"
                x2="65"
                y2="100"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#FDE68A" />
                <stop offset="1" stopColor="#F5B727" />
              </linearGradient>
              <linearGradient
                id="bbBrainR"
                x1="60"
                y1="20"
                x2="105"
                y2="100"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#F5B727" />
                <stop offset="1" stopColor="#B45309" />
              </linearGradient>
            </defs>
            <path
              d="M58 26C44 20 30 28 29 41C19 45 15 58 21 69C19 80 28 92 40 91C45 98 54 99 58 94V26Z"
              fill="url(#bbBrainL)"
              stroke="#0A0A0A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M62 26C76 20 90 28 91 41C101 45 105 58 99 69C101 80 92 92 80 91C75 98 66 99 62 94V26Z"
              fill="url(#bbBrainR)"
              stroke="#0A0A0A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M40 44C46 44 48 51 42 54M34 64C42 63 45 72 39 76M78 44C72 44 70 51 76 54M86 64C78 63 75 72 81 76"
              stroke="#0A0A0A"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <ellipse
              cx="42"
              cy="36"
              rx="6"
              ry="3.5"
              fill="#FFFFFF"
              opacity="0.65"
              transform="rotate(-18 42 36)"
            />
          </svg>
        </div>

        {/* 2. 3D cartoon paper plane (top right, mid) */}
        <div
          className="bb-float-b bb-blur-mid absolute top-[10%] -right-2 w-24 opacity-55 sm:right-[7%] sm:w-32 lg:w-36"
          style={rotate("16deg")}
        >
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M16 58L104 20L80 98L56 72L16 58Z"
              fill="#FFFFFF"
              stroke="#0A0A0A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M104 20L56 72L52 96L68 84L104 20Z"
              fill="#E4E4E7"
              stroke="#0A0A0A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M104 20L46 66L56 72L104 20Z" fill="#F5B727" />
          </svg>
        </div>

        {/* 3. 3D cartoon lightbulb (left mid, near/mid) */}
        <div
          className="bb-float-c bb-blur-near absolute top-[44%] left-[11%] hidden w-16 opacity-45 sm:block lg:w-20"
          style={rotate("-10deg")}
        >
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M60 16C39 16 24 31 24 50C24 64 33 74 41 81C44 84 45 88 45 92H75C75 88 76 84 79 81C87 74 96 64 96 50C96 31 81 16 60 16Z"
              fill="#FBBF24"
              stroke="#0A0A0A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <rect x="44" y="92" width="32" height="14" rx="5" fill="#18181B" stroke="#0A0A0A" strokeWidth="3" />
            <path
              d="M48 106H72C72 111 67 114 60 114C53 114 48 111 48 106Z"
              fill="#52525B"
            />
            <ellipse
              cx="46"
              cy="38"
              rx="7"
              ry="12"
              fill="#FFFFFF"
              opacity="0.55"
              transform="rotate(25 46 38)"
            />
          </svg>
        </div>

        {/* 4. 3D cartoon open book (bottom left, far) */}
        <div
          className="bb-float-b bb-blur-far absolute bottom-[6%] -left-3 w-24 opacity-50 sm:left-[7%] sm:w-32 lg:w-36"
          style={rotate("10deg")}
        >
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M16 34C32 30 48 32 60 40V96C48 88 32 86 16 90V34Z"
              fill="#FFFFFF"
              stroke="#0A0A0A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M104 34C88 30 72 32 60 40V96C72 88 88 86 104 90V34Z"
              fill="#F4F4F5"
              stroke="#0A0A0A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M26 48C36 46 46 47 52 51M26 60C36 58 46 59 52 63M70 51C76 47 86 46 94 48M70 63C76 59 86 58 94 60"
              stroke="#71717A"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M12 88C30 84 48 87 60 96C72 87 90 84 108 88V96C90 92 72 94 60 102C48 94 30 92 12 96V88Z"
              fill="#18181B"
            />
          </svg>
        </div>

        {/* 5. 3D cartoon magnifying glass (bottom right, far) */}
        <div
          className="bb-float-a bb-blur-far absolute -right-4 bottom-[5%] w-24 opacity-45 sm:right-[6%] sm:w-32 lg:w-36"
          style={rotate("-18deg")}
        >
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect
              x="66"
              y="70"
              width="16"
              height="40"
              rx="8"
              transform="rotate(-35 66 70)"
              fill="#18181B"
              stroke="#0A0A0A"
              strokeWidth="3"
            />
            <circle cx="52" cy="48" r="30" fill="#0A0A0A" />
            <circle cx="52" cy="48" r="22" fill="#E4E4E7" />
            <path d="M38 42C41 33 49 29 57 31" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <circle cx="62" cy="59" r="3.5" fill="#F5B727" />
          </svg>
        </div>

        {/* 6. 3D cartoon pencil (right mid, mid) */}
        <div
          className="bb-float-c bb-blur-mid absolute top-[48%] right-[13%] hidden w-16 opacity-45 sm:block lg:w-20"
          style={rotate("32deg")}
        >
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M22 92L32 68L82 18L102 38L52 88L22 92Z"
              fill="#F5B727"
              stroke="#0A0A0A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M74 26L94 46" stroke="#18181B" strokeWidth="6" />
            <path
              d="M82 18L90 10C94 6 100 6 104 10L110 16C114 20 114 26 110 30L102 38L82 18Z"
              fill="#F4F4F5"
              stroke="#0A0A0A"
              strokeWidth="3"
            />
            <path
              d="M22 92L32 68L52 88L22 92Z"
              fill="#FEF3C7"
              stroke="#0A0A0A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M22 92L28 79L41 90L22 92Z" fill="#0A0A0A" />
          </svg>
        </div>

        {/* 7. 3D cartoon question bubble (top center-left, near) */}
        <div
          className="bb-float-b bb-blur-near absolute top-[14%] left-[24%] hidden w-12 opacity-40 md:block lg:w-14"
          style={rotate("-8deg")}
        >
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M24 24H96C103 24 108 29 108 36V76C108 83 103 88 96 88H56L34 106V88H24C17 88 12 83 12 76V36C12 29 17 24 24 24Z"
              fill="#18181B"
              stroke="#0A0A0A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M51 45C51 39 55 35 61 35C67 35 71 39 71 44C71 50 64 52 62 56C61 58 61 60 61 62"
              stroke="#F5B727"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle cx="61" cy="73" r="3.5" fill="#F5B727" />
          </svg>
        </div>

        {/* 8. Floating 4-point amber sparks & geometric dots */}
        <svg
          className="bb-float-a bb-blur-near absolute top-[18%] right-[24%] h-8 w-8 opacity-60"
          style={rotate("12deg")}
          viewBox="0 0 24 24"
          fill="none"
        >
          <path
            d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z"
            fill="#F5B727"
          />
        </svg>
        <svg
          className="bb-float-c bb-blur-near absolute bottom-[16%] left-[28%] h-7 w-7 opacity-45"
          style={rotate("-12deg")}
          viewBox="0 0 24 24"
          fill="none"
        >
          <path
            d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z"
            fill="#0A0A0A"
          />
        </svg>
        <svg
          className="bb-float-b bb-blur-mid absolute right-[27%] bottom-[18%] h-6 w-6 opacity-50"
          style={rotate("20deg")}
          viewBox="0 0 24 24"
          fill="none"
        >
          <path
            d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z"
            fill="#F5B727"
          />
        </svg>
        <div className="bb-float-a bb-blur-near absolute top-[28%] left-[18%] h-3 w-3 rounded-full bg-spark opacity-40" />
        <div className="bb-float-c bb-blur-mid absolute top-[34%] right-[20%] h-3.5 w-3.5 rounded-full bg-ink opacity-35" />
        <div className="bb-float-b bb-blur-near absolute top-[10%] left-[35%] h-2.5 w-2.5 rounded-full bg-neutral-400 opacity-40" />
        <div className="bb-float-a bb-blur-far absolute right-[36%] bottom-[10%] h-3 w-3 rounded-full bg-spark opacity-35" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-24 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-hairline bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            <span>v1.4 Public Release · Operational</span>
          </div>

          <h1 className="font-montserrat text-4xl leading-[1.06] font-extrabold tracking-[-0.02em] text-ink sm:text-5xl lg:text-[58px]">
            Pahami Jawaban Tugas Buatan AI,{" "}
            <span className="relative inline-block">
              Bukan Sekadar Menyalin.
              <span className="mt-[-0.25rem] block h-1.5 w-full rounded-full bg-spark/70" />
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-neutral-600 sm:text-lg">
            Pointar membantu pelajar dan mahasiswa membedah argumen, memetakan konsep secara
            visual, menemukan celah klaim yang rawan dikritisi, dan berlatih tanya-jawab sebelum
            presentasi atau ujian.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#workspace"
              className="rounded-xl bg-ink px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-charcoal"
            >
              Buka Ruang Kerja
            </a>
            <a
              href="#alur-kerja"
              className="rounded-xl border border-hairline bg-white px-6 py-3 text-sm font-semibold text-ink transition-all hover:border-neutral-400 hover:bg-neutral-50"
            >
              Lihat Alur Kerja
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
