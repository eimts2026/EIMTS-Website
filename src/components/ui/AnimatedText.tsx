"use client";
import { useLanguage } from "@/components/layout/SiteLanguage";
export function AnimatedText({ text, accent }: { text: string; accent?: string }) {
  const { locale, translate } = useLanguage();
  text = translate(text);
  accent = accent && translate(accent);
  if (/^ar-/.test(locale)) return <span>{text}</span>;
  const letters = Array.from(text);
  const accentStart = accent ? text.indexOf(accent) : -1;

  return <span className="animated-text" aria-label={text}>
    <span aria-hidden="true">{letters.map((letter, index) => <span className={`animated-text__letter${accentStart >= 0 && index >= accentStart ? " animated-text__letter--accent" : ""}`} style={{ animationDelay: `${index * 28}ms` }} key={index}>{letter}</span>)}</span>
  </span>;
}
