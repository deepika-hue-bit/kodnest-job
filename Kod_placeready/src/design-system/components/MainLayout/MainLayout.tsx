import styles from "./MainLayout.module.css";

export interface MainLayoutProps {
  primary: React.ReactNode;
  secondary: React.ReactNode;
}

export function MainLayout({ primary, secondary }: MainLayoutProps) {
  return (
    <div className={styles.layout}>
      <main className={styles.primary} role="main">
        <div className={styles.inner}>{primary}</div>
      </main>
      <aside className={styles.secondary} aria-label="Step guidance">
        <div className={styles.inner}>{secondary}</div>
      </aside>
    </div>
  );
}
