"use client";

import { useChristmasSeason } from "./useChristmasSeason";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import styles from "./Snowfall.module.css";

// Negative delays distribute the flakes throughout the viewport on first paint.
const flakes = [8, 72, 32, 92, 51, 18, 61, 42, 82, 25].map((left, i) => ({
  left: left + "%",
  "--size": (24 + i % 4 * 6) + "px",
  "--drift": (i % 2 ? -24 : 32) + "px",
  animationDuration: (13 + i % 5) + "s",
  animationDelay: -(i * 5.7 + 3) + "s",
}) as CSSProperties);

export function Snowfall() {
  const inSeason = useChristmasSeason();

  if (!inSeason) return null;

  return createPortal(
    <div className={styles.sky} aria-hidden="true">
      {flakes.map((style, index) => <i key={index} style={style} />)}
    </div>,
    document.body,
  );
}
