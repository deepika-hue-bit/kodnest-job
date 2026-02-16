import { Button } from "../Button";
import styles from "./SecondaryPanel.module.css";

export interface SecondaryPanelProps {
  stepExplanation: string;
  promptContent: string;
  onCopy?: () => void;
  onBuildInLovable?: () => void;
  onItWorked?: () => void;
  onError?: () => void;
  onAddScreenshot?: () => void;
}

export function SecondaryPanel({
  stepExplanation,
  promptContent,
  onCopy,
  onBuildInLovable,
  onItWorked,
  onError,
  onAddScreenshot,
}: SecondaryPanelProps) {
  return (
    <div className={styles.panel}>
      <p className={styles.stepExplanation}>{stepExplanation}</p>
      <div className={styles.promptBox}>
        <pre className={styles.promptContent}>{promptContent}</pre>
        <div className={styles.actions}>
          <Button variant="utility" onClick={onCopy}>
            Copy
          </Button>
          <Button variant="primary" onClick={onBuildInLovable}>
            Build in Lovable
          </Button>
        </div>
        <div className={styles.actionRow}>
          <Button variant="utility" onClick={onItWorked}>
            It Worked
          </Button>
          <Button variant="utility" onClick={onError}>
            Error
          </Button>
          <Button variant="utility" onClick={onAddScreenshot}>
            Add Screenshot
          </Button>
        </div>
      </div>
    </div>
  );
}
