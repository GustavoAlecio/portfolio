import type { PostFrontmatter } from "@/content/schema";
import { cn } from "@/lib/cn";

/**
 * Capa gerada em código: nenhum arquivo no repo, e o artigo novo já nasce com a
 * dele. Estrelas, prédios e janelas saem de um hash do slug, então a mesma URL
 * tem sempre a mesma capa; a categoria escolhe a cor e o ícone.
 */

type Category = PostFrontmatter["category"];

export const categoryColor: Record<Category, string> = {
  flutter: "var(--color-cyan)",
  arquitetura: "var(--color-magenta)",
  seguranca: "var(--color-rose)",
  infra: "var(--color-yellow)",
  performance: "var(--color-violet)",
  ia: "var(--color-lime)",
};

const ICONS: Record<Category, string[]> = {
  ia: [
    ".X.X.X.X.",
    "XXXXXXXXX",
    ".X.....X.",
    "XX.XXX.XX",
    ".X.X.X.X.",
    "XX.XXX.XX",
    ".X.....X.",
    "XXXXXXXXX",
    ".X.X.X.X.",
  ],
  arquitetura: [
    "...XXX...",
    ".XX...XX.",
    "X.......X",
    ".XX...XX.",
    "X..XXX..X",
    ".XX...XX.",
    "X..XXX..X",
    ".XX...XX.",
    "...XXX...",
  ],
  seguranca: [
    "..XXXXX..",
    ".X.....X.",
    ".X.....X.",
    "XXXXXXXXX",
    "X.......X",
    "X...X...X",
    "X...X...X",
    "X.......X",
    "XXXXXXXXX",
  ],
  infra: [
    "XXXXXXXXX",
    "X.X.....X",
    "XXXXXXXXX",
    "X.X.....X",
    "XXXXXXXXX",
    "X.X.....X",
    "XXXXXXXXX",
  ],
  flutter: [
    ".XXXXXXX.",
    ".X.....X.",
    ".X.....X.",
    ".X.....X.",
    ".X.....X.",
    ".X.....X.",
    ".XXXXXXX.",
    ".XXX.XXX.",
    ".XXXXXXX.",
  ],
  performance: [
    ".....XX",
    "....XX.",
    "...XX..",
    "..XXXXX",
    "....XX.",
    "...XX..",
    "..XX...",
    ".XX....",
  ],
};

const SKY = ["#07060f", "#0b0a1a", "#100d26", "#161032", "#1d1240"];
const W = 160;
const H = 64;
const SCALE = 3;

/** FNV-1a: barato, estável entre servidor e cliente, e sem dependência. */
function hash(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function random(seed: string) {
  let state = hash(seed) || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x100000000;
  };
}

type Px = { x: number; y: number; w: number; h: number; fill: string; o?: number };

function draw(seed: string, category: Category) {
  const next = random(seed);
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const pick = <T,>(items: T[]) => items[Math.floor(next() * items.length)];
  const color = categoryColor[category];
  const px: Px[] = [];

  SKY.forEach((fill, i) => px.push({ x: 0, y: i * 13, w: W, h: 14, fill }));

  for (let i = 0; i < 26; i++) {
    px.push({ x: int(0, W - 1), y: int(0, 33), w: 1, h: 1, fill: "#c7f9ff", o: pick([0.4, 0.7, 1]) });
  }

  for (let x = 0; x < W; ) {
    const w = int(6, 16);
    const h = int(8, 30);
    px.push({ x, y: H - h, w, h, fill: "#0a0814" });
    for (let wy = H - h + 2; wy < H - 2; wy += 3) {
      for (let wx = x + 1; wx < x + w - 1; wx += 2) {
        if (next() < 0.22) {
          px.push({ x: wx, y: wy, w: 1, h: 1, fill: pick([color, color, "#ffe14d", "#7a5cff"]) });
        }
      }
    }
    x += w + int(0, 2);
  }
  px.push({ x: 0, y: H - 1, w: W, h: 1, fill: color });

  const icon = ICONS[category];
  const ix = 112 - Math.floor((icon[0].length * SCALE) / 2) + int(-10, 10);
  const iy = 10;
  icon.forEach((row, r) =>
    [...row].forEach((cell, c) => {
      if (cell !== "X") return;
      const x = ix + c * SCALE;
      const y = iy + r * SCALE;
      // sombra deslocada 1 px: separa o ícone dos prédios sem contorno
      px.push({ x: x + 1, y: y + 1, w: SCALE, h: SCALE, fill: "#07060f" });
      px.push({ x, y, w: SCALE, h: SCALE, fill: color });
    }),
  );

  return px;
}

export function PixelCover({
  seed,
  category,
  className,
}: {
  seed: string;
  category: Category;
  className?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
      aria-hidden
      className={cn("block h-full w-full", className)}
    >
      {draw(seed, category).map((p, i) => (
        <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} fill={p.fill} opacity={p.o} />
      ))}
    </svg>
  );
}
