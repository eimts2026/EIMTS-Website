"use client";

import { useChristmasSeason } from "./useChristmasSeason";
import { useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import styles from "./Snowfall.module.css";

function SnowfallLayer() {
  const [flakes] = useState(() =>
    Array.from({ length: 10 }, (): CSSProperties => {
      const duration = 12 + Math.random() * 11;
      return {
        left: `${3 + Math.random() * 94}%`,
        "--size": `${8 + Math.random() * 8}px`,
        "--drift": `${Math.random() * 56 - 28}px`,
        animationDuration: `${duration}s`,
        // Start the flakes at different heights.
        animationDelay: `${-Math.random() * duration}s`,
      } as CSSProperties;
    }),
  );

  return createPortal(
    <div className={styles.sky} aria-hidden="true">
      {flakes.map((style, index) => <i key={index} style={style} />)}
    </div>,
    document.body,
  );
}

export function Snowfall() {
  const inSeason = useChristmasSeason();
  return inSeason ? <SnowfallLayer /> : null;
}
