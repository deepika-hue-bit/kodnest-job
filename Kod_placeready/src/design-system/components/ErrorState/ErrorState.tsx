import styles from "./ErrorState.module.css";

export interface ErrorStateProps {
  title?: string;
  whatHappened: string;
  howToFix: string;
}

export function ErrorState({
  title = "Something went wrong",
  whatHappened,
  howToFix,
}: ErrorStateProps) {
  return (
    <div className={styles.wrapper} role="alert">
      <p className={styles.title}>{title}</p>
      <p className={styles.whatHappened}>{whatHappened}</p>
      <p className={styles.howToFix}>{howToFix}</p>
    </div>
  );
}
