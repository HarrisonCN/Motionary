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
type ScrollPresetName = 'rise-stagger' | 'tilt-in' | 'blur-focus' | 'mask-wipe' | 'fade-through' | 'ripple-grid' | 'fan-out' | 'drift-rows' | 'counter-scale' | 'spin-in' | 'outline-draw' | 'sticky-stack';

/**
 * motionary/scroll-presets/bindings (17.28) — the scroll presets in each framework's own idiom: a React hook, a Vue
 * directive and composable, a Svelte action, a Solid directive, a Lit reactive controller and an Angular-friendly
* attach function, plus (17.29) an Alpine.js plugin and a Stimulus controller. None of them imports a framework (React and Vue are passed in, the others need nothing), so this
 * entry adds no dependency, is safe to import during server rendering (nothing runs until an element is mounted in
 * the browser), and keeps only what you use after tree-shaking.
 *
 * ```tsx
 * // React
 * import * as React from 'react';
 * import { createScrollPresetHook } from 'motionary/scroll-presets/bindings';
 * const useScrollPreset = createScrollPresetHook(React);
 * function Features() {
 *   const ref = React.useRef(null);
 *   useScrollPreset(ref, 'rise-stagger', { stagger: 0.12 });
 *   return <section ref={ref}>…</section>;
 * }
 * ```
 *
 * ```vue
 * <!-- Vue: app.directive('scroll-preset', vScrollPreset) -->
 * <section v-scroll-preset="{ preset: 'tilt-in', range: ['entry 0%', 'contain 30%'] }">…</section>
 * ```
 *
 * ```svelte
 * <section use:scrollPresetAction={{ preset: 'ripple-grid' }}>…</section>
 * ```
 *
 * ```tsx
 * // Solid: const scrollPreset = scrollPresetDirective;  <section use:scrollPreset={{ preset: 'mask-wipe', direction: 'up' }} />
 * ```
 *
 * ```ts
 * // Lit
 * class MyHero extends LitElement { scroll = new ScrollPresetController(this, () => this.renderRoot.querySelector('figure'), 'counter-scale'); }
 * ```
 */

/** The value the directive, action and controller take: the preset plus its options. */
interface ScrollPresetBinding extends ScrollPresetOptions {
    preset: ScrollPresetName | string | ScrollPresetDefinition;
    /** false turns the preset off without removing the binding. */
    enabled?: boolean;
}
type PresetArg = ScrollPresetName | string | ScrollPresetDefinition | ScrollPresetBinding | null | undefined | false;
/** Normalise `'tilt-in'` or `{ preset: 'tilt-in', … }` to a binding (null when off). */
declare function toBinding(arg: PresetArg, options?: ScrollPresetOptions): ScrollPresetBinding | null;
/** A stable key for an options object so a re-render with equal options does not restart the preset. */
declare function bindingKey(b: ScrollPresetBinding | null): string;
/** One element's preset, restarted only when the binding really changes. Shared by every binding below. */
declare function attachScrollPreset(el: Element | null | undefined, arg: PresetArg, options?: ScrollPresetOptions): {
    readonly handle: ScrollPresetHandle | null;
    update: (a: PresetArg, o?: ScrollPresetOptions) => void;
    refresh: () => void | undefined;
    destroy: () => void;
};
interface ReactHooks {
    useEffect: (fn: () => void | (() => void), deps?: unknown[]) => void;
    useRef: <T>(v: T) => {
        current: T;
    };
}
/**
 * `createScrollPresetHook(React)` → `useScrollPreset(ref, preset, options)`. The preset starts after mount (never on
 * the server), restarts only when the preset or its options change by value, and is removed on unmount. Returns a ref
 * holding the live handle (`engine`, `progress`, `refresh()`).
 */
declare function createScrollPresetHook(React: ReactHooks): (ref: {
    current: Element | null;
}, preset: PresetArg, options?: ScrollPresetOptions) => {
    current: ScrollPresetHandle | null;
};
/** Vue directive: `app.directive('scroll-preset', vScrollPreset)`, then `v-scroll-preset="'rise-stagger'"` or `"{ preset, … }"`. */
declare const vScrollPreset: {
    mounted(el: Element, binding: {
        value: PresetArg;
    }): void;
    updated(el: Element, binding: {
        value: PresetArg;
    }): void;
    beforeUnmount(el: Element): void;
    /** SSR: the directive renders nothing on the server. */
    getSSRProps: () => {};
};
interface VueHooks {
    onMounted: (fn: () => void) => void;
    onBeforeUnmount: (fn: () => void) => void;
    watch?: (source: () => unknown, cb: () => void) => void;
}
/**
 * Vue composable: `useScrollPreset(vue, elRef, preset, options)` where `vue` is `{ onMounted, onBeforeUnmount, watch }`
 * from 'vue' and `elRef` a template ref. A getter for `preset` or `options` makes them reactive.
 */
