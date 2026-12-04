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
interface ScrollPresetHandle {
    readonly engine: 'native' | 'js' | 'static';
    /** Last progress (0–1) of the whole range (js engine; the native engine reports −1). */
    readonly progress: number;
    /** Re-measure (after a layout change the preset could not see). */
    refresh(): void;
    destroy(): void;
}
/** Parse `"entry 25%"` → ['entry', 0.25]; a bare name means 0%, a bare percent means `cover`. */
declare function parseEdge(edge: RangeEdge): [RangeName, number];
/**
 * The element's `top` (relative to the viewport) at which a range edge is reached, for an element `h` tall in a
 * viewport `vh` tall — the same geometry as CSS view timelines:
 * cover 0% = its top edge meets the bottom of the viewport; cover 100% = its bottom edge leaves at the top;
 * entry = cover 0% → fully in (or filling the view); exit = starting to leave → gone; contain = between the two.
 */
declare function edgeTop(edge: RangeEdge, h: number, vh: number): number;
/** Progress 0–1 through [start, end] for an element whose top is at `top`. */
declare function rangeProgress(top: number, h: number, vh: number, start: RangeEdge, end: RangeEdge): number;
/**
 * Keyframes for target `i` of `n`, held at their first frame until its turn and at their last frame after it, so a
 * stagger lives inside the keyframes themselves and works the same on both engines. `easing` shapes its segment.
 */
declare function staggerFrames(frames: Keyframe[], i: number, n: number, stagger: number, easing?: string): Keyframe[];
/** CSS easing for a `map` option, or null when it is a function (handled by the js engine). */
declare function mapEasing(map: ScrollPresetOptions['map']): string | null;
/** The order of grid cells by distance from the middle of the group (for `ripple-grid`). */
declare function rippleOrder(rects: {
    x: number;
    y: number;
}[]): number[];
declare const SCROLL_PRESETS: Record<string, ScrollPresetDefinition>;
type ScrollPresetName = 'rise-stagger' | 'tilt-in' | 'blur-focus' | 'mask-wipe' | 'fade-through' | 'ripple-grid' | 'fan-out' | 'drift-rows' | 'counter-scale' | 'spin-in' | 'outline-draw' | 'sticky-stack';
/** Add or replace a preset. */
declare function registerScrollPreset(def: ScrollPresetDefinition): void;
/**
 * Link a preset to the scroll position of `el`. Returns a handle; call `destroy()` to remove every style and listener
 * it added. Safe to call during server rendering (it does nothing there).
 */
declare function scrollPreset(el: Element | null | undefined, preset: ScrollPresetName | string | ScrollPresetDefinition, options?: ScrollPresetOptions): ScrollPresetHandle;
/** `data-mo-scroll-*` attributes → options. */
declare function optionsFromAttributes(el: Element): ScrollPresetOptions;
/** Start the preset named in `data-mo-scroll` on every element under `root` that has one (once per element). Returns a stop function. */
declare function applyScrollPresets(root?: ParentNode): () => void;

export { SCROLL_PRESETS, applyScrollPresets, edgeTop, mapEasing, optionsFromAttributes, parseEdge, rangeProgress, registerScrollPreset, rippleOrder, scrollPreset, staggerFrames };
export type { PresetTarget, RangeEdge, RangeName, ScrollPresetDefinition, ScrollPresetHandle, ScrollPresetName, ScrollPresetOptions };
