import styles from './PlaceholderPage.module.css';

interface PlaceholderPageProps {
  title: string;
  sub?: string;
}

export function PlaceholderPage({ title, sub = 'This section will be built in the next step.' }: PlaceholderPageProps) {
  return (
    <div className={styles.content}>
      <div className={styles.placeholder}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.sub}>{sub}</p>
      </div>
    </div>
  );
}
