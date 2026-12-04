type RangeName = 'cover' | 'contain' | 'entry' | 'exit';
type RangeEdge = `${RangeName} ${number}%` | string;
interface ScrollPresetOptions {
    range?: [RangeEdge, RangeEdge];
    map?: string | ((p: number) => number);
    stagger?: number;
    intensity?: number;
    spring?: boolean | {
        stiffness?: number;
        damping?: number;
    };
    once?: boolean;
    engine?: 'auto' | 'native' | 'js';
    reduced?: 'fade' | 'static' | 'full';
    media?: Record<string, Partial<Omit<ScrollPresetOptions, 'media'>>>;
    onProgress?: (progress: number) => void;
    /** Preset-specific settings (e.g. `direction` for `mask-wipe`). */
    [key: string]: unknown;
}
/** One moving part of a preset: what moves, its keyframes, and (optionally) another element whose scroll drives it. */
interface PresetTarget {
    el: Element;
    keyframes: Keyframe[];
    /** The element whose position in the viewport drives this target (default: the preset's element). */
    subject?: Element;
    /** Index in the stagger order (default: its position in the list). */
    order?: number;
}
interface ScrollPresetDefinition {
    name: string;
    description: string;
    /** Default range. */
    range: [RangeEdge, RangeEdge];
    /** Default stagger between targets. */
    stagger?: number;
    /** Build the moving parts for an element; `k` is the intensity. */
    targets(el: Element, k: number, options: ScrollPresetOptions): PresetTarget[];
    /** Style set on the element while the preset is on (and removed after), e.g. a perspective. */
    setup?(el: Element, options: ScrollPresetOptions): () => void;
}

/**
 * motionary/scroll-presets/narrative (17.29) — 41 more scroll presets for telling a story down a page: text that
 * lights up as it is read, grids and lists that assemble in a pattern, layouts that pan, open and hand over, SVG
 * charts and paths that draw, 3D hinges and turns, and pictures that move inside their frames.
 *
 * Every preset runs on the same engine as `motionary/scroll-presets`: it follows the scroll in both directions
 * (scroll back and it plays backwards), never takes over the scroll, takes the same options (`range`, `stagger`,
 * `intensity`, `map`, `spring`, `once`, `media`, `reduced`) and is removed completely by `destroy()`. With reduced
 * motion the movement is dropped: what was a fade stays a fade, and the rest is shown as it ends (`reduced: 'full'`
 * keeps the movement). Presets that change the page (split text into words, add a progress bar) only do so while
 * the movement runs, so with reduced motion the markup is left exactly as written.
 *
 * ```ts
 * import { scrollPreset } from 'motionary/scroll-presets';
 * import { registerNarrativePresets } from 'motionary/scroll-presets/narrative';
 * registerNarrativePresets();
 * scrollPreset(document.querySelector('blockquote'), 'word-light');
 * // or in HTML: <blockquote data-mo-scroll="word-light">…</blockquote> with applyScrollPresets()
 * ```
 */

/** Rank values, equal (to the pixel) values sharing a rank: the stagger order for wave-like presets. */
declare function rankOrder(values: number[], step?: number): number[];
/** A small deterministic hash in [0, 1): the same element index always lands in the same scattered spot. */
declare function scatter(i: number, salt?: number): number;
/** Group `n` items into at most `max` stagger steps, so long texts still finish inside the range. */
declare const bucket: (i: number, n: number, max: number) => number;
/** Every narrative preset definition, in the order the docs list them. */
declare const NARRATIVE_PRESETS: ScrollPresetDefinition[];
/** The presets grouped the way the docs and the demo group them. */
declare const NARRATIVE_GROUPS: Record<'text' | 'grid' | 'layout' | 'svg' | '3d' | 'image', string[]>;
type NarrativePresetName = 'word-light' | 'letter-cascade' | 'line-unmask' | 'word-focus' | 'marker-sweep' | 'tracking-settle' | 'weight-ramp' | 'outline-fill' | 'zigzag-in' | 'column-wave' | 'row-sweep' | 'diagonal-wave' | 'orbit-gather' | 'center-burst' | 'scatter-gather' | 'domino-fall' | 'horizontal-pan' | 'rounded-expand' | 'split-columns' | 'progress-rule' | 'count-up' | 'fly-through' | 'curtain-lift' | 'crossfade-sequence' | 'draw-then-fill' | 'path-follow' | 'dash-flow' | 'bars-grow' | 'donut-sweep' | 'points-pop' | 'rotate-assemble' | 'layer-explode' | 'cube-roll' | 'page-turn' | 'pass-tilt' | 'carousel-ring' | 'two-face-flip' | 'inner-parallax' | 'frame-zoom' | 'before-after' | 'mosaic-assemble';
/** Add the narrative presets to the preset registry (once), so `scrollPreset(el, 'word-light')`, the
 *  `data-mo-scroll` attribute and every framework binding know them by name. Returns their names. */
declare function registerNarrativePresets(): NarrativePresetName[];

export { NARRATIVE_GROUPS, NARRATIVE_PRESETS, bucket, rankOrder, registerNarrativePresets, scatter };
export type { NarrativePresetName };
