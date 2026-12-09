"use client";

import { useEffect, useRef, useState } from "react";
import { menuLanguages, type MenuLocale } from "@/lib/menu-languages";
import { useLanguage } from "./SiteLanguage";

function Flag({ tag }: { tag: string }) {
  const country = tag.split("-")[1].toLowerCase();
  return <img className="language-flag" src={`/assets/flags/${country}.svg`} width={18} height={18} alt="" />;
}

export function LanguagePicker() {
  const { locale, selectLocale } = useLanguage();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);
  const current = menuLanguages[locale];
  return <div className="language-picker" translate="no" ref={root}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
    onKeyDown={event => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const choices = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(".language-options button"));
      const index = choices.indexOf(document.activeElement as HTMLButtonElement);
      const next = event.key === "Home" ? 0 : event.key === "End" ? choices.length - 1 :
        event.key === "ArrowDown" ? (index + 1) % choices.length : (Math.max(0, index) - 1 + choices.length) % choices.length;
      setOpen(true);
      requestAnimationFrame(() => choices[next]?.focus());
    }}>
    <button className="language-trigger" type="button" ref={trigger} aria-label={current.language + " · " + current.label}
      aria-expanded={open} aria-controls="language-options" onClick={() => setOpen(!open)}>
      <Flag tag={locale} />
      {current.code}<span className="nav-caret" aria-hidden="true" />
    </button>
    <div id="language-options" className="language-options" hidden={!open}>
      {Object.entries(menuLanguages).map(([tag, choice]) => {

        return <button type="button" key={tag} lang={tag} title={choice.label} aria-label={choice.label} aria-pressed={tag === locale}
          onClick={() => { selectLocale(tag as MenuLocale); setOpen(false); trigger.current?.focus(); }}>
          <Flag tag={tag} /><span className="language-code">{choice.code}</span>
        </button>;
      })}
    </div>
  </div>;
}
