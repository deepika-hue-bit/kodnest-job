'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  getChecklistState,
  setChecklistItem,
  clearChecklistState,
  CHECKLIST_ITEMS,
  type ChecklistId,
} from '@/lib/testChecklist';
import styles from './Test.module.css';

export default function TestPage() {
  const [state, setState] = useState<Record<ChecklistId, boolean>>(() =>
    CHECKLIST_ITEMS.reduce(
      (acc, item) => ({ ...acc, [item.id]: false }),
      {} as Record<ChecklistId, boolean>
    )
  );

  useEffect(() => {
    setState(getChecklistState());
  }, []);

  const handleToggle = useCallback((id: ChecklistId, checked: boolean) => {
    setChecklistItem(id, checked);
    setState((prev) => ({ ...prev, [id]: checked }));
  }, []);

  const handleReset = useCallback(() => {
    clearChecklistState();
    setState(
      CHECKLIST_ITEMS.reduce(
        (acc, item) => ({ ...acc, [item.id]: false }),
        {} as Record<ChecklistId, boolean>
      )
    );
  }, []);

  const passed = Object.values(state).filter(Boolean).length;
  const total = CHECKLIST_ITEMS.length;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Test Checklist</h1>
      <p className={styles.sub}>Verify all features before shipping.</p>

      <div className={styles.summary}>
        <span className={styles.count}>Tests Passed: {passed} / {total}</span>
        {passed < total && (
          <p className={styles.warning}>Resolve all issues before shipping.</p>
        )}
      </div>

      <button
        type="button"
        className={styles.resetBtn}
        onClick={handleReset}
      >
        Reset Test Status
      </button>

      <ul className={styles.list}>
        {CHECKLIST_ITEMS.map((item) => (
          <li key={item.id} className={styles.item}>
            <label className={styles.label}>
              <input
                type="checkbox"
                checked={!!state[item.id]}
                onChange={(e) => handleToggle(item.id, e.target.checked)}
                className={styles.checkbox}
              />
              <span>{item.label}</span>
            </label>
            {item.tooltip && (
              <span className={styles.tooltip} title={item.tooltip}>
                How to test
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
