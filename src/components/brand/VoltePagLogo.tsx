import React from "react";
import styles from "./VoltePagLogo.module.css";

interface VoltePagLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export function VoltePagLogo({ size = "md", className }: VoltePagLogoProps) {
  return (
    <span
      className={`${styles.wordmark} ${styles[size]}${className ? ` ${className}` : ""}`}
      aria-label="VoltePag!"
    >
      VoltePag!
    </span>
  );
}

interface PoweredByVolteBadgeProps {
  light?: boolean;
  className?: string;
}

export function PoweredByVolteBadge({
  light = false,
  className,
}: PoweredByVolteBadgeProps) {
  return (
    <span
      className={`${styles.badge}${light ? ` ${styles.badgeLight}` : ""}${
        className ? ` ${className}` : ""
      }`}
    >
      <span className={styles.badgeDot} aria-hidden="true" />
      <span>
        Powered by <span className={styles.badgeBrand}>Volte</span>
      </span>
    </span>
  );
}
