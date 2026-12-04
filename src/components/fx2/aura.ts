/**
 * 17.29 — Aura pack (`motionary/fx/aura` = `motionary/components/fx-aura`): sixteen backgrounds, each a real WebGL2
 * fragment shader running on the GPU. Without WebGL2 (or when the GPU takes the context back) each one falls back to a
 * CSS gradient approximation, marks the element `data-usa-fx-fallback="css"` and sets `data-usa-backend="css"`; with
 * the shader running it sets `data-usa-backend="webgl2"`. Nothing here pretends: the fallback is named as one.
 *
 * - `plasma` — interfering sine fields, the classic demo-scene plasma, with a fourth wave centred on the pointer.
 * - `glitter-glint` — a field of tiny flakes, each tilted its own way; flakes facing the light (the pointer) glint.
 * - `stone-veins` — polished stone: warped noise cut into thin dark veins, with a soft sheen under the pointer.
 * - `ripple-pool` — a water surface lit from above; a tap or Enter / Space drops a ring of ripples where you are.
 * - `kinetic-dots` — a grid of dots carried by a travelling wave and pushed aside around the pointer.
 * - `sdf-morph` — one shape that morphs circle → squircle → soft star and back (signed distance fields), with a glow.
 * - `light-leaks` — warm film light leaks drifting in from the edges, with a little grain.
 * - `ocean-swell` — open sea seen towards the horizon: summed directional waves with sun glitter (the sun follows the pointer).
 * - `grid-tunnel` — flying down a tunnel of grid lines; the tunnel bends toward the pointer.
 * - `silk-folds` — folds of silk lit by a light that follows the pointer.
 * - `woven-sheen` — woven threads going over and under, with a sheen that turns with the light direction.
 * - `hex-pulse` — a honeycomb whose cells pulse in rings from the pointer; a tap sends one bright ring out.
 * - `cloud-sky` — drifting clouds lit from the side the sun (the pointer) is on.
 * - `nebula` — slowly turning clouds of coloured gas with twinkling stars.
 * - `prism-bands` — a beam of light split into a spectrum, as through a prism; its angle follows the pointer.
 * - `terrain-flight` — flying low over ray-marched hills into haze (the heaviest one; it renders at a lower resolution).
 *
 * Every effect works with no pointer at all: the light drifts on its own. Pointers of every kind (mouse, pen, touch,
 * trackpad) move it; keyboard focus inside the element moves it to the focused control, and Enter / Space there counts
 * as a tap. Options: `colors` (three colours, space- or comma-separated), `speed` (0–4), `scale` (0.25–4), `quality`
 * (`low` | `medium` | `high` | `ultra` | `auto`: resolution cap and loop counts; `auto` also lowers the resolution if
 * frames run slow). The canvas stops while off screen or in a hidden tab, gives its GPU context back on cleanup, and
 * under reduced motion draws one still frame.
 */
import type { EffectContext, EffectDefinition } from '../fx/registry';
import { registerEffects } from '../fx/registry';
import { onFrame } from '../offscreen';
import { QUALITY, qualityLevel, type Quality } from './field';

/* ------------------------------------------------------------------ shader source */

