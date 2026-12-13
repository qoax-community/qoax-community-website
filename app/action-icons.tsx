import styles from "./editorial.module.css";

export function ActionArrow({ down = false }: { down?: boolean }) {
  return (
    <svg aria-hidden="true" className={styles.arrow} width="1em" height="1em" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <g transform={down ? "rotate(90 8 8)" : undefined}>
        <path d="M2 8h12m-5-5 5 5-5 5" />
      </g>
    </svg>
  );
}

export function MoreChevron() {
  return (
    <svg aria-hidden="true" className={styles.chevron} width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 6 5 5 5-5" />
    </svg>
  );
}
