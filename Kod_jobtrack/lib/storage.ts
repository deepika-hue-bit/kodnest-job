const SAVED_JOBS_KEY = 'job-tracker-saved-ids';

export function getSavedJobIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SAVED_JOBS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveJob(id: string): void {
  const ids = getSavedJobIds();
  if (!ids.includes(id)) {
    localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify([...ids, id]));
  }
}

export function unsaveJob(id: string): void {
  const ids = getSavedJobIds().filter((i) => i !== id);
  localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(ids));
}

export function isJobSaved(id: string): boolean {
  return getSavedJobIds().includes(id);
}
