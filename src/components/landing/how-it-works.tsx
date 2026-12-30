import { PageContainer } from "@/components/layout/page-container";

const STEPS = [
  {
    title: "Unggah",
    description: "Pilih file materi atau kode, atau tempel teks langsung.",
  },
  {
    title: "Pelajari",
    description: "Baca ringkasan, poin penting, dan penjelasan yang merujuk ke sumber.",
  },
  {
    title: "Latih",
    description: "Latih presentasi dan jawab pertanyaan untuk cek pemahamanmu.",
  },
] as const;

export function HowItWorks() {
  return (
    <section className="py-12" aria-labelledby="how-it-works-title">
      <PageContainer size="wide">
        <h2
          id="how-it-works-title"
          className="text-center text-2xl font-bold tracking-tight text-foreground"
        >
          Cara kerja
        </h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="rounded-xl border border-border bg-card p-6 shadow-1"
            >
              <p className="text-sm font-semibold text-primary">Langkah {index + 1}</p>
              <h3 className="mt-2 text-lg font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.description}</p>
            </li>
          ))}
        </ol>
      </PageContainer>
    </section>
  );
}
