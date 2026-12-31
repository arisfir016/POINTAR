import type { Metadata } from "next";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { plusJakartaSans, jetBrainsMono, inter } from "./fonts";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pointar — Pahami Jawaban Tugas Buatan AI",
  description:
    "Pointar membantu pelajar dan mahasiswa membedah argumen, memetakan konsep secara visual, menemukan celah klaim, dan berlatih tanya-jawab sebelum presentasi atau ujian.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={cn(
        "scroll-smooth font-sans",
        plusJakartaSans.variable,
        jetBrainsMono.variable,
        inter.variable,
      )}
    >
      <body className="min-h-screen bg-background text-foreground antialiased">
        <TooltipProvider>
          <ThemeProvider attribute="class" defaultTheme="system">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-4 focus:left-4 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:outline-none"
            >
              Lewati ke konten
            </a>
            <div className="flex min-h-screen flex-col">
              <SiteHeader />
              <main id="main-content" className="flex-1">
                {children}
              </main>
              <SiteFooter />
            </div>
          </ThemeProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