/** GLSL shared by every aura shader: uniforms, hashes, value noise, fbm (octaves by quality) and the palette. */
export const AURA_HEAD = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uPtr; uniform float uPtrOn;
uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform float uScale; uniform int uQ; uniform vec4 uTap;
out vec4 outColor;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 hash2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.; float a = .5; int oct = 3 + uQ;
  for (int i = 0; i < 7; i++) { if (i >= oct) break; v += a * noise(p); p = p * 2.02 + vec2(3.1, 1.7); a *= .5; }
  return v;
}
vec3 pal(float t) { t = clamp(t, 0., 1.); return t < .5 ? mix(uC0, uC1, t * 2.) : mix(uC1, uC2, t * 2. - 1.); }
vec2 toP(vec2 uv) { return (uv - .5) * vec2(uRes.x / uRes.y, 1.) * uScale * 2.; }
`;

/** The full fragment shader for one aura spec: head, the spec's helper functions, then `main()` around its body. */
export function auraSource(spec: Pick<AuraSpec, 'lib' | 'body'>): string {
  return `${AURA_HEAD}${spec.lib ?? ''}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = toP(uv);
  vec2 m = toP(uPtr);
  float t = uTime;
  vec3 col = uC0;
  ${spec.body}
  outColor = vec4(clamp(col, 0., 1.), 1.);
}`;
}

export interface AuraSpec {
  name: string;
  description: string;
  /** Default palette: background, mid, accent. */
  colors: [string, string, string];
  /** Helper functions placed before `main()`. */
  lib?: string;
  /** Body of `main()`: `uv`, `p` (centred, aspect-corrected), `m` (the light, same space), `t` are in scope; set `col`. */
  body: string;
  /** Resolution factor for heavy shaders (default 1). */
  cost?: number;
  /** CSS background for the fallback, from the three colours. */
  css: (c: [string, string, string]) => string;
}

/* ------------------------------------------------------------------ the sixteen shaders */

const lin = (a: string, b: string, c: string, deg = 160) => `linear-gradient(${deg}deg, ${a}, ${b} 55%, ${c})`;
const rad = (at: string, c: string, size = '60% 60%') => `radial-gradient(${size} at ${at}, ${c}, transparent 70%)`;

export const AURA_SPECS: AuraSpec[] = [
  {
    name: 'plasma',
    description: 'Demo-scene plasma: interfering sine fields in your palette, one wave centred on the pointer (WebGL2 shader; CSS gradient without it).',
    colors: ['#1a0b3b', '#e0457b', '#ffd166'],
    body: `float v = sin(p.x * 3. + t) + sin((p.y * 3. + t) * .9) + sin((p.x + p.y) * 2.5 + t * 1.3) + sin(length(p - m) * 5. - t * 2.) * (.6 + .6 * uPtrOn);
  col = pal(.5 + .5 * sin(v * 1.2));`,
    css: ([a, b, c]) => `${rad('30% 30%', c)}, ${rad('70% 70%', b)}, ${lin(a, b, a)}`,
  },
  {
    name: 'glitter-glint',
    description: 'A field of tiny tilted flakes; the ones that face the light (the pointer, or a drifting light) glint (WebGL2 shader; CSS approximation without it).',
    colors: ['#14141c', '#3b3b52', '#fff3c4'],
    body: `vec2 g = p * 28.; vec2 id = floor(g); vec2 f = fract(g) - .5;
  vec2 r = hash2(id); float a = r.x * 6.2831; vec2 n = vec2(cos(a), sin(a));
  vec2 L = normalize(m - p + vec2(1e-4));
  float facing = pow(max(0., dot(n, L) * .5 + .5), 24.);
  float tw = .5 + .5 * sin(t * 3. + r.y * 40.);
  float flake = smoothstep(.32, .0, length(f - (r - .5) * .3));
  col = mix(uC0, uC1, .25 + .5 * fbm(p * 2.)) + uC2 * flake * facing * (.4 + .6 * tw) * 2.5;`,
    css: ([a, b, c]) => `radial-gradient(1px 1px at 20% 30%, ${c}, transparent), radial-gradient(1px 1px at 70% 60%, ${c}, transparent), radial-gradient(1px 1px at 45% 80%, ${c}, transparent), ${lin(a, b, a)}`,
  },
  {
    name: 'stone-veins',
    description: 'Polished stone: warped noise cut into thin veins, with a soft sheen under the pointer (WebGL2 shader; CSS approximation without it).',
    colors: ['#ece8e1', '#cfc8bd', '#3a3a40'],
    body: `vec2 q = vec2(fbm(p * 1.5 + t * .02), fbm(p * 1.5 + vec2(5.2, 1.3)));
  float v = abs(sin((p.x + p.y * .4) * 3. + 4. * fbm(p * 2. + q * 2.)));
  float vein = pow(1. - v, 6.);
  col = mix(mix(uC0, uC1, fbm(p * 3.) * .8), uC2, vein) + pow(max(0., 1. - length(p - m) * .8), 3.) * .18;`,
    css: ([a, b, c]) => `linear-gradient(115deg, transparent 46%, ${c} 48%, transparent 50%), ${lin(a, b, a, 200)}`,
  },
  {
    name: 'ripple-pool',
    description: 'A water surface lit from above; a tap (or Enter / Space) drops a ring of ripples where you are (WebGL2 shader; CSS approximation without it).',
    colors: ['#073b4c', '#118ab2', '#e6fbff'],
    lib: `
