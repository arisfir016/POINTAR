"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { ZoomPan } from "@/components/diagram/zoom-pan";

type MermaidViewProps = {
  definition: string;
  textFallback: string[];
  ariaLabel: string;
};

export function MermaidView({ definition, textFallback, ariaLabel }: MermaidViewProps) {
  const { resolvedTheme } = useTheme();
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const [svg, setSvg] = React.useState<string | null>(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      await Promise.resolve();
      if (cancelled) return;
      setSvg(null);
      setFailed(false);
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: resolvedTheme === "dark" ? "dark" : "default",
        });
        const result = await mermaid.render(`mermaid-${id}`, definition);
        if (!cancelled) setSvg(result.svg);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [definition, id, resolvedTheme]);

  return (
    <div className="flex flex-col gap-3">
      {failed ? (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          Diagram tidak bisa digambar. Gunakan daftar teks di bawah.
        </p>
      ) : svg ? (
        <ZoomPan ariaLabel={ariaLabel}>
          <div className="mermaid-diagram inline-block" dangerouslySetInnerHTML={{ __html: svg }} />
        </ZoomPan>
      ) : (
        <div className="flex min-h-40 items-center justify-center rounded-lg border border-border bg-muted text-sm text-muted-foreground">
          Menyiapkan diagram...
        </div>
      )}
      <details className="rounded-lg border border-border bg-card p-3">
        <summary className="cursor-pointer text-sm font-medium text-foreground">Tampilan teks diagram</summary>
        <ul className="mt-2 flex flex-col gap-1 text-sm text-muted-foreground">
          {textFallback.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
