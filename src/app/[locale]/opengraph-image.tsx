import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { drawSkyline } from "@/design-system/components/cover-scenes";
import type { Locale } from "@/i18n/routing";
import { loadOgFonts } from "@/lib/og-font";
import { ogContentType, ogSize, ogTemplate } from "@/lib/og-template";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Gustavo Alecio";

/** Imagem padrão: vale para home, sobre e qualquer rota sem uma própria. */
export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale });

  const title = t("home.headline");
  const footer = `${t("site.name")} · ${t("site.role")}`;

  const fonts = await loadOgFonts({
    display: title,
    label: "",
    body: footer,
  });

  return new ImageResponse(
    ogTemplate({ title, footer, tone: "flutter", cover: drawSkyline() }),
    { ...size, fonts },
  );
}
