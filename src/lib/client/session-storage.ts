"use client";

import { del, get, keys, set } from "idb-keyval";
import { AnalysisResultSchema } from "@/lib/schemas/analysis";
import type { AnalysisResult } from "@/lib/schemas/analysis";
import type { DocumentPayload, EducationLevel } from "@/lib/schemas/document";
import type { Attempt } from "@/lib/schemas/evaluation";

export type SessionRecord = {
  id: string;
  createdAt: string;
  level: EducationLevel;
  contentHash: string;
  document: DocumentPayload;
  result: AnalysisResult;
  attempts: Attempt[];
  simulated: boolean;
  mode: "demo" | "live";
};

const memory = new Map<string, SessionRecord>();
const PREFIX = "pointar:session:";

async function persistSet(key: string, value: SessionRecord) {
  try {
    await set(key, value);
  } catch {
    memory.set(key, value);
  }
}

export async function saveSession(record: SessionRecord) {
  memory.set(PREFIX + record.id, record);
  await persistSet(PREFIX + record.id, record);
  const all = await listSessions();
  const extra = all.slice(10);
  for (const old of extra) await removeSession(old.id);
}

export async function getSession(id: string): Promise<SessionRecord | null> {
  const key = PREFIX + id;
  try {
    const value = (await get(key)) as SessionRecord | undefined;
    if (!value) return memory.get(key) ?? null;
    const parsed = AnalysisResultSchema.safeParse(value.result);
    if (!parsed.success) return null;
    return { ...value, mode: value.mode ?? (value.simulated ? "demo" : "live"), result: parsed.data };
  } catch {
    return memory.get(key) ?? null;
  }
}

export async function listSessions(): Promise<SessionRecord[]> {
  const fromMem = [...memory.values()];
  try {
    const ks = await keys();
    const rows: SessionRecord[] = [];
    for (const key of ks) {
      if (typeof key === "string" && key.startsWith(PREFIX)) {
        const row = await getSession(key.slice(PREFIX.length));
        if (row) rows.push(row);
      }
    }
    const merged = new Map<string, SessionRecord>();
    for (const row of [...fromMem, ...rows]) merged.set(row.id, row);
    return [...merged.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return fromMem.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}

export async function removeSession(id: string) {
  memory.delete(PREFIX + id);
  try {
    await del(PREFIX + id);
  } catch {
    /* memory already cleared */
  }
}

export async function clearSessions() {
  const all = await listSessions();
  for (const row of all) await removeSession(row.id);
  memory.clear();
}

export function findCached(list: SessionRecord[], hash: string, level: EducationLevel) {
  return list.find((s) => s.contentHash === hash && s.level === level) ?? null;
}
