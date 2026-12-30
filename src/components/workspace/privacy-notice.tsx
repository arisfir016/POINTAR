import Link from "next/link";

export function PrivacyNotice() {
  return (
    <p className="text-xs text-muted-foreground leading-relaxed">
      Teks dokumen dikirim ke layanan AI{" "}
      <Link href="/privasi" className="underline underline-offset-4 hover:text-primary hover:underline-offset-4">
        Baca privasi.
      </Link>
    </p>
  );
}
