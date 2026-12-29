import type { ReactElement } from "react";
import type { PostFrontmatter } from "@/content/schema";
import type { PixelCanvas } from "@/design-system/components/pixel-canvas";

/**
 * Satori implementa um subconjunto de CSS: só flexbox, sem gap em alguns casos,
 * sem variável CSS. Por isso os valores aqui são literais, e não tokens: são os
 * mesmos acentos do globals.css.
 */
const TONE: Record<PostFrontmatter["category"], string> = {
  flutter: "#3cf2ff",
  arquitetura: "#ff3fa4",
  performance: "#9b85ff",
  seguranca: "#ff5470",
  infra: "#ffe14d",
  ia: "#9dff6b",
};

/** 8x: múltiplo inteiro, para todo pixel da cena sair do mesmo tamanho. */
const SCALE = 8;
/** As linhas 8 a 56 da cena, o mesmo corte da página do artigo. */
const COVER_HEIGHT = 48 * SCALE;

export function ogTemplate({
  title,
  eyebrow,
  footer,
  cover,
  tone = "infra",
}: {
  title: string;
  eyebrow?: string;
  footer: string;
  cover: PixelCanvas;
  tone?: PostFrontmatter["category"];
}): ReactElement {
  const accent = TONE[tone];
  const src = `data:image/png;base64,${cover.toPng(SCALE).toString("base64")}`;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#110e22",
      }}
    >
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "100%",
          height: COVER_HEIGHT,
          overflow: "hidden",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori só conhece <img> */}
        <img
          src={src}
          alt=""
          width={160 * SCALE}
          height={64 * SCALE}
          style={{ position: "absolute", left: -5 * SCALE, top: -8 * SCALE }}
        />
      </div>
      <div style={{ display: "flex", width: "100%", height: 8, backgroundColor: accent }} />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          justifyContent: "center",
          padding: "0 56px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: "display",
            fontSize: title.length > 75 ? 45 : title.length > 52 ? 50 : 58,
            lineHeight: 1.15,
            letterSpacing: "-0.015em",
            fontWeight: 600,
            color: "#ecebff",
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 20 }}>
          {eyebrow ? (
            <div
              style={{
                display: "flex",
                padding: "2px 14px",
                marginRight: 20,
                border: `2px solid ${accent}`,
                fontFamily: "label",
                fontSize: 32,
                color: accent,
              }}
            >
              {eyebrow}
            </div>
          ) : null}
          <div style={{ display: "flex", fontFamily: "body", fontSize: 26, color: "#b9b6e0" }}>
            {footer}
          </div>
        </div>
      </div>
    </div>
  );
}

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";
