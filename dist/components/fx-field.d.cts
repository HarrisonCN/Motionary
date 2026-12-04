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
declare const QUALITY_LEVELS: readonly Quality[];
/** Work per quality level: the device-pixel-ratio cap for canvases and the most outline points per marbling drop. */
declare const QUALITY: Record<Quality, {
    dpr: number;
    points: number;
}>;
/**
 * `auto` picks a level from what the device says about itself: data saver or ≤ 2 cores → low, ≤ 4 cores or ≤ 4 GB → medium,
 * otherwise high (ultra only when asked for). Anything else is read as a level name.
 */
declare function qualityLevel(option: unknown, device?: {
    cores?: number;
    memory?: number;
    saveData?: boolean;
}): Quality;
/**
 * Mathematical marbling (after Jaffer): dropping ink of radius `r` at (cx, cy) pushes every point outward so that areas
 * are kept. Returns the new position of (x, y).
 */
declare function inkDrop(x: number, y: number, cx: number, cy: number, r: number): [number, number];
/**
 * A stylus drawn through the ink along a line through (bx, by) in unit direction (mx, my): points are carried along the
 * line by `z`, less the further they are from it (half as far every `c` pixels). Also from Jaffer's marbling maths.
 */
declare function tineLine(x: number, y: number, bx: number, by: number, mx: number, my: number, z: number, c: number): [number, number];
/** Which edge a point (px from the box's top left) is nearest to: the side a pointer came in or went out by. */
declare function entryEdge(x: number, y: number, w: number, h: number): 'top' | 'right' | 'bottom' | 'left';
/** The `clip-path` that hides a fill layer against one edge (it then grows from that edge to `inset(0)`). */
declare const edgeClip: (edge: "top" | "right" | "bottom" | "left") => string;
declare const FIELD_FX: EffectDefinition[];
/** What each field effect is made with: `shader` (GPU program), `canvas` (2D canvas on the CPU) or `css` (styles only). */
declare const FIELD_TECH: Record<string, 'shader' | 'canvas' | 'css'>;
declare function registerFieldPack(): void;

export { FIELD_FX, FIELD_TECH, QUALITY as FX_QUALITY, QUALITY, QUALITY_LEVELS, edgeClip, entryEdge, qualityLevel as fxQualityLevel, inkDrop, qualityLevel, registerFieldPack, tineLine };
export type { Quality };
