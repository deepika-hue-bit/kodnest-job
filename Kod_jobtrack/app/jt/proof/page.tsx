'use client';

import { useState, useEffect, useCallback } from 'react';
import { getPreferences } from '@/lib/preferences';
import { getSavedJobIds } from '@/lib/storage';
import { getStatusUpdates } from '@/lib/status';
import { getDigestForToday } from '@/lib/digest';
import { isChecklistComplete } from '@/lib/testChecklist';
import {
  getProofArtifacts,
  setProofArtifact,
  isValidUrl,
  areAllArtifactsValid,
} from '@/lib/proofArtifacts';
import styles from './Proof.module.css';

const STEPS = [
  {
    id: 'preferences',
    label: 'Preferences configured',
    check: () => {
      const p = getPreferences();
      return !!(
        p &&
        (p.roleKeywords.trim() ||
          p.preferredLocations.length > 0 ||
          p.preferredMode.length > 0 ||
          p.experienceLevel ||
          p.skills.trim())
      );
    },
  },
  {
    id: 'saved',
    label: 'Jobs saved',
    check: () => getSavedJobIds().length > 0,
  },
  {
    id: 'status',
    label: 'Status tracking used',
    check: () => getStatusUpdates().length > 0,
  },
  {
    id: 'digest',
    label: 'Digest generated',
    check: () => !!getDigestForToday() && getDigestForToday()!.items.length > 0,
  },
  {
    id: 'checklist',
    label: 'Test checklist complete',
    check: isChecklistComplete,
  },
  {
    id: 'lovable',
    label: 'Lovable link provided',
    check: () => isValidUrl(getProofArtifacts().lovableLink),
  },
  {
    id: 'github',
    label: 'GitHub link provided',
    check: () => isValidUrl(getProofArtifacts().githubLink),
  },
  {
    id: 'deployed',
    label: 'Deployed URL provided',
    check: () => isValidUrl(getProofArtifacts().deployedUrl),
  },
];

function getProjectStatus(): 'Not Started' | 'In Progress' | 'Shipped' {
  if (typeof window === 'undefined') return 'Not Started';
  const checklistOk = isChecklistComplete();
  const artifactsOk = areAllArtifactsValid();
  if (checklistOk && artifactsOk) return 'Shipped';
  const stepsComplete = STEPS.filter((s) => s.check()).length;
  if (stepsComplete === 0) return 'Not Started';
  return 'In Progress';
}

export default function ProofPage() {
  const [artifacts, setArtifacts] = useState({
    lovableLink: '',
    githubLink: '',
    deployedUrl: '',
  });
  const [stepStatuses, setStepStatuses] = useState<Record<string, boolean>>({});
  const [projectStatus, setProjectStatus] = useState<ReturnType<typeof getProjectStatus>>('Not Started');
  const [showShippedMsg, setShowShippedMsg] = useState(false);

  useEffect(() => {
    setArtifacts(getProofArtifacts());
  }, []);

  const refresh = useCallback(() => {
    setArtifacts(getProofArtifacts());
    const statuses: Record<string, boolean> = {};
    STEPS.forEach((s) => {
      statuses[s.id] = s.check();
    });
    setStepStatuses(statuses);
    const next = getProjectStatus();
    setProjectStatus((prev) => {
      if (next === 'Shipped' && prev !== 'Shipped') {
        setShowShippedMsg(true);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleArtifactChange = useCallback(
    (key: keyof typeof artifacts, value: string) => {
      setProofArtifact(key, value);
      setArtifacts((prev) => ({ ...prev, [key]: value }));
      setTimeout(refresh, 0);
    },
    [refresh]
  );

  const handleCopySubmission = useCallback(() => {
    const a = getProofArtifacts();
    const text = `Job Notification Tracker — Final Submission

Lovable Project:
${a.lovableLink || '{link}'}

GitHub Repository:
${a.githubLink || '{link}'}

Live Deployment:
${a.deployedUrl || '{link}'}

Core Features:

Intelligent match scoring

Daily digest simulation

Status tracking

Test checklist enforced`;
    navigator.clipboard.writeText(text);
  }, []);

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Project 1 — Job Notification Tracker</h1>

      <div className={styles.badgeRow}>
        <span
          className={`${styles.badge} ${styles[`badge${projectStatus.replace(' ', '')}`]}`}
        >
          {projectStatus}
        </span>
      </div>

      {showShippedMsg && projectStatus === 'Shipped' && (
        <p className={styles.shippedMsg}>Project 1 Shipped Successfully.</p>
      )}

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Step Completion Summary</h2>
        <ul className={styles.stepList}>
          {STEPS.map((step) => (
            <li key={step.id} className={styles.stepItem}>
              <span className={styles.stepLabel}>{step.label}</span>
              <span
                className={
                  stepStatuses[step.id]
                    ? styles.stepCompleted
                    : styles.stepPending
                }
              >
                {stepStatuses[step.id] ? 'Completed' : 'Pending'}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Artifact Collection</h2>
        <div className={styles.inputGroup}>
          <label className={styles.label}>Lovable Project Link</label>
          <input
            type="url"
            className={`${styles.input} ${artifacts.lovableLink && !isValidUrl(artifacts.lovableLink) ? styles.inputInvalid : ''}`}
            value={artifacts.lovableLink}
            onChange={(e) => handleArtifactChange('lovableLink', e.target.value)}
            placeholder="https://..."
          />
        </div>
        <div className={styles.inputGroup}>
          <label className={styles.label}>GitHub Repository Link</label>
          <input
            type="url"
            className={`${styles.input} ${artifacts.githubLink && !isValidUrl(artifacts.githubLink) ? styles.inputInvalid : ''}`}
            value={artifacts.githubLink}
            onChange={(e) => handleArtifactChange('githubLink', e.target.value)}
            placeholder="https://github.com/..."
          />
        </div>
        <div className={styles.inputGroup}>
          <label className={styles.label}>Deployed URL (Vercel or equivalent)</label>
          <input
            type="url"
            className={`${styles.input} ${artifacts.deployedUrl && !isValidUrl(artifacts.deployedUrl) ? styles.inputInvalid : ''}`}
            value={artifacts.deployedUrl}
            onChange={(e) => handleArtifactChange('deployedUrl', e.target.value)}
            placeholder="https://..."
          />
        </div>
      </section>

      <button
        type="button"
        className={styles.copyBtn}
        onClick={handleCopySubmission}
      >
        Copy Final Submission
      </button>
    </div>
  );
}
