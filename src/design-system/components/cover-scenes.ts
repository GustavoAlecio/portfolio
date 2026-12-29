import type { PostFrontmatter } from "@/content/schema";
import { H, PixelCanvas, W } from "./pixel-canvas";

/**
 * Uma cena por artigo, desenhada a partir do que o texto conta. Artigo sem cena
 * própria usa a da categoria, então nenhum nasce sem capa.
 *
 * A página do artigo corta a capa em cima e embaixo: o que importa fica entre
 * as linhas 8 e 56.
 */

type Scene = (c: PixelCanvas) => void;

const INK = "#07060f";
const WHITE = "#ecebff";
const CYAN = "#3cf2ff";
const MAGENTA = "#ff3fa4";
const YELLOW = "#ffe14d";
const ROSE = "#ff5470";
const VIOLET = "#9b85ff";
const LIME = "#9dff6b";

const CHECK = ["......X", ".....XX", "X...XX.", "XX.XX..", ".XXX...", "..X...."];
const WORKER = [".yyy.", "yyyyy", ".sss.", ".sks.", "ooooo", "ooooo", ".ooo.", ".b.b.", ".b.b."];
const WORKER_COLORS = { y: YELLOW, s: "#f2b48c", k: INK, o: "#ff8a3c", b: "#1b2a4a" };

/** Posições fixas: a mesma URL tem sempre a mesma capa. */
function stars(c: PixelCanvas, count: number, bottom: number) {
  for (let i = 1; i <= count; i++) {
    c.set((i * 47 + i * i * 13) % W, (i * 29 + i * i * 7) % bottom, i % 3 ? "#8f8ab8" : WHITE);
  }
}

function phone(c: PixelCanvas, x: number, y: number, w: number, h: number, frame: string, screen: string) {
  c.round(x - 1, y - 1, w + 2, h + 2, INK);
  c.round(x, y, w, h, frame);
  c.rect(x + 2, y + 2, w - 4, h - 4, screen);
}

/** A tela de bloqueio em obra: o guindaste encaixa a Live Activity. */
const construction: Scene = (c) => {
  c.gradient(["#06122b", "#0a2b4a", "#12566e", "#2b93a0", "#8fe0d0"]);
  stars(c, 22, 22);
  // cidade ao longe, só para dar escala
  [[0, 12], [11, 18], [22, 9], [54, 14], [66, 21], [76, 11], [134, 15], [146, 23], [155, 12]].forEach(
    ([x, h]) => c.rect(x, 56 - h, 10, h, "#0f4a62"),
  );

  // o prédio é o aparelho
  phone(c, 86, 17, 36, 44, "#1b2a4a", "#0a1430");
  c.rect(86, 18, 1, 40, CYAN);
  c.round(98, 20, 12, 3, INK);
  for (let x = 91; x < 117; x += 4) {
    c.rect(x, 45, 2, 1, CYAN);
    c.rect(x, 54, 2, 1, CYAN);
  }
  for (let y = 46; y < 54; y += 3) {
    c.rect(90, y, 1, 2, CYAN);
    c.rect(117, y, 1, 2, CYAN);
  }

  // andaime
  c.rect(126, 22, 1, 36, "#ffb84d");
  c.rect(136, 22, 1, 36, "#ffb84d");
  for (let y = 24; y < 56; y += 10) {
    c.line(127, y + 9, 135, y + 1, "#a8642a");
    c.rect(124, y, 15, 1, "#ffb84d");
  }
  c.sprite(129, 25, WORKER, WORKER_COLORS);

  // guindaste
  c.rect(40, 10, 1, 48, YELLOW);
  c.rect(46, 10, 1, 48, YELLOW);
  for (let y = 14; y < 56; y += 6) c.line(41, y + 5, 45, y, "#c98f1f");
  c.rect(20, 10, 96, 1, YELLOW);
  c.rect(20, 14, 96, 1, YELLOW);
  for (let x = 21; x < 114; x += 6) c.line(x, 13, x + 3, 11, "#c98f1f");
  c.rect(18, 11, 9, 9, "#3a4a6e");
  c.rect(18, 11, 9, 1, "#6f83ad");
  c.line(43, 4, 24, 10, "#c98f1f");
  c.line(43, 4, 90, 10, "#c98f1f");
  c.rect(42, 4, 3, 6, YELLOW);
  c.rect(47, 15, 8, 8, "#ff8a3c");
  c.rect(49, 17, 5, 3, "#bff8ff");

  // a carga
  c.rect(104, 15, 1, 10, INK);
  c.line(104, 24, 84, 31, INK);
  c.line(104, 24, 124, 31, INK);
  c.round(80, 30, 49, 14, INK);
  c.round(81, 31, 47, 12, "#12305c");
  c.rect(82, 31, 45, 1, CYAN);
  c.round(84, 34, 7, 6, CYAN);
  c.rect(87, 35, 1, 4, INK);
  c.rect(86, 37, 3, 1, INK);
  c.text(94, 34, "$ 420", WHITE);
  c.rect(94, 40, 30, 1, "#3b5f94");
  c.rect(94, 40, 19, 1, LIME);

  // chão
  c.rect(0, 57, W, 7, "#07202e");
  c.rect(0, 57, W, 1, CYAN);
  c.sprite(62, 48, WORKER, WORKER_COLORS);
  c.line(67, 52, 69, 50, "#f2b48c");
  c.rect(14, 51, 14, 6, "#a8642a");
  c.rect(14, 51, 14, 1, "#ffb84d");
  c.rect(17, 46, 9, 5, "#7a4420");
  c.rect(17, 46, 9, 1, "#ffb84d");
};

