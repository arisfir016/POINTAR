import { EmptyState } from "@/components/shared/empty-state";
import { PageContainer } from "@/components/layout/page-container";

export default function NotFound() {
  return (
    <PageContainer size="read" className="py-20">
      <EmptyState
        title="Halaman tidak ditemukan"
        description="Halaman yang kamu cari tidak ada atau sudah dipindahkan."
        action={{ label: "Kembali ke beranda", href: "/" }}
      />
    </PageContainer>
  );
}
