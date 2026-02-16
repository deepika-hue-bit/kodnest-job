/**
 * 8 core build steps tracking. Persisted in localStorage.
 * Status derived from this storage (no hardcoding).
 */

const STORAGE_KEY = "prp_build_steps";

export interface BuildStepsState {
  completedSteps: string[];
  lastUpdated: string;
}

export const BUILD_STEP_IDS = [
  "step-1",
  "step-2",
  "step-3",
  "step-4",
  "step-5",
  "step-6",
  "step-7",
  "step-8",
] as const;

export const BUILD_STEP_LABELS: Record<string, string> = {
  "step-1": "Landing page",
  "step-2": "Dashboard shell",
  "step-3": "JD Analysis flow",
  "step-4": "Results page (skills, score, export)",
  "step-5": "History & persistence",
  "step-6": "Company Intel & Round Mapping",
  "step-7": "Test Checklist & Ship lock",
  "step-8": "Proof & submission",
};

const DEFAULT_STATE: BuildStepsState = {
  completedSteps: [],
  lastUpdated: new Date().toISOString(),
};

function safeParse(raw: string | null): BuildStepsState {
  if (!raw) return { ...DEFAULT_STATE };
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && Array.isArray((parsed as BuildStepsState).completedSteps)) {
      const p = parsed as BuildStepsState;
      return {
        completedSteps: Array.isArray(p.completedSteps) ? p.completedSteps : [],
        lastUpdated: typeof p.lastUpdated === "string" ? p.lastUpdated : new Date().toISOString(),
      };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_STATE };
}

export function getBuildStepsState(): BuildStepsState {
  if (typeof window === "undefined") return { ...DEFAULT_STATE };
  return safeParse(localStorage.getItem(STORAGE_KEY));
}

export function setStepCompleted(stepId: string, completed: boolean): void {
  const state = getBuildStepsState();
  const set = new Set(state.completedSteps);
  if (completed) set.add(stepId);
  else set.delete(stepId);
  const next: BuildStepsState = {
    completedSteps: Array.from(set),
    lastUpdated: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function isBuildStepsComplete(): boolean {
  const state = getBuildStepsState();
  return BUILD_STEP_IDS.every((id) => state.completedSteps.includes(id));
}

export const TOTAL_BUILD_STEPS = BUILD_STEP_IDS.length;
