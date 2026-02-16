'use client';

import { useMemo, useState, useCallback, useEffect } from 'react';
import { jobs } from '@/data/jobs';
import { getSavedJobIds, saveJob, unsaveJob } from '@/lib/storage';
import { getPreferences } from '@/lib/preferences';
import { getJobStatus, setJobStatus, type JobStatus } from '@/lib/status';
import { computeMatchScore } from '@/lib/scoring';
import { extractSalarySortValue } from '@/lib/salary';
import { JobCard } from '../components/JobCard/JobCard';
import { ViewModal } from '../components/ViewModal/ViewModal';
import { Toast } from '../components/Toast/Toast';
import {
  FilterBar,
  type FilterState,
} from '../components/FilterBar/FilterBar';
import { PlaceholderPage } from '../components/PlaceholderPage/PlaceholderPage';
import styles from './Dashboard.module.css';

const INITIAL_FILTER: FilterState = {
  keyword: '',
  location: '',
  mode: '',
  experience: '',
  source: '',
  status: '',
  sort: 'latest',
};

export default function DashboardPage() {
  const [filter, setFilter] = useState<FilterState>(INITIAL_FILTER);
  const [viewJob, setViewJob] = useState<(typeof jobs)[0] | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<Record<string, JobStatus>>({});
  const [showOnlyMatches, setShowOnlyMatches] = useState(false);
  const [prefs, setPrefs] = useState<ReturnType<typeof getPreferences>>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setSavedIds(getSavedJobIds());
    setPrefs(getPreferences());
    const full: Record<string, JobStatus> = {};
    jobs.forEach((j) => {
      full[j.id] = getJobStatus(j.id);
    });
    setStatuses(full);
  }, []);

  const handleStatusChange = useCallback((jobId: string, status: JobStatus) => {
    setJobStatus(jobId, status);
    setStatuses((prev) => ({ ...prev, [jobId]: status }));
    if (status !== 'Not Applied') {
      setToast(`Status updated: ${status}`);
    }
  }, []);

  const handleSave = useCallback((id: string) => {
    saveJob(id);
    setSavedIds((prev) => [...prev, id]);
  }, []);

  const handleUnsave = useCallback((id: string) => {
    unsaveJob(id);
    setSavedIds((prev) => prev.filter((i) => i !== id));
  }, []);

  const jobsWithScores = useMemo(() => {
    return jobs.map((job) => ({
      job,
      matchScore: computeMatchScore(job, prefs),
    }));
  }, [prefs]);

  const filteredJobs = useMemo(() => {
    let result = [...jobsWithScores];

    if (filter.keyword.trim()) {
      const kw = filter.keyword.toLowerCase();
      result = result.filter(
        ({ job }) =>
          job.title.toLowerCase().includes(kw) ||
          job.company.toLowerCase().includes(kw)
      );
    }
    if (filter.location) {
      result = result.filter(({ job }) => job.location === filter.location);
    }
    if (filter.mode) {
      result = result.filter(({ job }) => job.mode === filter.mode);
    }
    if (filter.experience) {
      result = result.filter(
        ({ job }) => job.experience === filter.experience
      );
    }
    if (filter.source) {
      result = result.filter(({ job }) => job.source === filter.source);
    }
    if (filter.status) {
      result = result.filter(
        ({ job }) => (statuses[job.id] ?? getJobStatus(job.id)) === filter.status
      );
    }

    if (showOnlyMatches && prefs) {
      result = result.filter(
        ({ matchScore }) => matchScore >= prefs.minMatchScore
      );
    }

    if (filter.sort === 'latest') {
      result.sort((a, b) => a.job.postedDaysAgo - b.job.postedDaysAgo);
    } else if (filter.sort === 'oldest') {
      result.sort((a, b) => b.job.postedDaysAgo - a.job.postedDaysAgo);
    } else if (filter.sort === 'matchScore') {
      result.sort((a, b) => b.matchScore - a.matchScore);
    } else if (filter.sort === 'salary') {
      result.sort(
        (a, b) =>
          extractSalarySortValue(b.job.salaryRange) -
          extractSalarySortValue(a.job.salaryRange)
      );
    }

    return result;
  }, [filter, showOnlyMatches, prefs, jobsWithScores, statuses]);

  const locations = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.location))).sort(),
    []
  );

  const hasPrefs = prefs && (
    prefs.roleKeywords.trim() ||
    prefs.preferredLocations.length > 0 ||
    prefs.preferredMode.length > 0 ||
    prefs.experienceLevel ||
    prefs.skills.trim()
  );

  return (
    <div className={styles.dashboard}>
      <h1 className={styles.title}>Dashboard</h1>
      <p className={styles.sub}>Browse and filter job listings.</p>

      {!hasPrefs && (
        <div className={styles.banner}>
          Set your preferences to activate intelligent matching.
        </div>
      )}

      <FilterBar
        filter={filter}
        onChange={setFilter}
        locations={locations}
      />

      <div className={styles.toggleRow}>
        <label className={styles.toggleLabel}>
          <input
            type="checkbox"
            checked={showOnlyMatches}
            onChange={(e) => setShowOnlyMatches(e.target.checked)}
          />
          <span>Show only jobs above my threshold</span>
        </label>
      </div>

      {filteredJobs.length === 0 ? (
        <PlaceholderPage
          title="No matches"
          sub="No roles match your criteria. Adjust filters or lower threshold."
        />
      ) : (
        <div className={styles.grid}>
          {filteredJobs.map(({ job, matchScore }) => (
            <JobCard
              key={job.id}
              job={job}
              matchScore={hasPrefs ? matchScore : undefined}
              status={statuses[job.id] ?? getJobStatus(job.id)}
              onStatusChange={handleStatusChange}
              onView={setViewJob}
              onSave={handleSave}
              onUnsave={handleUnsave}
              isSaved={savedIds.includes(job.id)}
            />
          ))}
        </div>
      )}

      <ViewModal job={viewJob} onClose={() => setViewJob(null)} />
      {toast && (
        <Toast message={toast} onDismiss={() => setToast(null)} />
      )}
    </div>
  );
}
