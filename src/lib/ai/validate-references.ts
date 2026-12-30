import type { AnalysisResult } from "@/lib/schemas/analysis";

function keepRefs(refs: string[], ids: Set<string>) {
  return refs.filter((r) => ids.has(r));
}

export function validateReferences(result: AnalysisResult, segmentIds: string[]): AnalysisResult {
  const ids = new Set(segmentIds);
  const material = {
    ...result.material,
    keyPoints: result.material.keyPoints.map((p) => ({ ...p, sourceRefs: keepRefs(p.sourceRefs, ids) })),
    terms: result.material.terms.map((t) => ({ ...t, sourceRefs: keepRefs(t.sourceRefs, ids) })),
  };
  const presentation = result.presentation
    ? {
        ...result.presentation,
        sections: result.presentation.sections.map((s) => ({ ...s, sourceRefs: keepRefs(s.sourceRefs, ids) })),
        flashcards: result.presentation.flashcards.map((f) => ({ ...f, sourceRefs: keepRefs(f.sourceRefs, ids) })),
      }
    : null;
  const nodeIds = new Set(result.code?.flow.nodes.map((n) => n.id) ?? []);
  const code = result.code
    ? {
        ...result.code,
        blocks: result.code.blocks.map((b) => ({
          ...b,
          startLine: Math.max(1, b.startLine),
          endLine: Math.max(b.startLine, b.endLine),
          sourceRefs: keepRefs(b.sourceRefs, ids),
        })),
        flow: {
          ...result.code.flow,
          edges: result.code.flow.edges.filter((e) => nodeIds.has(e.from) && nodeIds.has(e.to)),
        },
      }
    : null;
  const mindIds = new Set(result.mindmap?.nodes.map((n) => n.id) ?? []);
  const mindmap = result.mindmap
    ? {
        ...result.mindmap,
        nodes: result.mindmap.nodes.map((n) => ({
          ...n,
          parentId: n.parentId && mindIds.has(n.parentId) && n.parentId !== n.id ? n.parentId : null,
        })),
      }
    : null;
  const questions = result.questions.map((q) => ({ ...q, sourceRefs: keepRefs(q.sourceRefs, ids) }));
  const review = result.review
    ? {
        claims: result.review.claims.filter((c) => ids.has(c.segmentId)),
        writing: result.review.writing.filter((w) => ids.has(w.segmentId)),
      }
    : null;
  return { ...result, material, presentation, code, mindmap, questions, review };
}

export function quoteExists(quote: string, segmentText: string): boolean {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  return norm(segmentText).includes(norm(quote));
}
