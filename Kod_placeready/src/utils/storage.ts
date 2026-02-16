/**
 * localStorage persistence for JD analysis history.
 * Canonical schema. Try/catch and migration. Skip corrupted entries.
 */

import {
  type HistoryEntrySchema,
  migrateToSchema,
} from "./schema";


export type { HistoryEntrySchema as HistoryEntry } from "./schema";


const STORAGE_KEY = "placement_history";

let lastSkippedCount = 0;

export function getHistorySkippedCount(): number {
  return lastSkippedCount;
}

function safeParseRaw(raw: string): unknown[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getHistory(): HistoryEntrySchema[] {
  lastSkippedCount = 0;
  if (typeof window === "undefined") return [];

  const raw = localStorage.getItem(STORAGE_KEY);
  const parsed = raw ? safeParseRaw(raw) : [];
  const entries: HistoryEntrySchema[] = [];
  let needsSave = false;

  for (const item of parsed) {
    const migrated = migrateToSchema(item);
    if (migrated) {
      entries.push(migrated);
      if (migrated !== item) needsSave = true;
    } else {
      lastSkippedCount += 1;
      needsSave = true;
    }
  }

  if (needsSave) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore storage write failure
    }
  }

  return entries;
}

export function saveToHistory(
  entry: Omit<HistoryEntrySchema, "id" | "createdAt" | "updatedAt">
): HistoryEntrySchema {
  const now = new Date().toISOString();
  const full: HistoryEntrySchema = {
    ...entry,
    id: crypto.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    createdAt: now,
    updatedAt: now,
  };
  const list = getHistory();
  list.unshift(full);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
  return full;
}

export function updateEntry(
  id: string,
  patch: Partial<Pick<HistoryEntrySchema, "skillConfidenceMap" | "finalScore">>
): void {
  const list = getHistory();
  const index = list.findIndex((e) => e.id === id);
  if (index === -1) return;
  const updated = {
    ...list[index],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  list[index] = updated;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function getEntryById(id: string): HistoryEntrySchema | null {
  const list = getHistory();
  return list.find((e) => e.id === id) ?? null;
}

export function getLatestEntry(): HistoryEntrySchema | null {
  const list = getHistory();
  return list.length > 0 ? list[0] : null;
}