float wave(vec2 p, float t) {
  vec2 tp = toP(uTap.xy); float d = length(p - tp); float a = uTap.z;
  float w = sin(d * 26. - a * 10.) * exp(-d * 2.2) * exp(-a * .8) * smoothstep(a * 1.2 + .1, a * 1.2 - .1, d) * uTap.w;
  float amb = 0.;
  for (int i = 0; i < 3; i++) { vec2 s = vec2(sin(t * .31 + float(i) * 2.1), cos(t * .23 + float(i) * 1.3)) * .9; amb += sin(length(p - s) * 16. - t * 2.6) * .05; }
  return w * .25 + amb;
}`,
    body: `float e = .004; float h = wave(p, t);
  vec2 gr = vec2(wave(p + vec2(e, 0.), t) - h, wave(p + vec2(0., e), t) - h) / e;
  vec3 n = normalize(vec3(-gr * .6, 1.));
  float spec = pow(max(0., dot(n, normalize(vec3(.4, .6, 1.)))), 40.);
  col = mix(uC0, uC1, .45 + h * 2.) + uC2 * spec * .9;`,
    css: ([a, b, c]) => `repeating-radial-gradient(circle at 50% 50%, transparent 0 18px, ${c}22 19px 21px), ${lin(a, b, a)}`,
  },
  {
    name: 'kinetic-dots',
    description: 'A grid of dots carried by a travelling wave and pushed aside around the pointer (WebGL2 shader; CSS dot grid without it).',
    colors: ['#0d1117', '#3b82f6', '#a5f3fc'],
    lib: `
vec4 dotAt(vec2 p, vec2 m, float t) {
  float cell = .09; vec2 base = floor(p / cell); float best = 1e9; float wave = 0.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = (base + vec2(float(i), float(j)) + .5) * cell;
    float w = sin(c.x * 4. + t * 1.6) * cos(c.y * 3. - t * 1.2);
    vec2 away = c - m; float dm = length(away);
    vec2 cp = c + vec2(0., w * .02) + away / (dm + 1e-3) * exp(-dm * 4.) * .06 * (.4 + .6 * uPtrOn);
    float r = cell * (.18 + .14 * (w * .5 + .5));
    float d = length(p - cp) - r;
    if (d < best) { best = d; wave = w; }
  }
  return vec4(best, wave, 0., 0.);
}`,
    body: `vec4 d = dotAt(p, m, t);
  col = mix(uC0, mix(uC1, uC2, .5 + .5 * d.y), smoothstep(.006, -.006, d.x));`,
    css: ([a, b]) => `radial-gradient(circle, ${b} 0 3px, transparent 3.5px) 0 0 / 22px 22px, ${a}`,
  },
  {
    name: 'sdf-morph',
    description: 'One shape morphing circle → squircle → soft star and back, drawn from signed distance fields with a glow (WebGL2 shader; CSS approximation without it).',
    colors: ['#0b0b12', '#7c5cff', '#ff7ab6'],
    lib: `
float sdSquircle(vec2 p, float r, float n) { p = abs(p); return pow(pow(p.x, n) + pow(p.y, n), 1. / n) - r; }
float sdStar(vec2 p, float r, float k) { float a = atan(p.y, p.x); return (length(p) - r * (1. + k * cos(5. * a))) * .8; }
float shapeAt(vec2 q, float i) { return i < .5 ? length(q) - .55 : i < 1.5 ? sdSquircle(q, .55, 4.) : sdStar(q, .5, .12); }`,
    body: `float s = fract(t * .08) * 3.; float i = floor(s); float f = smoothstep(.15, .85, fract(s));
  vec2 q = p - m * .15;
  float d = mix(shapeAt(q, i), shapeAt(q, mod(i + 1., 3.)), f);
  float rings = .5 + .5 * sin(d * 60. - t * 2.);
  vec3 bg = uC0 + uC1 * rings * exp(-max(d, 0.) * 4.) * .12;
  col = mix(bg + uC2 * exp(-abs(d) * 6.) * .6, mix(uC1, uC2, .5 + .5 * q.y), smoothstep(.006, -.006, d));`,
    css: ([a, b, c]) => `radial-gradient(circle at 50% 50%, ${b} 0 30%, ${c}66 31%, transparent 48%), ${a}`,
  },
  {
    name: 'light-leaks',
    description: 'Warm film light leaks drifting in from the edges, with fine grain (WebGL2 shader; CSS gradients without it).',
    colors: ['#120c08', '#ff8a3d', '#ffd29a'],
    body: `vec3 acc = uC0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    vec2 c = vec2(sin(t * .11 + fi * 1.7) * 1.1 * uRes.x / uRes.y, cos(t * .09 + fi * 2.3) * .8) * uScale;
    float d = length(p - c);
    acc += (fi < 2. ? uC1 : uC2) * exp(-d * d * 1.4) * (.45 + .4 * sin(t * .3 + fi));
  }
  acc += uC2 * exp(-length(p - m) * 2.) * .25 * uPtrOn;
  col = acc + (hash(gl_FragCoord.xy + fract(t) * 100.) - .5) * .04;`,
    css: ([a, b, c]) => `${rad('0% 20%', b, '55% 70%')}, ${rad('100% 90%', c, '50% 60%')}, ${a}`,
  },
  {
    name: 'ocean-swell',
    description: 'Open sea towards the horizon: summed directional waves with sun glitter; the sun follows the pointer (WebGL2 shader; CSS gradient without it).',
    colors: ['#03253f', '#5fa8d3', '#fff1c1'],
    lib: `