/** O martelo do leilão bate e a Live Activity congela no meio da contagem. */
const brokenAuction: Scene = (c) => {
  c.gradient(["#0b0726", "#1a0f4a", "#33197a", "#5a2a9c"]);
  // holofotes
  for (let y = 0; y < 52; y++) {
    for (let x = 0; x < W; x++) {
      const a = Math.abs(x - (20 + y * 0.9)) < 3 + y * 0.32;
      const b = Math.abs(x - (138 - y * 0.8)) < 3 + y * 0.32;
      if ((a || b) && (x + y) % 2 === 0) c.set(x, y, "#4a35a8");
    }
  }
  // plateia
  for (let i = 0; i < 15; i++) {
    const x = 4 + i * 11;
    const y = 54 + ((i * 7) % 3);
    c.disc(x, y, 3, "#150a33");
    c.rect(x - 5, y + 4, 11, 10, "#150a33");
  }
  [[26, 43], [136, 45]].forEach(([x, y]) => {
    c.rect(x + 3, y + 6, 1, 9, "#150a33");
    c.round(x, y, 8, 7, YELLOW);
    c.rect(x + 2, y + 2, 4, 1, "#a8642a");
    c.rect(x + 2, y + 4, 4, 1, "#a8642a");
  });

  phone(c, 14, 15, 88, 34, "#26356b", "#071a33");
  c.rect(15, 15, 86, 1, "#6f83ad");
  c.round(17, 26, 3, 12, INK);
  c.rect(24, 19, 8, 5, ROSE);
  c.rect(35, 21, 22, 1, "#3b6a94");
  c.text(23, 27, "00:07", CYAN, 3);
  c.rect(24, 45, 66, 1, "#1f4a70");
  c.rect(24, 45, 52, 1, ROSE);
  // a imagem falha numa faixa
  c.shift(21, 38, 76, 2, 3);
  for (let y = 38; y < 40; y++) {
    for (let x = 21; x < 97; x++) if (c.get(x, y) === CYAN) c.set(x, y, MAGENTA);
  }
  // trinca a partir do impacto
  const crack = [[97, 22, 88, 25], [88, 25, 83, 22], [88, 25, 85, 33], [85, 33, 82, 36], [85, 33, 88, 42], [97, 24, 93, 34], [93, 34, 96, 44]];
  crack.forEach(([a, b, d, e]) => c.line(a, b, d, e, WHITE));

  // martelo
  c.line(114, 19, 152, 47, INK, 7);
  c.line(114, 19, 151, 46, "#c9793a", 5);
  c.line(115, 18, 151, 44, "#ffb066", 1);
  c.line(101, 34, 122, 5, INK, 19);
  c.line(102, 33, 121, 6, "#8f4a22", 17);
  c.line(98, 28, 116, 3, "#c9793a", 6);
  c.line(104, 30, 107, 26, YELLOW, 17);
  c.line(116, 13, 119, 9, YELLOW, 17);

  // faíscas
  [[93, 14, 88, 9], [99, 13, 97, 7], [90, 19, 83, 17], [105, 42, 108, 47], [111, 40, 117, 44]].forEach(
    ([a, b, d, e]) => c.line(a, b, d, e, YELLOW),
  );
  [[82, 11], [92, 5], [113, 49], [121, 47], [79, 14]].forEach(([x, y]) => c.rect(x, y, 2, 2, WHITE));
};

