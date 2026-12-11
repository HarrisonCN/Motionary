/**
 * 18.0 light loaders: 36 small wireframe solids for `<mo-light-loader>`, rebuilt from "36 loaders, one roaming light"
 * shared by 观默 (@guanmo_ai) on X. Each shape is a list of 3D polylines in a unit box; the element turns it, projects it
 * with a little perspective and lights every segment by how close it passes to a light that drifts round the shape.
 * Pure maths, no DOM, so the shapes can be tested and reused. Original geometry.
 */
export type Vec3 = [number, number, number];
export type Wire = Vec3[];

/** Shape names, in the order of the original grid. */
export const LIGHT_LOADERS = /*#__PURE__*/ Object.freeze([
  'cube', 'tetra', 'octa', 'icosa', 'sphere', 'torus', 'cylinder', 'cone', 'helix', 'double-helix', 'knot', 'spring',
  'prism', 'pyramid', 'diamond', 'ring', 'gyroscope', 'atom', 'wave-grid', 'ripple', 'tube', 'star', 'capsule', 'hourglass',
  'spiral', 'lissajous', 'nested-cubes', 'tesseract', 'crystal', 'globe', 'saturn', 'vortex', 'cage', 'columns', 'mobius', 'bloom',
] as const);
export type LightLoaderName = (typeof LIGHT_LOADERS)[number];

export function lightLoaderName(v: unknown, fallback: LightLoaderName = 'cube'): LightLoaderName {
  const s = String(v ?? '').trim().toLowerCase().replace(/[\s_]+/g, '-');
  return (LIGHT_LOADERS as readonly string[]).includes(s) ? (s as LightLoaderName) : fallback;
}