float sea(vec2 x, float t) {
  float h = 0.; float a = .5; int n = 4 + uQ * 2;
  for (int i = 0; i < 10; i++) {
    if (i >= n) break;
    float fi = float(i); vec2 dir = normalize(vec2(cos(fi * 1.3), sin(fi * 1.7) + .2));
    h += a * sin(dot(dir, x) * (1. + fi * .7) * 2. + t * (1. + fi * .3)); a *= .62;
  }
  return h;
}`,
    body: `float hz = .8;
  if (uv.y > hz) {
    col = mix(uC1 * 1.1, uC1 * .5 + uC2 * .5, (uv.y - hz) / (1. - hz));
  } else {
    float z = .4 / (hz - uv.y);
    vec2 x = vec2(p.x * z, z + t * .3);
    float e = .01; float h = sea(x, t);
    vec2 gr = vec2(sea(x + vec2(e, 0.), t) - h, sea(x + vec2(0., e), t) - h) / e;
    vec3 n = normalize(vec3(-gr * .25, 1.));
    vec3 sun = normalize(vec3((uPtr.x - .5) * 2., .6, .5));
    float spec = pow(max(0., dot(reflect(-sun, n), vec3(0., 0., 1.))), 60.);
    float fres = pow(1. - n.z, 3.);
    col = mix(uC0, uC1, .35 + .12 * h) + uC2 * (spec * 1.5 + fres * .5);
    col = mix(col, uC1 * 1.1, smoothstep(4., 24., z));
  }`,
    cost: 0.8,
    css: ([a, b, c]) => `linear-gradient(180deg, ${b} 0 20%, ${c}55 20.5%, ${a} 60%)`,
  },
  {
    name: 'grid-tunnel',
    description: 'Flying down a tunnel of grid lines that bends toward the pointer (WebGL2 shader; CSS approximation without it).',
    colors: ['#05010f', '#00e0ff', '#ff3df2'],
    body: `vec2 q = p - m * .3; float r = length(q); float a = atan(q.y, q.x);
  float z = .35 / max(r, .02) + t * 1.2; float u = a / 6.2831 * 12.;
  float g = min(abs(fract(u) - .5), abs(fract(z) - .5));
  float w = fwidth(u) + fwidth(z);
  float line = 1. - smoothstep(.0, max(.02, w), g);
  col = mix(uC0, mix(uC1, uC2, .5 + .5 * sin(z * .5)), line * smoothstep(0., .6, r)) + uC2 * exp(-r * 8.) * .3;`,
    css: ([a, b, c]) => `repeating-radial-gradient(circle at 50% 50%, ${b}55 0 1px, transparent 2px 24px), repeating-conic-gradient(from 0deg at 50% 50%, ${c}33 0 1deg, transparent 1.5deg 30deg), ${a}`,
  },
  {
    name: 'silk-folds',
    description: 'Folds of silk lit by a light that follows the pointer (WebGL2 shader; CSS approximation without it).',
    colors: ['#2b0f2e', '#b23a8a', '#ffd6f0'],
    lib: `