/** A encomenda cai sem saber que idioma cada aparelho fala. */
const parachute: Scene = (c) => {
  c.gradient(["#1c0b45", "#4b1470", "#9b1f7c", "#ff4f8f", "#ffb07a"]);
  stars(c, 24, 20);
  c.disc(80, 38, 23, "#ffd27a");
  c.disc(80, 36, 20, "#ffe9a8");
  for (let i = 0; i < 4; i++) c.rect(56, 46 + i * 4, 49, 1 + (i >> 1), "#ff6f8d");
  // nuvens
  [[4, 30, 24], [12, 27, 11], [128, 22, 26], [136, 19, 12], [118, 41, 18], [30, 44, 16]].forEach(
    ([x, y, w]) => {
      c.rect(x, y, w, 3, "#ffc2d6");
      c.rect(x + 2, y + 3, w - 5, 1, "#d65a9c");
    },
  );
  // morros
  for (let x = 0; x < W; x++) {
    const far = Math.round(50 + 4 * Math.sin(x / 13) + 2 * Math.sin(x / 5));
    c.rect(x, far, 1, H - far, "#5a1668");
    const near = Math.round(57 + 2 * Math.sin(x / 17 + 2));
    c.rect(x, near, 1, H - near, "#210a3d");
  }

  // paraquedas
  for (let y = -15; y <= 0; y++) {
    for (let x = -21; x <= 21; x++) {
      if ((x / 21) ** 2 + (y / 15) ** 2 > 1) continue;
      if (y > -3 && Math.abs(((x + 21) % 14) - 7) < 3 + y) continue;
      const curve = Math.sqrt(1 - (y / 15.5) ** 2) * 21;
      const gore = Math.floor(((x / curve + 1) / 2) * 5);
      c.set(80 + x, 23 + y, gore % 2 ? WHITE : gore === 4 ? "#b8186e" : MAGENTA);
    }
  }
  [-20, -8, 8, 20].forEach((x) => c.line(80 + x, 23, 80 + Math.sign(x) * 6, 36, INK));
  c.rect(70, 35, 21, 17, INK);
  c.rect(71, 36, 19, 15, "#d98a4a");
  c.rect(71, 36, 19, 3, "#ffb878");
  c.rect(86, 39, 4, 12, "#a85f2c");
  c.sprite(76, 39, ["....X....", "..XXXXX..", ".XXXXXXX.", ".XXXXXXX.", ".XXXXXXX.", "XXXXXXXXX", "...XXX..."], { X: INK });
  c.sprite(77, 40, ["...X...", ".XXXXX.", ".XXXXX.", ".XXXXX."], { X: YELLOW });

  // aparelhos esperando, cada um no seu idioma
  phone(c, 24, 38, 16, 25, "#ecebff", "#2a1258");
  c.rect(29, 46, 2, 3, CYAN);
  c.rect(34, 46, 2, 3, CYAN);
  c.rect(30, 52, 5, 1, CYAN);
  phone(c, 120, 38, 16, 25, "#3a2f6e", "#2a1258");
  c.rect(125, 46, 2, 3, LIME);
  c.rect(130, 46, 2, 3, LIME);
  c.rect(126, 52, 5, 1, LIME);
  const bubble = (x: number, tail: number, value: string) => {
    c.round(x - 1, 19, 23, 16, INK);
    c.round(x, 20, 21, 14, WHITE);
    c.rect(tail - 1, 34, 5, 1, INK);
    c.rect(tail, 33, 3, 3, WHITE);
    c.text(x + 4, 22, value, "#5a1668", 2);
  };
  bubble(20, 31, "OI");
  bubble(118, 126, "HI");
};

