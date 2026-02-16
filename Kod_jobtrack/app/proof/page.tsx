import styles from './Proof.module.css';

export default function ProofPage() {
  return (
    <div className={styles.proof}>
      <h1 className={styles.title}>Proof</h1>
      <p className={styles.sub}>Collect and track your proof artifacts here.</p>

      <div className={styles.shell}>
        <div className={styles.item}>
          <div className={styles.checkbox} />
          <span className={styles.label}>UI Built</span>
          <div className={styles.placeholder}>Link or note</div>
        </div>
        <div className={styles.item}>
          <div className={styles.checkbox} />
          <span className={styles.label}>Logic Working</span>
          <div className={styles.placeholder}>Link or note</div>
        </div>
        <div className={styles.item}>
          <div className={styles.checkbox} />
          <span className={styles.label}>Test Passed</span>
          <div className={styles.placeholder}>Link or note</div>
        </div>
        <div className={styles.item}>
          <div className={styles.checkbox} />
          <span className={styles.label}>Deployed</span>
          <div className={styles.placeholder}>Link or note</div>
        </div>
      </div>
    </div>
  );
}