float silk(vec2 p, float t) { p += .3 * vec2(sin(p.y * 1.3 + t * .4), cos(p.x * 1.1 - t * .3)); return sin(p.x * 2.2 + sin(p.y * 1.7 + t * .5) * 1.4 + t * .3); }`,
    body: `float e = .003; float h = silk(p, t);
  vec2 gr = vec2(silk(p + vec2(e, 0.), t) - h, silk(p + vec2(0., e), t) - h) / e;
  vec3 n = normalize(vec3(-gr * .35, 1.)); vec3 L = normalize(vec3(m - p, .9));
  col = mix(uC0, uC1, max(0., dot(n, L))) + uC2 * pow(max(0., dot(reflect(-L, n), vec3(0., 0., 1.))), 24.) * .7;`,
    css: ([a, b, c]) => `repeating-linear-gradient(100deg, ${a} 0, ${b} 9%, ${c}88 12%, ${b} 15%, ${a} 26%)`,
  },
  {
    name: 'woven-sheen',
    description: 'Threads woven over and under, with a sheen that turns with the light direction (WebGL2 shader; CSS approximation without it).',
    colors: ['#1d1a16', '#8c6b4a', '#f3e2c7'],
    body: `vec2 g = p * 14.; vec2 id = floor(g); vec2 f = fract(g);
  bool vTop = mod(id.x + id.y, 2.) < .5;
  float prof = vTop ? sin(f.x * 3.1416) : sin(f.y * 3.1416);
  vec2 L = normalize(m - p + vec2(1e-4));
  float aniso = vTop ? abs(L.x) : abs(L.y);
  float sheen = pow(prof, 3.) * (.3 + .7 * aniso) * (.6 + .4 * sin(t * .5 + (vTop ? p.y : p.x) * 3.));
  vec3 thread = vTop ? uC1 : mix(uC1, uC2, .35);
  col = mix(uC0, thread * (.55 + .45 * prof) + uC2 * sheen * .6, smoothstep(.02, .1, prof));`,
    css: ([a, b, c]) => `repeating-linear-gradient(0deg, ${b} 0 6px, ${a} 6px 7px), repeating-linear-gradient(90deg, ${c}55 0 6px, transparent 6px 14px)`,
  },
  {
    name: 'hex-pulse',
    description: 'A honeycomb whose cells pulse in rings from the pointer; a tap or Enter / Space sends one bright ring out (WebGL2 shader; CSS approximation without it).',
    colors: ['#06141b', '#14b8a6', '#ccfbf1'],
    lib: `
vec4 hexCoord(vec2 p) { vec2 r = vec2(1., 1.7320508); vec2 h = r * .5; vec2 a = mod(p, r) - h; vec2 b = mod(p - h, r) - h; vec2 gv = dot(a, a) < dot(b, b) ? a : b; return vec4(gv, p - gv); }`,
    body: `vec4 hc = hexCoord(p * 6.); vec2 q = abs(hc.xy); vec2 id = hc.zw / 6.;
  float hd = max(dot(q, normalize(vec2(1., 1.7320508))), q.x);
  float pulse = pow(sin(length(id - m) * 10. - t * 3.) * .5 + .5, 6.) * (.4 + .6 * uPtrOn);
  float tap = uTap.w * exp(-uTap.z * 1.2) * smoothstep(.25, 0., abs(length(id - toP(uTap.xy)) - uTap.z * 1.4));
  float glow = pulse + tap;
  col = mix(uC0 + uC1 * glow * .6, uC2 * (.3 + glow), smoothstep(.43, .48, hd) * (.4 + .6 * glow));`,
    css: ([a, b]) => `radial-gradient(circle, ${b}55 0 2px, transparent 3px) 0 0 / 26px 45px, radial-gradient(circle, ${b}55 0 2px, transparent 3px) 13px 22.5px / 26px 45px, ${a}`,
  },
  {
    name: 'cloud-sky',
    description: 'Drifting clouds lit from the side the sun is on; the sun follows the pointer (WebGL2 shader; CSS gradient without it).',
    colors: ['#3d7cc9', '#a7d3f5', '#ffe9b8'],
    body: `vec3 sky = mix(uC1, uC0, uv.y);
  vec2 q = p * 1.2 + vec2(t * .04, 0.);
  float c = fbm(q + fbm(q + t * .02) * .6);
  float cov = smoothstep(.45, .75, c);
  float lit = clamp(fbm(q + normalize(m - p + vec2(1e-4)) * .05) - c, -.2, .2) * 2.5;
  col = mix(sky + uC2 * exp(-length(p - m) * 6.) * .8, mix(uC2 * .8, vec3(1.), .55 + lit), cov);`,
    css: ([a, b, c]) => `${rad('70% 30%', '#ffffffcc', '40% 25%')}, ${rad('25% 60%', '#ffffffaa', '35% 20%')}, ${rad('80% 20%', c, '20% 20%')}, linear-gradient(180deg, ${a}, ${b})`,
  },
  {
    name: 'nebula',
    description: 'Slowly turning clouds of coloured gas with twinkling stars (WebGL2 shader; CSS gradients without it).',
    colors: ['#03030a', '#6d28d9', '#22d3ee'],
    body: `float a = t * .02; mat2 R = mat2(cos(a), -sin(a), sin(a), cos(a)); vec2 q = R * p;
  float n1 = fbm(q * 1.4 + fbm(q * 2. + t * .03)); float n2 = fbm(q * 2.6 - t * .02 + 3.);
  col = uC0 + uC1 * pow(n1, 2.5) * 1.6 + uC2 * pow(n2, 3.) * 1.4;
  vec2 sg = floor(gl_FragCoord.xy / 2.);
  col += step(.996, hash(sg)) * (.6 + .4 * sin(t * 2. + hash(sg + 1.) * 30.)) * .9;
  col += uC2 * exp(-length(p - m) * 3.) * .2 * uPtrOn;`,
    css: ([a, b, c]) => `${rad('30% 40%', `${b}aa`, '60% 50%')}, ${rad('70% 65%', `${c}88`, '50% 45%')}, ${a}`,
  },
  {
    name: 'prism-bands',
    description: 'A beam of light split into a spectrum, as through a prism; its angle follows the pointer (WebGL2 shader; CSS gradient without it).',
    colors: ['#0a0a0f', '#ffffff', '#ffffff'],
    lib: `