/** A caption: `Double helix`, `Wave grid`… */
export function lightLoaderCaption(name: LightLoaderName): string {
  const s = name.replace(/-/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const TAU = Math.PI * 2;
const ring = (n: number, f: (t: number) => Vec3, closed = true): Wire => {
  const w: Wire = [];
  for (let i = 0; i <= (closed ? n : n - 1); i++) w.push(f((i % n) / n));
  return w;
};
const seg = (a: Vec3, b: Vec3): Wire => [a, b];
const edges = (v: Vec3[], e: [number, number][]): Wire[] => e.map(([a, b]) => seg(v[a], v[b]));
const circleXZ = (r: number, y: number, n = 40): Wire => ring(n, (t) => [Math.cos(t * TAU) * r, y, Math.sin(t * TAU) * r]);
const scale = (w: Wire[], s: number): Wire[] => w.map((l) => l.map(([x, y, z]) => [x * s, y * s, z * s] as Vec3));

function cube(s = 0.62): Wire[] {
  const v: Vec3[] = [];
  for (const x of [-s, s]) for (const y of [-s, s]) for (const z of [-s, s]) v.push([x, y, z]);
  return edges(v, [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]]);
}
function polyhedron(v: Vec3[], len: number): Wire[] {
  const out: [number, number][] = [];
  for (let i = 0; i < v.length; i++)
    for (let j = i + 1; j < v.length; j++) {
      const d = Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]);
      if (Math.abs(d - len) < len * 0.05) out.push([i, j]);
    }
  return edges(v, out);
}
const norm = (v: Vec3[], r: number): Vec3[] => v.map((p) => { const l = Math.hypot(...p) || 1; return [(p[0] / l) * r, (p[1] / l) * r, (p[2] / l) * r]; });
function tetra(): Wire[] {
  const v = norm([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], 0.85);
  return polyhedron(v, Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1], v[0][2] - v[1][2]));
}
function octa(): Wire[] {
  const r = 0.85;
  return polyhedron([[r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, r], [0, 0, -r]], r * Math.SQRT2);
}
function icosa(): Wire[] {
  const g = (1 + Math.sqrt(5)) / 2;
  const raw: Vec3[] = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]];
  const v = norm(raw, 0.82);
  return polyhedron(v, Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1], v[0][2] - v[1][2]));
}
function sphere(lat = 5, lon = 6, r = 0.8): Wire[] {
  const w: Wire[] = [];
  for (let i = 1; i < lat; i++) {
    const a = (i / lat) * Math.PI - Math.PI / 2;
    w.push(circleXZ(Math.cos(a) * r, Math.sin(a) * r));
  }
  for (let j = 0; j < lon; j++) {
    const b = (j / lon) * Math.PI;
    w.push(ring(40, (t) => [Math.cos(t * TAU) * Math.cos(b) * r, Math.sin(t * TAU) * r, Math.cos(t * TAU) * Math.sin(b) * r]));
  }
  return w;
}
function torus(R = 0.6, r = 0.24, a = 10, b = 4): Wire[] {
  const w: Wire[] = [];
  for (let i = 0; i < a; i++) {
    const u = (i / a) * TAU;
    w.push(ring(20, (t) => [(R + r * Math.cos(t * TAU)) * Math.cos(u), r * Math.sin(t * TAU), (R + r * Math.cos(t * TAU)) * Math.sin(u)]));
  }
  for (let j = 0; j < b; j++) {
    const v = (j / b) * TAU;
    w.push(circleXZ(R + r * Math.cos(v), r * Math.sin(v), 48));
  }
  return w;
}
function cylinder(r = 0.5, h = 0.75, n = 8): Wire[] {
  const w: Wire[] = [circleXZ(r, -h), circleXZ(r, h)];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; w.push(seg([Math.cos(a) * r, -h, Math.sin(a) * r], [Math.cos(a) * r, h, Math.sin(a) * r])); }
  return w;
}
function cone(r = 0.6, h = 0.8, n = 10, flip = false): Wire[] {
  const y0 = flip ? h : -h;
  const w: Wire[] = [circleXZ(r, y0)];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; w.push(seg([Math.cos(a) * r, y0, Math.sin(a) * r], [0, -y0, 0])); }
  return w;
}
function helix(turns = 3, r = 0.45, phase = 0, h = 0.85): Wire {
  return ring(120, (t) => [Math.cos(t * turns * TAU + phase) * r, -h + t * 2 * h, Math.sin(t * turns * TAU + phase) * r], false);
}
function knot(): Wire[] {
  return [ring(160, (t) => { const u = t * TAU; return [(Math.sin(u) + 2 * Math.sin(2 * u)) * 0.25, (Math.cos(u) - 2 * Math.cos(2 * u)) * 0.25, -Math.sin(3 * u) * 0.3]; })];
}
function prism(n = 3, r = 0.65, h = 0.6): Wire[] {
  const top: Vec3[] = []; const bot: Vec3[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; top.push([Math.cos(a) * r, h, Math.sin(a) * r]); bot.push([Math.cos(a) * r, -h, Math.sin(a) * r]); }
  const w: Wire[] = [[...top, top[0]], [...bot, bot[0]]];
  for (let i = 0; i < n; i++) w.push(seg(top[i], bot[i]));
  return w;
}
function pyramid(): Wire[] {
  const s = 0.62; const b: Vec3[] = [[-s, -0.55, -s], [s, -0.55, -s], [s, -0.55, s], [-s, -0.55, s]];
  return [[...b, b[0]], ...b.map((p) => seg(p, [0, 0.75, 0]))];
}
function diamond(): Wire[] {
  const n = 8; const r = 0.62; const mid: Vec3[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; mid.push([Math.cos(a) * r, 0.2, Math.sin(a) * r]); }
  const top = mid.map((p) => [p[0] * 0.55, 0.45, p[2] * 0.55] as Vec3);
  const w: Wire[] = [[...mid, mid[0]], [...top, top[0]]];
  for (let i = 0; i < n; i++) w.push(seg(mid[i], top[i]), seg(mid[i], [0, -0.8, 0]));
  return w;
}
function star(): Wire[] {
  const pts: Vec3[] = [];
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2; const r = i % 2 ? 0.34 : 0.82; pts.push([Math.cos(a) * r, Math.sin(a) * r, 0]); }
  const w: Wire[] = [[...pts, pts[0]]];
  for (let i = 0; i < 10; i++) w.push(seg(pts[i], [0, 0, 0.32]), seg(pts[i], [0, 0, -0.32]));
  return w;
}
function capsule(): Wire[] {
  const r = 0.36; const h = 0.42; const w: Wire[] = [circleXZ(r, h), circleXZ(r, -h)];
  for (let j = 0; j < 4; j++) {
    const b = (j / 4) * Math.PI;
    w.push(ring(48, (t) => { const a = t * TAU; const y = Math.sin(a) * r + (Math.sin(a) >= 0 ? h : -h); return [Math.cos(a) * r * Math.cos(b), y, Math.cos(a) * r * Math.sin(b)]; }));
  }
  return w;
}
function hourglass(): Wire[] {
  return [...cone(0.6, 0.8, 8), ...cone(0.6, 0.8, 8, true), circleXZ(0.08, 0, 12)];
}
function spiral(): Wire[] {
  return [ring(140, (t) => { const a = t * 5 * TAU; const r = 0.1 + t * 0.75; return [Math.cos(a) * r, (t - 0.5) * 0.5, Math.sin(a) * r]; }, false)];
}
function lissajous(): Wire[] {
  return [ring(200, (t) => { const u = t * TAU; return [Math.sin(3 * u) * 0.8, Math.sin(2 * u) * 0.8, Math.cos(5 * u) * 0.5]; })];
}
function tesseract(): Wire[] {
  const v: Vec3[] = []; const v2: Vec3[] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { v.push([x * 0.72, y * 0.72, z * 0.72]); v2.push([x * 0.36, y * 0.36, z * 0.36]); }
  const e: [number, number][] = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  return [...edges(v, e), ...edges(v2, e), ...v.map((p, i) => seg(p, v2[i]))];
}
function crystal(): Wire[] {
  const n = 6; const r = 0.42; const mid: Vec3[] = []; const lo: Vec3[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; mid.push([Math.cos(a) * r, 0.35, Math.sin(a) * r]); lo.push([Math.cos(a) * r, -0.35, Math.sin(a) * r]); }
  const w: Wire[] = [[...mid, mid[0]], [...lo, lo[0]]];
  for (let i = 0; i < n; i++) w.push(seg(mid[i], lo[i]), seg(mid[i], [0, 0.9, 0]), seg(lo[i], [0, -0.9, 0]));
  return w;
}
function wavegrid(rip = false): Wire[] {
  const w: Wire[] = []; const n = 7;
  const y = (x: number, z: number) => rip ? Math.cos(Math.hypot(x, z) * 7) * 0.12 : Math.sin(x * 4) * Math.cos(z * 4) * 0.14;
  for (let i = 0; i < n; i++) {
    const a = -0.8 + (i / (n - 1)) * 1.6;
    w.push(ring(24, (t) => { const b = -0.8 + t * 1.6; return [a, y(a, b), b]; }, false));
    w.push(ring(24, (t) => { const b = -0.8 + t * 1.6; return [b, y(b, a), a]; }, false));
  }
  return w;
}

