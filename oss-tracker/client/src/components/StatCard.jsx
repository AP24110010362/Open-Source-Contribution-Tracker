import styles from './StatCard.module.css';

export default function StatCard({ icon: Icon, label, value, color = 'accent', sub }) {
  return (
    <div className={`${styles.card} ${styles[color]}`}>
      <div className={styles.iconWrap}>
        <Icon size={16} />
      </div>
      <div className={styles.body}>
        <span className={styles.value}>{value ?? '—'}</span>
        <span className={styles.label}>{label}</span>
        {sub && <span className={styles.sub}>{sub}</span>}
      </div>
    </div>
  );
}
