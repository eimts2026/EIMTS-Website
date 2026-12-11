"use client";

import { useEffect, useRef, useState } from "react";
import "./RecruitmentProcess.css";

const steps = [
  {
    title: "Job Order Confirmation",
    icon: "M5 3h11l3 3v15H5z M15 3v5h4 M8 13l2 2 5-5",
    items: [
      "Client provides approved manpower requirement (Manpower Indent) and job descriptions",
      "Emerald Isle reviews requirements, confirms feasibility, and prepares a recruitment plan",
    ],
  },
  {
    title: "Candidate Sourcing & Screening",
    icon: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z M15 15l6 6",
    items: [
      "Database search, advertising campaigns, and trade-specific sourcing",
      "Candidate registration, initial screening interviews, experience verification",
      "Shortlisted on qualification, experience, technical skill and communication",
    ],
  },
  {
    title: "Candidate Profile Submission",
    icon: "M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M3 20v-2a6 6 0 0 1 11-3 M15 15l2 2 5-5",
    items: [
      "Updated CV and passport copy",
      "Experience and qualification certificates (if applicable)",
      "Relevant supporting documents",
    ],
  },
  {
    title: "Client Interview Process",
    icon: "M3 5h13v11H9l-5 4v-4H3z M16 9h5v11l-4-3",
    items: [
      "Online interviews via Zoom / Teams / Google Meet",
      "Face-to-face interviews in Sri Lanka",
      "Technical assessments or trade tests where required",
    ],
  },
  {
    title: "Selection & Offer Letter",
    icon: "M4 3h13v6 M4 3v18h13 M7 7h6 M7 11h4 M12 15l7-7 2 2-7 7-3 1z",
    items: [
      "Client provides offer confirmation",
      "Candidates sign the employment offer",
      "Deployment begins per government and embassy procedures",
    ],
  },
  {
    title: "Documentation & Deployment",
    icon: "M3 19h18 M3 12l4 3 13-7c2-1 1-4-1-3l-5 3-7-3-2 1 6 4-4 2-3-1z",
    items: [
      "Medical examination and government approvals",
      "Visa processing and embassy formalities",
      "Travel arrangements and final departure briefing",
    ],
  },
];

export default function RecruitmentProcess() {
  const [openStep, setOpenStep] = useState<number | null>(null);

  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !gridRef.current?.contains(event.target)) setOpenStep(null);
    }
    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenStep(null);
    }
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, []);

  return (
    <section className="recruit-process content-section" id="recruitment-process" aria-labelledby="process-title">
      <div className="container">
        <header className="process-heading">
          <div>
            <p className="section-kicker">OUR RECRUITMENT SERVICES</p>
            <h2 id="process-title">End-to-End Recruitment Process</h2>
          </div>
          <p>Emerald Isle provides complete recruitment support covering every stage from job order confirmation through final departure.</p>
        </header>
        <div ref={gridRef}>
        <ol className="process-grid">
          {steps.map(({ title, icon, items }, index) => (
            <li key={title} className="process-card" data-open={openStep === index}>
              <div className="process-track">
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d={icon} /></svg>
                <span>STEP {index + 1}</span>
              </div>
              <h3>
                <button type="button" aria-expanded={openStep === index} aria-controls={`process-items-${index}`}
                  onClick={() => setOpenStep(current => current === index ? null : index)}>
                  {title}<span className="process-toggle" aria-hidden="true">{openStep === index ? "−" : "+"}</span>
                </button>
              </h3>
              <div className="process-reveal" inert={openStep !== index} aria-hidden={openStep !== index} id={`process-items-${index}`}><ul>{items.map(item => <li key={item}>{item}</li>)}</ul></div>
            </li>
          ))}
        </ol>
        </div>
      </div>
    </section>
  );
}
