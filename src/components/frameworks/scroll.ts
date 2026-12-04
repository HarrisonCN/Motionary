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
import { scrollPreset, type ScrollPresetDefinition, type ScrollPresetHandle, type ScrollPresetName, type ScrollPresetOptions } from '../scroll-presets';

export type { ScrollPresetHandle, ScrollPresetName, ScrollPresetOptions } from '../scroll-presets';

/** The value the directive, action and controller take: the preset plus its options. */
export interface ScrollPresetBinding extends ScrollPresetOptions {
  preset: ScrollPresetName | string | ScrollPresetDefinition;
  /** false turns the preset off without removing the binding. */
  enabled?: boolean;
}

type PresetArg = ScrollPresetName | string | ScrollPresetDefinition | ScrollPresetBinding | null | undefined | false;

/** Normalise `'tilt-in'` or `{ preset: 'tilt-in', … }` to a binding (null when off). */
export function toBinding(arg: PresetArg, options?: ScrollPresetOptions): ScrollPresetBinding | null {
  if (!arg) return null;
  if (typeof arg === 'string' || (typeof arg === 'object' && 'targets' in arg && typeof (arg as ScrollPresetDefinition).targets === 'function')) {
    return { ...(options ?? {}), preset: arg as ScrollPresetName | ScrollPresetDefinition };
  }
  const b = arg as ScrollPresetBinding;
  return b.enabled === false || !b.preset ? null : b;
}

/** A stable key for an options object so a re-render with equal options does not restart the preset. */
export function bindingKey(b: ScrollPresetBinding | null): string {
  if (!b) return '';
  try {
    return JSON.stringify(b, (_k, v) => (typeof v === 'function' ? `ƒ${String(v).length}` : v));
  } catch {
    return String(Math.random());
  }
}

/** One element's preset, restarted only when the binding really changes. Shared by every binding below. */
export function attachScrollPreset(el: Element | null | undefined, arg: PresetArg, options?: ScrollPresetOptions) {
  let handle: ScrollPresetHandle | null = null;
  let key = '';
  const start = (a: PresetArg, o?: ScrollPresetOptions) => {
    const b = toBinding(a, o);
    const k = bindingKey(b);
    if (k === key && handle) return;
    handle?.destroy();
    handle = null;
    key = k;
    if (!b || !el || typeof window === 'undefined') return;
    const { preset, enabled: _e, ...rest } = b;
    handle = scrollPreset(el, preset, rest);
  };
  start(arg, options);
  return {
    get handle() {
      return handle;
    },
    update: (a: PresetArg, o?: ScrollPresetOptions) => start(a, o),
    refresh: () => handle?.refresh(),
    destroy: () => {
      handle?.destroy();
      handle = null;
      key = '';
    },
  };
}

/* ------------------------------------------------------------------ React */

interface ReactHooks {
  useEffect: (fn: () => void | (() => void), deps?: unknown[]) => void;
  useRef: <T>(v: T) => { current: T };
}

/**
 * `createScrollPresetHook(React)` → `useScrollPreset(ref, preset, options)`. The preset starts after mount (never on
 * the server), restarts only when the preset or its options change by value, and is removed on unmount. Returns a ref
 * holding the live handle (`engine`, `progress`, `refresh()`).
 */
export function createScrollPresetHook(React: ReactHooks) {
  return function useScrollPreset(ref: { current: Element | null }, preset: PresetArg, options?: ScrollPresetOptions): { current: ScrollPresetHandle | null } {
    const out = React.useRef<ScrollPresetHandle | null>(null);
    const latest = React.useRef<{ preset: PresetArg; options?: ScrollPresetOptions }>({ preset, options });
    latest.current = { preset, options };
    const key = bindingKey(toBinding(preset, options));
    React.useEffect(() => {
      const a = attachScrollPreset(ref.current, latest.current.preset, latest.current.options);
      out.current = a.handle;
      return () => {
        a.destroy();
        out.current = null;
      };
    }, [ref.current, key]);
    return out;
  };
}

/* ------------------------------------------------------------------ Vue */

const vueState = /*#__PURE__*/ new WeakMap<Element, ReturnType<typeof attachScrollPreset>>();

