const STATUS_KEY = 'jobTrackerStatus';
const UPDATES_KEY = 'jobTrackerStatusUpdates';
const MAX_UPDATES = 50;

export type JobStatus = 'Not Applied' | 'Applied' | 'Rejected' | 'Selected';

export interface StatusUpdate {
  jobId: string;
  status: JobStatus;
  timestamp: number;
}

function getStatusMap(): Record<string, JobStatus> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STATUS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, JobStatus>) : {};
  } catch {
    return {};
  }
}

export function getJobStatus(jobId: string): JobStatus {
  const map = getStatusMap();
  return map[jobId] ?? 'Not Applied';
}

export function getAllStatuses(): Record<string, JobStatus> {
  return getStatusMap();
}

export function setJobStatus(jobId: string, status: JobStatus): void {
  const map = getStatusMap();
  map[jobId] = status;
  localStorage.setItem(STATUS_KEY, JSON.stringify(map));

  if (status !== 'Not Applied') {
    const updates = getStatusUpdatesRaw();
    updates.unshift({ jobId, status, timestamp: Date.now() });
    const trimmed = updates.slice(0, MAX_UPDATES);
    localStorage.setItem(UPDATES_KEY, JSON.stringify(trimmed));
  }
}

function getStatusUpdatesRaw(): StatusUpdate[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(UPDATES_KEY);
    return raw ? (JSON.parse(raw) as StatusUpdate[]) : [];
  } catch {
    return [];
  }
}

export function getStatusUpdates(): StatusUpdate[] {
  return getStatusUpdatesRaw();
}
