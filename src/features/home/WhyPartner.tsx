"use client";

import { useEffect, useRef } from "react";
import "./WhyPartner.css";

const reasons = [
  "Over 32 years of overseas recruitment experience",
  "Strong Sri Lankan manpower database",
  "Experienced recruitment & operations team",
  "Assisting on skilled trade testing facilities",
  "Transparent recruitment process",
  "Strong compliance with Sri Lankan foreign employment regulations",
  "Dedicated client coordination team",
  "Successful deployment track record across all operating countries",
];

export default function WhyPartner() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = section.querySelectorAll<HTMLElement>(".home-partner-heading, li");
    items.forEach(item => item.classList.add("partner-ready"));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const item = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          item.classList.add("partner-visible");
        } else if (entry.boundingClientRect.bottom < 0 || entry.boundingClientRect.top > window.innerHeight) {
          item.classList.remove("partner-visible");
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -5% 0px" });
    items.forEach(item => observer.observe(item));    return () => {
      observer.disconnect();
      items.forEach(item => item.classList.remove("partner-ready"));
    };
  }, []);

  return (
    <section ref={sectionRef} className="hf-section home-partner" aria-labelledby="home-partner-title">
      <div className="hf-shell">
        <header className="home-partner-heading">
          <p>WHY PARTNER WITH US</p>
          <h2 id="home-partner-title">Why Partner With Emerald Isle</h2>
        </header>
        <ul className="home-partner-reasons">
          {reasons.map(reason => (
            <li key={reason}>
              <span className="home-partner-check" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"><path d="m5 12 4 4L19 6" /></svg>
              </span>
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