/** O robô pede; quem tem a chave é o outro lado do vidro. */
const vault: Scene = (c) => {
  c.gradient(["#06141a", "#0a2a2c", "#0f4038"]);
  for (let x = 0; x < 72; x += 12) c.rect(x, 0, 1, 54, "#0c3431");
  c.rect(0, 17, 72, 1, "#0c3431");
  c.glow(34, 32, 30, "#1d6a4c", 0.7);

  // sala dos dados
  c.rect(86, 0, 74, 55, "#15102e");
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 5; row++) {
      const x = 101 + col * 15;
      const y = 3 + row * 11;
      c.rect(x, y, 14, 10, "#2e2560");
      c.rect(x, y, 14, 1, "#52459c");
      c.rect(x + 13, y, 1, 10, "#1f1846");
      c.rect(x + 5, y + 6, 4, 1, "#0d0b1a");
      c.rect(x + 4, y + 3, 6, 1, "#7a6ccf");
      c.set(x + 11, y + 6, ROSE);
    }
  }
  // só a gaveta do dono abre
  c.glow(118, 32, 26, "#4f8a3f", 0.75);
  c.rect(112, 24, 18, 14, INK);
  c.rect(113, 25, 16, 12, "#4f9a3a");
  c.rect(113, 25, 16, 1, "#d8ffc2");
  c.rect(115, 21, 5, 5, WHITE);
  c.rect(121, 19, 5, 7, "#d8ffc2");
  c.rect(122, 21, 3, 1, "#4f9a3a");
  c.rect(122, 23, 3, 1, "#4f9a3a");
  c.rect(113, 26, 16, 11, LIME);
  c.rect(118, 32, 6, 2, "#2b5a22");
  c.rect(117, 28, 8, 1, "#2b5a22");

  // parede com guichê
  c.rect(70, 0, 18, 56, INK);
  c.rect(71, 0, 16, 56, "#3d4a63");
  c.rect(71, 0, 2, 56, "#7487a8");
  c.rect(85, 0, 2, 56, "#252f45");
  for (let y = 6; y < 56; y += 12) {
    c.rect(73, y, 12, 1, "#252f45");
    c.set(75, y + 3, "#7487a8");
    c.set(82, y + 3, "#7487a8");
  }
  c.rect(71, 33, 16, 8, INK);
  c.rect(71, 41, 16, 1, LIME);
  // o pedido passa, a identidade não
  c.rect(72, 35, 9, 6, WHITE);
  c.rect(74, 37, 5, 1, "#8f8ab8");
  c.rect(74, 39, 3, 1, "#8f8ab8");

  // a chave, do lado de lá
  c.rect(92, 10, 1, 4, "#7487a8");
  c.sprite(89, 13, [".XXXX.", "XX..XX", "X....X", "XX..XX", ".XXXX.", "..XX..", "..XX..", "..XX..", "..XXX.", "..XX..", "..XXXX", "..XX.."], { X: YELLOW });

  // robô
  c.rect(34, 8, 2, 6, "#7f93b5");
  c.rect(33, 6, 4, 3, ROSE);
  c.round(21, 13, 28, 19, INK);
  c.round(22, 14, 26, 17, "#a9bbd6");
  c.rect(23, 14, 24, 2, "#e4eeff");
  c.rect(44, 17, 4, 13, "#7f93b5");
  c.round(25, 18, 19, 9, INK);
  c.rect(29, 20, 4, 5, LIME);
  c.rect(37, 20, 4, 5, LIME);
  c.rect(31, 20, 2, 2, WHITE);
  c.rect(39, 20, 2, 2, WHITE);
  c.rect(30, 31, 9, 3, "#4a5a78");
  c.round(20, 33, 29, 19, INK);
  c.round(21, 34, 27, 17, "#8ba0c4");
  c.rect(43, 36, 5, 14, "#667a9e");
  c.rect(26, 38, 13, 8, "#2c3a57");
  c.rect(28, 40, 2, 2, ROSE);
  c.rect(32, 40, 2, 2, YELLOW);
  c.rect(36, 40, 2, 2, LIME);
  c.rect(28, 44, 9, 1, "#667a9e");
  c.rect(15, 36, 5, 13, INK);
  c.rect(16, 37, 4, 11, "#667a9e");
  c.rect(47, 36, 21, 6, INK);
  c.rect(47, 37, 20, 4, "#a9bbd6");
  c.rect(47, 40, 20, 1, "#667a9e");
  c.rect(65, 35, 7, 3, "#667a9e");
  c.rect(65, 40, 7, 3, "#667a9e");
  c.rect(25, 51, 7, 5, "#4a5a78");
  c.rect(37, 51, 7, 5, "#4a5a78");

  c.rect(0, 55, W, 9, "#0a0f1c");
  c.rect(0, 55, 70, 1, "#2c7a56");
  c.rect(88, 55, 72, 1, "#52459c");
};

/** O chão da fábrica é o mesmo nas duas partes do Fluxo Smart. */
function factory(c: PixelCanvas, wall: string[], pane: string, frame: string) {
  c.gradient(wall);
  for (let x = 6; x < W; x += 38) {
    c.rect(x, 5, 28, 22, frame);
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 3; j++) c.rect(x + 1 + i * 7, 6 + j * 7, 6, 6, pane);
    }
    c.line(x + 3, 24, x + 16, 7, frame);
  }
}

function belt(c: PixelCanvas, x0: number, x1: number, accent: string) {
  c.rect(x0, 47, x1 - x0, 9, INK);
  c.rect(x0, 47, x1 - x0, 1, accent);
  c.rect(x0, 48, x1 - x0, 2, "#3a4560");
  for (let x = x0 + 4; x < x1 - 2; x += 9) {
    c.disc(x, 53, 2, "#6f7fa3");
    c.set(x, 53, INK);
  }
  for (let x = x0 + 10; x < x1; x += 32) c.rect(x, 56, 4, 8, "#232b40");
}

