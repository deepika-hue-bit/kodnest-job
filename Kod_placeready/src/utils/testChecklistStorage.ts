/**
 * Persist test checklist state in localStorage.
 * Schema: { completedTests: string[], lastUpdated: string }
 */

const STORAGE_KEY = "prp_test_checklist";

export interface TestChecklistState {
  completedTests: string[];
  lastUpdated: string;
}

const DEFAULT_STATE: TestChecklistState = {
  completedTests: [],
  lastUpdated: new Date().toISOString(),
};

export const TEST_IDS = [
  "jd-required",
  "short-jd-warning",
  "skills-extraction",
  "round-mapping",
  "score-calculation",
  "skill-toggles",
  "persist-refresh",
  "history-saves",
  "export-buttons",
  "no-console-errors",
] as const;

export type TestId = (typeof TEST_IDS)[number];

export const TOTAL_TESTS = TEST_IDS.length;

function safeParse(raw: string | null): TestChecklistState {
  if (!raw) return { ...DEFAULT_STATE };
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && Array.isArray((parsed as TestChecklistState).completedTests)) {
      const p = parsed as TestChecklistState;
      return {
        completedTests: Array.isArray(p.completedTests) ? p.completedTests : [],
        lastUpdated: typeof p.lastUpdated === "string" ? p.lastUpdated : new Date().toISOString(),
      };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_STATE };
}

export function getTestChecklistState(): TestChecklistState {
  if (typeof window === "undefined") return { ...DEFAULT_STATE };
  return safeParse(localStorage.getItem(STORAGE_KEY));
}

export function setTestCompleted(testId: string, completed: boolean): void {
  const state = getTestChecklistState();
  const set = new Set(state.completedTests);
  if (completed) set.add(testId);
  else set.delete(testId);
  const next: TestChecklistState = {
    completedTests: Array.from(set),
    lastUpdated: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function toggleTest(testId: string): void {
  const state = getTestChecklistState();
  const completed = state.completedTests.includes(testId);
  setTestCompleted(testId, !completed);
}

export function resetTestChecklist(): void {
  const next: TestChecklistState = {
    completedTests: [],
    lastUpdated: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function isTestChecklistComplete(): boolean {
  const state = getTestChecklistState();
  return state.completedTests.length >= TOTAL_TESTS;
}
