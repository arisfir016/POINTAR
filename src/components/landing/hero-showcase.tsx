function RisographIllustration() {
  return (
    <svg
      className="absolute inset-0 h-full w-full object-cover"
      viewBox="0 0 360 440"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Deep Risograph Charcoal-Green Base */}
      <rect width="360" height="440" fill="#151B16" />

      {/* Soft Botanical Risograph Leaves */}
      <path d="M-20 190C24 140 62 152 80 186C44 202 12 222 -20 238V190Z" fill="#1D5C43" />
      <path d="M380 170C330 138 290 156 278 194C316 206 346 218 380 236V170Z" fill="#216E4E" />
      <path d="M300 225C322 204 352 210 368 238C344 260 314 256 300 225Z" fill="#C9D63E" />
      <path d="M312 228C330 226 348 232 358 240" stroke="#151B16" strokeWidth="2" strokeLinecap="round" />
      <path d="M26 248C6 226 -8 236 -18 264C12 276 34 270 26 248Z" fill="#2B7A58" />

      {/* Tilted Paper Mat under Laptop */}
      <polygon points="34,132 326,102 338,278 24,306" fill="#EDEAE0" />

      {/* Floating Spark & Wavy Risograph Accents */}
      <path d="M98 76L103 92L119 97L103 102L98 118L93 102L77 97L93 92L98 76Z" fill="#F5B727" />
      <path d="M292 120L295 130L305 133L295 136L292 146L289 136L279 133L289 130L292 120Z" fill="#E87A64" />
      <path d="M180 68C176 76 184 82 180 90" stroke="#E87A64" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M196 64C192 72 200 78 196 86" stroke="#F5B727" strokeWidth="3.5" strokeLinecap="round" />

      {/* Open Blue Laptop (Center) */}
      <g transform="rotate(-5 180 198)">
        {/* Laptop Lid Frame */}
        <rect x="76" y="106" width="208" height="128" rx="10" fill="#1D4ED8" stroke="#0F172A" strokeWidth="3" />
        {/* Laptop Screen: AI Writing Assignment UI */}
        <rect x="86" y="116" width="188" height="108" rx="5" fill="#FFFFFF" />

        {/* Screen Window Top Bar */}
        <path
          d="M86 121C86 118.239 88.2386 116 91 116H269C271.761 116 274 118.239 274 121V134H86V121Z"
          fill="#E2E8F0"
        />
        <circle cx="96" cy="125" r="3" fill="#EF4444" />
        <circle cx="106" cy="125" r="3" fill="#F5B727" />
        <circle cx="116" cy="125" r="3" fill="#22C55E" />
        <rect x="130" y="121" width="76" height="8" rx="4" fill="#FFFFFF" />

        {/* User Prompt Bubble */}
        <rect x="150" y="142" width="114" height="22" rx="7" fill="#0F172A" />
        <rect x="159" y="149" width="72" height="3.5" rx="1.75" fill="#F8FAFC" />
        <rect x="159" y="155.5" width="46" height="3" rx="1.5" fill="#94A3B8" />

        {/* AI Response Card with Spark Icon */}
        <rect x="96" y="170" width="146" height="46" rx="7" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="1.5" />
        <path d="M107 178L109 183L114 185L109 187L107 192L105 187L100 185L105 183L107 178Z" fill="#F59E0B" />
        <rect x="120" y="180" width="96" height="4" rx="2" fill="#1E293B" />
        <rect x="120" y="189" width="112" height="3.5" rx="1.75" fill="#64748B" />
        <rect x="120" y="197" width="82" height="3.5" rx="1.75" fill="#64748B" />
        <rect x="120" y="205" width="42" height="3.5" rx="1.75" fill="#F59E0B" />

        {/* 3 Flat-Risograph Students in Foreground (kept in the same rotated group as the source markup) */}
        {/* Student 1 (Left, Rambut Pendek Gelap Berponi & Jaket Navy) */}
        <g transform="translate(-8, 286)">
          <path d="M0 96C4 62 28 48 64 48C100 48 124 62 128 96V165H0V96Z" fill="#0F172A" />
          <path d="M44 49L64 74L84 49Z" fill="#E2E8F0" />
          <rect x="53" y="38" width="22" height="14" rx="6" fill="#F2B8A2" />
          <circle cx="34" cy="24" r="6" fill="#F2B8A2" />
          <circle cx="94" cy="24" r="6" fill="#F2B8A2" />
          <ellipse cx="64" cy="22" rx="30" ry="26" fill="#F2B8A2" />
          <path d="M32 22C32 0 46 -8 64 -8C82 -8 96 0 96 22C90 12 78 6 64 8C50 6 38 12 32 22Z" fill="#18181B" />
          <path d="M36 16C44 2 62 0 74 10C60 10 46 14 36 16Z" fill="#27272A" />
          <circle cx="53" cy="25" r="2.6" fill="#0F172A" />
          <circle cx="75" cy="25" r="2.6" fill="#0F172A" />
          <path d="M56 34C61 38 67 38 72 34" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        </g>

        {/* Student 2 (Center, Rambut Pendek Blonde & Mengangkat Tangan Menjelaskan) */}
        <g transform="translate(106, 276)">
          <path d="M22 -2L16 -12M32 -6L31 -17M42 -1L50 -9" stroke="#F5B727" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M26 70C14 58 14 40 26 22" stroke="#EA580C" strokeWidth="20" strokeLinecap="round" />
          <circle cx="28" cy="18" r="10" fill="#E8B298" />
          <path d="M4 104C8 66 36 52 74 52C112 52 140 66 144 104V175H4V104Z" fill="#EA580C" />
          <path d="M52 53L74 80L96 53Z" fill="#FFF7ED" />
          <rect x="63" y="42" width="22" height="14" rx="6" fill="#E8B298" />
          <circle cx="43" cy="28" r="6" fill="#E8B298" />
          <circle cx="105" cy="28" r="6" fill="#E8B298" />
          <ellipse cx="74" cy="26" rx="31" ry="27" fill="#E8B298" />
          <path d="M41 25C41 2 56 -8 74 -8C92 -8 107 2 107 25C101 13 88 7 74 9C60 7 47 13 41 25Z" fill="#FBBF24" />
          <path d="M44 18C52 3 72 0 92 12C76 12 60 15 44 18Z" fill="#FCD34D" />
          <path d="M44 20C42 26 42 32 45 35C46 28 47 23 44 20Z" fill="#F59E0B" />
          <path d="M104 20C106 26 106 32 103 35C102 28 101 23 104 20Z" fill="#F59E0B" />
          <circle cx="63" cy="29" r="2.7" fill="#0F172A" />
          <circle cx="85" cy="29" r="2.7" fill="#0F172A" />
          <ellipse cx="74" cy="39" rx="5.5" ry="4.5" fill="#0F172A" />
        </g>

        {/* Student 3 (Right, Rambut Pendek Cokelat Tua & Sweater Amber-Emas) */}
        <g transform="translate(236, 286)">
          <path d="M0 96C4 62 28 48 64 48C100 48 124 62 128 96V165H0V96Z" fill="#EAB308" />
          <path d="M44 49L64 74L84 49Z" fill="#1E293B" />
          <rect x="53" y="38" width="22" height="14" rx="6" fill="#F6C8B6" />
          <circle cx="34" cy="24" r="6" fill="#F6C8B6" />
          <circle cx="94" cy="24" r="6" fill="#F6C8B6" />
          <ellipse cx="64" cy="22" rx="30" ry="26" fill="#F6C8B6" />
          <path d="M32 22C32 0 46 -8 64 -8C82 -8 96 0 96 22C90 12 78 6 64 8C50 6 38 12 32 22Z" fill="#5C3A21" />
          <path d="M38 15C48 1 68 0 88 12C72 11 54 13 38 15Z" fill="#784D2E" />
          <circle cx="53" cy="25" r="2.6" fill="#0F172A" />
          <circle cx="75" cy="25" r="2.6" fill="#0F172A" />
          <path d="M56 34C61 38 67 38 72 34" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

export function HeroShowcase() {
  return (
    <div className="mx-auto mt-12 max-w-4xl rounded-[28px] border border-neutral-300/60 bg-[#E8E8EA] p-2.5 shadow-card sm:p-3">
      <div className="grid grid-cols-1 items-stretch gap-2.5 md:grid-cols-12 sm:gap-3">
        {/* Kolom Kiri: Ilustrasi Flat-Risograph 3 Mahasiswa & Laptop Pembuat Tugas AI */}
        <div className="relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-[22px] bg-[#151B16] sm:min-h-[420px] md:col-span-5">
          {/* Header Overlay Kiri Atas */}
          <div className="relative z-10 flex items-center gap-2.5 p-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-spark text-ink shadow-sm">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
            </span>
            <div className="leading-tight">
              <div className="text-xs font-bold text-white">Pointar · Studi Kolaboratif</div>
              <div className="text-[11px] text-neutral-300">Analisis Tugas AI Interaktif</div>
            </div>
          </div>

          <RisographIllustration />

          {/* Subtle Bottom Gradient for Pill Contrast */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

          {/* Bottom Pill "Menganalisis..." + Audio Waveform Control */}
          <div className="relative z-10 flex flex-col items-center gap-2.5 p-4">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-gradient-to-r from-[#C2410C] to-[#B45309] px-4 py-1.5 text-xs font-bold text-white shadow-lg">
              <span aria-hidden="true">✨</span>
              <span>Menganalisis…</span>
            </div>
            <div className="inline-flex items-center gap-2.5 rounded-full bg-white px-3 py-1.5 shadow-md" aria-hidden="true">
              <div className="flex h-3.5 items-center gap-1">
                <span className="wave-1 h-2.5 w-1 rounded-full bg-[#F97316]" />
                <span className="wave-2 h-3.5 w-1 rounded-full bg-[#F59E0B]" />
                <span className="wave-3 h-2 w-1 rounded-full bg-[#F97316]" />
              </div>
              <span className="h-2.5 w-2.5 rounded-[3px] bg-ink" />
            </div>
          </div>
        </div>

        {/* Kolom Kanan: 2 Kartu Bertumpuk */}
        <div className="flex flex-col gap-2.5 sm:gap-3 md:col-span-7">
          {/* Kartu Atas: Pointar Analyzer */}
          <div className="rounded-[22px] border border-neutral-200/70 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-poppins text-base font-extrabold tracking-tight text-ink sm:text-lg">
                Pointar Analyzer
              </h2>
            </div>
            {/* 4-Segment Progress Bar (50% amber-orange) */}
            <div className="mb-2.5 grid grid-cols-4 gap-1.5" aria-hidden="true">
              <div className="h-1.5 rounded-full bg-[#F5B727]" />
              <div className="h-1.5 rounded-full bg-[#F97316]" />
              <div className="h-1.5 rounded-full bg-neutral-200" />
              <div className="h-1.5 rounded-full bg-neutral-200" />
            </div>
            <p className="mb-3.5 text-xs font-medium text-neutral-600">
              <span className="font-bold text-orange-700">✦ 50% pemahaman</span> selesai
            </p>
            {/* Highlighted Key Phrase Card */}
            <div className="rounded-2xl border border-neutral-200/70 bg-surface/80 p-3.5">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="inline-block rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                  &ldquo;ketergantungan promo diskon&rdquo;
                </span>
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-spark"
                  aria-hidden="true"
                >
                  !
                </span>
              </div>
              <p className="text-xs leading-relaxed text-neutral-600">
                <span aria-hidden="true">✦</span> Poin rawan yang perlu diperkuat dengan data margin
                bersih sebelum dipresentasikan atau diuji dosen.
              </p>
            </div>
          </div>

          {/* Kartu Bawah: Workflow Singkat Pointar */}
          <div className="flex flex-1 flex-col justify-between rounded-[22px] border border-neutral-200/70 bg-white p-5 shadow-sm">
            <div>
              <div className="mb-3 text-xs font-semibold text-neutral-500">Workflow Singkat Pointar</div>
              {/* 2 Overlapping Slightly Tilted Cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200 bg-white p-3.5 shadow-sm transition-transform sm:-rotate-2 sm:hover:rotate-0">
                  <span className="mb-2 inline-block rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    01 · Bedah Poin
                  </span>
                  <div className="text-xs leading-snug font-extrabold text-ink">
                    Pecah esai panjang jadi 3 poin inti
                  </div>
                  <div className="mt-2 text-[10px] font-medium text-neutral-500">
                    <span aria-hidden="true">⚡</span> Otomatis · Terstruktur
                  </div>
                </div>

                <div className="rounded-2xl border border-neutral-200 bg-white p-3.5 shadow-sm transition-transform sm:rotate-2 sm:hover:rotate-0">
                  <span className="mb-2 inline-block rounded-md border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-[10px] font-bold text-neutral-700">
                    02 · Peta Konsep
                  </span>
                  <div className="text-xs leading-snug font-extrabold text-ink">
                    Visualisasi alur &amp; simulasi tanya-jawab
                  </div>
                  <div className="mt-2 text-[10px] font-medium text-neutral-500">
                    <span aria-hidden="true">🗺</span> Mermaid.js · Siap Ujian
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Mini Quick Steps */}
            <div className="mt-4 border-t border-neutral-100 pt-3">
              <div className="mb-2 text-[11px] font-semibold text-neutral-500">Langkah Cepat</div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-surface px-1 py-2 text-[11px] font-bold text-ink">
                  1. Tempel
                </div>
                <div className="rounded-xl bg-surface px-1 py-2 text-[11px] font-bold text-ink">
                  2. Bedah
                </div>
                <div className="rounded-xl bg-surface px-1 py-2 text-[11px] font-bold text-ink">
                  3. Kuasai
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
