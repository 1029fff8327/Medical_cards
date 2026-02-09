import styles from "./SkeletonRow.module.css";

type Props = { height: number };

export function SkeletonRow({ height }: Props) {
  return (
    <div className={styles.row} style={{ height }}>
      <div className={styles.cell}>
        <div className={styles.skel} style={{ width: "55%" }} />
      </div>
      <div className={styles.cell}>
        <div className={styles.skel} style={{ width: "60%" }} />
      </div>
      <div className={styles.cell}>
        <div className={styles.skel} style={{ width: 42 }} />
      </div>
    </div>
  );
}