function sheets(c: PixelCanvas, x: number, bottom: number, count: number) {
  for (let i = 0; i < count; i++) {
    const dx = [0, 1, -1, 0, 2, -1][i % 6];
    c.rect(x + dx, bottom - 3 * i - 3, 17, 3, i % 2 ? "#c9c4ec" : WHITE);
    c.rect(x + dx, bottom - 3 * i - 1, 17, 1, "#7d77ad");
  }
}

function crate(c: PixelCanvas, x: number, y: number, mark: string) {
  c.rect(x, y, 15, 14, INK);
  c.rect(x + 1, y + 1, 13, 12, "#1d3a2c");
  c.rect(x + 1, y + 1, 13, 1, mark);
  c.sprite(x + 4, y + 4, CHECK, { X: mark });
}

function machine(c: PixelCanvas, body: string, light: string, dark: string) {
  c.rect(58, 14, 46, 34, INK);
  c.rect(59, 15, 44, 32, body);
  c.rect(59, 15, 44, 2, light);
  c.rect(97, 17, 6, 30, dark);
  c.rect(52, 28, 7, 20, INK);
  c.rect(53, 29, 6, 18, dark);
  c.rect(103, 28, 7, 20, INK);
  c.rect(103, 29, 6, 18, dark);
  c.rect(64, 19, 30, 14, INK);
}

/** Entra pilha de texto, sai entrega conferida. */
const assembly: Scene = (c) => {
  factory(c, ["#0a1c22", "#0f3230", "#17503d"], "#2f8f6a", "#0b2a26");
  c.glow(80, 30, 40, "#37a06a", 0.5);
  c.rect(0, 60, W, 4, "#081512");
  belt(c, 0, W, LIME);
  sheets(c, 5, 47, 11);
  sheets(c, 30, 47, 6);

  // chaminé e vapor
  c.rect(88, 5, 8, 10, INK);
  c.rect(89, 6, 6, 9, "#667a9e");
  [[95, 5, 3], [101, 2, 4], [108, 4, 3]].forEach(([x, y, r]) => c.disc(x, y, r, "#cfe8e0"));
  machine(c, "#8ba0c4", "#e4eeff", "#5a6d92");
  // código na tela
  [[0, 9, CYAN], [2, 14, LIME], [4, 8, MAGENTA], [2, 11, LIME], [0, 5, CYAN]].forEach(([x, w, fill], i) =>
    c.rect(67 + Number(x), 21 + i * 2, Number(w), 1, String(fill)),
  );
  c.sprite(84, 23, CHECK, { X: LIME });
  // engrenagem
  c.disc(72, 40, 5, "#3a4a6e");
  [[71, 33], [71, 45], [65, 39], [77, 39]].forEach(([x, y]) => c.rect(x, y, 3, 3, "#3a4a6e"));
  c.disc(72, 40, 2, YELLOW);
  c.rect(84, 37, 3, 3, LIME);
  c.rect(89, 37, 3, 3, YELLOW);
  c.rect(84, 42, 8, 2, "#3a4a6e");

  crate(c, 114, 33, LIME);
  crate(c, 134, 33, LIME);
  crate(c, 153, 33, LIME);
  // braço
  c.rect(140, 0, 3, 14, "#ffb84d");
  c.line(141, 13, 128, 22, "#ffb84d", 3);
  c.disc(141, 13, 3, "#a8642a");
  c.rect(121, 21, 9, 3, "#667a9e");
  c.rect(120, 23, 2, 6, "#667a9e");
  c.rect(128, 23, 2, 6, "#667a9e");
  c.rect(122, 25, 1, 1, LIME);
};

