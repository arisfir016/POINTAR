import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/layout/page-container";

export function Hero() {
  return (
    <section className="py-16 md:py-24">
      <PageContainer size="read" className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
          Pahami tugasmu sebelum dosen bertanya
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Unggah materi atau kode. Pointar menjelaskannya, melatih presentasimu, lalu menguji pemahamanmu. Tanpa menulis prompt.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button nativeButton={false} render={<Link href="/workspace" />}>
            Analisis dokumen
          </Button>
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link href="/workspace?contoh=basis-data" />}
          >
            Coba dengan contoh
          </Button>
        </div>
      </PageContainer>
    </section>
  );
}
