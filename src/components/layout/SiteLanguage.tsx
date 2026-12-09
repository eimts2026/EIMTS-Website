"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { menuLanguages, type MenuLocale } from "@/lib/menu-languages";

type Catalog = Record<string, string>;
const english: Catalog = {};
const cache = new Map<MenuLocale, Catalog>();
const LanguageContext = createContext<{
  locale: MenuLocale;
  selectLocale: (value: MenuLocale) => void;
  translate: (source: string) => string;
} | null>(null);

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("SiteLanguage must wrap localized components");
  return context;
}

function localize(root: HTMLElement, catalog: Catalog) {
  const excluded = "script,style,[contenteditable=true],[translate=no],option:not([value])";
  const attributes = ["placeholder", "aria-label", "alt", "title"];
  const originals = new WeakMap<Node, Map<string, [string, string]>>();
  function update(node: Node, field: string, value: string) {
    if (originals.get(node)?.get(field)?.[1] === value) return;
    const normalized = value.trim().replace(/\s+/g, " ");
    if (!Object.hasOwn(catalog, normalized)) return;
    const next = value.replace(value.trim(), () => catalog[normalized]);
    if (next === value) return;
    const entries = originals.get(node) ?? new Map();
    entries.set(field, [value, next]);
    originals.set(node, entries);
    if (field) (node as Element).setAttribute(field, next);
    else node.nodeValue = next;
  }
  function scan(node: Node) {
    if (node instanceof Text) {
      if (!node.parentElement?.closest(excluded + ",textarea")) update(node, "", node.data);
    } else if (node instanceof HTMLElement && !node.closest(excluded)) {
      for (const attr of attributes) {
        const value = node.getAttribute(attr);
        if (value) update(node, attr, value);
      }
      node.childNodes.forEach(scan);
    }
  }
  scan(root);
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === "childList") record.addedNodes.forEach(scan);
      else if (record.type === "characterData") scan(record.target);
      else if (record.target instanceof HTMLElement && record.attributeName && !record.target.closest(excluded)) {
        const value = record.target.getAttribute(record.attributeName);
        if (value) update(record.target, record.attributeName, value);
      }
    }
  });
  observer.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: attributes });
  return () => {
    observer.disconnect();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let node: Node | null = root; node; node = walker.nextNode()) {
      const entries = originals.get(node);
      if (!entries) continue;
      for (const [field, [source, rendered]] of entries) {
        if (field && (node as Element).getAttribute(field) === rendered) (node as Element).setAttribute(field, source);
        else if (!field && node.nodeValue === rendered) node.nodeValue = source;
      }
    }
  };
}

export function SiteLanguage({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<MenuLocale>("en-GB");
  const [catalog, setCatalog] = useState<Catalog>(english);
  useEffect(() => {
    try {
      const stored = localStorage.getItem("menu-locale");
      if (stored && Object.hasOwn(menuLanguages, stored)) setLocale(stored as MenuLocale);
    } catch { /* Storage is optional. */ }
  }, []);
  function selectLocale(value: MenuLocale) {
    setLocale(value);
    try { localStorage.setItem("menu-locale", value); } catch { /* Keep session preference. */ }
  }
  function translate(source: string) {
    const key = source.trim().replace(/\s+/g, " ");
    return Object.hasOwn(catalog, key) ? catalog[key] : source;
  }
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      let copy = cache.get(locale) ?? english;
      if (locale !== "en-GB" && copy === english) {
        const response = await fetch(`/locales/${locale.split("-")[0]}.json`, { signal: controller.signal });
        if (!response.ok) throw new Error("Language catalog unavailable");
        copy = await response.json();
        cache.set(locale, copy);
      }
      if (!controller.signal.aborted) {
        document.documentElement.lang = locale;
        document.documentElement.dir = /^(he|ar)-/.test(locale) ? "rtl" : "ltr";
        setCatalog(copy);
      }
    }
    load().catch(() => { if (!controller.signal.aborted) selectLocale("en-GB"); });
    return () => controller.abort();
  }, [locale]);
  useEffect(() => catalog === english ? undefined : localize(document.body, catalog), [catalog]);
  return <LanguageContext.Provider value={{ locale, selectLocale, translate }}>{children}</LanguageContext.Provider>;
}
