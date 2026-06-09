"use client";

import { createContext, useContext, useEffect, useState } from "react";
import ar from "./ar.json";
import en from "./en.json";
import type { Locale } from "@/lib/types";

type Dict = typeof en;
const DICTS: Record<Locale, Dict> = { ar: ar as Dict, en };

interface I18nValue {
  locale: Locale;
  dir: "rtl" | "ltr";
  setLocale: (l: Locale) => void;
  toggle: () => void;
  /** translate a dot-path key, with optional {var} interpolation */
  t: (key: string, vars?: Record<string, string | number>) => string;
  /** pick the AR or EN field of an object, e.g. tf(facility, "name") */
  tf: (obj: object, base: string) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

function lookup(dict: Dict, key: string): string {
  const parts = key.split(".");
  let cur: unknown = dict;
  for (const p of parts) {
    if (cur && typeof cur === "object" && p in (cur as object)) {
      cur = (cur as Record<string, unknown>)[p];
    } else {
      return key;
    }
  }
  return typeof cur === "string" ? cur : key;
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("ar");

  // restore saved preference on mount (localStorage is client-only, so this
  // necessarily runs in an effect rather than during initial render)
  useEffect(() => {
    const saved = window.localStorage.getItem("maharah-locale") as Locale | null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved === "ar" || saved === "en") setLocaleState(saved);
  }, []);

  const dir: "rtl" | "ltr" = locale === "ar" ? "rtl" : "ltr";

  // reflect on <html> and persist
  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = dir;
    window.localStorage.setItem("maharah-locale", locale);
  }, [locale, dir]);

  const setLocale = (l: Locale) => setLocaleState(l);
  const toggle = () => setLocaleState((p) => (p === "ar" ? "en" : "ar"));

  const t = (key: string, vars?: Record<string, string | number>) => {
    let out = lookup(DICTS[locale], key);
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        out = out.replaceAll(`{${k}}`, String(v));
      }
    }
    return out;
  };

  const tf = (obj: object, base: string) => {
    const rec = obj as Record<string, unknown>;
    const v = rec[`${base}_${locale}`];
    return typeof v === "string" ? v : String(rec[`${base}_en`] ?? "");
  };

  return (
    <I18nContext.Provider value={{ locale, dir, setLocale, toggle, t, tf }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
