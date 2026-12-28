// Bentuk tiga lantai gedung, disusun dari kotak, silinder, dan bidang datar.
// Titik: posisi xyz, warna rgb, nomor benda, urutan muncul.
export const STRIDE = 8;

type Point = [number, number, number];
type Color = Point;
/** Warna sisi atas, sisi y, dan sisi x. */
type Material = [Color, Color, Color];

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Color;
const WHITE = rgb('#ffffff');
const PAPER = rgb('#f6f6f4');
const STONE = rgb('#e4e4e2');
const STEEL = rgb('#64666b');
const GRAPHITE = rgb('#2e3035');
const INK = rgb('#111113');
const RED = rgb('#e6482e');
const RED_DARK = rgb('#c93b23');
const BLUSH = rgb('#fdf2f0');

const LIGHT: Material = [WHITE, STONE, PAPER];
const DARK: Material = [STEEL, INK, GRAPHITE];
const ACCENT: Material = [RED, RED_DARK, RED_DARK];
const SLAB: Material = [WHITE, STEEL, GRAPHITE];

function brush() {
  const triangles: number[] = [];
  const lines: number[] = [];
  let tag = [-1, -9];
  const push = (out: number[], point: Point, color: Color) => out.push(...point, ...color, ...tag);
  const quad = (points: Point[], color: Color) => {
    for (const i of [0, 1, 2, 0, 2, 3]) push(triangles, points[i]!, color);
  };
  const edge = (a: Point, b: Point, color = GRAPHITE) => {
    push(lines, a, color);
    push(lines, b, color);
  };

  const pen = {
    /** Menandai bentuk berikutnya sebagai bagian dari satu benda. */
    object(id: number, order: number) {
      tag = [id, order];
    },
    box(x: number, y: number, z: number, w: number, d: number, h: number, m = LIGHT, outline = true) {
      const [X, Y, Z] = [x + w, y + d, z + h];
      const p: Point[] = [
        [x, y, z],
        [X, y, z],
        [X, Y, z],
        [x, Y, z],
        [x, y, Z],
        [X, y, Z],
        [X, Y, Z],
        [x, Y, Z],
      ];
      const side = (a: number, b: number, c: number, e: number, color: Color) =>
        quad([p[a]!, p[b]!, p[c]!, p[e]!], color);
      side(4, 5, 6, 7, m[0]);
      side(3, 2, 6, 7, m[1]);
      side(0, 1, 5, 4, m[1]);
      side(1, 2, 6, 5, m[2]);
      side(0, 3, 7, 4, m[2]);
      if (!outline) return;
      const edges = [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
        [4, 5],
        [5, 6],
        [6, 7],
        [7, 4],
        [0, 4],
        [1, 5],
        [2, 6],
        [3, 7],
      ];
      for (const [a, b] of edges) edge(p[a!]!, p[b!]!);
    },
    shadow(x: number, y: number, w: number, d: number, h: number) {
      const kept = tag;
      tag = [-1, kept[1]!];
      pen.box(x, y, 0.005, Math.min(w + h * 0.55, 9.85 - x), d, 0.012, [STONE, STONE, STONE], false);
      tag = kept;
    },
    solid(x: number, y: number, w: number, d: number, h: number, m: Material) {
      pen.shadow(x, y, w, d, h);
      pen.box(x, y, 0, w, d, h, m);
    },
    cylinder(x: number, y: number, z: number, r: number, h: number, m = LIGHT) {
      const sides = 40;
      const at = (i: number, height: number): Point => {
        const angle = (i / sides) * 2 * Math.PI;
        return [x + r * Math.cos(angle), y + r * Math.sin(angle), height];
      };
      for (let i = 0; i < sides; i++) {
        const lit = 0.5 + 0.5 * Math.cos(((i + 0.5) / sides) * 2 * Math.PI - 0.4);
        const color = m[1].map((v, k) => v + (m[0][k]! - v) * lit * 0.8) as Color;
        quad([at(i, z), at(i + 1, z), at(i + 1, z + h), at(i, z + h)], color);
        push(triangles, [x, y, z + h], m[0]);
        push(triangles, at(i, z + h), m[0]);
        push(triangles, at(i + 1, z + h), m[0]);
        edge(at(i, z + h), at(i + 1, z + h));
        edge(at(i, z), at(i + 1, z));
      }
    },
    /** Bidang gambar di sisi depan, posisi a dan b dihitung dari sudut benda. */
    front(x: number, y: number, z: number, a: number, b: number, w: number, h: number, color: Color, gap = 0.015) {
      const [l, r, lo, hi, d] = [x + a, x + a + w, z + b, z + b + h, y + gap];
      quad(
        [
          [l, d, lo],
          [r, d, lo],
          [r, d, hi],
          [l, d, hi],
        ],
        color,
      );
    },
    side(x: number, y: number, z: number, a: number, b: number, w: number, h: number, color: Color, gap = 0.015) {
      const [l, r, lo, hi, d] = [y + a, y + a + w, z + b, z + b + h, x + gap];
      quad(
        [
          [d, l, lo],
          [d, r, lo],
          [d, r, hi],
          [d, l, hi],
        ],
        color,
      );
    },
    pallet(x: number, y: number) {
      pen.shadow(x, y, 2.4, 2.4, 1.6);
      pen.box(x, y, 0.01, 2.4, 2.4, 0.24, DARK);
    },
  };
  return { pen, triangles, lines };
}
type Pen = ReturnType<typeof brush>['pen'];

