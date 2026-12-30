import type { AnalysisResult, FlowGraph } from "@/lib/schemas/analysis";

const esc = (s: string) =>
  s
    .replace(/#/g, "#35;")
    .replace(/"/g, "#quot;")
    .replace(/</g, "#lt;")
    .replace(/>/g, "#gt;")
    .replace(/`/g, "'")
    .replace(/\s+/g, " ");
const nid = (id: string) => `n_${id}`;

export function flowToMermaid(g: FlowGraph): string {
  const wrap = {
    start: ['(["', '"])'],
    end: ['(["', '"])'],
    process: ['["', '"]'],
    decision: ['{"', '"}'],
    io: ['[/"', '"/]'],
  } as const;
  const ids = new Set(g.nodes.map((n) => n.id));
  const nodes = g.nodes.map((n) => `  ${nid(n.id)}${wrap[n.shape][0]}${esc(n.label)}${wrap[n.shape][1]}`);
  const edges = g.edges
    .filter((e) => ids.has(e.from) && ids.has(e.to))
    .map((e) => `  ${nid(e.from)} -->${e.label ? `|"${esc(e.label)}"|` : ""} ${nid(e.to)}`);
  return ["flowchart TD", ...nodes, ...edges].join("\n");
}

export function mindmapToMermaid(m: NonNullable<AnalysisResult["mindmap"]>): string {
  const ids = new Set(m.nodes.map((n) => n.id));
  const nodes = m.nodes.map((n) => `  ${nid(n.id)}["${esc(n.label)}"]`);
  const edges = m.nodes.map(
    (n) => `  ${n.parentId && ids.has(n.parentId) ? nid(n.parentId) : "root"} --> ${nid(n.id)}`,
  );
  return ["flowchart LR", `  root(["${esc(m.root)}"])`, ...nodes, ...edges].join("\n");
}

export function flowTextFallback(g: FlowGraph): string[] {
  return g.nodes.map((n) => `${n.shape}: ${n.label}`);
}

export function mindmapTextFallback(m: NonNullable<AnalysisResult["mindmap"]>): string[] {
  return [m.root, ...m.nodes.map((n) => `${n.parentId ?? "root"} → ${n.label}`)];
}