declare function useScrollPresetVue(vue: VueHooks, elRef: {
    value: Element | null | undefined;
}, preset: PresetArg | (() => PresetArg), options?: ScrollPresetOptions | (() => ScrollPresetOptions | undefined)): {
    refresh: () => void | undefined;
    readonly handle: ScrollPresetHandle | null;
};
/** Svelte action: `use:scrollPresetAction={'tilt-in'}` or `{{ preset: 'tilt-in', intensity: 0.6 }}`. */
declare function scrollPresetAction(node: Element, arg: PresetArg): {
    update: (next: PresetArg) => void;
    destroy: () => void;
};
/**
 * Solid directive: `use:scrollPreset={{ preset: 'fan-out' }}` (alias it: `const scrollPreset = scrollPresetDirective`).
 * Pass `onCleanup` and `createEffect` from 'solid-js' as the third argument to make it reactive; without them it runs once.
 */
declare function scrollPresetDirective(el: Element, accessor: () => PresetArg, solid?: {
    onCleanup: (fn: () => void) => void;
    createEffect?: (fn: () => void) => void;
}): {
    readonly handle: ScrollPresetHandle | null;
    update: (a: PresetArg, o?: ScrollPresetOptions) => void;
    refresh: () => void | undefined;
    destroy: () => void;
};
interface ReactiveControllerHost {
    addController(c: {
        hostConnected?(): void;
        hostDisconnected?(): void;
        hostUpdated?(): void;
    }): void;
    requestUpdate?(): void;
}
/**
 * Lit reactive controller (no `lit` import): `new ScrollPresetController(this, () => element, preset, options)`. The
 * element is looked up after each update, so it may live in the shadow root; the preset follows the host's connection.
 */
declare class ScrollPresetController {
    private target;
    preset: PresetArg;
    options?: ScrollPresetOptions | undefined;
    private a;
    private el;
    constructor(host: ReactiveControllerHost, target: () => Element | null | undefined, preset: PresetArg, options?: ScrollPresetOptions | undefined);
    get handle(): ScrollPresetHandle | null;
    hostConnected(): void;
    hostUpdated(): void;
    hostDisconnected(): void;
    private sync;
}
interface AlpineLike {
    directive(name: string, fn: (el: Element, d: {
        expression: string;
        modifiers: string[];
    }, u: {
        evaluateLater: (exp: string) => (cb: (v: unknown) => void) => void;
        effect: (fn: () => void) => void;
        cleanup: (fn: () => void) => void;
    }) => void): unknown;
}
/**
 * Alpine.js plugin (no `alpinejs` import): `Alpine.plugin(scrollPresetAlpine)` adds `x-scroll-preset`. The expression
 * is the preset name or a binding object and is reactive: change it and the preset restarts (only when it really
 * changed); the preset goes away with the element. `x-scroll-preset.once` keeps what has been revealed.
 *
 * ```html
 * <section x-data="{ p: 'zigzag-in' }" x-scroll-preset="{ preset: p, stagger: .1 }">…</section>
 * ```
 */
declare function scrollPresetAlpine(Alpine: AlpineLike): void;
interface StimulusControllerClass {
    new (...args: any[]): {
        readonly element: Element;
    };
}
/**
 * Stimulus controller (no `@hotwired/stimulus` import): pass Stimulus's `Controller` class and register the result.
 * Values: `preset` (name) and `options` (JSON object). Connecting starts the preset, a value change restarts it,
 * disconnecting (Turbo page swaps included) removes it.
 *
 * ```js
 * import { Application, Controller } from '@hotwired/stimulus';
 * application.register('scroll-preset', createScrollPresetStimulus(Controller));
 * // <section data-controller="scroll-preset" data-scroll-preset-preset-value="row-sweep"
 * //          data-scroll-preset-options-value='{"stagger":0.12}'>…</section>
 * ```
 */
declare function createScrollPresetStimulus<C extends StimulusControllerClass>(Controller: C): {
    new (...args: any[]): {
        presetValue: string;
        optionsValue: ScrollPresetOptions;
        /** The attached preset while connected (public only so the generated class type can be declared). */
        attached: ReturnType<typeof attachScrollPreset> | null;
        connect(): void;
        disconnect(): void;
        presetValueChanged(): void;
        optionsValueChanged(): void;
        /** The live handle (`engine`, `progress`, `refresh()`), for actions such as `refresh` after a layout change. */
        get handle(): ScrollPresetHandle | null;
        refresh(): void;
        readonly element: Element;
    };
    values: {
        preset: StringConstructor;
        options: ObjectConstructor;
    };
} & C;

export { ScrollPresetController, attachScrollPreset, bindingKey, createScrollPresetHook, createScrollPresetStimulus, scrollPresetAction, scrollPresetAlpine, scrollPresetDirective, toBinding, useScrollPresetVue, vScrollPreset };
export type { ScrollPresetBinding, ScrollPresetHandle, ScrollPresetName, ScrollPresetOptions };
