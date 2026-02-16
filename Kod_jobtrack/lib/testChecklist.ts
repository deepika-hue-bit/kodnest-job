const CHECKLIST_KEY = 'jobTrackerTestChecklist';

export const CHECKLIST_IDS = [
  'preferences-persist',
  'match-score',
  'show-only-matches',
  'save-persist',
  'apply-new-tab',
  'status-persist',
  'status-filter',
  'digest-top10',
  'digest-persist',
  'no-console-errors',
] as const;

export type ChecklistId = (typeof CHECKLIST_IDS)[number];

export interface ChecklistItem {
  id: ChecklistId;
  label: string;
  tooltip?: string;
}

export const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: 'preferences-persist',
    label: 'Preferences persist after refresh',
    tooltip: 'Set preferences in Settings, refresh page, verify they remain.',
  },
  {
    id: 'match-score',
    label: 'Match score calculates correctly',
    tooltip: 'Set role keywords in Settings, check job cards show match badges.',
  },
  {
    id: 'show-only-matches',
    label: '"Show only matches" toggle works',
    tooltip: 'Enable toggle on Dashboard, verify only jobs above threshold show.',
  },
  {
    id: 'save-persist',
    label: 'Save job persists after refresh',
    tooltip: 'Save a job, refresh, go to Saved — job should still appear.',
  },
  {
    id: 'apply-new-tab',
    label: 'Apply opens in new tab',
    tooltip: 'Click Apply on a job card, verify link opens in new tab.',
  },
  {
    id: 'status-persist',
    label: 'Status update persists after refresh',
    tooltip: 'Change job status to Applied, refresh — status should remain.',
  },
  {
    id: 'status-filter',
    label: 'Status filter works correctly',
    tooltip: 'Filter by Applied on Dashboard, verify only Applied jobs show.',
  },
  {
    id: 'digest-top10',
    label: 'Digest generates top 10 by score',
    tooltip: 'Generate digest, verify 10 jobs sorted by match score.',
  },
  {
    id: 'digest-persist',
    label: 'Digest persists for the day',
    tooltip: 'Generate digest, refresh — same digest should load.',
  },
  {
    id: 'no-console-errors',
    label: 'No console errors on main pages',
    tooltip: 'Navigate Dashboard, Saved, Digest, Settings — check DevTools console.',
  },
];

export function getChecklistState(): Record<ChecklistId, boolean> {
  if (typeof window === 'undefined') {
    return CHECKLIST_IDS.reduce((acc, id) => ({ ...acc, [id]: false }), {} as Record<ChecklistId, boolean>);
  }
  try {
    const raw = localStorage.getItem(CHECKLIST_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<Record<ChecklistId, boolean>>) : {};
    return CHECKLIST_IDS.reduce(
      (acc, id) => ({ ...acc, [id]: !!parsed[id] }),
      {} as Record<ChecklistId, boolean>
    );
  } catch {
    return CHECKLIST_IDS.reduce((acc, id) => ({ ...acc, [id]: false }), {} as Record<ChecklistId, boolean>);
  }
}

export function setChecklistState(state: Record<ChecklistId, boolean>): void {
  localStorage.setItem(CHECKLIST_KEY, JSON.stringify(state));
}

export function setChecklistItem(id: ChecklistId, checked: boolean): void {
  const state = getChecklistState();
  state[id] = checked;
  setChecklistState(state);
}

export function clearChecklistState(): void {
  localStorage.removeItem(CHECKLIST_KEY);
}

export function isChecklistComplete(): boolean {
  const state = getChecklistState();
  return CHECKLIST_IDS.every((id) => state[id]);
}
