import Link from "next/link";

const FOOTER_LINKS = [
  { href: "/#modul", label: "Fitur" },
  { href: "/#workspace", label: "Ruang Kerja" },
  { href: "/#alur-kerja", label: "Alur Kerja" },
  { href: "/privasi", label: "Kebijakan Privasi" },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-neutral-900 bg-ink py-12 font-inter text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 border-b border-white/10 pb-8 md:flex-row md:items-center">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <svg
                className="h-8 w-8 shrink-0"
                viewBox="0 0 64 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect width="64" height="64" rx="16" fill="#FFFFFF" />
                <path
                  d="M16 48V16H31.5C39.8 16 44.5 20.3 44.5 27.1C44.5 33.9 39.8 38.2 31.5 38.2H24.6V48H16ZM24.6 31.5H30.9C34.4 31.5 36.2 29.8 36.2 27.1C36.2 24.4 34.4 22.7 30.9 22.7H24.6V31.5Z"
                  fill="#0A0A0A"
                />
                <path
                  d="M51 6L53.7 14.3L62 17L53.7 19.7L51 28L48.3 19.7L40 17L48.3 14.3L51 6Z"
                  fill="#F5B727"
                />
              </svg>
              <span className="inline-flex items-baseline text-[22px] leading-none font-extrabold tracking-tight text-white">
                Po
                <span className="relative inline-block">
                  ı
                  <svg
                    className="absolute -top-[3px] left-1/2 h-[11px] w-[11px] -translate-x-1/2"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z"
                      fill="#F5B727"
                    />
                  </svg>
                </span>
                ntar
              </span>
              <span className="sr-only">— Beranda</span>
            </Link>
            <p className="mt-2.5 text-sm text-neutral-400">
              Pahami jawaban tugas buatan AI, bukan sekadar menyalin.
            </p>
          </div>

          <nav
            className="flex flex-wrap items-center gap-6 text-sm font-medium text-neutral-300"
            aria-label="Navigasi footer"
          >
            {FOOTER_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="transition-colors hover:text-spark">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 pt-6 text-xs text-neutral-400 sm:flex-row">
          <p>© 2026 Pointar. Dibuat untuk membantu pelajar memahami jawaban tugas buatan AI.</p>
          <div className="inline-flex items-center gap-2 text-neutral-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            <span>v1.4 Public Release · Operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
