'use client';

import type { Job } from '@/data/jobs';
import styles from './ViewModal.module.css';

interface ViewModalProps {
  job: Job | null;
  onClose: () => void;
}

export function ViewModal({ job, onClose }: ViewModalProps) {
  if (!job) return null;

  return (
    <div className={styles.overlay} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>{job.title}</h2>
          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <p className={styles.company}>{job.company}</p>
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Description</h4>
          <p className={styles.description}>{job.description}</p>
        </div>
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Skills</h4>
          <div className={styles.skills}>
            {job.skills.map((skill) => (
              <span key={skill} className={styles.skill}>
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
