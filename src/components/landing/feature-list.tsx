import { PageContainer } from "@/components/layout/page-container";

const FEATURES = [
  {
    title: "Ringkas materi",
    description: "Poin penting dari dokumenmu, lengkap dengan rujukan ke sumber.",
  },
  {
    title: "Latih presentasi",
    description: "Naskah bicara, urutan poin, dan transisi yang bisa kamu latih.",
  },
  {
    title: "Bedah kode",
    description: "Penjelasan fungsi, alur, dan hubungan bagian kode.",
  },
  {
    title: "Cek pemahaman",
    description: "Pertanyaan latihan dan skor berdasarkan jawabanmu.",
  },
] as const;

export function FeatureList() {
  return (
    <section className="py-12" aria-labelledby="features-title">
      <PageContainer size="wide">
        <h2
          id="features-title"
          className="text-center text-2xl font-bold tracking-tight text-foreground"
        >
          Yang bisa kamu lakukan
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <li
              key={feature.title}
              className="rounded-xl border border-border bg-card p-5"
            >
              <h3 className="text-base font-semibold text-foreground">{feature.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
            </li>
          ))}
        </ul>
      </PageContainer>
    </section>
  );
}
