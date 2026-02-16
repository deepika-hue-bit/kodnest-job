import { StatusBadge } from "../StatusBadge";
import type { StatusBadgeStatus } from "../StatusBadge";
import styles from "./TopBar.module.css";

export interface TopBarProps {
  projectName: string;
  stepCurrent: number;
  stepTotal: number;
  status: StatusBadgeStatus;
}

export function TopBar({
  projectName,
  stepCurrent,
  stepTotal,
  status,
}: TopBarProps) {
  return (
    <header className={styles.topBar} role="banner">
      <span className={styles.projectName}>{projectName}</span>
      <span className={styles.progress} aria-live="polite">
        Step {stepCurrent} / {stepTotal}
      </span>
      <div className={styles.right}>
        <StatusBadge status={status} />
      </div>
    </header>
  );
}