const SHAPES: Record<LightLoaderName, () => Wire[]> = {
  cube: () => cube(),
  tetra,
  octa,
  icosa,
  sphere: () => sphere(),
  torus: () => torus(),
  cylinder: () => cylinder(),
  cone: () => cone(),
  helix: () => [helix()],
  'double-helix': () => { const a = helix(2.5, 0.4, 0); const b = helix(2.5, 0.4, Math.PI); const w: Wire[] = [a, b]; for (let i = 6; i < 120; i += 12) w.push(seg(a[i], b[i])); return w; },
  knot,
  spring: () => [helix(6, 0.38, 0, 0.7)],
  prism: () => prism(),
  pyramid,
  diamond,
  ring: () => [circleXZ(0.8, 0, 60), circleXZ(0.62, 0, 60)],
  gyroscope: () => [ring(60, (t) => [Math.cos(t * TAU) * 0.8, Math.sin(t * TAU) * 0.8, 0]), circleXZ(0.8, 0, 60), ring(60, (t) => [0, Math.cos(t * TAU) * 0.8, Math.sin(t * TAU) * 0.8])],
  atom: () => [0, 1, 2].map((k) => ring(60, (t) => { const a = t * TAU; const b = (k / 3) * Math.PI; const x = Math.cos(a) * 0.85; const y = Math.sin(a) * 0.3; return [x * Math.cos(b) - y * Math.sin(b), x * Math.sin(b) + y * Math.cos(b), Math.sin(a) * 0.3]; })),
  'wave-grid': () => wavegrid(),
  ripple: () => wavegrid(true),
  tube: () => torus(0.55, 0.12, 14, 3),
  star,
  capsule,
  hourglass,
  spiral,
  lissajous,
  'nested-cubes': () => [...cube(0.7), ...scale(cube(0.7), 0.6), ...scale(cube(0.7), 0.3)],
  tesseract,
  crystal,
  globe: () => sphere(7, 8, 0.78),
  saturn: () => [...sphere(4, 4, 0.45), circleXZ(0.85, 0, 60), circleXZ(0.72, 0, 60)],
  vortex: () => [0, 1, 2, 3].map((k) => ring(80, (t) => { const a = t * 2.2 * TAU + (k / 4) * TAU; const r = 0.85 - t * 0.7; return [Math.cos(a) * r, -0.7 + t * 1.4, Math.sin(a) * r]; }, false)),
  cage: () => cylinder(0.6, 0.7, 14),
  columns: () => [-0.5, 0, 0.5].flatMap((x, i) => cylinder(0.16, 0.35 + i * 0.2, 6).map((l) => l.map(([a, b, c]) => [a + x, b, c] as Vec3))),
  mobius: () => [ring(120, (t) => { const u = t * TAU; return [(0.62 + 0.18 * Math.cos(u / 2)) * Math.cos(u), 0.18 * Math.sin(u / 2), (0.62 + 0.18 * Math.cos(u / 2)) * Math.sin(u)]; }), ring(120, (t) => { const u = t * TAU; return [(0.62 - 0.18 * Math.cos(u / 2)) * Math.cos(u), -0.18 * Math.sin(u / 2), (0.62 - 0.18 * Math.cos(u / 2)) * Math.sin(u)]; })],
  bloom: () => [0, 1, 2, 3, 4, 5].map((k) => ring(48, (t) => { const a = t * TAU; const b = (k / 6) * Math.PI; const r = Math.sin(a) * 0.8; return [Math.cos(a) * 0.25 + r * Math.cos(b) * 0.9, Math.abs(Math.sin(a)) * 0.4 - 0.2, r * Math.sin(b) * 0.9]; })),
};

