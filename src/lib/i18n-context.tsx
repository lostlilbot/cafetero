"use client";

import { createContext, useContext, useState, useCallback } from "react";
import type { Lang } from "@/lib/types";
import { tr } from "@/lib/i18n";

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}

const Ctx = createContext<I18nCtx>({ lang: "es", setLang: () => {}, t: (k) => k });

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("cafetero_lang") as Lang | null;
      if (saved === "es" || saved === "en") return saved;
    }
    return "es";
  });

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem("cafetero_lang", l);
    document.documentElement.lang = l;
  }, []);

  const t = useCallback((key: string) => tr(key, lang), [lang]);

  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}