/** A mesma fábrica, aprovando com a esteira partida. */
const meltdown: Scene = (c) => {
  factory(c, ["#1c0713", "#43101f", "#7a1c2a"], "#a8323a", "#2b0a16");
  // giroflex varrendo a parede
  for (let y = 0; y < 47; y++) {
    for (let x = 0; x < W; x++) {
      const d = Math.abs(x - 81);
      if (d > 4 && Math.abs(y - 9) < d * 0.24 && (x + y) % 2 === 0) c.set(x, y, "#ff7a5c");
    }
  }
  c.rect(0, 60, W, 4, "#14060d");
  belt(c, 0, 114, ROSE);
  sheets(c, 5, 47, 5);
  crate(c, 33, 33, LIME);

  c.rect(74, 11, 15, 4, INK);
  c.round(76, 4, 11, 9, INK);
  c.round(77, 5, 9, 8, ROSE);
  c.rect(79, 6, 2, 4, WHITE);
  machine(c, "#8a7f9e", "#d6cbe6", "#564b6e");
  c.rect(62, 19, 35, 14, INK);
  c.text(64, 23, "VERIFIED", LIME);
  c.rect(64, 29, 31, 1, "#2f5a2a");
  c.line(102, 16, 98, 22, INK);
  c.line(98, 22, 102, 28, INK);
  c.line(102, 28, 97, 35, INK);
  c.line(97, 35, 101, 42, INK);
  // engrenagem fora do eixo
  c.disc(70, 40, 5, "#3a2f4e");
  c.disc(70, 40, 2, INK);
  c.rect(82, 37, 3, 3, ROSE);
  c.rect(87, 37, 3, 3, ROSE);
  c.rect(80, 42, 13, 3, INK);

  // fumaça
  [[106, 24, 4], [111, 18, 5], [118, 12, 5], [127, 8, 6], [138, 6, 5]].forEach(([x, y, r]) => {
    c.disc(x, y, r, "#4a3a52");
    c.disc(x - 1, y - 1, r - 2, "#6e5a78");
  });

  // a ponta partida e o que cai dela
  c.line(113, 49, 122, 56, INK, 6);
  c.line(113, 48, 123, 55, ROSE, 1);
  crate(c, 111, 33, LIME);
  c.rect(134, 42, 17, 15, INK);
  c.rect(135, 43, 15, 13, "#1d3a2c");
  c.rect(137, 45, 11, 9, INK);
  c.sprite(139, 46, ["X.....X", ".X...X.", "..X.X..", "...X...", "..X.X..", ".X...X.", "X.....X"], { X: ROSE });
  c.line(134, 42, 130, 36, LIME, 2);
  c.line(150, 42, 156, 38, LIME, 2);
  // faíscas
  [[120, 46, 126, 43], [119, 49, 126, 49], [104, 24, 100, 20]].forEach(([a, b, d, e]) =>
    c.line(a, b, d, e, YELLOW),
  );
  [[128, 41], [127, 51], [102, 17]].forEach(([x, y]) => c.rect(x, y, 2, 2, WHITE));
};

/** O aparelho é a torre; a névoa na frente é a ofuscação. */
const castle: Scene = (c) => {
  c.gradient(["#12071f", "#2e0b33", "#651542", "#c9304f"]);
  stars(c, 30, 30);
  c.disc(145, 20, 9, "#ffd9c2");
  c.disc(142, 18, 1, "#e0a898");
  c.disc(148, 23, 2, "#e0a898");
  c.set(147, 15, "#e0a898");
  c.glow(80, 24, 34, "#ff5470", 0.55);

  const wall = (x: number, y: number, w: number, fill: string, light: string, joint: string) => {
    c.rect(x, y, w, H - y, fill);
    for (let i = x; i < x + w; i += 6) c.rect(i, y - 3, 3, 3, fill);
    for (let i = x; i < x + w; i += 6) c.rect(i, y - 3, 3, 1, light);
    c.rect(x, y, w, 1, light);
    for (let j = y + 4; j < H; j += 4) {
      for (let i = x + ((j >> 2) % 2) * 4 + 2; i < x + w - 3; i += 9) c.rect(i, j, 4, 1, joint);
    }
  };
  const tower = (x: number, y: number, w: number, fill: string, light: string, joint: string) => {
    wall(x - 1, y, w + 2, fill, light, joint);
    c.rect(x + w, y, 1, H - y, joint);
    c.rect(x + (w >> 1) - 1, y + 6, 2, 5, YELLOW);
  };

  // torre central
  phone(c, 67, 9, 27, 46, "#ecebff", "#3a0f3a");
  c.round(76, 12, 9, 2, INK);
  c.sprite(73, 17, [
    "...XXXXXXX...",
    "..XXXXXXXXX..",
    "..XX.....XX..",
    "..XX.....XX..",
    "..XX.....XX..",
    "XXXXXXXXXXXXX",
    "XXXXXXXXXXXXX",
    "XXXXX...XXXXX",
    "XXXXX...XXXXX",
    "XXXXXX.XXXXXX",
    "XXXXXX.XXXXXX",
    "XXXXXXXXXXXXX",
    "XXXXXXXXXXXXX",
  ], { X: ROSE });

  // segunda muralha
  wall(38, 37, 85, "#6e2a5c", "#c25a8f", "#4f1c48");
  tower(34, 27, 13, "#6e2a5c", "#c25a8f", "#4f1c48");
  tower(114, 27, 13, "#6e2a5c", "#c25a8f", "#4f1c48");
  [[40, 14], [120, 14]].forEach(([x, y]) => {
    c.rect(x, y, 1, 10, INK);
    c.rect(x + 1, y, 8, 5, ROSE);
    c.rect(x + 7, y + 2, 2, 1, "#651542");
  });
  // primeira muralha
  wall(8, 47, 145, "#3a1748", "#8a3f86", "#280e36");
  tower(8, 38, 15, "#3a1748", "#8a3f86", "#280e36");
  tower(138, 38, 15, "#3a1748", "#8a3f86", "#280e36");
  c.round(72, 48, 17, 20, INK);
  for (let x = 74; x < 88; x += 3) c.rect(x, 49, 1, 15, "#8a3f86");
  c.rect(73, 53, 15, 1, "#8a3f86");

  // névoa
  for (let y = 50; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const crest = 57 + 3 * Math.sin(x / 11) + 1.5 * Math.sin(x / 4.3);
      if (y > crest + 2 || (y > crest - 1 && (x + y) % 2 === 0)) c.set(x, y, y > crest + 4 ? "#e9b9d0" : "#b77aa6");
    }
  }
};

