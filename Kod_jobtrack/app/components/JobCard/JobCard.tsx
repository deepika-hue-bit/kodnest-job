'use client';

import type { Job } from '@/data/jobs';
import type { JobStatus } from '@/lib/status';
import styles from './JobCard.module.css';

const STATUS_OPTIONS: JobStatus[] = ['Not Applied', 'Applied', 'Rejected', 'Selected'];

interface JobCardProps {
  job: Job;
  matchScore?: number;
  status: JobStatus;
  onStatusChange: (jobId: string, status: JobStatus) => void;
  onView: (job: Job) => void;
  onSave: (id: string) => void;
  onUnsave: (id: string) => void;
  isSaved: boolean;
}

function formatPosted(days: number): string {
  if (days === 0) return 'Today';
  if (days === 1) return '1 day ago';
  return `${days} days ago`;
}

function getScoreClass(score: number): string {
  if (score >= 80) return 'scoreHigh';
  if (score >= 60) return 'scoreMid';
  if (score >= 40) return 'scoreNeutral';
  return 'scoreLow';
}

function getStatusClass(status: JobStatus): string {
  switch (status) {
    case 'Applied':
      return 'statusApplied';
    case 'Rejected':
      return 'statusRejected';
    case 'Selected':
      return 'statusSelected';
    default:
      return 'statusNeutral';
  }
}

export function JobCard({
  job,
  matchScore,
  status,
  onStatusChange,
  onView,
  onSave,
  onUnsave,
  isSaved,
}: JobCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>{job.title}</h3>
        <div className={styles.badges}>
          {matchScore !== undefined && (
            <span
              className={`${styles.matchBadge} ${styles[getScoreClass(matchScore)]}`}
            >
              {matchScore}
            </span>
          )}
          <span className={styles.source}>{job.source}</span>
        </div>
      </div>
      <p className={styles.company}>{job.company}</p>
      <div className={styles.meta}>
        <span>{job.location}</span>
        <span> · </span>
        <span>{job.mode}</span>
      </div>
      <p className={styles.experience}>Experience: {job.experience}</p>
      <p className={styles.salary}>{job.salaryRange}</p>
      <p className={styles.posted}>{formatPosted(job.postedDaysAgo)}</p>
      <div className={styles.statusGroup}>
        {STATUS_OPTIONS.map((s) => (
          <button
            key={s}
            type="button"
            className={`${styles.statusBtn} ${status === s ? styles[getStatusClass(s)] : styles.statusInactive}`}
            onClick={() => onStatusChange(job.id, s)}
          >
            {s}
          </button>
        ))}
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.btnView} onClick={() => onView(job)}>
          View
        </button>
        <button
          type="button"
          className={styles.btnSave}
          onClick={() => (isSaved ? onUnsave(job.id) : onSave(job.id))}
        >
          {isSaved ? 'Unsave' : 'Save'}
        </button>
        <a
          href={job.applyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.btnApply}
        >
          Apply
        </a>
      </div>
    </article>
  );
}