vec3 spectrum(float x) { return clamp(vec3(abs(x * 6. - 3.) - 1., 2. - abs(x * 6. - 2.), 2. - abs(x * 6. - 4.)), 0., 1.); }`,
    body: `vec2 dir = normalize(vec2(1., .35 + (uPtr.y - .5)));
  float s = dot(p, dir); float across = dot(p, vec2(-dir.y, dir.x));
  float beam = exp(-across * across * 8.);
  vec3 rb = spectrum(fract(s * .35 + across * .9 + t * .05));
  float glint = pow(.5 + .5 * sin(across * 40. + s * 6. - t), 8.) * .3;
  col = mix(uC0, rb * 1.1 + glint * uC2, beam * .85) + uC1 * .03;`,
    css: ([a]) => `linear-gradient(160deg, transparent 30%, #ff004466 38%, #ffcc0066 44%, #00ff8866 50%, #0088ff66 56%, #8800ff66 62%, transparent 70%), ${a}`,
  },
  {
    name: 'terrain-flight',
    description: 'Flying low over ray-marched hills into haze; the view leans toward the pointer (WebGL2 shader, rendered at a lower resolution; CSS gradient without it).',
    colors: ['#f5d0a9', '#8ec5e8', '#3f6b4b'],
    lib: `
float terr(vec2 x) { return fbm(x * .25) * 3.2 - 1.; }`,
    body: `vec3 ro = vec3(0., 2.2, t * 1.2);
  vec3 rd = normalize(vec3(p.x * .5 + (uPtr.x - .5) * .6, p.y * .5 - .25 + (uPtr.y - .5) * .3, 1.2));
  float d = 0.; bool hit = false; int steps = 40 + uQ * 20;
  for (int i = 0; i < 120; i++) {
    if (i >= steps) break;
    vec3 x = ro + rd * d; float h = x.y - terr(x.xz);
    if (h < .01 * d) { hit = true; break; }
    d += max(.02, h * .5);
    if (d > 40.) break;
  }
  vec3 sky = mix(uC1, uC0, clamp(1. - rd.y * 3., 0., 1.));
  col = sky;
  if (hit) {
    vec3 x = ro + rd * d; float e = .05;
    vec3 n = normalize(vec3(terr(x.xz - vec2(e, 0.)) - terr(x.xz + vec2(e, 0.)), 2. * e, terr(x.xz - vec2(0., e)) - terr(x.xz + vec2(0., e))));
    float dif = max(0., dot(n, normalize(vec3(.6, .7, -.3))));
    col = mix(mix(uC2 * .45, uC2 * 1.2, dif), sky, 1. - exp(-d * .06));
  }`,
    cost: 0.55,
    css: ([a, b, c]) => `linear-gradient(180deg, ${b} 0, ${a} 52%, ${c} 53%, ${c} 100%)`,
  },
];

/* ------------------------------------------------------------------ runner */

const num = (v: unknown, fallback: number, lo: number, hi: number): number => {
  const n = typeof v === 'number' ? v : v === undefined || v === null || v === '' ? NaN : Number(v);
  return Math.max(lo, Math.min(hi, Number.isFinite(n) ? n : fallback));
};

/** `#rgb` / `#rrggbb` → 0–1 floats (null for anything else). */
export function hexToRgb(v: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
}

/** The three palette colours from `colors` (array or a space / comma list of hex colours), each falling back to the default. */
export function auraColors(option: unknown, defaults: [string, string, string]): [string, string, string] {
  const list = Array.isArray(option) ? option.map(String) : typeof option === 'string' ? option.split(/[\s,]+/).filter(Boolean) : [];
  // always six-digit hex, so the CSS fallback can append an alpha pair safely
  const six = (v: string) => `#${hexToRgb(v)!.map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('')}`;
  return defaults.map((d, i) => six(list[i] && hexToRgb(list[i]) ? list[i] : d)) as [string, string, string];
}

