import styles from "./ContextHeader.module.css";

export interface ContextHeaderProps {
  headline: string;
  subtext: string;
}

export function ContextHeader({ headline, subtext }: ContextHeaderProps) {
  return (
    <div className={styles.header}>
      <h1 className={styles.headline}>{headline}</h1>
      <p className={styles.subtext}>{subtext}</p>
    </div>
  );
}
