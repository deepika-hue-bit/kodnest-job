'use client';

'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  getPreferences,
  savePreferences,
  DEFAULT_PREFERENCES,
  type Preferences,
  type JobMode,
} from '@/lib/preferences';
import { jobs } from '@/data/jobs';
import styles from './Settings.module.css';

const MODES: JobMode[] = ['Remote', 'Hybrid', 'Onsite'];
const EXPERIENCES = ['Fresher', '0-1', '1-3', '3-5'];
const LOCATIONS = Array.from(new Set(jobs.map((j) => j.location))).sort();

export default function SettingsPage() {
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = getPreferences();
    if (stored) {
      setPrefs({ ...DEFAULT_PREFERENCES, ...stored });
    }
    setLoaded(true);
  }, []);

  const update = useCallback(<K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setPrefs((p) => {
      const next = { ...p, [key]: value };
      savePreferences(next);
      return next;
    });
  }, []);

  const toggleMode = useCallback((mode: JobMode) => {
    setPrefs((p) => {
      const next = p.preferredMode.includes(mode)
        ? p.preferredMode.filter((m) => m !== mode)
        : [...p.preferredMode, mode];
      const updated = { ...p, preferredMode: next };
      savePreferences(updated);
      return updated;
    });
  }, []);

  const toggleLocation = useCallback((loc: string) => {
    setPrefs((p) => {
      const next = p.preferredLocations.includes(loc)
        ? p.preferredLocations.filter((l) => l !== loc)
        : [...p.preferredLocations, loc];
      const updated = { ...p, preferredLocations: next };
      savePreferences(updated);
      return updated;
    });
  }, []);

  if (!loaded) return null;

  return (
    <div className={styles.settings}>
      <h1 className={styles.title}>Settings</h1>
      <p className={styles.sub}>Configure your job tracking preferences.</p>

      <div className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label}>Role keywords</label>
          <input
            type="text"
            className={styles.input}
            placeholder="e.g. SDE, React, Backend"
            value={prefs.roleKeywords}
            onChange={(e) => update('roleKeywords', e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Preferred locations</label>
          <div className={styles.multiSelect}>
            {LOCATIONS.map((loc) => (
              <label key={loc} className={styles.checkLabel}>
                <input
                  type="checkbox"
                  checked={prefs.preferredLocations.includes(loc)}
                  onChange={() => toggleLocation(loc)}
                />
                <span>{loc}</span>
              </label>
            ))}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Preferred mode</label>
          <div className={styles.checkRow}>
            {MODES.map((m) => (
              <label key={m} className={styles.checkLabel}>
                <input
                  type="checkbox"
                  checked={prefs.preferredMode.includes(m)}
                  onChange={() => toggleMode(m)}
                />
                <span>{m}</span>
              </label>
            ))}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Experience level</label>
          <select
            className={styles.input}
            value={prefs.experienceLevel}
            onChange={(e) => update('experienceLevel', e.target.value)}
          >
            <option value="">Any</option>
            {EXPERIENCES.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Skills</label>
          <input
            type="text"
            className={styles.input}
            placeholder="e.g. React, Python, SQL"
            value={prefs.skills}
            onChange={(e) => update('skills', e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>
            Minimum match score: {prefs.minMatchScore}
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={prefs.minMatchScore}
            onChange={(e) => update('minMatchScore', Number(e.target.value))}
            className={styles.slider}
          />
        </div>
      </div>
    </div>
  );
}
