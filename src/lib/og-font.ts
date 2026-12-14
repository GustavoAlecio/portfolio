/**
 * O Satori não lê woff2. A API do Google Fonts aceita `text=`: ela devolve um
 * subset com exatamente os caracteres pedidos e mantém a fonte em alguns
 * kilobytes. Sem User-Agent de navegador o Google responde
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

/** As mesmas faces do site. */
const FACES: Record<OgRole, [string, number]> = {
  display: ["Bricolage Grotesque", 700],
  label: ["JetBrains Mono", 500],
  body: ["Inter", 400],
};

export async function loadOgFonts(text: Record<OgRole, string>) {
  const roles = Object.keys(FACES) as OgRole[];

  const fonts = await Promise.all(
    roles.map(async (role) => {
      // sem `text=` o Google devolve a família inteira
      if (!text[role]) return null;
      const [family, weight] = FACES[role];
      const data = await loadGoogleFont(family, weight, text[role]);
      return data
        ? { name: role, data, style: "normal" as const, weight: weight as 400 | 500 | 700 }
        : null;
    }),
  );
  return fonts.filter((f) => f !== null);
}
