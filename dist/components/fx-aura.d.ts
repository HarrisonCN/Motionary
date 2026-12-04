type MotionSensitivity = 'full' | 'gentle' | 'minimal' | 'static';
type Cleanup = () => void;

/**
 * 5.0 — unified plugin-style effect registration. Every effect (built-in or
 * yours) is a plain object registered once and played the same way:
 * `playEffect(el, name)`, `bindEffect(el, name, { trigger })` or
 * `<usa-fx effect="name" trigger="click">`. Effects get a context that
 * already applies reduced motion, motion sensitivity, intensity and the
 * animation budget.
 */

declare const EFFECT_KINDS: readonly ["enter", "exit", "attention", "click", "hover", "card", "loop", "page", "background", "text", "cursor", "scroll"];
type EffectKind = (typeof EFFECT_KINDS)[number];
interface EffectContext {
    /** Reduced motion applies (OS setting, `minimal` / `static` sensitivity). */
    readonly reduced: boolean;
    readonly sensitivity: MotionSensitivity;
    /** The triggering event (pointer position for click effects), if any. */
    readonly event?: Event;
    /** `el.animate()` with the library's motion rules (may return `null`). */
    animate(el: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions): Animation | null;
    /** Register teardown for long-running effects (loops, listeners). */
    onCleanup(fn: Cleanup): void;
}
interface EffectDefinition<O extends Record<string, unknown> = Record<string, any>> {
    /** Unique, kebab-case. */
    name: string;
    kind: EffectKind;
    /** One line for docs and the gallery. */
    description?: string;
    /** Option defaults (merged under the caller's options). */
    defaults?: Partial<O>;
    /**
     * Under reduced motion: `'skip'` (do nothing — default for loop, background
     * and cursor effects) or `'run'` (run with `ctx.reduced === true`, the
     * effect degrades itself — default for everything else).
     */
    reduced?: 'skip' | 'run';
    /** Play the effect. Return an Animation / Promise to be awaited, or a cleanup. */
    run(el: HTMLElement, options: O, ctx: EffectContext): void | Cleanup | Animation | null | Promise<unknown>;
}

/**
 * 17.28 — Field pack (`motionary/fx/field` = `motionary/components/fx-field`): six effects for surfaces and backgrounds,
 * registered through `registerEffect()`. Each is persistent: run it once (`bindEffect(el, name, { trigger: 'load' })` or
 * `<usa-fx trigger="load">`) and it keeps reacting until the returned cleanup runs.
 *
 * What each one really is, so a page can choose honestly:
 * - `marbling` — Canvas 2D. Paper marbling: drops of ink float on the surface and keep their area exactly as they push
 *   each other aside; drag through them to comb, tap to drop more ink. Jaffer's marbling maths on the CPU, not a shader.
 * - `moire-field` — styles only. Two sets of fine rings interfere into large moving patterns; one set follows the pointer.
 * - `caustics` — a real WebGL2 fragment shader (rippled light like the floor of a pool), lit from the pointer. Without
 *   WebGL2 it falls back to a CSS gradient approximation and marks the element `data-usa-fx-fallback="css"`.
 * - `chromatic-split` — a CSS / SVG approximation of lens colour fringing: red and cyan copies of the element (as
 *   `drop-shadow` filters) part in the direction the pointer moves and settle back on a spring. No shader.
 * - `directional-hover` — a fill slides in from the edge the pointer came in by and leaves by the edge it went out by.
 *   CSS `clip-path` on a layer.
 * - `surface-dent` — the surface gives under a press: a soft dent with shading under the pointer (or the centre, for
 *   Enter / Space) that springs back without wobbling. CSS gradients.
 *
 * Input: everything works with mouse, pen, touch and trackpad (pointer events) and with the keyboard (focus counts as
 * hover; Enter / Space as a press). On screens without hover, hover effects answer to a press instead.
 * Performance: canvases stop off screen and in hidden tabs, keep the device-pixel ratio under a cap and size their work
 * by `quality` (`low` | `medium` | `high` | `ultra` | `auto`, the default, which reads the device). Reduced motion:
 * the background effects draw one still frame; the hover and press effects keep their end state without motion.
 */

type Quality = 'low' | 'medium' | 'high' | 'ultra';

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

/** GLSL shared by every aura shader: uniforms, hashes, value noise, fbm (octaves by quality) and the palette. */
declare const AURA_HEAD = "#version 300 es\nprecision highp float;\nuniform vec2 uRes; uniform float uTime; uniform vec2 uPtr; uniform float uPtrOn;\nuniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform float uScale; uniform int uQ; uniform vec4 uTap;\nout vec4 outColor;\nfloat hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }\nvec2 hash2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }\nfloat noise(vec2 p) {\n  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3. - 2. * f);\n  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y);\n}\nfloat fbm(vec2 p) {\n  float v = 0.; float a = .5; int oct = 3 + uQ;\n  for (int i = 0; i < 7; i++) { if (i >= oct) break; v += a * noise(p); p = p * 2.02 + vec2(3.1, 1.7); a *= .5; }\n  return v;\n}\nvec3 pal(float t) { t = clamp(t, 0., 1.); return t < .5 ? mix(uC0, uC1, t * 2.) : mix(uC1, uC2, t * 2. - 1.); }\nvec2 toP(vec2 uv) { return (uv - .5) * vec2(uRes.x / uRes.y, 1.) * uScale * 2.; }\n";
/** The full fragment shader for one aura spec: head, the spec's helper functions, then `main()` around its body. */
declare function auraSource(spec: Pick<AuraSpec, 'lib' | 'body'>): string;
interface AuraSpec {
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
declare const AURA_SPECS: AuraSpec[];
/** `#rgb` / `#rrggbb` → 0–1 floats (null for anything else). */
declare function hexToRgb(v: string): [number, number, number] | null;
/** The three palette colours from `colors` (array or a space / comma list of hex colours), each falling back to the default. */
declare function auraColors(option: unknown, defaults: [string, string, string]): [string, string, string];
/** Device-pixel-ratio cap for a quality level and a shader's cost. */
declare function auraDpr(level: Quality, cost?: number, dpr?: number): number;
/** Where the light drifts when no pointer or focus is guiding it (0–1, y up). */
declare const idleLight: (t: number) => [number, number];
/** Mount one aura shader behind `el`. Returns the cleanup, which puts the element back exactly as it was. */
declare function mountAura(el: HTMLElement, spec: AuraSpec, o: Record<string, unknown>, ctx: EffectContext): () => void;
declare const AURA_FX: EffectDefinition[];
/** What each aura effect is made with: every one is a GPU fragment shader (with a labelled CSS fallback). */
declare const AURA_TECH: Record<string, 'shader'>;
declare function registerAuraPack(): void;

export { AURA_FX, AURA_HEAD, AURA_SPECS, AURA_TECH, auraColors, auraDpr, auraSource, hexToRgb, idleLight, mountAura, registerAuraPack };
export type { AuraSpec };