/** O trem do release só anda se o portão liberar. */
const railGate: Scene = (c) => {
  c.gradient(["#1d1042", "#4a1d5c", "#a33f55", "#f08a3e", "#ffd766"], 0, 50);
  stars(c, 18, 16);
  c.disc(96, 38, 13, "#fff0a8");
  for (let x = 0; x < W; x++) {
    const y = Math.round(40 + 5 * Math.sin(x / 15 + 1) + 3 * Math.sin(x / 6));
    c.rect(x, y, 1, H - y, "#6b2a50");
  }
  c.rect(0, 50, W, 14, "#2a1233");
  // trilho
  for (let x = 1; x < W; x += 6) c.rect(x, 54, 4, 2, "#7a4420");
  c.rect(0, 52, W, 1, "#d6cbe6");
  c.rect(0, 53, W, 1, "#6e5a78");

  // vagão com os builds
  c.rect(0, 36, 34, 13, INK);
  c.rect(0, 37, 33, 11, "#3a4a8a");
  c.rect(0, 37, 33, 1, "#8ba0ff");
  [2, 13, 24].forEach((x, i) => {
    phone(c, x, 22, 8, 15, WHITE, [CYAN, LIME, MAGENTA][i]);
    c.rect(x, 36, 8, 1, INK);
  });
  c.rect(34, 45, 6, 2, INK);
  // locomotiva
  c.rect(39, 19, 21, 30, INK);
  c.rect(40, 22, 19, 26, "#e8a91f");
  c.rect(37, 18, 25, 4, INK);
  c.rect(38, 19, 23, 2, YELLOW);
  c.rect(44, 25, 11, 9, "#3a1a4a");
  c.rect(45, 26, 9, 7, "#bff8ff");
  c.rect(59, 28, 27, 21, INK);
  c.rect(59, 29, 26, 19, "#ffd23c");
  c.rect(59, 29, 26, 2, "#fff0a8");
  c.rect(59, 41, 26, 7, "#c98412");
  [65, 73, 81].forEach((x) => c.rect(x, 29, 1, 12, "#c98412"));
  c.rect(74, 19, 7, 10, INK);
  c.rect(75, 20, 5, 9, "#6e5a78");
  c.rect(72, 17, 11, 3, INK);
  c.rect(86, 33, 3, 5, WHITE);
  c.line(86, 45, 93, 51, INK, 3);
  [[74, 12, 3], [67, 9, 4], [57, 7, 5], [44, 6, 4]].forEach(([x, y, r]) => {
    c.disc(x, y, r, "#f3d9e0");
    c.disc(x, y + 1, r - 2, "#ffffff");
  });
  [6, 15, 26, 46, 56].forEach((x) => {
    c.disc(x, 49, 3, INK);
    c.disc(x, 49, 1, "#d6cbe6");
  });
  [69, 80].forEach((x) => {
    c.disc(x, 48, 4, INK);
    c.disc(x, 48, 2, ROSE);
  });

  // loja do outro lado
  c.rect(129, 24, 31, 29, INK);
  c.rect(130, 25, 30, 27, "#4a2a7a");
  for (let i = 0; i < 6; i++) c.rect(127 + i * 6, 23, 6, 7, i % 2 ? WHITE : MAGENTA);
  c.rect(127, 22, 33, 1, INK);
  c.rect(134, 34, 11, 11, "#ffe9a8");
  c.rect(137, 36, 5, 9, "#3a2f6e");
  c.rect(149, 34, 8, 18, INK);
  c.rect(150, 35, 6, 17, "#ffb84d");

  // semáforo e cancela
  c.glow(113, 14, 14, ROSE, 0.8);
  c.rect(112, 22, 3, 32, INK);
  c.round(107, 8, 13, 22, INK);
  c.round(108, 9, 11, 20, "#2c2446");
  c.disc(113, 14, 3, ROSE);
  c.rect(112, 12, 2, 1, WHITE);
  c.disc(113, 23, 3, "#27452f");
  c.rect(92, 39, 26, 4, INK);
  for (let i = 0; i < 6; i++) c.rect(93 + i * 4, 40, 4, 2, i % 2 ? WHITE : ROSE);
  c.rect(110, 37, 8, 8, INK);
  c.rect(111, 38, 6, 6, YELLOW);
};

