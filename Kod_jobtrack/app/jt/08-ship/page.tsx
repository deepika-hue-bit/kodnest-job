'use client';

import { useState, useEffect } from 'react';
import { isChecklistComplete } from '@/lib/testChecklist';
import styles from './Ship.module.css';

export default function ShipPage() {
  const [locked, setLocked] = useState(true);

  useEffect(() => {
    setLocked(!isChecklistComplete());
  }, []);

  if (locked) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Ship</h1>
        <p className={styles.sub}>Deploy your work.</p>
        <div className={styles.blocking}>
          Complete all tests before shipping.
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Ship</h1>
      <p className={styles.sub}>All tests passed. Ready to ship.</p>
      <div className={styles.content}>
        <p>You have completed all 10 test checklist items. The ship lock has been released.</p>
      </div>
    </div>
  );
}
