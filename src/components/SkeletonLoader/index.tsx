import styles from './styles.module.css';

interface SkeletonLoaderProps {
  count?: number;
}

function SkeletonCard() {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={`${styles.image} skeleton`} />
      <div className={styles.body}>
        <div className={styles.avatarRow}>
          <div className={`${styles.avatar} skeleton`} />
          <div className={`${styles.artistName} skeleton`} />
        </div>
        <div className={`${styles.title} skeleton`} />
        <div className={styles.footer}>
          <div className={`${styles.price} skeleton`} />
          <div className={`${styles.like} skeleton`} />
        </div>
      </div>
    </div>
  );
}

export function SkeletonLoader({ count = 4 }: SkeletonLoaderProps) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} />
      ))}
    </>
  );
}
