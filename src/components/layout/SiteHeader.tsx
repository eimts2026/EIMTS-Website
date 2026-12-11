"use client";

import { useState, useEffect, useRef } from "react";
import { jobGroups } from "@eimts/database";
import { gsap } from "gsap";

import { menuLanguages } from "@/lib/menu-languages";

import { LanguagePicker } from "./LanguagePicker";
import { useLanguage } from "./SiteLanguage";

const routes = {
  home: "/",
  about: "/about-us-emerald-isle-manpower/",
  jobs: "/foreign-job-vacancies/",
  employer: "/client-recruitment-solutions/",
  projects: "/projects/",
  blog: "/insightful-and-engaging-blog-posts-discover-our-latest-articles/",
  contact: "/contact/",
};

function categoryHref(label: string) {
  return routes.jobs + "?filter-category=" + encodeURIComponent(label);
}

function Caret() {
  return <span className="nav-caret" aria-hidden="true" />;
}

function JobMegaMenu({ onClose }: { onClose?: () => void }) {
  return (
    <div className="jobs-mega-menu" aria-label="Job categories">
      <div className="jobs-mega-grid">
        {jobGroups.map((group) => (
          <section className="mega-column" key={group.title}>
            <h2><a href={categoryHref(group.title)} onClick={onClose}>{group.title}</a></h2>
            {group.links.map((label) => (
              <a
                href={categoryHref(label)}
                key={label}
                onClick={onClose}
              >
                {label}
              </a>
            ))}
          </section>
        ))}
        <section className="mega-column mega-candidate-desk">
          <h2>Candidate desk</h2>
          <a className="mega-highlight" href={routes.blog} onClick={onClose}>Career advice</a>
          <a href={routes.jobs} onClick={onClose}>All foreign vacancies</a>
          <a href="https://registration.emeraldislemanpower.com/" onClick={onClose}>Register as a job seeker</a>
        </section>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const { locale } = useLanguage();
  const copy = menuLanguages[locale];
  const [isOpen, setIsOpen] = useState(false);
  const [jobsMenuDismissed, setJobsMenuDismissed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const jobsTriggerRef = useRef<HTMLAnchorElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const mobileTimeline = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const root = mobileMenuRef.current;
    if (!root) return;
    const context = gsap.context(() => {
      const panel = root.querySelector<HTMLElement>("nav")!;
      const lines = root.querySelectorAll(".mobile-icon-line");
      const items = Array.from(panel.children);
      gsap.set(panel, { autoAlpha: 0, y: -8, clipPath: "inset(0 0 100% 0 round 18px)" });
      gsap.set(items, { opacity: 0, y: 12 });
      mobileTimeline.current = gsap.timeline({ paused: true, defaults: { ease: "power3.out", easeReverse: "power2.out" } })
        .to(lines[1], { scaleX: 0, opacity: 0, duration: 0.14 }, 0)
        .to(lines[0], { y: 6, duration: 0.16 }, 0)
        .to(lines[2], { y: -6, duration: 0.16 }, 0)
        .to(lines[0], { rotation: 45, duration: 0.22 }, 0.12)
        .to(lines[2], { rotation: -45, duration: 0.22 }, 0.12)
        .to(panel, { autoAlpha: 1, y: 0, clipPath: "inset(0 0 0% 0 round 18px)", duration: 0.18 }, 0)
        .to(items, { opacity: 1, y: 0, duration: 0.14, stagger: 0.008 }, 0.02);
    }, root);
    return () => { context.revert(); mobileTimeline.current = null; };
  }, []);

  useEffect(() => {
    const timeline = mobileTimeline.current;
    if (!timeline) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => {
      if (reducedMotion.matches) timeline.progress(isMobileMenuOpen ? 1 : 0).pause();
      else if (isMobileMenuOpen) timeline.play();
      else timeline.reverse();
    };
    updateMotion();
    reducedMotion.addEventListener("change", updateMotion);
    return () => reducedMotion.removeEventListener("change", updateMotion);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    }
    document.addEventListener("pointerdown", handleClickOutside);
    return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, []);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const updateHeader = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollY;
      const headerHasFocus = headerRef.current?.contains(document.activeElement);
      const menuIsOpen = isOpen || isMobileMenuOpen;

      if (currentScrollY <= 80 || delta < -6 || headerHasFocus || menuIsOpen) {
        setIsHidden(false);
      } else if (delta > 6 && currentScrollY > 140) {
        setIsHidden(true);
        setIsOpen(false);
        setIsMobileMenuOpen(false);
      }

      lastScrollY = currentScrollY;
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isOpen, isMobileMenuOpen]);

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
        mobileToggleRef.current?.focus();
        return;
      }
      const focusInJobsMenu = !!menuRef.current?.contains(document.activeElement);
      if (!jobsMenuDismissed && (isOpen || focusInJobsMenu)) {
        setJobsMenuDismissed(true);
        setIsOpen(false);
        if (focusInJobsMenu) jobsTriggerRef.current?.focus({ preventScroll: true });
      }
    };
    const desktop = window.matchMedia(locale === "en-GB" ? "(min-width: 1041px)" : "(min-width: 1200px)");
    const closeOnDesktop = () => { if (desktop.matches) setIsMobileMenuOpen(false); };
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [isMobileMenuOpen, isOpen, jobsMenuDismissed, locale]);

  return <header lang={locale} dir={locale === "he-IL" || locale === "ar-SA" ? "rtl" : "ltr"} ref={headerRef} className={"global-header" + (isHidden ? " is-hidden" : "")}>
    <div className="wide-container nav-shell">
      <a className="global-brand" href={routes.home} aria-label="Emerald Isle Manpower home"><img src="/assets/emerald-isle-logo.webp" width="214" height="55" alt="Emerald Isle Manpower" /></a>
      <nav className="top-nav" aria-label="Primary navigation">
        <a href={routes.home}>{copy.home}</a>
        <a href={routes.about}>{copy.about}</a>
        <div
          className={"nav-group jobs-nav-group" + (isOpen ? " is-open" : "") + (jobsMenuDismissed ? " is-dismissed" : "")}
          ref={menuRef}
          onMouseEnter={() => { setJobsMenuDismissed(false); setIsOpen(true); }}
          onMouseLeave={() => setIsOpen(false)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setJobsMenuDismissed(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" && event.target === jobsTriggerRef.current) {
              event.preventDefault();
              setJobsMenuDismissed(false);
              setIsOpen(true);
            }
          }}
        >
          <a
            className="nav-group-trigger"
            ref={jobsTriggerRef}
            href={routes.jobs}
            aria-label={copy.vacancies}
          >
            {copy.jobs} <Caret />
          </a>
          <JobMegaMenu />
        </div>
        <a href={routes.employer}>{copy.employer}</a>
        <a href={routes.projects}>{copy.projects}</a>
        <a href={routes.blog}>{copy.blog}</a>
        <a href={routes.contact}>{copy.contact}</a>
      </nav>
      <LanguagePicker />
      <a className="register-pill" href="https://registration.emeraldislemanpower.com/">
        <span className="register-pill__icon-wrapper">
          <svg viewBox="0 0 14 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="register-pill__icon-svg" width={10} height={10}>
            <path d="M13.376 11.552l-.264-10.44-10.44-.24.024 2.28 6.96-.048L.2 12.56l1.488 1.488 9.432-9.432-.048 6.912 2.304.024z" fill="currentColor" />
          </svg>
          <svg viewBox="0 0 14 15" fill="none" width={10} height={10} xmlns="http://www.w3.org/2000/svg" className="register-pill__icon-svg register-pill__icon-svg--copy">
            <path d="M13.376 11.552l-.264-10.44-10.44-.24.024 2.28 6.96-.048L.2 12.56l1.488 1.488 9.432-9.432-.048 6.912 2.304.024z" fill="currentColor" />
          </svg>
        </span>
        {copy.register}
      </a>
      <div className={"global-mobile-menu" + (isMobileMenuOpen ? " is-open" : "")} ref={mobileMenuRef}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) closeMobileMenu(); }}>
        <button type="button" className="mobile-nav-toggle" ref={mobileToggleRef} onClick={toggleMobileMenu} aria-expanded={isMobileMenuOpen} aria-controls="mobile-navigation" aria-label={isMobileMenuOpen ? copy.close : copy.open}>
          <span className="mobile-menu-icon" aria-hidden="true"><span className="mobile-icon-line" /><span className="mobile-icon-line" /><span className="mobile-icon-line" /></span>
        </button>
        <nav id="mobile-navigation" aria-label="Mobile navigation" inert={!isMobileMenuOpen} onClick={(event) => { if ((event.target as Element).closest("a")) closeMobileMenu(); }}>
          <p className="mobile-nav-heading">Explore Emerald Isle</p>
          <a href={routes.home}>{copy.home}</a>
          <a href={routes.about}>{copy.about}</a>
          <details className="mobile-job-menu">
            <summary>{copy.jobs} <Caret /></summary>
            <a className="mobile-all-jobs" href={routes.jobs}>{copy.vacancies}</a>
            {jobGroups.map((group) => <div className="mobile-job-group" key={group.title}><p><a href={categoryHref(group.title)}>{group.title}</a></p>{group.links.map((label) => <a href={categoryHref(label)} key={label}>{label}</a>)}</div>)}
          </details>
          <a href={routes.employer}>{copy.employer}</a>
          <a href={routes.projects}>{copy.projects}</a>
          <a href={routes.blog}>{copy.blog}</a>
          <a href={routes.contact}>{copy.contact}</a>
          <a href="https://registration.emeraldislemanpower.com/">{copy.register}</a>
        </nav>
      </div>
    </div>
  </header>;
}
