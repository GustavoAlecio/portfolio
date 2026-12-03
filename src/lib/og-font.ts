/**
 * O Satori não lê woff2, e um título em chinês precisaria da Noto Sans SC
 * inteira — vários megabytes numa função que gera imagem.
 *
 * A API do Google Fonts aceita `text=`: ela devolve um subset com exatamente
 * os caracteres pedidos, o que resolve latino e CJK pelo mesmo caminho e mantém
 * a fonte em alguns kilobytes. Sem User-Agent de navegador o Google responde
 * TrueType, que é o que o Satori consome; o `format()` às vezes nem vem no CSS,
 * então a regex não depende dele.
 */
async function loadGoogleFont(
  family: string,
  weight: number,
  text: string,
): Promise<ArrayBuffer | null> {
  const url =
    `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}` +
    `:wght@${weight}&text=${encodeURIComponent(text)}`;

  try {
    const css = await fetch(url).then((r) => r.text());
    const src = /src:\s*url\(([^)]+)\)/.exec(css);
    if (!src?.[1]) return null;

    return await fetch(src[1]).then((r) => r.arrayBuffer());
  } catch {
    // imagem com fonte padrão é melhor que rota quebrada
    return null;
  }
}

/** Papéis tipográficos do template; o Satori casa `fontFamily` pelo nome registrado. */
export type OgRole = "display" | "label" | "body";

/** As mesmas faces do site: CJK precisa de família própria ou sai tudo em tofu. */
const FACES: Record<"latin" | "cjk", Record<OgRole, [string, number]>> = {
  latin: {
    display: ["Bricolage Grotesque", 700],
    label: ["JetBrains Mono", 500],
    body: ["Inter", 400],
  },
  cjk: {
    display: ["Noto Sans SC", 700],
    label: ["Noto Sans SC", 500],
    body: ["Noto Sans SC", 400],
  },
};

export function isCjk(locale: string) {
  return locale.startsWith("zh");
}

export async function loadOgFonts(locale: string, text: Record<OgRole, string>) {
  const faces = FACES[isCjk(locale) ? "cjk" : "latin"];
  const roles = Object.keys(faces) as OgRole[];

  const fonts = await Promise.all(
    roles.map(async (role) => {
      // sem `text=` o Google devolve a família inteira
      if (!text[role]) return null;
      const [family, weight] = faces[role];
      const data = await loadGoogleFont(family, weight, text[role]);
      return data
        ? { name: role, data, style: "normal" as const, weight: weight as 400 | 500 | 700 }
        : null;
    }),
  );
  return fonts.filter((f) => f !== null);
}
