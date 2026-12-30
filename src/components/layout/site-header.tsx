import Link from "next/link";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function SiteHeader() {
  return (
    <header className="flex items-center justify-between gap-4 px-4 py-4 sticky top-0 z-50">
      <Link href="/" className="flex items-center gap-2 font-heading font-bold tracking-tight text-foreground">
        <span className="inline-block h-3 w-3 rounded-full bg-primary"></span>
        Pointar
      </Link>
      <nav className="hidden md:flex items-center gap-6">
        <Link href="/analisis" className="text-sm font-medium text-muted-foreground hover:text-foreground">
          Analisis
        </Link>
      </nav>
      <ThemeToggle />
    </header>
  );
}