function floor(draw: (pen: Pen) => void) {
  const { pen, triangles, lines } = brush();
  pen.box(0, 0, -0.5, 10, 10, 0.5, SLAB);
  pen.box(0.4, 0.4, 0, 9.2, 9.2, 0.004, [PAPER, PAPER, PAPER], false);
  draw(pen);
  return { triangles: new Float32Array(triangles), lines: new Float32Array(lines) };
}

// Nomor benda mengikuti urutan layanan di src/content: listrik 0, pipa 1, cat 2, AC 3.
const maintenance = () =>
  floor((p) => {
    p.object(2, 0);
    p.solid(0.8, 0.8, 4.2, 3.4, 2, LIGHT);
    p.front(0.8, 4.2, 0, 0.6, 0, 0.9, 1.5, GRAPHITE);
    p.front(0.8, 4.2, 0, 2.1, 0.7, 1.5, 0.7, STEEL);
    p.side(5, 0.8, 0, 0.5, 0.7, 2.3, 0.7, STEEL);

    p.object(1, 0.3);
    p.shadow(6.2, 1.1, 2.4, 2.2, 2.1);
    p.cylinder(7.4, 2.2, 0, 1.25, 2.1, ACCENT);
    p.box(7.3, 3.5, 0, 0.2, 1.7, 0.2, DARK, false);
    p.box(3.2, 5, 0, 4.3, 0.2, 0.2, DARK, false);
    p.box(3.2, 5.2, 0, 0.2, 1.1, 0.2, DARK, false);

    p.object(0, 0.6);
    p.solid(8.3, 4.1, 1, 0.8, 1.7, DARK);
    p.front(8.3, 4.9, 0, 0.14, 0.2, 0.72, 1.3, WHITE);
    p.front(8.3, 4.9, 0, 0.34, 0.75, 0.32, 0.55, RED, 0.03);

    p.object(3, 0.8);
    for (const x of [1.2, 3.7]) {
      p.solid(x, 6.2, 1.9, 1.5, 1.2, LIGHT);
      p.front(x, 7.7, 0, 0.25, 0.2, 0.9, 0.8, GRAPHITE);
      p.front(x, 7.7, 0, 1.35, 0.2, 0.3, 0.8, STONE);
    }

    p.object(1, 1);
    p.solid(6.6, 6, 2.4, 2.4, 0.25, LIGHT);
    p.box(6.9, 6.3, 0.25, 1.8, 1.8, 0.01, [STEEL, STEEL, STEEL], false);
    for (const x of [7.1, 8.1]) p.box(x, 8.35, 0.25, 0.1, 0.1, 1.25, ACCENT, false);
    p.box(7.1, 8.35, 1.45, 1.1, 0.1, 0.1, ACCENT, false);
  });

