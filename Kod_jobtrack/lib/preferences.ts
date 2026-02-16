const PREFERENCES_KEY = 'jobTrackerPreferences';

export type JobMode = 'Remote' | 'Hybrid' | 'Onsite';
export type Experience = 'Fresher' | '0-1' | '1-3' | '3-5';

export interface Preferences {
  roleKeywords: string;
  preferredLocations: string[];
  preferredMode: JobMode[];
  experienceLevel: string;
  skills: string;
  minMatchScore: number;
}

export const DEFAULT_PREFERENCES: Preferences = {
  roleKeywords: '',
  preferredLocations: [],
  preferredMode: [],
  experienceLevel: '',
  skills: '',
  minMatchScore: 40,
};

export function getPreferences(): Preferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY);
    return raw ? (JSON.parse(raw) as Preferences) : null;
  } catch {
    return null;
  }
}

export function savePreferences(prefs: Preferences): void {
  localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));
}
