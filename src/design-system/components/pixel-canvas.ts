import { deflateSync } from "node:zlib";

/**
 * Grade de pixels em memória. As cenas pintam nela como numa tela, uma camada
 * por cima da outra, e o resultado sai como PNG com paleta. Em SVG, o pontilhado
 * dos degradês custa uns 50 KB por capa; em PNG, cerca de 2 KB.
 */

export const W = 160;
export const H = 64;

export type Palette = Record<string, string>;

/** Bayer 4x4: o degradê em pontilhado que pixel art usa no lugar de alfa. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const threshold = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

/** Fonte 3x5, só com os glifos que as cenas usam. */
const GLYPHS: Record<string, string> = {
  "0": "XXXX.XX.XX.XXXX",
  "1": ".X.XX..X..X.XXX",
  "2": "XXX..XXXXX..XXX",
  "4": "X.XX.XXXX..X..X",
  "7": "XXX..X..X.X..X.",
  "9": "XXXX.XXXX..XXXX",
  ":": "....X.....X....",
  "?": "XXX..X.XX....X.",
  $: "XXXX..XXX..XXXX",
  D: "XX.X.XX.XX.XXX.",
  E: "XXXX..XX.X..XXX",
  F: "XXXX..XX.X..X..",
  H: "X.XX.XXXXX.XX.X",
  I: "XXX.X..X..X.XXX",
  O: "XXXX.XX.XX.XXXX",
  R: "XX.X.XXX.X.XX.X",
  V: "X.XX.XX.XX.X.X.",
};

export class PixelCanvas {
  private readonly px: string[] = new Array(W * H).fill("#07060f");

  get(x: number, y: number) {
    return this.px[y * W + x];
  }

  set(x: number, y: number, fill: string) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < H) this.px[y * W + x] = fill;
  }

  rect(x: number, y: number, w: number, h: number, fill: string) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, fill);
  }

  /** Retângulo com os cantos comidos em 1 px. */
  round(x: number, y: number, w: number, h: number, fill: string) {
    this.rect(x + 1, y, w - 2, h, fill);
    this.rect(x, y + 1, w, h - 2, fill);
  }

  /** Segmento com espessura e pontas retas: cabo, viga, braço. */
  line(x0: number, y0: number, x1: number, y1: number, fill: string, width = 1) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (width === 1) {
      const steps = Math.max(Math.abs(dx), Math.abs(dy));
      for (let i = 0; i <= steps; i++) this.set(x0 + (dx * i) / steps, y0 + (dy * i) / steps, fill);
      return;
    }
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const along = ((x - x0) * dx + (y - y0) * dy) / len;
        const across = Math.abs((x - x0) * dy - (y - y0) * dx) / len;
        if (along >= 0 && along <= len && across <= width / 2) this.set(x, y, fill);
      }
    }
  }

  disc(cx: number, cy: number, r: number, fill: string) {
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y <= r * r + r * 0.6) this.set(cx + x, cy + y, fill);
      }
    }
  }

  /** Céu ou parede: degradê vertical pontilhado entre as cores. */
  gradient(stops: string[], y0 = 0, y1 = H) {
    for (let y = y0; y < y1; y++) {
      const at = ((y - y0) / (y1 - y0)) * (stops.length - 1);
      const i = Math.floor(at);
      for (let x = 0; x < W; x++) {
        this.set(x, y, at - i > threshold(x, y) ? stops[i + 1] : stops[i]);
      }
    }
  }

  /** Luz: pontilhado que rareia com a distância do centro. */
  glow(cx: number, cy: number, r: number, fill: string, strength = 0.6) {
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        const d = Math.hypot(x - cx, y - cy) / r;
        if (d < 1 && (1 - d) * strength > threshold(x, y)) this.set(x, y, fill);
      }
    }
  }

  /** Desenho em texto: cada letra é uma cor da paleta, ponto é transparente. */
  sprite(x: number, y: number, rows: string[], palette: Palette) {
    rows.forEach((row, j) =>
      [...row].forEach((cell, i) => {
        if (palette[cell]) this.set(x + i, y + j, palette[cell]);
      }),
    );
  }

  text(x: number, y: number, value: string, fill: string, scale = 1) {
    [...value].forEach((char, n) => {
      [...(GLYPHS[char] ?? "")].forEach((cell, i) => {
        if (cell !== "X") return;
        const cx = x + (n * 4 + (i % 3)) * scale;
        this.rect(cx, y + Math.floor(i / 3) * scale, scale, scale, fill);
      });
    });
  }

  /** Falha de imagem: desloca uma faixa de linhas para o lado. */
  shift(x: number, y: number, w: number, h: number, by: number) {
    for (let j = y; j < y + h; j++) {
      const row = Array.from({ length: w }, (_, i) => this.get(x + i, j));
      row.forEach((_, i) => this.set(x + i, j, row[(i - by + w) % w]));
    }
  }

  /**
   * PNG de 8 bits com paleta. O navegador amplia sozinho com `pixelated`; quem
   * não sabe fazer isso, como a imagem de compartilhamento, pede já ampliado.
   */
  toPng(scale = 1) {
    const width = W * scale;
    const height = H * scale;
    const colors = [...new Set(this.px)];
    if (colors.length > 256) throw new Error("capa com mais de 256 cores não cabe na paleta");
    const index = new Map(colors.map((color, i) => [color, i]));

    const header = Buffer.alloc(13);
    header.writeUInt32BE(width, 0);
    header.writeUInt32BE(height, 4);
    header.set([8, 3, 0, 0, 0], 8);

    // cada linha começa com o byte do filtro: 0, sem filtro
    const rows = Buffer.alloc((width + 1) * height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const color = this.get(Math.floor(x / scale), Math.floor(y / scale));
        rows[y * (width + 1) + 1 + x] = index.get(color)!;
      }
    }

    return Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk("IHDR", header),
      chunk("PLTE", Buffer.from(colors.map((color) => color.slice(1)).join(""), "hex")),
      chunk("IDAT", deflateSync(rows, { level: 9 })),
      chunk("IEND", Buffer.alloc(0)),
    ]);
  }
}

function crc32(bytes: Buffer) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer) {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}