const it = () =>
  floor((p) => {
    p.object(1, 0);
    p.solid(0.8, 6.4, 4.9, 0.25, 3.5, LIGHT);
    const screen = (a: number, b: number, w: number, h: number, color: Color, gap?: number) =>
      p.front(0.8, 6.65, 0, a, b, w, h, color, gap);
    screen(0.15, 0.15, 4.6, 3.2, WHITE);
    screen(0.15, 2.95, 4.6, 0.4, INK, 0.03);
    screen(0.45, 2.1, 2.2, 0.45, GRAPHITE, 0.03);
    screen(0.45, 1.6, 1.7, 0.2, STONE, 0.03);
    screen(0.45, 0.95, 1.1, 0.4, RED, 0.03);
    screen(3, 0.95, 1.45, 1.6, BLUSH, 0.03);
    for (const a of [0.45, 1.85, 3.25]) screen(a, 0.4, 1.2, 0.3, STONE, 0.03);

    p.object(0, 0.5);
    p.solid(7.1, 1.8, 0.25, 2.1, 3.3, DARK);
    const phone = (a: number, b: number, w: number, h: number, color: Color, gap?: number) =>
      p.side(7.35, 1.8, 0, a, b, w, h, color, gap);
    phone(0.18, 0.2, 1.74, 2.9, WHITE);
    phone(0.4, 2.3, 1.3, 0.5, RED, 0.03);
    for (const b of [0.5, 1.1, 1.7]) phone(0.4, b, 1.3, 0.35, STONE, 0.03);

    p.object(1, 1);
    p.shadow(6.3, 6.8, 2.7, 1.5, 1);
    for (const x of [6.3, 8.8]) p.box(x, 6.8, 0, 0.2, 1.5, 0.9, DARK);
    p.box(6.3, 6.8, 0.9, 2.7, 1.5, 0.15, LIGHT);
    p.box(7, 7.1, 1.05, 1.3, 0.12, 0.9, DARK);
    p.front(7, 7.22, 1.05, 0.1, 0.1, 1.1, 0.7, BLUSH);
    p.box(7.1, 7.6, 1.05, 1.1, 0.35, 0.06, DARK);

    p.object(2, 0.3);
    p.solid(2.6, 0.9, 2.2, 1.4, 2.8, DARK);
    for (const z of [0.35, 0.95, 1.55]) p.front(2.6, 2.3, 0, 0.2, z, 1.8, 0.4, z > 1 ? RED : STEEL);
  });

const trading = () =>
  floor((p) => {
    p.object(0, 0.3);
    p.pallet(6.6, 1.6);
    for (const x of [6.7, 7.8]) for (const y of [1.7, 2.8]) p.box(x, y, 0.25, 1.1, 1.1, 1, LIGHT);
    p.box(7.2, 2.2, 1.25, 1.2, 1.2, 0.9, ACCENT);
    p.front(7.2, 3.4, 1.25, 0.5, 0.15, 0.2, 0.6, WHITE);
    p.front(7.2, 3.4, 1.25, 0.3, 0.35, 0.6, 0.2, WHITE);

    p.object(1, 0.6);
    p.pallet(3.7, 4.2);
    p.cylinder(4.3, 4.8, 0.25, 0.52, 1.5);
    p.cylinder(5.5, 4.8, 0.25, 0.52, 1.5);
    p.cylinder(4.3, 6, 0.25, 0.52, 1.5, ACCENT);
    p.cylinder(5.5, 6, 0.25, 0.52, 1.5);

    p.object(3, 0.8);
    p.pallet(0.9, 6.6);
    for (const z of [0.25, 0.7, 1.15]) for (const x of [1, 2.15]) p.box(x, 6.7, z, 1.05, 2.2, 0.42, LIGHT);

    p.object(2, 1);
    p.pallet(6.8, 6.6);
    p.box(6.9, 6.7, 0.25, 2.2, 2.2, 0.8, LIGHT);
    p.box(6.9, 6.7, 1.05, 1.05, 2.2, 0.7, LIGHT);
    p.cylinder(8.55, 8.2, 1.05, 0.55, 0.3, DARK);
    p.cylinder(8.55, 8.2, 1.35, 0.3, 0.3, ACCENT);
    p.cylinder(8.5, 7.15, 1.05, 0.42, 0.25, DARK);

    p.object(-1, 0);
    p.solid(1, 1, 3.6, 0.9, 2.6, LIGHT);
    for (const z of [0.2, 1, 1.8]) p.front(1, 1.9, 0, 0.2, z, 3.2, 0.6, z === 1 ? RED_DARK : STEEL);
  });

export const FLOORS = ['maintenance', 'it', 'trading'];
export const buildFloors = () => [maintenance(), it(), trading()];

/** Pusat tiap benda [x, y, tinggi, putaran kamera], urutannya sama dengan daftar layanan. */
export const SPOTS: [number, number, number, number][][] = [
  [
    [8.8, 4.5, 1.7, 0.05],
    [7.4, 2.2, 2.1, -0.1],
    [4, 2.8, 2, 0.25],
    [3.4, 6.9, 1.2, -0.35],
  ],
  [
    [7.2, 2.85, 3.3, 0.4],
    [3.2, 6.5, 3.5, -0.1],
    [3.7, 1.6, 2.8, 0.45],
  ],
  [
    [7.8, 2.8, 2.15, 0.3],
    [4.9, 5.4, 1.75, 0.1],
    [8, 7.8, 1.75, 0.1],
    [2.1, 7.8, 1.57, -0.2],
  ],
];
