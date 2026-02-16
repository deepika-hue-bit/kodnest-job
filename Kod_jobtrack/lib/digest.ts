import type { Job } from '@/data/jobs';
import { getPreferences } from './preferences';
import { computeMatchScore } from './scoring';

const DIGEST_PREFIX = 'jobTrackerDigest_';

export interface DigestItem {
  job: Job;
  matchScore: number;
}

export interface DigestData {
  date: string;
  items: DigestItem[];
}

function getDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getStorageKey(date: string): string {
  return `${DIGEST_PREFIX}${date}`;
}

export function getDigestForToday(): DigestData | null {
  if (typeof window === 'undefined') return null;
  const date = getDateKey();
  try {
    const raw = localStorage.getItem(getStorageKey(date));
    return raw ? (JSON.parse(raw) as DigestData) : null;
  } catch {
    return null;
  }
}

export function generateAndStoreDigest(jobs: Job[]): DigestData | null {
  const prefs = getPreferences();
  if (!prefs) return null;

  const withScores = jobs.map((job) => ({
    job,
    matchScore: computeMatchScore(job, prefs),
  }));

  const sorted = [...withScores].sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return a.job.postedDaysAgo - b.job.postedDaysAgo;
  });

  const top10 = sorted.slice(0, 10);
  const date = getDateKey();
  const data: DigestData = { date, items: top10 };
  localStorage.setItem(getStorageKey(date), JSON.stringify(data));
  return data;
}


export function formatDigestPlainText(digest: DigestData): string {
  const lines: string[] = [
    'Top 10 Jobs For You — 9AM Digest',
    digest.date,
    '',
  ];
  digest.items.forEach((item, i) => {
    lines.push(`${i + 1}. ${item.job.title}`);
    lines.push(`   ${item.job.company} | ${item.job.location} | ${item.job.experience} | Match: ${item.matchScore}`);
    lines.push(`   ${item.job.applyUrl}`);
    lines.push('');
  });
  lines.push('This digest was generated based on your preferences.');
  return lines.join('\n');
}
