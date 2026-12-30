"use client";

import * as React from "react";
import { MaterialTab } from "@/components/material/material-tab";
import { PresentationTab } from "@/components/presentation/presentation-tab";
import { MindmapTab } from "@/components/diagram/mindmap-tab";
import { CodeTab } from "@/components/code/code-tab";
import { PracticeTab } from "@/components/quiz/practice-tab";
import { ReviewTab } from "@/components/review/review-tab";
import type { SessionRecord } from "@/lib/client/session-storage";
import type { Attempt } from "@/lib/schemas/evaluation";

type TabId = "materi" | "presentasi" | "kode" | "peta" | "latihan" | "kritik";

type AnalysisTabsProps = {
  session: SessionRecord;
  attempts: Attempt[];
  onAttempt: (attempt: Attempt) => void;
  onOpenSource: (segmentId: string) => void;
};

export function AnalysisTabs({ session, attempts, onAttempt, onOpenSource }: AnalysisTabsProps) {
  const { result, document } = session;
  const isCode = result.code !== null || document.kind === "code";
  const tabs: { id: TabId; label: string }[] = [
    { id: "materi", label: "Materi" },
    { id: "presentasi", label: "Presentasi" },
    ...(isCode ? [{ id: "kode" as const, label: "Kode" }] : []),
    { id: "peta", label: "Peta Konsep" },
    { id: "latihan", label: "Latihan" },
    ...(!isCode ? [{ id: "kritik" as const, label: "Kritik & Tulisan" }] : []),
  ];

  const [active, setActive] = React.useState<TabId>("materi");

  React.useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace("#", "") as TabId;
      if (tabs.some((t) => t.id === hash)) setActive(hash);
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const select = (id: TabId) => {
    setActive(id);
    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = (index + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      select(tabs[next]!.id);
      const list = e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
      list?.[next]?.focus();
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="overflow-x-auto pb-1">
        <div role="tablist" aria-label="Bagian analisis" className="flex w-max gap-2">
          {tabs.map((tab, i) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={active === tab.id}
              aria-controls={`panel-${tab.id}`}
              tabIndex={active === tab.id ? 0 : -1}
              onClick={() => select(tab.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                active === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground hover:bg-muted/70"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`}>
        {active === "materi" && (
          <MaterialTab material={result.material} segments={document.segments} onOpenSource={onOpenSource} />
        )}
        {active === "presentasi" && (
          <PresentationTab presentation={result.presentation} segments={document.segments} onOpenSource={onOpenSource} />
        )}
        {active === "kode" && (
          <CodeTab
            code={result.code}
            segments={document.segments}
            onOpenSource={onOpenSource}
            onGoToPractice={() => select("latihan")}
          />
        )}
        {active === "peta" && <MindmapTab mindmap={result.mindmap} />}
        {active === "latihan" && (
          <PracticeTab
            result={result}
            document={document}
            contentHash={session.contentHash}
            level={session.level}
            attempts={attempts}
            onAttempt={onAttempt}
            onOpenSource={onOpenSource}
          />
        )}
        {active === "kritik" && (
          <ReviewTab
            review={result.review ?? null}
            segments={document.segments}
            level={session.level}
            terms={result.material.terms.map((t) => t.term)}
            onOpenSource={onOpenSource}
          />
        )}
      </div>
    </div>
  );
}
