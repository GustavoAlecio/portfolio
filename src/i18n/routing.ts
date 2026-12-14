import { defineRouting } from "next-intl/routing";

export const locales = ["pt", "en"] as const;
export type Locale = (typeof locales)[number];

export const localeNames: Record<Locale, string> = {
  pt: "PT",
  en: "EN",
};

/** Tag BCP 47 para `<html lang>` e `hreflang`. */
export const htmlLang: Record<Locale, string> = {
  pt: "pt-BR",
  en: "en",
};

/** Ordem de fallback quando a tradução do documento não existe. */
export const fallbackChain: Record<Locale, Locale[]> = {
  pt: ["en"],
  en: ["pt"],
};

/**
 * Os segmentos de rota são traduzidos: o caminho interno é sempre o nome em
 * português (que é o nome da pasta em app/), e cada locale expõe o seu.
 */
export const routing = defineRouting({
  locales,
  defaultLocale: "pt",
  localePrefix: "as-needed",
  pathnames: {
    "/": "/",
    "/sobre": { pt: "/sobre", en: "/about" },
    "/blog": "/blog",
    "/blog/[slug]": "/blog/[slug]",
  },
});
