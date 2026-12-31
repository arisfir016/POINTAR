"use client";

import * as React from "react";
import Link from "next/link";

const NAV_ITEMS = [
  { href: "/#modul", label: "Fitur" },
  { href: "/#workspace", label: "Ruang Kerja" },
  { href: "/#alur-kerja", label: "Alur Kerja" },
] as const;

function BrandLogo() {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center gap-2.5">
      <svg
        className="h-8 w-8 shrink-0"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill="#0A0A0A" />
        <path
          d="M16 48V16H31.5C39.8 16 44.5 20.3 44.5 27.1C44.5 33.9 39.8 38.2 31.5 38.2H24.6V48H16ZM24.6 31.5H30.9C34.4 31.5 36.2 29.8 36.2 27.1C36.2 24.4 34.4 22.7 30.9 22.7H24.6V31.5Z"
          fill="#FFFFFF"
        />
        <path
          d="M51 6L53.7 14.3L62 17L53.7 19.7L51 28L48.3 19.7L40 17L48.3 14.3L51 6Z"
          fill="#F5B727"
        />
      </svg>
      <span className="inline-flex items-baseline text-[22px] leading-none font-extrabold tracking-tight text-ink">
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
  );
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-white/85 font-inter backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav
          className="hidden items-center gap-7 text-sm font-medium text-neutral-600 md:flex"
          aria-label="Navigasi utama"
        >
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className="transition-colors hover:text-ink">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/#workspace"
            className="hidden items-center justify-center rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-charcoal sm:inline-flex sm:text-sm"
          >
            Buka Ruang Kerja
          </Link>
          <button
            id="mobileMenuBtn"
            type="button"
            className="rounded-xl border border-hairline p-2 text-ink transition-colors hover:bg-surface md:hidden"
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={menuOpen}
            aria-controls="mobileMenu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobileMenu" className="space-y-2 border-t border-hairline bg-white px-4 py-3 md:hidden">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-surface hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/#workspace"
            onClick={() => setMenuOpen(false)}
            className="mt-2 block rounded-xl bg-ink px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-charcoal"
          >
            Buka Ruang Kerja
          </Link>
        </div>
      )}
    </header>
  );
}
