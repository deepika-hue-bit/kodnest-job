/**
 * Final submission artifact links. Persisted in localStorage.
 * Safe parse; fallback to empty default if corrupted.
 */

const STORAGE_KEY = "prp_final_submission";

export interface FinalSubmissionState {
  cursorLink: string;
  githubLink: string;
  deployedLink: string;
  updatedAt: string;
}

const DEFAULT_STATE: FinalSubmissionState = {
  cursorLink: "",
  githubLink: "",
  deployedLink: "",
  updatedAt: new Date().toISOString(),
};

function safeParse(raw: string | null): FinalSubmissionState {
  if (!raw) return { ...DEFAULT_STATE };
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object") {
      const p = parsed as Record<string, unknown>;
      return {
        cursorLink: typeof p.cursorLink === "string" ? p.cursorLink : "",
        githubLink: typeof p.githubLink === "string" ? p.githubLink : "",
        deployedLink: typeof p.deployedLink === "string" ? p.deployedLink : "",
        updatedAt: typeof p.updatedAt === "string" ? p.updatedAt : new Date().toISOString(),
      };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_STATE };
}

export function getFinalSubmissionState(): FinalSubmissionState {
  if (typeof window === "undefined") return { ...DEFAULT_STATE };
  return safeParse(localStorage.getItem(STORAGE_KEY));
}

export function setFinalSubmission(patch: Partial<Omit<FinalSubmissionState, "updatedAt">>): void {
  const current = getFinalSubmissionState();
  const next: FinalSubmissionState = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function isValidUrl(value: string): boolean {
  if (!value || !value.trim()) return false;
  try {
    const u = new URL(value.trim());
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function areAllLinksValid(state: FinalSubmissionState): boolean {
  return (
    isValidUrl(state.cursorLink) &&
    isValidUrl(state.githubLink) &&
    isValidUrl(state.deployedLink)
  );
}
