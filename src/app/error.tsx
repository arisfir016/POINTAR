"use client";

import * as React from "react";
import { ErrorState } from "@/components/shared/error-state";
import { PageContainer } from "@/components/layout/page-container";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageContainer size="read" className="py-20">
      <ErrorState
        title="Terjadi kesalahan"
        message="Halaman ini tidak bisa dimuat. Coba lagi."
        onRetry={reset}
      />
    </PageContainer>
  );
}
