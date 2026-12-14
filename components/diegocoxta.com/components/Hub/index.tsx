import styles from './styles.module.css';

export type HubProps = React.PropsWithChildren<{ background?: string; compact?: boolean }>;

export default function Hub({ background, compact, children }: HubProps) {
  return (
    <div
      className={`${styles.container} ${compact ? styles.compact : ''}`}
      style={{ '--hub-background': `url(${background})` } as React.CSSProperties}
    >
      <main className={styles.content}>{children}</main>
    </div>
  );
}
