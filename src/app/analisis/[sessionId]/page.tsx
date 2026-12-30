"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { AnalysisHeader } from "@/components/dashboard/analysis-header";
import { AnalysisTabs } from "@/components/dashboard/analysis-tabs";
import { SourcePanel } from "@/components/shared/source-panel";
import { getSession, saveSession, type SessionRecord } from "@/lib/client/session-storage";
import type { Attempt } from "@/lib/schemas/evaluation";

function AnalysisPageContent() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = typeof params?.sessionId === "string" ? params.sessionId : "";
  const [session, setSession] = React.useState<SessionRecord | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [openSegment, setOpenSegment] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    getSession(sessionId)
      .then((found) => {
        if (!cancelled) setSession(found);
      })
      .catch(() => {
        if (!cancelled) setSession(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  const handleAttempt = React.useCallback(
    (attempt: Attempt) => {
      setSession((current) => {
        if (!current) return current;
        const next = { ...current, attempts: [...current.attempts, attempt] };
        void saveSession(next);
        return next;
      });
    },
    [],
  );

  const closeSource = React.useCallback(() => setOpenSegment(null), []);

  return (
    <PageContainer size="wide" className="py-8">
      {loading ? (
        <div className="flex flex-col gap-4" aria-busy="true">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : !session ? (
        <EmptyState
          title="Belum ada analisis di perangkat ini. Unggah dokumen untuk mulai."
          description="Sesi mungkin sudah dihapus atau tidak tersedia di browser ini."
          action={{ label: "Unggah dokumen", href: "/workspace" }}
        />
      ) : (
        <>
          <AnalysisHeader result={session.result} attempts={session.attempts} mode={session.mode} />
          <div className="mt-6">
            <AnalysisTabs
              session={session}
              attempts={session.attempts}
              onAttempt={handleAttempt}
              onOpenSource={setOpenSegment}
            />
          </div>
          <SourcePanel segmentId={openSegment} segments={session.document.segments} onClose={closeSource} />
        </>
      )}
    </PageContainer>
  );
}

export default function AnalysisPage() {
  return (
    <React.Suspense
      fallback={
        <PageContainer size="wide" className="py-8">
          <div className="flex flex-col gap-4" aria-busy="true">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-64 w-full" />
          </div>
        </PageContainer>
      }
    >
      <AnalysisPageContent />
    </React.Suspense>
  );
}