/** Vue directive: `app.directive('scroll-preset', vScrollPreset)`, then `v-scroll-preset="'rise-stagger'"` or `"{ preset, … }"`. */
export const vScrollPreset = {
  mounted(el: Element, binding: { value: PresetArg }) {
    vueState.set(el, attachScrollPreset(el, binding.value));
  },
  updated(el: Element, binding: { value: PresetArg }) {
    vueState.get(el)?.update(binding.value);
  },
  beforeUnmount(el: Element) {
    vueState.get(el)?.destroy();
    vueState.delete(el);
  },
  /** SSR: the directive renders nothing on the server. */
  getSSRProps: () => ({}),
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
export function useScrollPresetVue(vue: VueHooks, elRef: { value: Element | null | undefined }, preset: PresetArg | (() => PresetArg), options?: ScrollPresetOptions | (() => ScrollPresetOptions | undefined)) {
  let a: ReturnType<typeof attachScrollPreset> | null = null;
  const p = () => (typeof preset === 'function' ? preset() : preset);
  const o = () => (typeof options === 'function' ? options() : options);
  vue.onMounted(() => {
    a = attachScrollPreset(elRef.value, p(), o());
  });
  vue.watch?.(() => bindingKey(toBinding(p(), o())), () => a?.update(p(), o()));
  vue.onBeforeUnmount(() => a?.destroy());
  return { refresh: () => a?.refresh(), get handle() { return a?.handle ?? null; } };
}

/* ------------------------------------------------------------------ Svelte */

/** Svelte action: `use:scrollPresetAction={'tilt-in'}` or `{{ preset: 'tilt-in', intensity: 0.6 }}`. */
export function scrollPresetAction(node: Element, arg: PresetArg) {
  const a = attachScrollPreset(node, arg);
  return { update: (next: PresetArg) => a.update(next), destroy: () => a.destroy() };
}

/* ------------------------------------------------------------------ Solid */

/**
 * Solid directive: `use:scrollPreset={{ preset: 'fan-out' }}` (alias it: `const scrollPreset = scrollPresetDirective`).
 * Pass `onCleanup` and `createEffect` from 'solid-js' as the third argument to make it reactive; without them it runs once.
 */
export function scrollPresetDirective(el: Element, accessor: () => PresetArg, solid?: { onCleanup: (fn: () => void) => void; createEffect?: (fn: () => void) => void }) {
  const a = attachScrollPreset(el, accessor());
  if (solid?.createEffect) solid.createEffect(() => a.update(accessor()));
  solid?.onCleanup(() => a.destroy());
  return a;
}

/* ------------------------------------------------------------------ Lit */

interface ReactiveControllerHost {
  addController(c: { hostConnected?(): void; hostDisconnected?(): void; hostUpdated?(): void }): void;
  requestUpdate?(): void;
}

/**
 * Lit reactive controller (no `lit` import): `new ScrollPresetController(this, () => element, preset, options)`. The
 * element is looked up after each update, so it may live in the shadow root; the preset follows the host's connection.
 */
export class ScrollPresetController {
  private a: ReturnType<typeof attachScrollPreset> | null = null;
  private el: Element | null = null;
  constructor(
    host: ReactiveControllerHost,
    private target: () => Element | null | undefined,
    public preset: PresetArg,
    public options?: ScrollPresetOptions,
  ) {
    host.addController(this);
  }
  get handle(): ScrollPresetHandle | null {
    return this.a?.handle ?? null;
  }
  hostConnected(): void {
    this.sync();
  }
  hostUpdated(): void {
    this.sync();
  }
  hostDisconnected(): void {
    this.a?.destroy();
    this.a = null;
    this.el = null;
  }
  private sync(): void {
    const el = this.target() ?? null;
    if (el !== this.el) {
      this.a?.destroy();
      this.el = el;
      this.a = el ? attachScrollPreset(el, this.preset, this.options) : null;
    } else this.a?.update(this.preset, this.options);
  }
}

/* ------------------------------------------------------------------ Alpine.js (17.29) */

interface AlpineLike {
  directive(name: string, fn: (el: Element, d: { expression: string; modifiers: string[] }, u: { evaluateLater: (exp: string) => (cb: (v: unknown) => void) => void; effect: (fn: () => void) => void; cleanup: (fn: () => void) => void }) => void): unknown;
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
export function scrollPresetAlpine(Alpine: AlpineLike): void {
  Alpine.directive('scroll-preset', (el, { expression, modifiers }, { evaluateLater, effect, cleanup }) => {
    const a = attachScrollPreset(el, null);
    const read = expression ? evaluateLater(expression) : (cb: (v: unknown) => void) => cb(null);
    const once = modifiers.includes('once');
    effect(() =>
      read((v) => {
        const b = toBinding(v as PresetArg);
        a.update(b && once ? { ...b, once: true } : b);
      }),
    );
    cleanup(() => a.destroy());
  });
}

/* ------------------------------------------------------------------ Stimulus / Hotwire (17.29) */

interface StimulusControllerClass {
  new (...args: any[]): { readonly element: Element };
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
export function createScrollPresetStimulus<C extends StimulusControllerClass>(Controller: C) {
  return class ScrollPresetStimulus extends Controller {
    static values = { preset: String, options: Object };
    declare presetValue: string;
    declare optionsValue: ScrollPresetOptions;
    /** The attached preset while connected (public only so the generated class type can be declared). */
    attached: ReturnType<typeof attachScrollPreset> | null = null;
    connect(): void {
      this.attached = attachScrollPreset(this.element, this.presetValue || null, this.optionsValue);
    }
    disconnect(): void {
      this.attached?.destroy();
      this.attached = null;
    }
    presetValueChanged(): void {
      this.attached?.update(this.presetValue || null, this.optionsValue);
    }
    optionsValueChanged(): void {
      this.attached?.update(this.presetValue || null, this.optionsValue);
    }
    /** The live handle (`engine`, `progress`, `refresh()`), for actions such as `refresh` after a layout change. */
    get handle(): ScrollPresetHandle | null {
      return this.attached?.handle ?? null;
    }
    refresh(): void {
      this.attached?.refresh();
    }
  };
}
