'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { jobs } from '@/data/jobs';
import { getSavedJobIds, unsaveJob } from '@/lib/storage';
import { getPreferences } from '@/lib/preferences';
import { getJobStatus, setJobStatus, type JobStatus } from '@/lib/status';
import { computeMatchScore } from '@/lib/scoring';
import { JobCard } from '../components/JobCard/JobCard';
import { ViewModal } from '../components/ViewModal/ViewModal';
import { Toast } from '../components/Toast/Toast';
import { PlaceholderPage } from '../components/PlaceholderPage/PlaceholderPage';
import styles from './Saved.module.css';

export default function SavedPage() {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [viewJob, setViewJob] = useState<(typeof jobs)[0] | null>(null);
  const [prefs, setPrefs] = useState<ReturnType<typeof getPreferences>>(null);
  const [statuses, setStatuses] = useState<Record<string, JobStatus>>({});
  const [toast, setToast] = useState<string | null>(null);

  const handleStatusChange = useCallback((jobId: string, status: JobStatus) => {
    setJobStatus(jobId, status);
    setStatuses((prev) => ({ ...prev, [jobId]: status }));
    if (status !== 'Not Applied') {
      setToast(`Status updated: ${status}`);
    }
  }, []);

  const savedJobs = useMemo(
    () =>
      jobs
        .filter((j) => savedIds.includes(j.id))
        .map((job) => ({ job, matchScore: computeMatchScore(job, prefs) })),
    [savedIds, prefs]
  );

  const hasPrefs =
    prefs &&
    (prefs.roleKeywords.trim() ||
      prefs.preferredLocations.length > 0 ||
      prefs.preferredMode.length > 0 ||
      prefs.experienceLevel ||
      prefs.skills.trim());

  const handleUnsave = useCallback((id: string) => {
    unsaveJob(id);
    setSavedIds((prev) => prev.filter((i) => i !== id));
  }, []);

  useEffect(() => {
    setSavedIds(getSavedJobIds());
    setPrefs(getPreferences());
    const full: Record<string, JobStatus> = {};
    jobs.forEach((j) => {
      full[j.id] = getJobStatus(j.id);
    });
    setStatuses(full);
  }, []);

  if (savedJobs.length === 0) {
    return (
      <PlaceholderPage
        title="Saved"
        sub="Jobs you save will appear here."
      />
    );
  }

  return (
    <div className={styles.saved}>
      <h1 className={styles.title}>Saved</h1>
      <p className={styles.sub}>Your saved job listings.</p>

      <div className={styles.grid}>
        {savedJobs.map(({ job, matchScore }) => (
          <JobCard
            key={job.id}
            job={job}
            matchScore={hasPrefs ? matchScore : undefined}
            status={statuses[job.id] ?? getJobStatus(job.id)}
            onStatusChange={handleStatusChange}
            onView={setViewJob}
            onSave={() => {}}
            onUnsave={handleUnsave}
            isSaved={true}
          />
        ))}
      </div>

      <ViewModal job={viewJob} onClose={() => setViewJob(null)} />
      {toast && (
        <Toast message={toast} onDismiss={() => setToast(null)} />
      )}
    </div>
  );
}
