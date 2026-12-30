import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border px-4 py-8 text-sm text-muted-foreground">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <Link href="/privasi" className="hover:text-foreground">
          Kebijakan Privasi
        </Link>
      </div>
    </footer>
  );
}
