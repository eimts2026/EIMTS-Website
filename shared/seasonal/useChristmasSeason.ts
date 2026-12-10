"use client";

import { useEffect, useState } from "react";

const seasonStart = Date.parse("2026-12-10T00:00:00+05:30");
const seasonEnd = Date.parse("2027-01-01T00:00:00+05:30");

export function useChristmasSeason() {
  const [inSeason, setInSeason] = useState(false);

  useEffect(() => {
    let timer: number;
    function updateSeason() {
      window.clearTimeout(timer);
      const now = Date.now();
      setInSeason(now >= seasonStart && now < seasonEnd);
      const next = now < seasonStart ? seasonStart : seasonEnd;
      if (now < next) timer = window.setTimeout(updateSeason, Math.min(next - now, 2147483647));
    }
    updateSeason();
    document.addEventListener("visibilitychange", updateSeason);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", updateSeason);
    };
  }, []);

  return inSeason;
}
