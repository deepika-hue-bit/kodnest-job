import styles from "./StatusBadge.module.css";

export type StatusBadgeStatus = "not-started" | "in-progress" | "shipped";

const LABELS: Record<StatusBadgeStatus, string> = {
  "not-started": "Not Started",
  "in-progress": "In Progress",
  shipped: "Shipped",
};

export interface StatusBadgeProps {
  status: StatusBadgeStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`${styles.badge} ${styles[status === "not-started" ? "notStarted" : status === "in-progress" ? "inProgress" : "shipped"]}`}
      aria-label={`Status: ${LABELS[status]}`}
    >
      {LABELS[status]}
    </span>
  );
}
