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
    const observer = new IntersectionObserver(entries => {
      entries.filter(entry => entry.isIntersecting).forEach((entry, index) => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).style.setProperty("--partner-delay", `${index * 110}ms`);
          entry.target.classList.add("partner-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
    const items = section.querySelectorAll(".home-partner-heading, li");
    items.forEach(item => { item.classList.add("partner-ready"); observer.observe(item); });
    return () => {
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