/** Device-pixel-ratio cap for a quality level and a shader's cost. */
export function auraDpr(level: Quality, cost = 1, dpr = 1): number {
  return Math.max(0.35, Math.min(dpr, QUALITY[level].dpr) * Math.min(1, Math.max(0.2, cost)));
}

/** Where the light drifts when no pointer or focus is guiding it (0–1, y up). */
export const idleLight = (t: number): [number, number] => [0.5 + 0.28 * Math.sin(t * 0.31), 0.5 + 0.22 * Math.cos(t * 0.23)];

const QI: Record<Quality, number> = { low: 0, medium: 1, high: 2, ultra: 3 };

const VERT = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

function program(gl: WebGL2RenderingContext, frag: string): WebGLProgram | null {
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, VERT);
  const fs = sh(gl.FRAGMENT_SHADER, frag);
  if (!vs || !fs) return null;
  const p = gl.createProgram();
  if (!p) return null;
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.bindAttribLocation(p, 0, 'a');
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

/** Mount one aura shader behind `el`. Returns the cleanup, which puts the element back exactly as it was. */
export function mountAura(el: HTMLElement, spec: AuraSpec, o: Record<string, unknown>, ctx: EffectContext): () => void {
  const level = qualityLevel(o.quality);
  const auto = String(o.quality ?? 'auto').toLowerCase() === 'auto';
  const colors = auraColors(o.colors, spec.colors);
  const speed = num(o.speed, 1, 0, 4);
  const scale = num(o.scale, 1, 0.25, 4);
  const had = el.hasAttribute('style');
  const undo: (() => void)[] = [() => !had && !el.style.length && el.removeAttribute('style')];
  const style = (k: 'position' | 'isolation', v: string) => {
    const prev = el.style[k];
    el.style[k] = v;
    undo.push(() => (el.style[k] = prev));
  };
  if (getComputedStyle(el).position === 'static') style('position', 'relative');
  style('isolation', 'isolate');

  const css = () => {
    const layer = document.createElement('div');
    layer.setAttribute('aria-hidden', 'true');
    layer.setAttribute('data-usa-fx-layer', `${spec.name}-css`);
    layer.style.cssText = 'position:absolute;inset:0;z-index:-1;pointer-events:none;border-radius:inherit;';
    layer.style.background = spec.css(colors);
    el.prepend(layer);
    el.setAttribute('data-usa-fx-fallback', 'css');
    el.dataset.usaBackend = 'css';
    const a = ctx.reduced ? null : ctx.animate(layer, [{ transform: 'scale(1) translate(0, 0)' }, { transform: 'scale(1.06) translate(-1.5%, 1%)' }], { duration: 16000 / Math.max(0.1, speed), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    return () => {
      a?.cancel();
      layer.remove();
      el.removeAttribute('data-usa-fx-fallback');
      delete el.dataset.usaBackend;
    };
  };

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('data-usa-fx-layer', spec.name);
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:inherit;display:block;';
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: false }) as WebGL2RenderingContext | null;
  } catch {
    gl = null;
  }
  const prog = gl ? program(gl, auraSource(spec)) : null;
  const finish = () => undo.splice(0).reverse().forEach((f) => f());
  if (!gl || !prog) {
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    const off = css();
    return () => {
      off();
      finish();
    };
  }
  const g = gl;
  el.prepend(canvas);
  el.dataset.usaBackend = 'webgl2';
  g.useProgram(prog);
  const buf = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, buf);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0);
  g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const U = (n: string) => g.getUniformLocation(prog, n);
  colors.forEach((c, i) => g.uniform3fv(U(`uC${i}`), hexToRgb(c)!));
  g.uniform1f(U('uScale'), scale);
  g.uniform1i(U('uQ'), QI[level]);
  const uRes = U('uRes');
  const uTime = U('uTime');
  const uPtr = U('uPtr');
  const uPtrOn = U('uPtrOn');
  const uTap = U('uTap');

  // light, pointer and taps (every pointer type; keyboard focus counts as pointing, Enter / Space as a tap)
  const light = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, on: 0, guided: false };
  const tap = { x: 0.5, y: 0.5, at: -1e9 };
  let clock = 0;
  const local = (cx: number, cy: number) => {
    const r = el.getBoundingClientRect();
    return [(cx - r.left) / Math.max(1, r.width), 1 - (cy - r.top) / Math.max(1, r.height)] as const;
  };
  const move = (e: PointerEvent) => {
    [light.tx, light.ty] = local(e.clientX, e.clientY);
    light.guided = true;
  };
  const down = (e: PointerEvent) => {
    move(e);
    [tap.x, tap.y] = local(e.clientX, e.clientY);
    tap.at = clock;
  };
  const leave = () => (light.guided = false);
  const focusAt = (t: EventTarget | null) => {
    if (!(t instanceof Element) || t === el) return null;
    const r = t.getBoundingClientRect();
    return local(r.left + r.width / 2, r.top + r.height / 2);
  };
  const focusin = (e: FocusEvent) => {
    const at = focusAt(e.target);
    if (!at) return;
    [light.tx, light.ty] = at;
    light.guided = true;
  };
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const at = focusAt(e.target) ?? ([0.5, 0.5] as const);
    [tap.x, tap.y] = at;
    tap.at = clock;
  };
  const listen: [string, EventListener][] = [
    ['pointermove', move as EventListener],
    ['pointerdown', down as EventListener],
    ['pointerleave', leave],
    ['focusin', focusin as EventListener],
    ['focusout', leave],
    ['keydown', key as EventListener],
  ];
  if (!ctx.reduced) for (const [n, f] of listen) el.addEventListener(n, f, { passive: true });

  let res = 1;
  const size = () => {
    const r = el.getBoundingClientRect();
    const dpr = auraDpr(level, spec.cost, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1) * res;
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    g.viewport(0, 0, w, h);
    g.uniform2f(uRes, w, h);
  };
  const draw = () => {
    g.uniform1f(uTime, clock * speed + 11.3);
    g.uniform2f(uPtr, light.x, light.y);
    g.uniform1f(uPtrOn, light.on);
    g.uniform4f(uTap, tap.x, tap.y, Math.max(0, (clock - tap.at) * Math.max(0.25, speed)), clock - tap.at < 6 ? 1 : 0);
    g.drawArrays(g.TRIANGLES, 0, 3);
  };
  size();
  draw();
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => (size(), ctx.reduced && draw())) : null;
  ro?.observe(el);

  // adaptive resolution for quality "auto": if frames run slow for a while, render fewer pixels
  let slow = 0;
  const stopLoop = ctx.reduced
    ? () => undefined
    : onFrame((_t, dtRaw) => {
        const dt = Math.min(64, dtRaw);
        clock += dt / 1000;
        if (!light.guided) [light.tx, light.ty] = idleLight(clock);
        const k = 1 - Math.exp(-dt / 90);
        light.x += (light.tx - light.x) * k;
        light.y += (light.ty - light.y) * k;
        light.on += ((light.guided ? 1 : 0) - light.on) * k;
        if (auto && res > 0.5) {
          slow = dtRaw > 28 ? slow + 1 : Math.max(0, slow - 2);
          if (slow > 90) {
            res = Math.max(0.5, res * 0.8);
            slow = 0;
            size();
          }
        }
        draw();
      }, canvas);

  let fallbackOff: (() => void) | null = null;
  const lost = (e: Event) => {
    // the GPU took the context back (sleep, driver reset, too many contexts): carry on with the CSS version
    e.preventDefault?.();
    stopLoop();
    canvas.remove();
    fallbackOff = fallbackOff ?? css();
  };
  canvas.addEventListener('webglcontextlost', lost);
  let done = false;
  return () => {
    if (done) return;
    done = true;
    stopLoop();
    ro?.disconnect();
    for (const [n, f] of listen) el.removeEventListener(n, f);
    canvas.removeEventListener('webglcontextlost', lost);
    fallbackOff?.();
    if (!g.isContextLost()) {
      g.deleteBuffer(buf);
      g.deleteProgram(prog);
      g.getExtension('WEBGL_lose_context')?.loseContext();
    }
    canvas.remove();
    if (el.dataset.usaBackend === 'webgl2') delete el.dataset.usaBackend;
    finish();
  };
}

/* ------------------------------------------------------------------ registry */

const auraEffect = (s: AuraSpec): EffectDefinition => ({
  name: s.name,
  kind: 'background',
  reduced: 'run',
  description: s.description,
  defaults: { quality: 'auto', speed: 1, scale: 1, colors: s.colors.join(' ') },
  run: (el, o, ctx) => mountAura(el, s, o, ctx),
});

export const AURA_FX: EffectDefinition[] = /*#__PURE__*/ AURA_SPECS.map(auraEffect);

/** What each aura effect is made with: every one is a GPU fragment shader (with a labelled CSS fallback). */
export const AURA_TECH: Record<string, 'shader'> = /*#__PURE__*/ Object.fromEntries(AURA_SPECS.map((s) => [s.name, 'shader' as const]));

export function registerAuraPack(): void {
  registerEffects(AURA_FX);
}