/** Velocímetro no limite. */
const gauge: Scene = (c) => {
  c.gradient(["#0b0726", "#1b1152", "#3a2596"]);
  for (let x = 0; x < W; x += 5) {
    const h = 6 + ((x * 7) % 19) + (x === 115 ? 22 : 0);
    c.rect(x, H - h, 4, h, x === 115 ? ROSE : "#4a35a8");
  }
  for (let y = -44; y <= 0; y++) {
    for (let x = -44; x <= 44; x++) {
      const r = Math.hypot(x, y);
      if (r > 43) continue;
      const turn = (Math.atan2(y, x) + Math.PI) / Math.PI;
      const lit = turn < 0.5 ? CYAN : turn < 0.78 ? VIOLET : ROSE;
      const gap = Math.floor(turn * 50) % 5 === 0;
      c.set(80 + x, 54 + y, r > 41 || r < 30 ? "#0d0b1a" : gap ? "#0d0b1a" : lit);
    }
  }
  c.line(80, 53, 104, 32, WHITE, 3);
  c.disc(80, 53, 5, WHITE);
  c.disc(80, 53, 2, VIOLET);
  c.rect(34, 55, 93, 2, "#0d0b1a");
};

/** A cidade do topo da home, para a imagem de compartilhamento do site. */
const skyline: Scene = (c) => {
  c.gradient(["#0b0a1a", "#1d1240", "#3a1456", "#7a1f78", "#ff3fa4"]);
  stars(c, 40, 34);
  c.disc(118, 30, 13, "#ffd9f0");
  c.disc(113, 27, 2, "#e8a8d4");
  c.disc(122, 35, 3, "#e8a8d4");
  const row = (min: number, range: number, step: number, fill: string, lights: string[]) => {
    for (let i = 0, x = -2; x < W; i++) {
      const w = step + ((i * 5) % 7);
      const y = H - min - ((i * i * 11 + i * 17) % range);
      c.rect(x, y, w, H - y, fill);
      if (i % 4 === 1) c.rect(x + (w >> 1), y - 5, 1, 5, fill);
      for (let wy = y + 2; wy < H; wy += 3) {
        for (let wx = x + 2; wx < x + w - 1; wx += 2) {
          const n = (wx * 31 + wy * 17 + wx * wy) % 11;
          if (n < lights.length) c.set(wx, wy, lights[n]);
        }
      }
      x += w + (i % 3);
    }
  };
  row(20, 17, 9, "#2a1250", ["#5a2a9c", "#5a2a9c"]);
  row(8, 19, 11, "#0a0814", [CYAN, YELLOW, MAGENTA, VIOLET]);
};

const BY_SLUG: Record<string, Scene> = {
  "live-activity-flutter-do-zero": construction,
  "live-activity-leilao-ao-vivo": brokenAuction,
  "push-notification-pacote-localizacao": parachute,
  "autorizacao-fora-do-llm": vault,
  "fluxo-smart-como-funciona": assembly,
  "fluxo-smart-o-que-quebrou": meltdown,
  "seguranca-app-mobile-camadas": castle,
  "ci-cd-flutter-pipeline-confiavel": railGate,
};

const BY_CATEGORY: Record<PostFrontmatter["category"], Scene> = {
  flutter: construction,
  arquitetura: parachute,
  seguranca: castle,
  infra: railGate,
  performance: gauge,
  ia: assembly,
};

export function drawCover(slug: string, category: PostFrontmatter["category"]) {
  const canvas = new PixelCanvas();
  (BY_SLUG[slug] ?? BY_CATEGORY[category])(canvas);
  return canvas;
}

export function drawSkyline() {
  const canvas = new PixelCanvas();
  skyline(canvas);
  return canvas;
}
