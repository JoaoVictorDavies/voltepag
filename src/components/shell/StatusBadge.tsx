import React from "react";
import styles from "./StatusBadge.module.css";

export type StatusTone = "positive" | "warning" | "info" | "danger" | "neutral";

interface StatusBadgeProps {
  tone: StatusTone;
  children: React.ReactNode;
  hideDot?: boolean;
}

export function StatusBadge({
  tone,
  children,
  hideDot = false,
}: StatusBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      {hideDot ? null : <span className={styles.dot} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
