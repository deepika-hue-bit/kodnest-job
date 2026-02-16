import Link from 'next/link';
import styles from './Landing.module.css';

export default function LandingPage() {
  return (
    <div className={styles.landing}>
      <h1 className={styles.headline}>Stop Missing The Right Jobs.</h1>
      <p className={styles.subtext}>
        Precision-matched job discovery delivered daily at 9AM.
      </p>
      <Link href="/settings" className={styles.cta}>
        Start Tracking
      </Link>
    </div>
  );
}
