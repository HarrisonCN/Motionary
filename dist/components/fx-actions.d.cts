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
 * 17.30 — Actions pack (`motionary/fx/actions` = `motionary/components/fx-actions`): forty pieces of press feedback,
 * each one a recognisable metaphor for what the press did (copied, sent, archived, locked, muted …), plus three
 * persistent direct-manipulation behaviours (hold to confirm, swipe to dismiss, pull and spring back).
 *
 * Input: every one-shot effect is a `click` effect, so a mouse, a pen, a finger, Enter and Space all play it; nothing
 * needs hover. Effects that start at a point use the press point, or the centre of the element (or of its icon) when the
 * click came from the keyboard. The three persistent behaviours take pointer, touch and keyboard input and leave
 * vertical page scrolling to the browser (`touch-action: pan-y` while they are bound).
 *
 * What it is made with: every effect here is CSS — Web Animations on transform, opacity and clip-path, plus a few
 * `aria-hidden` layers (`data-usa-fx-layer`) that are removed when the effect ends. No canvas, no shader.
 * `ACTIONS_TECH` says so per effect.
 *
 * Reduced motion: one-shot effects replace their movement with a short dim of the element (no travel, no scaling);
 * `hold-fill` still shows its progress (it is information, not decoration) and `swipe-dismiss` / `pull-stretch`
 * follow the finger but come back without flying or bouncing.
 */

/** Clamp `v` to [lo, hi]; non-numbers give `fallback`. */
declare function clampNum(v: unknown, lo: number, hi: number, fallback: number): number;
/**
 * Where a press happened inside a box of `w` × `h`: the pointer position when the click came from a pointer
 * (`detail > 0` and inside the box), otherwise the centre. Keyboard clicks have `detail === 0`.
 */
declare function pressPoint(ev: {
    clientX?: number;
    clientY?: number;
    detail?: number;
} | undefined, box: {
    left: number;
    top: number;
    width: number;
    height: number;
}): {
    x: number;
    y: number;
    fromPointer: boolean;
};
/** 3D tilt (degrees) that pushes the pressed point into the screen: pressing the right edge turns the right side away. */
declare function tiltFor(x: number, y: number, w: number, h: number, max?: number): {
    rx: number;
    ry: number;
};
/** Unit vector pointing from the press point to the centre (the way a pressed object recoils); zero at the centre. */
declare function recoilVector(x: number, y: number, w: number, h: number): {
    x: number;
    y: number;
};
/** The order `sort-shuffle` moves children into: reversed, so every child (but a middle one) travels. */
declare function shuffleOrder(n: number): number[];
/** Offset of a dragged element under rubber-band resistance: free up to `free` px, then each further px counts for less. */
declare function rubberBand(d: number, free: number, limit: number): number;
/** A damped spring released at `x0`: its position after `t` seconds (period `period` s, settling in about `settle` s). */
declare function springBack(x0: number, t: number, period?: number, settle?: number): number;
/** Hold-to-confirm progress after `dtMs` more of holding (`held`) or of letting go (drains three times faster). */
declare function holdProgress(p: number, dtMs: number, durationMs: number, held: boolean): number;
/** Vertices of a five-pointed star centred in a 24 × 24 box (outer radius 11, inner 4.6), as an SVG `points` string. */
declare function starPoints(outer?: number, inner?: number): string;
declare const ACTIONS_FX: EffectDefinition[];
/** Groups for docs and the demo page. */
declare const ACTIONS_GROUPS: Record<string, string[]>;
/** What each action effect is made with: all of them are `css` (Web Animations and styled layers, no canvas or shader). */
declare const ACTIONS_TECH: Record<string, 'css'>;
/** Register the forty action effects (idempotent). */
declare function registerActionsPack(): void;

export { ACTIONS_FX, ACTIONS_GROUPS, ACTIONS_TECH, clampNum, holdProgress, pressPoint, recoilVector, registerActionsPack, rubberBand, shuffleOrder, springBack, starPoints, tiltFor };
