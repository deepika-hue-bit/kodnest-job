'use client';

import type { JobMode, Experience, Source } from '@/data/jobs';
import type { JobStatus } from '@/lib/status';
import styles from './FilterBar.module.css';

export interface FilterState {
  keyword: string;
  location: string;
  mode: string;
  experience: string;
  source: string;
  status: string;
  sort: 'latest' | 'oldest' | 'matchScore' | 'salary';
}

const STATUS_OPTIONS: JobStatus[] = ['Not Applied', 'Applied', 'Rejected', 'Selected'];

interface FilterBarProps {
  filter: FilterState;
  onChange: (filter: FilterState) => void;
  locations: string[];
}

const MODES: JobMode[] = ['Remote', 'Hybrid', 'Onsite'];
const EXPERIENCES: Experience[] = ['Fresher', '0-1', '1-3', '3-5'];
const SOURCES: Source[] = ['LinkedIn', 'Naukri', 'Indeed'];

export function FilterBar({ filter, onChange, locations }: FilterBarProps) {
  const update = (key: keyof FilterState, value: string) => {
    onChange({ ...filter, [key]: value });
  };

  return (
    <div className={styles.bar}>
      <input
        type="text"
        placeholder="Search by title or company"
        value={filter.keyword}
        onChange={(e) => update('keyword', e.target.value)}
        className={styles.input}
      />
      <select
        value={filter.location}
        onChange={(e) => update('location', e.target.value)}
        className={styles.select}
      >
        <option value="">All locations</option>
        {locations.map((loc) => (
          <option key={loc} value={loc}>
            {loc}
          </option>
        ))}
      </select>
      <select
        value={filter.mode}
        onChange={(e) => update('mode', e.target.value)}
        className={styles.select}
      >
        <option value="">All modes</option>
        {MODES.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>
      <select
        value={filter.experience}
        onChange={(e) => update('experience', e.target.value)}
        className={styles.select}
      >
        <option value="">All experience</option>
        {EXPERIENCES.map((e) => (
          <option key={e} value={e}>
            {e}
          </option>
        ))}
      </select>
      <select
        value={filter.source}
        onChange={(e) => update('source', e.target.value)}
        className={styles.select}
      >
        <option value="">All sources</option>
        {SOURCES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <select
        value={filter.status}
        onChange={(e) => update('status', e.target.value)}
        className={styles.select}
      >
        <option value="">All</option>
        {STATUS_OPTIONS.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <select
        value={filter.sort}
        onChange={(e) =>
          update('sort', e.target.value as FilterState['sort'])
        }
        className={styles.select}
      >
        <option value="latest">Latest</option>
        <option value="oldest">Oldest</option>
        <option value="matchScore">Match Score</option>
        <option value="salary">Salary</option>
      </select>
    </div>
  );
}
