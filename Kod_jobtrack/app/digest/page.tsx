'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { jobs } from '@/data/jobs';
import { getPreferences } from '@/lib/preferences';
import { getStatusUpdates } from '@/lib/status';
import {
  getDigestForToday,
  generateAndStoreDigest,
  formatDigestPlainText,
  type DigestData,
} from '@/lib/digest';
import styles from './Digest.module.css';

function formatTodayDate(): string {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function formatStatusDate(ts: number): string {
  return new Date(ts).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function DigestPage() {
  const [digest, setDigest] = useState<DigestData | null>(null);
  const [prefs, setPrefs] = useState<ReturnType<typeof getPreferences>>(null);
  const [statusUpdates, setStatusUpdates] = useState(getStatusUpdates());

  useEffect(() => {
    setPrefs(getPreferences());
    setDigest(getDigestForToday());
    setStatusUpdates(getStatusUpdates());
  }, []);

  const jobMap = useMemo(() => {
    const m: Record<string, (typeof jobs)[0]> = {};
    jobs.forEach((j) => {
      m[j.id] = j;
    });
    return m;
  }, []);

  const recentUpdates = statusUpdates
    .filter((u) => jobMap[u.jobId])
    .slice(0, 10);

  const hasPrefs =
    prefs &&
    (prefs.roleKeywords.trim() ||
      prefs.preferredLocations.length > 0 ||
      prefs.preferredMode.length > 0 ||
      prefs.experienceLevel ||
      prefs.skills.trim());

  const handleGenerate = useCallback(() => {
    const existing = getDigestForToday();
    if (existing) {
      setDigest(existing);
      return;
    }
    const result = generateAndStoreDigest(jobs);
    setDigest(result);
  }, []);

  const handleCopy = useCallback(() => {
    if (!digest) return;
    const text = formatDigestPlainText(digest);
    navigator.clipboard.writeText(text);
  }, [digest]);

  const handleEmailDraft = useCallback(() => {
    if (!digest) return;
    const body = formatDigestPlainText(digest);
    const url = `mailto:?subject=${encodeURIComponent('My 9AM Job Digest')}&body=${encodeURIComponent(body)}`;
    window.open(url);
  }, [digest]);

  if (prefs === null) return null;

  if (!hasPrefs) {
    return (
      <div className={styles.digest}>
        <h1 className={styles.title}>Digest</h1>
        <p className={styles.sub}>Your daily job digest.</p>
        <div className={styles.blocking}>
          Set preferences to generate a personalized digest.
        </div>
        {recentUpdates.length > 0 && (
          <div className={styles.statusSection}>
            <h2 className={styles.statusTitle}>Recent Status Updates</h2>
            <ul className={styles.statusList}>
              {recentUpdates.map((u) => {
                const job = jobMap[u.jobId];
                return (
                  <li key={`${u.jobId}-${u.timestamp}`} className={styles.statusItem}>
                    <span className={styles.statusJobTitle}>{job?.title}</span>
                    <span className={styles.statusCompany}>{job?.company}</span>
                    <span className={styles.statusBadge}>{u.status}</span>
                    <span className={styles.statusDate}>{formatStatusDate(u.timestamp)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <p className={styles.note}>Demo Mode: Daily 9AM trigger simulated manually.</p>
      </div>
    );
  }

  const noMatches = digest && digest.items.length === 0;

  return (
    <div className={styles.digest}>
      <h1 className={styles.title}>Digest</h1>
      <p className={styles.sub}>Your daily job digest.</p>

      <button
        type="button"
        className={styles.generateBtn}
        onClick={handleGenerate}
      >
        Generate Today&apos;s 9AM Digest (Simulated)
      </button>

      {digest && noMatches && (
        <div className={styles.empty}>No matching roles today. Check again tomorrow.</div>
      )}

      {digest && !noMatches && digest.items.length > 0 && (
        <>
          <div className={styles.card}>
            <div className={styles.header}>
              <h2 className={styles.cardTitle}>Top 10 Jobs For You — 9AM Digest</h2>
              <p className={styles.cardSub}>{formatTodayDate()}</p>
            </div>
            <ul className={styles.list}>
              {digest.items.map((item) => (
                <li key={item.job.id} className={styles.item}>
                  <div className={styles.itemMain}>
                    <span className={styles.itemTitle}>{item.job.title}</span>
                    <span className={styles.itemCompany}>{item.job.company}</span>
                    <span className={styles.itemMeta}>
                      {item.job.location} · {item.job.experience} · Match: {item.matchScore}
                    </span>
                  </div>
                  <a
                    href={item.job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.applyBtn}
                  >
                    Apply
                  </a>
                </li>
              ))}
            </ul>
            <p className={styles.footer}>
              This digest was generated based on your preferences.
            </p>
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.actionBtn} onClick={handleCopy}>
              Copy Digest to Clipboard
            </button>
            <button type="button" className={styles.actionBtn} onClick={handleEmailDraft}>
              Create Email Draft
            </button>
          </div>
        </>
      )}

      {recentUpdates.length > 0 && (
        <div className={styles.statusSection}>
          <h2 className={styles.statusTitle}>Recent Status Updates</h2>
          <ul className={styles.statusList}>
            {recentUpdates.map((u) => {
              const job = jobMap[u.jobId];
              return (
                <li key={`${u.jobId}-${u.timestamp}`} className={styles.statusItem}>
                  <span className={styles.statusJobTitle}>{job?.title}</span>
                  <span className={styles.statusCompany}>{job?.company}</span>
                  <span className={styles.statusBadge}>{u.status}</span>
                  <span className={styles.statusDate}>{formatStatusDate(u.timestamp)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <p className={styles.note}>Demo Mode: Daily 9AM trigger simulated manually.</p>
    </div>
  );
}
