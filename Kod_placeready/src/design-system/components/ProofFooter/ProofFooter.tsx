import { Checklist } from "../Checklist";
import type { ChecklistItemConfig } from "../Checklist";
import styles from "./ProofFooter.module.css";

export interface ProofFooterProps {
  checklistItems?: ChecklistItemConfig[];
  values?: Partial<
    Record<string, { checked: boolean; proof?: string }>
  >;
  onChecklistChange?: (
    id: string,
    payload: { checked: boolean; proof?: string }
  ) => void;
}

export function ProofFooter({
  checklistItems,
  values = {},
  onChecklistChange,
}: ProofFooterProps) {
  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={styles.footerInner}>
        <Checklist
          items={checklistItems}
          values={values}
          onChange={onChecklistChange}
        />
      </div>
    </footer>
  );
}
