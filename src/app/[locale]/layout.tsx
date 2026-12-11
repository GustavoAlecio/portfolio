import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import {
  Inter,
  JetBrains_Mono,
  Noto_Sans_SC,
  Pixelify_Sans,
  VT323,
} from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import Script from "next/script";
import type { ReactNode } from "react";
import { SiteFooter } from "@/design-system/patterns/site-footer";
import { SiteHeader } from "@/design-system/patterns/site-header";
import { htmlLang, locales, routing, type Locale } from "@/i18n/routing";
import { siteUrl } from "@/lib/format";
import "../globals.css";

const umamiWebsiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

/** Pixel só em h1/h2 e na marca; corpo e títulos de card ficam em Inter. */
const pixelify = Pixelify_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-pixelify",
  display: "swap",
});

/** Voz de terminal: datas, status e o prompt do hero. */
const vt323 = VT323({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-vt323",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

/**
 * Noto Sans SC pesa centenas de KB mesmo subsetada, contra ~40 KB do Inter.
 * Carregar só na rota /zh não é otimização opcional, é requisito.
 */
const notoSC = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sc",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "site" });
  return {
    // hreflang relativo é ignorado pelo Google: precisa de URL absoluta, e é o
    // metadataBase que promove os caminhos abaixo. Domínio próprio vem de
    // SITE_URL; sem ele, a Vercel já expõe o domínio de produção.
    metadataBase: new URL(siteUrl()),
    title: { default: `${t("name")} — ${t("role")}`, template: `%s · ${t("name")}` },
    description: t("description"),
    alternates: {
      languages: {
        ...Object.fromEntries(
          locales.map((l) => [
            htmlLang[l],
            l === routing.defaultLocale ? "/" : `/${l}`,
          ]),
        ),
        "x-default": "/",
      },
      types: {
        "application/rss+xml": [
          {
            url: locale === routing.defaultLocale ? "/feed.xml" : `/${locale}/feed.xml`,
            title: `${t("name")} · ${t("description")}`,
          },
        ],
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  // só o que componente cliente consome — o provider sem escopo serializa o
  // arquivo de mensagens inteiro em cada página, e em zh isso não é trivial
  const messages = await getMessages();

  const isZh = (locale as Locale) === "zh";
  // a marca continua em pixel no zh; título e data caem na CJK pelo CSS
  const fontVars = isZh
    ? `${notoSC.variable} ${jetbrains.variable} ${pixelify.variable}`
    : `${inter.variable} ${jetbrains.variable} ${pixelify.variable} ${vt323.variable}`;

  return (
    <html lang={htmlLang[locale as Locale]} className={fontVars}>
      <body className="min-h-dvh">
        <NextIntlClientProvider
          messages={{ nav: messages.nav, ui: messages.ui }}
        >
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </NextIntlClientProvider>
        <Analytics />
        {umamiWebsiteId ? (
          // data-domains: preview e localhost não entram na contagem
          <Script
            src="https://cloud.umami.is/script.js"
            data-website-id={umamiWebsiteId}
            data-domains={new URL(siteUrl()).hostname}
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