/** The wireframe for a shape: polylines of [x, y, z] in about −1…1. */
export function lightLoaderWires(name: LightLoaderName): Wire[] {
  return (SHAPES[name] ?? SHAPES.cube)();
}

/** Turn a point by `ay` round y and `ax` round x. */
export function turn3(p: Vec3, ax: number, ay: number): Vec3 {
  const [x, y, z] = p;
  const cy = Math.cos(ay); const sy = Math.sin(ay);
  const x1 = x * cy + z * sy; const z1 = -x * sy + z * cy;
  const cx = Math.cos(ax); const sx = Math.sin(ax);
  return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
}

/** Perspective: `[sx, sy, depth]` in −1…1 screen units; depth is 0 at the back, 1 at the front. */
export function project(p: Vec3, dist = 3.2): [number, number, number] {
  const k = dist / (dist - p[2]);
  return [p[0] * k, p[1] * k, Math.min(1, Math.max(0, (p[2] + 1) / 2))];
}

/** Where the roaming light is at phase `t` (0…1): it circles the shape and bobs up and down. */
export function lightAt(t: number): Vec3 {
  const a = t * Math.PI * 2;
  return [Math.cos(a) * 1.1, Math.sin(a * 2) * 0.5, Math.sin(a) * 1.1];
}

/** How brightly the light catches a point (0…1): a soft falloff with distance. */
export function glowFor(p: Vec3, light: Vec3): number {
  const d = Math.hypot(p[0] - light[0], p[1] - light[1], p[2] - light[2]);
  return Math.max(0, Math.min(1, 1 - d / 1.5)) ** 2;
}

/** Light tints: base stroke, hot colour (`r,g,b`). */
export const LIGHT_TINTS: Readonly<Record<string, readonly [string, string]>> = /*#__PURE__*/ Object.freeze({
  amber: ['255,214,170', '255,170,80'],
  violet: ['214,200,255', '170,120,255'],
  ice: ['200,232,255', '110,200,255'],
  rose: ['255,210,220', '255,120,160'],
});
export function lightTint(v: unknown): readonly [string, string] {
  return LIGHT_TINTS[String(v ?? '').trim().toLowerCase()] ?? LIGHT_TINTS.amber;
}
