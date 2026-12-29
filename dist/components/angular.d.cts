type MotionIntensity = 'low' | 'normal' | 'high';
/**
 * Members shared by every `<usa-*>` element. Attribute helpers, a cleanup
 * bag that is emptied on disconnect, and motion helpers that degrade to the
 * final state without WAAPI or under reduced motion.
 */
interface UsaElement extends HTMLElement {
    /** `true` while reduced motion applies to this element. */
    readonly reduced: boolean;
}

/** Entrance effects shared by `<usa-reveal>` and `<usa-stagger>` (transform / opacity / filter only). */
declare const REVEAL_EFFECTS: readonly ["fade", "fade-up", "fade-down", "fade-left", "fade-right", "zoom-in", "zoom-out", "blur", "blur-up", "flip-up", "flip-left", "rise"];
type RevealEffect = (typeof REVEAL_EFFECTS)[number];

/**
 * `<usa-reveal>` — reveals its content when it scrolls into view.
 *
 * Attributes: `effect` (see {@link RevealEffect}, default `fade-up`),
 * `duration` (ms, 700), `delay` (ms, 0), `distance` (px, 32), `easing`,
 * `threshold` (0–1, 0.15), `root-margin`, `repeat` (hide again when it
 * leaves, replay on re-entry). Events: `usa:enter`, `usa:leave`, `usa:complete`.
 */
interface UsaRevealElement extends UsaElement {
    effect: RevealEffect | string;
    /** Play the entrance now (also called automatically on enter). */
    reveal(): Promise<void>;
    /** Hide again so the next `reveal()` replays the entrance. */
    reset(): void;
    readonly revealed: boolean;
}

/**
 * `<usa-stagger>` — reveals its direct children one after another when the
 * list scrolls into view.
 *
 * Attributes: `effect` (default `fade-up`), `interval` (ms between children,
 * 70), `duration` (600), `delay` (0), `distance` (24), `easing`,
 * `threshold` (0.1), `repeat`. Events: `usa:enter`, `usa:complete`.
 */
interface UsaStaggerElement extends UsaElement {
    reveal(): Promise<void>;
    reset(): void;
}

/**
 * `<usa-scroll-progress>` — a reading-progress bar.
 *
 * Attributes: `target` (CSS selector of an article to track; default the
 * whole page), `position` (`top` | `bottom` | `inline`, default `top`),
 * `label` (accessible name, default "Reading progress"). Style with
 * `--usa-progress-color`, `--usa-progress-height`, `--usa-progress-track`.
 * Exposes the progress (0–1) as `--usa-progress` on the element and as the
 * `progress` property. Event: `usa:progress` (`detail.progress`).
 *
 * Writes only `transform: scaleX()` (compositor-friendly); reads layout
 * once per animation frame, and only while scrolling.
 */
interface UsaScrollProgressElement extends UsaElement {
    readonly progress: number;
    /** Re-measure (e.g. after content loaded). */
    update(): void;
}

/**
 * `<usa-scrolly>` — sticky scrollytelling. A child marked `data-sticky`
 * stays pinned while the `[data-step]` children scroll past; the step that
 * crosses the trigger line becomes active.
 *
 * Attributes: `offset` (trigger line as a fraction of the viewport height,
 * default 0.5), `active` (reflected index of the active step). The active
 * step gets `data-active`; the host gets `--usa-step` and `data-step-name`
 * (the step's `data-step` value). Event: `usa:step` (`detail.index`,
 * `detail.step`, `detail.name`).
 */
interface UsaScrollyElement extends UsaElement {
    readonly active: number;
    readonly steps: HTMLElement[];
}

/**
 * motionary/components/reveal — entrance & scroll reveal components.
 * `<usa-reveal>`, `<usa-stagger>`, `<usa-scroll-progress>`, `<usa-scrolly>`.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-reveal': UsaRevealElement;
        'usa-stagger': UsaStaggerElement;
        'usa-scroll-progress': UsaScrollProgressElement;
        'usa-scrolly': UsaScrollyElement;
    }
}

/**
 * `<usa-typewriter>` — types text character by character, optionally cycling
 * through several phrases (typing, pausing, deleting).
 *
 * Attributes: `text` (default: the element's text), `words` (phrases
 * separated by `|`, overrides `text`), `speed` (ms per character, 55),
 * `delete-speed` (ms, 30), `pause` (ms before deleting, 1400), `delay`
 * (ms, 0), `loop`, `cursor="false"` to hide the caret, `start`
 * (`view` | `load` | `manual`, default `view`). The full text is exposed to
 * assistive tech via `aria-label`. Event: `usa:complete` (one pass done).
 * Reduced motion: the text appears at once.
 */
interface UsaTypewriterElement extends UsaElement {
    /** Phrases being typed. */
    readonly phrases: string[];
    start(): void;
    stop(): void;
    restart(): void;
}

/**
 * `<usa-split-text>` — splits its text into words or characters and reveals
 * them in a cascade (pure CSS animation per unit, transform / opacity /
 * filter only). Words never break across lines.
 *
 * 4.3: `Intl.Segmenter`-aware (emoji, CJK words), Arabic-script words are
 * never split below the word, `by="lines"` reveals line by line, and `from`
 * (`start` · `end` · `center` · `edges` · `random`) sets the cascade order.
 *
 * Attributes: `by` (`chars` | `words` | `lines`, default `chars`), `effect`
 * (`rise` | `fade` | `blur` | `flip` | `pop`, default `rise`), `stagger`
 * (ms between units, 28 for chars / 70 for words), `duration` (ms, 620),
 * `delay` (ms, 0), `trigger` (`view` | `load` | `manual`, default `view`),
 * `repeat`. The original text stays readable via `aria-label`.
 * Event: `usa:complete`.
 */
interface UsaSplitTextElement extends UsaElement {
    readonly units: HTMLElement[];
    play(): void;
    reset(): void;
}

/**
 * `<usa-scramble>` — "decodes" text out of random glyphs, left to right.
 *
 * Attributes: `text` (default: the element's text), `duration` (ms, 900),
 * `chars` (glyph set), `trigger` (`view` | `hover` | `load` | `manual`,
 * default `view`). Spaces and punctuation stay in place. Uses a monospace-
 * friendly fixed width per glyph only if you style it so; the element sets
 * nothing that causes reflow beyond its own text. Event: `usa:complete`.
 * Reduced motion: shows the final text.
 */
interface UsaScrambleElement extends UsaElement {
    play(): Promise<void>;
}

/**
 * `<usa-counter>` — counts up (or down) to a number when it scrolls into view.
 *
 * Attributes: `to` (target, required), `from` (0), `duration` (ms, 1600),
 * `decimals` (0), `locale` (default: the document language), `prefix`,
 * `suffix`, `grouping="false"` (no thousands separators), `start`
 * (`view` | `load` | `manual`). Setting the `value` property animates from
 * the current value — handy for live dashboards. Uses tabular digits so
 * the width does not jump. Event: `usa:complete`. Reduced motion: jumps.
 */
interface UsaCounterElement extends UsaElement {
    /** Current target; setting it animates to the new number. */
    value: number;
    /** Animate to `to` (default: the `to` attribute). */
    play(to?: number): Promise<void>;
    format(n: number): string;
}

/**
 * `<usa-shimmer-text>` — a light sweep across gradient-filled text (CSS
 * only; the element just maps attributes to custom properties).
 *
 * Attributes: `duration` (ms, 2600), `color` (base text colour), `shine`
 * (highlight colour), `angle` (deg, 110). Or style `--usa-shimmer-*`
 * directly. Reduced motion: static gradient text.
 */
type UsaShimmerTextElement = UsaElement;

/**
 * `<usa-text-rotate>` — cycles through words in place ("Build *fast* /
 * *small* / *typed* apps"). All words share one grid cell, so the width is
 * that of the longest word and nothing around it reflows.
 *
 * Attributes: `words` (separated by `|`, default: the element's text split
 * on `|`), `interval` (ms, 2200), `effect` (`slide` | `fade` | `flip` |
 * `blur`, default `slide`), `paused`. Pauses while off-screen and on hover
 * is not needed. Event: `usa:change` (`detail.index`, `detail.word`).
 * Reduced motion: words still change, without movement (fade only).
 */
interface UsaTextRotateElement extends UsaElement {
    readonly index: number;
    next(): void;
}

/**
 * `<usa-wave-text>` — letters bob in a travelling wave.
 * Attributes: `amplitude` (em, 0.25), `speed` (s per cycle, 1.6), `stagger`
 * (s between letters, 0.06). Reduced motion: still text.
 */
interface UsaWaveTextElement extends UsaElement {
}
/**
 * `<usa-glitch>` — an RGB-split glitch on its text (`trigger="always"`
 * default, or `hover`). Attributes: `intensity` (px, 3), `trigger`.
 * Reduced motion: no animation (plain text).
 */
interface UsaGlitchElement extends UsaElement {
}
/**
 * `<usa-gradient-text>` — text filled with a flowing multi-colour gradient.
 * Attributes: `colors` (comma list), `speed` (s, 6), `angle` (deg, 90).
 * Reduced motion: a static gradient.
 */
interface UsaGradientTextElement extends UsaElement {
}
/**
 * `<usa-handwriting>` — the text draws itself stroke by stroke (SVG text
 * outline), then fills in, when it scrolls into view.
 * Attributes: `text`, `duration` (ms, 2400), `stroke` (colour), `size` (px,
 * 64), `font` (family; a script font looks best). Events: `usa:complete`.
 * Reduced motion: the filled text appears at once.
 */
interface UsaHandwritingElement extends UsaElement {
    play(): void;
}
/**
 * `<usa-scroll-highlight>` — reading highlight: words light up one by one
 * as the paragraph scrolls through the viewport (`mode="words"`, default),
 * or a highlighter marker sweeps behind the text on enter (`mode="marker"`).
 * Attributes: `mode`, `color` (marker), `dim` (opacity of unread words,
 * 0.2). Reduced motion: fully highlighted text.
 */
interface UsaScrollHighlightElement extends UsaElement {
    readonly progress: number;
}

/**
 * Where a step starts on a timeline:
 * - a number: absolute time in ms
 * - `'>'` (default): when the previous step ends · `'<'`: when it starts
 * - `'+=200'` / `'-=200'`: after / overlapping the previous end
 * - `'<+=100'`: 100ms after the previous step's start
 * - `'intro'` / `'intro+=150'`: at (or relative to) a label
 */
type TimelinePosition = number | string;
interface TimelineStepOptions {
    /** Duration in ms or a motion token name (`'fast'`, `'slow'`…; 4.2). Default: timeline default, 600. */
    duration?: number | string;
    /** CSS easing or a motion token name (`'emphasized'`, `'spring'`…; 4.2). Default `cubic-bezier(0.22, 1, 0.36, 1)`. */
    easing?: string;
    /** Start position, see `TimelinePosition`. */
    at?: TimelinePosition;
    /** ms between targets when the selector matches several elements. */
    stagger?: number;
}
interface ScrubOptions {
    /** Scroll offset (px) before the source's top reaches the viewport bottom where progress starts (JS engine only). */
    offset?: number;
    /** Smoothing 0–1 (0 = immediate, default 0). Smoothing needs the JS engine. */
    smooth?: number;
    /**
     * 4.1: which progress source drives the timeline.
     * - `'view'` (default): `source` moving through the viewport (CSS `ViewTimeline`, range `cover`).
     * - `'scroll'`: the scroll position of `source` itself (a scroll container; CSS `ScrollTimeline`).
     */
    source?: 'view' | 'scroll';
    /** 4.1: `'auto'` (default) uses the browser's native scroll-driven animations when available, `'js'` forces the fallback. */
    engine?: 'auto' | 'native' | 'js';
    /** 4.1: scroll axis, `'block'` (default) · `'inline'` · `'x'` · `'y'`. */
    axis?: 'block' | 'inline' | 'x' | 'y';
}
/** The function `scrub()` returns: call it to stop. `native` tells which engine runs it. */
interface ScrubHandle {
    (): void;
    /** `true` when the browser's ScrollTimeline / ViewTimeline drives it (compositor, no JS per frame). */
    readonly native: boolean;
}
interface Timeline {
    /** Total length in ms. */
    readonly duration: number;
    /** Label positions in ms. */
    readonly labels: Readonly<Record<string, number>>;
    /** Current playhead in ms. */
    readonly time: number;
    /** Add a step: animate `target` with keyframes or a preset name (`fade-up`, `scale`…). */
    to(target: string | Element | Element[] | NodeList, frames: Keyframe[] | string, options?: TimelineStepOptions): Timeline;
    /** Name a position (default: the current end). */
    label(name: string, at?: TimelinePosition): Timeline;
    /** Run `fn` when the playhead passes `at`. */
    call(fn: () => void, at?: TimelinePosition): Timeline;
    /** Play forwards from the playhead (from 0 when at the end). Resolves at the end. */
    play(from?: TimelinePosition): Promise<void>;
    /** Play backwards to 0. */
    reverse(): Promise<void>;
    pause(): Timeline;
    /** Jump to a time (ms) or label. */
    seek(to: TimelinePosition): Timeline;
    /** Get or set progress 0–1. */
    progress(p?: number): number;
    /**
     * Tie progress to scroll: `source` moving through the viewport (or, with
     * `{ source: 'scroll' }`, a scroll container's own position). Runs on native
     * ScrollTimeline / ViewTimeline when available (and no `smooth`, `offset`,
     * `call()` cues or `onUpdate` need JS), else on a rAF-throttled listener.
     * Returns a stop function with a `native` flag.
     */
    scrub(source: Element, options?: ScrubOptions): ScrubHandle;
    /** Stop and drop every animation (elements keep their last frame). */
    cancel(): void;
}

/**
 * motionary/components/text — text effects.
 * `<usa-typewriter>`, `<usa-split-text>`, `<usa-scramble>`, `<usa-counter>`,
 * `<usa-shimmer-text>`, `<usa-text-rotate>`.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-wave-text': UsaWaveTextElement;
        'usa-glitch': UsaGlitchElement;
        'usa-gradient-text': UsaGradientTextElement;
        'usa-handwriting': UsaHandwritingElement;
        'usa-scroll-highlight': UsaScrollHighlightElement;
        'usa-typewriter': UsaTypewriterElement;
        'usa-split-text': UsaSplitTextElement;
        'usa-scramble': UsaScrambleElement;
        'usa-counter': UsaCounterElement;
        'usa-shimmer-text': UsaShimmerTextElement;
        'usa-text-rotate': UsaTextRotateElement;
    }
}

/**
 * `<usa-ripple>` — an ink ripple from the pointer (or the centre, for
 * keyboard presses) on whatever it wraps: buttons, list items, cards.
 *
 * Attributes: `color` (default `currentColor`), `opacity` (0.22),
 * `duration` (ms, 550), `centered`, `disabled`. Clips its content to its
 * own border radius. Reduced motion: a brief highlight instead of the wave.
 */
interface UsaRippleElement extends UsaElement {
    /** Spawn a ripple at client coordinates (default: centre). */
    ripple(x?: number, y?: number): void;
}

/**
 * `<usa-magnetic>` — its content leans toward the pointer when the pointer
 * comes near, and springs back when it leaves (great for CTAs and icons).
 *
 * Attributes: `strength` (0–1 share of the pointer offset, 0.35), `radius`
 * (px of attraction beyond the element's edge, 60), `disabled`. Only on
 * devices with a fine pointer that hovers; off under reduced motion.
 * Writes one `transform` per frame through `--usa-mx` / `--usa-my`.
 *
 * 17.9: `release="spring"` — when the pointer leaves, the content springs home from where it was, carrying the speed
 * the pointer left with (a fast exit overshoots a little and settles, a slow one glides back). The default (`ease`)
 * keeps the CSS transition.
 */
type UsaMagneticElement = UsaElement;

/**
 * `<usa-tilt>` — a 3D card that tilts toward the pointer, with an optional
 * glare highlight that follows it.
 *
 * Attributes: `max` (deg, 10), `scale` (1.03 while hovered), `perspective`
 * (px, 900), `glare` (add the light reflection), `reverse` (tilt away),
 * `disabled`. Off under reduced motion. Exposes `--usa-tilt-x` /
 * `--usa-tilt-y` (−1…1) for parallax layers inside the card.
 */
type UsaTiltElement = UsaElement;

/**
 * `<usa-spotlight>` — the Windows Fluent "Reveal highlight": a soft light
 * follows the pointer across a group of items, lighting up their borders
 * (even of neighbours) and the background of the hovered one. Put buttons,
 * tiles or menu items inside; each direct child is an item (or mark items
 * with `data-spotlight` to pick them yourself).
 *
 * Attributes: `size` (px, radius of the light, 160), `color` (default a
 * translucent white), `border` (px width of the lit border, 1),
 * `no-fill` (only light the borders). Not a motion effect, so it stays on
 * under reduced motion; off on touch-only devices.
 */
type UsaSpotlightElement = UsaElement;

/**
 * `<usa-press>` — tactile press feedback: content dips while pressed and
 * springs back on release (the Fluent "pointer down" scale), or bounces once
 * on click with `bounce`.
 *
 * Attributes: `scale` (pressed scale, 0.95), `bounce` (overshoot on
 * release), `disabled`. Works with mouse, touch, pen and Space/Enter.
 * Reduced motion: a subtle dim instead of scaling.
 */
interface UsaPressElement extends UsaElement {
    readonly pressed: boolean;
}

/**
 * motionary/components/interaction — micro-interactions.
 * `<usa-ripple>`, `<usa-magnetic>`, `<usa-tilt>`, `<usa-spotlight>`,
 * `<usa-press>`.
 * 17.16: the micro-interaction engine — `micro(el, 'press hover glow …')`, `applyMicro()` for `data-mo-micro`
 * markup and `feedback(el, 'shake' | 'pop' | …)` spring impulses.
 * 17.18: `springExpand()` / `springDetails()` / `springAllDetails()` — damped expand and collapse for boxes and
 * native `<details>`.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-ripple': UsaRippleElement;
        'usa-magnetic': UsaMagneticElement;
        'usa-tilt': UsaTiltElement;
        'usa-spotlight': UsaSpotlightElement;
        'usa-press': UsaPressElement;
    }
}

declare const SPINNER_VARIANTS: readonly ["fluent", "windows", "ring", "dots", "pulse", "bars"];
type SpinnerVariant = (typeof SPINNER_VARIANTS)[number];
/**
 * `<usa-spinner>` — indeterminate loading indicators, pure CSS animations
 * of `transform` / `opacity` (plus an SVG stroke for `fluent`).
 *
 * Kinds (`kind`): `fluent` (default — the WinUI / Windows 11
 * ProgressRing arc), `windows` (the Windows 10 boot "orbiting dots"),
 * `ring` (classic border spinner), `dots` (three bouncing dots / typing
 * indicator), `pulse` (expanding ripple), `bars` (equalizer).
 * Attributes: `size` (px, 32), `label` (accessible name, "Loading"),
 * `paused`. Colour follows `color` / `--usa-spinner-color`.
 * `role="progressbar"` without a value (indeterminate). Reduced motion:
 * a slow opacity pulse instead of movement.
 */
interface UsaSpinnerElement extends UsaElement {
    /** Spinner kind (`kind` attribute). */
    kind: SpinnerVariant;
}

/**
 * `<usa-skeleton>` — shimmering placeholders while content loads. With
 * `loading`, it shows `lines` bars (or one block of `width` × `height`,
 * or a `circle`) and hides its children; remove `loading` and the real
 * content fades in.
 *
 * Attributes: `loading`, `lines` (3), `width`, `height` (CSS lengths),
 * `circle`, `radius`, `avatar` (circle + lines, like a list row).
 * `aria-busy` follows `loading`. Reduced motion: no shimmer sweep.
 */
interface UsaSkeletonElement extends UsaElement {
    loading: boolean;
}

/**
 * `<usa-progress>` — a linear progress bar. Determinate (`value` / `max`)
 * bars glide between values with `transform: scaleX()`; without a value,
 * or with `indeterminate`, it shows the Windows Fluent indeterminate
 * animation (two sliding segments).
 *
 * Attributes: `value`, `max` (100), `indeterminate`, `state`
 * (`paused` | `error` — the WinUI states), `label` (accessible name).
 * `role="progressbar"` with `aria-valuenow` when determinate.
 * 18.3: a bar that is still filling (determinate, below 100 %, not paused or in error) breathes in light with the page
 * (`restFeel`, family `progress`; `data-mo-era="17"` and reduced motion add nothing).
 * Reduced motion: no glide; indeterminate becomes a gentle pulse.
 */
interface UsaProgressElement extends UsaElement {
    value: number | null;
    max: number;
    /** 0–1, or `null` when indeterminate. */
    readonly ratio: number | null;
}

type ToastType = 'info' | 'success' | 'warning' | 'error';
interface ToastOptions {
    /** ms before it hides itself; `0` keeps it until closed (default 4000). */
    duration?: number;
    type?: ToastType;
    /** Optional action button. */
    action?: {
        label: string;
        onClick: () => void;
    };
    /** Show a close button (default `true`). */
    dismissible?: boolean;
    /** The toaster to use (default: the first `<usa-toaster>`, created if missing). */
    toaster?: UsaToasterElement | string;
}
interface ToastHandle {
    element: HTMLElement;
    close(): Promise<void>;
}
/**
 * `<usa-toaster>` — the region toasts slide into (`role="region"`, each
 * toast `role="status"`, errors `role="alert"`). Toasts pause their timer
 * while hovered or focused, and the stack re-flows with a FLIP animation.
 *
 * Attributes: `position` (`bottom-right` default, `bottom-left`,
 * `bottom-center`, `top-right`, `top-left`, `top-center`), `max` (visible
 * toasts, 4), `label` (region name, "Notifications").
 * Reduced motion: toasts fade instead of sliding.
 */
interface UsaToasterElement extends UsaElement {
    show(message: string, options?: ToastOptions): ToastHandle;
    clear(): void;
}

/**
 * `<usa-check>` — an animated result icon: the circle draws itself, then the
 * check mark (or cross / exclamation) strokes in with a little pop.
 *
 * Attributes: `kind` (`success` default, `error`, `warning`), `size`
 * (px, 56), `start` (`view` default | `load` | `manual`), `label`
 * (accessible name, e.g. "Payment complete"; the icon is decorative
 * without it). Event: `usa:complete`. Reduced motion: drawn instantly.
 */
interface UsaCheckElement extends UsaElement {
    play(): Promise<void>;
    reset(): void;
}

/**
 * motionary/components/feedback — loading & feedback.
 * `<usa-spinner>`, `<usa-skeleton>`, `<usa-progress>`, `<usa-toaster>` +
 * `toast()`, `<usa-check>`.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-spinner': UsaSpinnerElement;
        'usa-skeleton': UsaSkeletonElement;
        'usa-progress': UsaProgressElement;
        'usa-toaster': UsaToasterElement;
        'usa-check': UsaCheckElement;
    }
}

/**
 * `<usa-aurora>` — a slow, drifting aurora / gradient-mesh backdrop behind
 * its content. Soft radial gradients moved with `transform` only (no
 * animated blur), paused while off-screen.
 *
 * Attributes: `colors` (comma-separated, default violet / cyan / pink),
 * `speed` (multiplier, 1), `intensity` (0–1 opacity, 0.7), `paused`.
 * 18.4: the layer also breathes in light (±3 %) with the page while it is on screen and not `paused`.
 * Reduced motion: a still gradient.
 */
type UsaAuroraElement = UsaElement;

/**
 * `<usa-particles>` — a canvas of drifting particles, optionally linked by
 * lines when close (a "constellation"), that drift away from the pointer.
 * Fills its own box (place it as a background with
 * `position: absolute; inset: 0`, or give it a height).
 *
 * Attributes: `count` (60; scaled down on small boxes), `color`
 * (default `currentColor`), `size` (max radius px, 2.2), `speed` (0.35),
 * `links` (max link distance px, 110; `0` disables), `interactive`,
 * `paused`. Renders only while visible and the tab is shown, at device
 * pixel ratio ≤ 2. Reduced motion: one still frame.
 */
interface UsaParticlesElement extends UsaElement {
    /** Re-seed the particles. */
    reset(): void;
}

/**
 * `<usa-grain>` — a film-grain / noise overlay on top of its content
 * (SVG `feTurbulence` texture, no images to ship). With `animated`, the
 * grain jitters like film (stepped `transform`, ~12 fps).
 *
 * Attributes: `opacity` (0.12), `animated`, `blend` (`mix-blend-mode`,
 * default `overlay`), `scale` (texture size px, 180). Never intercepts
 * pointer events. Reduced motion: static grain.
 */
type UsaGrainElement = UsaElement;

/**
 * `<usa-marquee>` — an infinite, seamless ticker of its children (logos,
 * testimonials, tags). The content is cloned (clones are `aria-hidden` and
 * `inert`) and the track slides with one WAAPI `transform` animation whose
 * duration follows the measured width, so the speed is constant.
 *
 * Attributes: `speed` (px/s, 50), `direction` (`left` default | `right` |
 * `up` | `down`), `gap` (px, 32), `pause-on-hover`, `fade` (soft edges),
 * `paused`. Pauses off-screen. Reduced motion: no movement; the row
 * becomes scrollable instead.
 */
interface UsaMarqueeElement extends UsaElement {
    pause(): void;
    resume(): void;
}

/**
 * `<usa-acrylic>` — Windows Fluent materials for the web: `acrylic`
 * (frosted glass: backdrop blur + saturation + tint + subtle noise) and
 * `mica` (an opaque, wallpaper-tinted base for app backgrounds; on the web it
 * tints from `--usa-mica-source`, a gradient you control). Optional
 * `shimmer` adds a light sweep when it appears or on hover.
 *
 * Attributes: `kind` (`acrylic` default | `mica`), `tint` (colour),
 * `tint-opacity` (0–1, 0.55), `blur` (px, 30), `shimmer`
 * (`hover` | `load` | `none`, default `none`). Falls back to a solid tint
 * without `backdrop-filter` and under `prefers-reduced-transparency` or
 * forced colours, like Windows does when transparency effects are off.
 */
type UsaAcrylicElement = UsaElement;

/**
 * `<usa-grid-glow>` — a line grid behind its content that lights up around
 * the pointer. Attributes: `size` (cell px, 32), `color`, `radius` (px, 220).
 * Reduced motion: the grid stays, a soft static glow in the centre.
 */
interface UsaGridGlowElement extends UsaElement {
}
/**
 * `<usa-blobs>` — soft, slowly morphing colour blobs (fluid gradient
 * backdrop). Attributes: `colors` (comma list), `speed` (1), `blur` (px, 60).
 * Reduced motion: still blobs.
 */
interface UsaBlobsElement extends UsaElement {
}
/**
 * `<usa-water-ripple>` — interactive water ripples on a canvas over its
 * content (pointer moves and taps disturb the surface). Low-resolution height
 * map, paused off-screen. Attributes: `damping` (0.96), `strength` (1),
 * `color` (highlight). Reduced motion: nothing is drawn.
 */
interface UsaWaterRippleElement extends UsaElement {
    drop(x: number, y: number, strength?: number): void;
}
/**
 * `<usa-dot-network>` — a grid of dots that swell and link up with lines
 * around the pointer (a living network backdrop). Attributes: `gap` (px,
 * 28), `color`, `radius` (px of influence, 140). Reduced motion: a static
 * dot grid.
 */
interface UsaDotNetworkElement extends UsaElement {
}

/**
 * motionary/components/background — backgrounds & decoration.
 * `<usa-aurora>`, `<usa-particles>`, `<usa-grain>`, `<usa-marquee>`,
 * `<usa-acrylic>`.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-grid-glow': UsaGridGlowElement;
        'usa-blobs': UsaBlobsElement;
        'usa-water-ripple': UsaWaterRippleElement;
        'usa-dot-network': UsaDotNetworkElement;
        'usa-aurora': UsaAuroraElement;
        'usa-particles': UsaParticlesElement;
        'usa-grain': UsaGrainElement;
        'usa-marquee': UsaMarqueeElement;
        'usa-acrylic': UsaAcrylicElement;
    }
}

/**
 * `<usa-dialog>` — an animated modal or drawer built on the native
 * `<dialog>` (top layer, focus trapping, inert page, Esc to close). Its
 * children are slotted into the panel (they stay in the light DOM, so
 * React / Vue / Svelte keep owning them). Style with `::part(panel)`,
 * `::part(backdrop)` and the `--usa-dialog-*` custom properties.
 *
 * Attributes: `open` (reflects; set/remove to open/close), `kind`
 * (`modal` default — Fluent scale + fade; `drawer-start` / `drawer-end`
 * slide from the side, `drawer-bottom` / `sheet` from below), `label`
 * (accessible name), `no-backdrop-close`, `no-esc`. Elements inside
 * with `data-close` close it. Events: `usa:open`, `usa:close` (cancelable
 * `usa:beforeclose`). Reduced motion: fade only.
 */
interface UsaDialogElement extends UsaElement {
    open: boolean;
    show(): Promise<void>;
    close(returnValue?: string): Promise<void>;
    readonly dialog: HTMLDialogElement | null;
    returnValue: string;
}

/**
 * `<usa-accordion>` — smooth expand / collapse for the native `<details>`
 * elements inside it (keeps their semantics, keyboard support and
 * find-in-page, and adds no wrapper elements, so framework-rendered content
 * is left alone). Only one stays open unless `multiple` is set.
 *
 * Attributes: `multiple`, `duration` (ms, 300). Event: `usa:toggle`
 * (`detail.details`, `detail.open`). Reduced motion: instant.
 * Heights are measured once per toggle and animated on the `<details>`.
 */
interface UsaAccordionElement extends UsaElement {
    readonly items: HTMLDetailsElement[];
    toggleItem(details: HTMLDetailsElement, open?: boolean): Promise<void>;
}

/**
 * `<usa-view-switch>` — shows one of its children at a time (tabs, wizard
 * steps, app pages) and animates between them. Children are views; name
 * them with `data-view`, or address them by index.
 *
 * Attributes: `active` (view name or index, default the first),
 * `effect` (`fade` | `slide` (default, direction-aware — Fluent "page
 * transition") | `scale` | `drill`), `duration` (ms, 320). Inactive views
 * get `hidden` + `inert`. Event: `usa:change` (`detail.view`,
 * `detail.index`). Reduced motion: a quick fade.
 */
interface UsaViewSwitchElement extends UsaElement {
    active: string;
    readonly views: HTMLElement[];
    show(view: string | number): Promise<void>;
}

/**
 * motionary/components/transitions — view & layout transitions.
 * `<usa-dialog>`, `<usa-accordion>`, `<usa-view-switch>`
 * and the `viewTransition()` and `flip()` helpers (4.0: `<usa-flip-list>` → `<usa-auto-animate>`,
 * `connectedAnimation()` → `sharedTransition()`, both in `components/layout`).
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-dialog': UsaDialogElement;
        'usa-accordion': UsaAccordionElement;
        'usa-view-switch': UsaViewSwitchElement;
    }
}

/**
 * `<usa-spring>` — spring / bounce effects on its content.
 *
 * Attributes: `effect` (`bounce-in` default, `pop`, `drop`, `jelly`,
 * `rubber-band`), `trigger` (`view` default, `hover`, `click`, `manual`),
 * `preset` (`gentle`, `wobbly`, `stiff`, `bouncy`, …) or `stiffness` /
 * `damping` / `mass`, `delay` (ms), `duration` (ms, attention effects; 900),
 * `repeat` (replay every time it re-enters the view), `block`.
 * Events: `usa:complete`. Reduced motion: entrances fade, attention effects do nothing.
 */
interface UsaSpringElement extends UsaElement {
    effect: string;
    play(): Promise<void>;
    reset(): void;
}

/**
 * `<usa-draggable>` — drag its content with the pointer (mouse, touch, pen)
 * or the arrow keys; physics on release.
 *
 * Attributes: `axis` (`both` default, `x`, `y`), `spring-back` (return to
 * the origin with a spring), `inertia` (keep gliding after a flick),
 * `snap` (grid size like `80`, or points like `0,120,240`), `bounds`
 * (`parent` = stay inside the parent box, rubber-banding past its edges),
 * `preset` (spring, default `wobbly`), `step` (arrow-key step, px, 16),
 * `disabled`. Methods: `moveTo(x, y, animate?)`, `reset()`. Events:
 * `usa:drag-start`, `usa:drag-end` (`{ x, y, vx, vy }`), `usa:settle`.
 * Reduced motion: positions change instantly (no spring or inertia).
 */
interface UsaDraggableElement extends UsaElement {
    readonly x: number;
    readonly y: number;
    readonly dragging: boolean;
    moveTo(x: number, y: number, animate?: boolean): void;
    reset(): void;
}

/**
 * `<usa-overscroll>` — an elastic scroll container: pulling past the top or
 * bottom (touch, trackpad or wheel) stretches the content with iOS-style
 * rubber-band resistance and it springs back on release.
 *
 * Attributes: `axis` (`y` default, `x`), `max` (largest stretch in px, 120),
 * `preset` (spring, default `default`), `disabled`. CSS variable
 * `--usa-overscroll` holds the current offset. Reduced motion: no stretch
 * (a plain scroll container with `overscroll-behavior: contain`).
 */
interface UsaOverscrollElement extends UsaElement {
    /** Current stretch in px (negative = pulled past the end). */
    readonly offset: number;
}

/**
 * motionary/components/physics — spring & bounce physics (v2.3).
 * `<usa-spring>` (bounce-in, pop, drop, jelly, rubber-band), `<usa-draggable>`
 * (spring-back, inertia, snap) and `<usa-overscroll>` (elastic edges), plus
 * the spring core: `spring()`, `springEasing()`, `createSpring()`,
 * `SPRING_PRESETS`, `projectInertia()`, `snapTo()`, `rubberBand()`.
 * 17.16 adds the exact spring solver of the micro-interaction system: `springSolution()`, `springFromFeel()` /
 * `springFeel()` (duration + bounce), `microSpring()`, `MICRO_SPRINGS`, `MICRO_FEELS`, `settleTime()`,
 * `microEasing()` and `createSpringGroup()`.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-spring': UsaSpringElement;
        'usa-draggable': UsaDraggableElement;
        'usa-overscroll': UsaOverscrollElement;
    }
}

/**
 * `<usa-card>` — card effects, combinable: `effect="lift sheen"`.
 *
 * - `flip` — front/back (`[data-front]` / `[data-back]` children) flip on
 *   hover or `trigger="click"`, `axis="y"` (default, horizontal flip) or `x`.
 * - `holo` — holographic foil that shifts with the pointer.
 * - `glass` — frosted glass surface (backdrop blur).
 * - `border-glow` — a glow on the border that follows the pointer.
 * - `conic-border` — a rotating conic-gradient border.
 * - `lift` — rises with a deeper shadow and a slight pointer tilt.
 * - `spotlight` — a soft light that follows the pointer.
 * - `sheen` — a light sweep across the card on hover / focus.
 * - `parallax-layers` — children with `data-depth="0.2…1"` move at different depths.
 * - `expand` — click to grow into a full detail view (`[data-detail]`
 *   content is shown), FLIP + spring; Esc, `[data-close]` or the backdrop closes.
 *
 * 18.4: the first card of a group breathes in volume (0.6 %) with the page while on screen.
 * Attributes: `effect`, `axis`, `trigger`, `depth` (parallax px, 16),
 * `color` (glow / spotlight colour), `flipped`, `expanded`, `disabled`.
 * CSS variables: `--usa-card-x/-y` (pointer %, 0–100), `--usa-card-nx/-ny` (−1…1).
 * Methods: `flip(force?)`, `expand()`, `collapse()`. Events: `usa:flip`,
 * `usa:expand`, `usa:collapse`. Reduced motion: no tilt / parallax / sweep;
 * flips and expansions cross-fade.
 */
interface UsaCardElement extends UsaElement {
    readonly effects: string[];
    flipped: boolean;
    readonly expanded: boolean;
    flip(force?: boolean): void;
    expand(): Promise<void>;
    collapse(): Promise<void>;
}

/**
 * `<usa-card-stack>` — a deck of cards (its element children). The top card
 * can be swiped away left or right (pointer, touch or arrow keys); the rest
 * fan out behind it and move up with a spring.
 *
 * Attributes: `threshold` (px to dismiss, 90), `visible` (cards fanned
 * behind, 3), `offset` (px between cards, 10), `loop` (swiped cards go back
 * to the bottom), `disabled`. Methods: `swipe(direction)`, `top`. Events:
 * `usa:swipe` (`{ direction: 'left' | 'right', card }`), `usa:empty`.
 * Reduced motion: cards are removed instantly, no rotation.
 */
interface UsaCardStackElement extends UsaElement {
    readonly top: HTMLElement | null;
    swipe(direction: 'left' | 'right'): Promise<void>;
}

/**
 * `<usa-sticky-stack>` — cards (element children) stick to the top while
 * scrolling and the ones underneath scale down and dim as the next card
 * slides over them, like a deck building up.
 *
 * Attributes: `top` (px from the viewport top, 80), `gap` (px each card
 * peeks below the previous, 16), `scale` (how much a covered card shrinks,
 * 0.06). Reduced motion: cards still stack (sticky) but do not scale.
 */
interface UsaStickyStackElement extends UsaElement {
    update(): void;
}

/**
 * `<usa-carousel-3d>` — its element children on a 3D ring. Rotate with the
 * arrow keys, a drag/swipe, the wheel (shift) or `next()` / `prev()`; the
 * front item is `aria-current`. Spring-driven rotation.
 *
 * Attributes: `radius` (px, auto from item width), `autoplay` (ms between
 * steps, pauses on hover/focus), `perspective` (px, 1200), `index`.
 * Events: `usa:change` (`{ index }`). Reduced motion: a flat, instant
 * switch (only the current item is shown, others dimmed).
 */
interface UsaCarousel3dElement extends UsaElement {
    index: number;
    next(): void;
    prev(): void;
    goTo(i: number): void;
}

/**
 * motionary/components/cards — card effects (v2.4).
 * `<usa-card effect="flip | holo | glass | border-glow | conic-border | lift |
 * spotlight | sheen | parallax-layers | expand">` (combinable),
 * `<usa-card-stack>` (swipeable deck), `<usa-sticky-stack>` (stacking on
 * scroll) and `<usa-carousel-3d>`.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-card': UsaCardElement;
        'usa-card-stack': UsaCardStackElement;
        'usa-sticky-stack': UsaStickyStackElement;
        'usa-carousel-3d': UsaCarousel3dElement;
    }
}

/**
 * `<usa-click>` — click / tap effects on whatever it wraps (combinable:
 * `effect="press-spring burst"`).
 *
 * - `ripple` — an ink wave from the pointer (enhanced: `color`, soft edge);
 * - `burst` — particles radiating from the pointer (`shape`: circle, square, star, heart, emoji);
 * - `confetti` — a confetti cannon from the click point;
 * - `squish` — squash on press, stretch on release (spring);
 * - `press-spring` — dips while pressed, springs back with overshoot;
 * - `shake` — horizontal error shake; plays on `invalid` events from a form
 *   inside, on `shake()`, or on click when `trigger="click"`.
 *
 * Attributes: `effect`, `color`, `shape`, `count`, `haptic` (vibrate ms,
 * where supported), `disabled`. Keyboard (Space/Enter) triggers the effects
 * from the centre. Reduced motion: no particles or movement; press dims.
 */
interface UsaClickElement extends UsaElement {
    readonly effects: string[];
    play(x?: number, y?: number): void;
    shake(): void;
}

type ButtonShape = 'pill' | 'circle' | 'icon';
type ButtonState = 'idle' | 'loading' | 'success' | 'error';
/**
 * `<usa-button>` — **button click deformation** (按钮点击形变) around a
 * native `<button>` (or `<a>`) child — or the element itself becomes a button.
 *
 * `deform` (combinable, e.g. `deform="squash wobble"`):
 * - `squash` — squash on press, stretch-and-settle on release (spring);
 * - `wobble` — elastic border-radius wobble after a click;
 * - `gooey` — liquid blob: droplets squeeze out from the press point and
 *   merge back (SVG goo filter);
 * - `dent` — the surface dents toward the pressed point (3D tilt + inner shade).
 *
 * `shape="pill | circle | icon"` morphs the outline with a spring (label =
 * `[data-label]`, icon = `[data-icon]` children); `morphTo(shape)`.
 *
 * `morph="submit"` — click → `loading` (shrinks to a circle with a spinner,
 * `aria-busy`), then `success` (check) or `error` (shake + cross), and back
 * to `idle` after `reset` ms (1800). Drive it with `state="…"` / `.state`, or
 * call `event.detail.done(ok)` from a `usa:submit` listener.
 *
 * Attributes: `deform`, `shape`, `morph`, `state`, `reset`, `haptic`,
 * `disabled`. Events: `usa:submit`, `usa:state`. Reduced motion: no
 * deformation; shape and state changes are instant; status still announced.
 */
interface UsaButtonElement extends UsaElement {
    readonly target: HTMLElement;
    shape: ButtonShape;
    state: ButtonState;
    morphTo(shape: ButtonShape): Promise<void>;
}

/**
 * `<usa-icon-morph>` — an icon that morphs between shapes with a spring:
 * play ↔ pause, menu ↔ close, plus ↔ minus, check, arrow-right…
 *
 * Attributes: `icons` (comma list, cycled; default `play,pause`), `index`
 * (current, 0), `size` (px, 24), `toggle` (makes it a button that cycles
 * on click / Enter / Space), `labels` (comma list of accessible names per
 * icon, e.g. `Play,Pause`), `preset` (spring, `wobbly`). Methods:
 * `next()`, `show(nameOrIndex)`. Events: `usa:change` (`{ index, icon }`).
 * Inside a `<usa-button>` or `<button>` it is decorative. Reduced motion:
 * the icon switches instantly.
 */
interface UsaIconMorphElement extends UsaElement {
    index: number;
    readonly icon: string;
    next(): void;
    show(icon: string | number): void;
}

/**
 * `<usa-like>` — a like / favourite toggle: the heart pops with a spring and
 * bursts into particles when liked. `role="button"` + `aria-pressed`.
 *
 * Attributes: `liked`, `count` (shown next to the heart, updated ±1),
 * `label` (accessible name, default "Like"), `color`, `size` (px, 24),
 * `haptic`, `disabled`. Events: `change`, `usa:change` (`{ liked, count }`).
 * Reduced motion: colour change only.
 */
interface UsaLikeElement extends UsaElement {
    liked: boolean;
    count: number | null;
    toggle(force?: boolean): void;
}

/**
 * `<usa-hold>` — hold-to-confirm: press and hold (pointer, Space or Enter)
 * while a progress ring fills; releasing early rewinds it. Good for
 * destructive actions.
 *
 * Attributes: `duration` (ms, 1200), `label` (accessible name), `color`,
 * `disabled`. CSS variable `--usa-hold` (0–1). Events: `usa:progress`,
 * `usa:confirm`, `usa:cancel`. Reduced motion: same timing, the ring fills
 * without the scale pulse.
 */
interface UsaHoldElement extends UsaElement {
    readonly progress: number;
    cancel(): void;
}

/**
 * `<usa-double-tap>` — detects a double tap / double click on its content
 * (photos, posts) and pops a heart (or `icon`) at the tap point.
 *
 * Attributes: `icon` (text / emoji, default ♥), `color`, `delay` (max ms
 * between taps, 300), `haptic`, `disabled`. Events: `usa:double-tap`
 * (`{ x, y }`, element-relative). Keyboard users: press `L` while focused.
 * Reduced motion: the icon fades in and out without scaling or particles.
 */
interface UsaDoubleTapElement extends UsaElement {
    pop(x?: number, y?: number): void;
}

/**
 * `<usa-checkbox>` — an animated, form-associated checkbox: the box springs
 * and the check mark draws itself. `role="checkbox"` + `aria-checked`
 * (`mixed` with `indeterminate`).
 *
 * Attributes: `checked`, `indeterminate`, `disabled`, `name`, `value`
 * (`on`), `label`, `shape` (`square` default, `circle`). Events: `change`,
 * `usa:change` (`{ checked }`). Reduced motion: no spring or drawing.
 */
interface UsaCheckboxElement extends UsaElement {
    checked: boolean;
    indeterminate: boolean;
    toggle(force?: boolean): void;
}

/**
 * motionary/components/click — click & tap effects (v2.5).
 * `<usa-click>` (ripple, burst, confetti, squish, press-spring, shake),
 * `<usa-button>` (button click deformation: squash, wobble, gooey, dent;
 * shape morph; submit → loading → success), `<usa-icon-morph>`,
 * `<usa-like>`, `<usa-hold>`, `<usa-double-tap>`, `<usa-checkbox>`, plus
 * `haptic()`. 6.0: `burst()`, `confetti()` and `shake()` were removed — play
 * the registered effects instead: `playEffect(el, 'burst' | 'confetti' | 'shake')`.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-click': UsaClickElement;
        'usa-button': UsaButtonElement;
        'usa-icon-morph': UsaIconMorphElement;
        'usa-like': UsaLikeElement;
        'usa-hold': UsaHoldElement;
        'usa-double-tap': UsaDoubleTapElement;
        'usa-checkbox': UsaCheckboxElement;
    }
}

/**
 * `<usa-tabs>` — accessible tabs with a sliding (spring) indicator.
 * Tabs: `[data-tab]` children (buttons); panels: `[data-panel]` children, in
 * the same order. Arrow keys / Home / End move between tabs (roving tabindex).
 *
 * Attributes: `selected` (index, 0), `indicator` (`line` default, `pill`),
 * `variant`. Events: `usa:change` (`{ index }`). Panels fade/slide in;
 * reduced motion: the indicator jumps and panels switch instantly.
 */
interface UsaTabsElement extends UsaElement {
    selected: number;
    select(i: number, focus?: boolean): void;
}

/**
 * `<usa-drawer>` — a side panel that slides in with a spring and can be
 * dragged / swiped closed. Modal: backdrop, Esc, focus returns on close.
 * Attributes: `open`, `side` (`left` default, `right`, `top`, `bottom`),
 * `label`, `variant`. Events: `usa:open`, `usa:close`. `[data-close]` closes.
 * Reduced motion: opens and closes instantly.
 */
interface UsaDrawerElement extends UsaElement {
    open: boolean;
    show(): void;
    close(): void;
}
/**
 * `<usa-bottom-sheet>` — a draggable bottom sheet with snap points
 * (`snap="0.3,0.6,0.92"`, fractions of the viewport height; default
 * `0.5,0.92`; `start` = index of the snap it opens at, default 0), inertia and drag-down-to-dismiss. `[data-handle]` (or the
 * built-in grabber) drags it. Attributes: `open`, `snap`, `start` (initial
 * snap index), `label`, `variant`. Events: `usa:open`, `usa:close`, `usa:snap`.
 */
interface UsaBottomSheetElement extends UsaDrawerElement {
}

/**
 * `<usa-pull-refresh>` — pull-to-refresh for a scroll container (itself):
 * pull down at the top (touch / pointer) and a spinner stretches in; past
 * `threshold` (px, 70) releasing fires `usa:refresh` — call
 * `event.detail.done()` (or return a promise to `onrefresh`) to finish.
 * Also exposes `refresh()` for a keyboard / button path.
 * Attributes: `threshold`, `disabled`, `label` (status text, "Refreshing").
 * Reduced motion: no stretch; the spinner simply appears while refreshing.
 */
interface UsaPullRefreshElement extends UsaElement {
    readonly refreshing: boolean;
    refresh(): Promise<void>;
}

/**
 * `<usa-fab>` — floating action button with a speed dial. The first element
 * child is the main button; the others are actions that fan out with a
 * staggered spring when it opens (`direction="up"` default, `down`, `left`,
 * `right`, `radial`). Esc / outside click closes; `aria-expanded` on the
 * main button; actions are hidden from AT while closed.
 * Attributes: `open`, `direction`, `position` (`bottom-right` default, `bottom-left`,
 * `inline`), `gap` (px, 56), `variant`. Events: `usa:toggle` (`{ open }`).
 * Reduced motion: actions appear without travel.
 */
interface UsaFabElement extends UsaElement {
    open: boolean;
    toggle(force?: boolean): void;
}

/**
 * `<usa-navbar>` — an app bar that hides while you scroll down and returns
 * as soon as you scroll up (or reach the top); `shrink` makes it compact
 * once scrolled. Focus inside always reveals it.
 * Attributes: `threshold` (px of scroll before hiding, 64), `shrink`,
 * `target` (selector of a scroll container instead of the page), `variant`.
 * State attributes: `data-hidden`, `data-scrolled`. Events: `usa:hide`, `usa:show`.
 * Reduced motion: hides/shows without sliding (instant).
 */
interface UsaNavbarElement extends UsaElement {
    readonly hiddenByScroll: boolean;
    show(): void;
}

/**
 * `<usa-slider>` — a form-associated range slider (`role="slider"`). The
 * thumb follows with a spring, grows while dragged and shows a value bubble.
 * Keyboard: arrows (step), PageUp/PageDown (10 steps), Home/End.
 * Attributes: `value`, `min` (0), `max` (100), `step` (1), `name`, `label`,
 * `bubble` (show the value while dragging), `disabled`, `variant`.
 * Events: `input` + `usa:input` while moving, `change` + `usa:change` on release.
 * Reduced motion: the thumb jumps (no spring).
 */
interface UsaSliderElement extends UsaElement {
    value: number;
}

/**
 * `<usa-popover>` — a click-to-open popover: the first element child is the
 * trigger, `[data-popover]` is the content. Springs open from the trigger,
 * flips to stay on screen; Esc or an outside click closes and focus returns
 * to the trigger. `aria-expanded` / `aria-controls` on the trigger.
 * Attributes: `open`, `placement` (`bottom` default), `variant`. Events:
 * `usa:open`, `usa:close`. Reduced motion: fades only.
 */
interface UsaPopoverElement extends UsaElement {
    open: boolean;
    toggle(force?: boolean): void;
}

/**
 * `<usa-badge>` — a count / dot badge on whatever it wraps; bumps with a
 * spring whenever the value changes and pulses with `pulse`.
 * Attributes: `value` (number or text; 0 / empty hides it unless
 * `show-zero`), `max` (99 → "99+"), `dot`, `pulse`, `label` (accessible
 * text, default "{n} new"), `variant`. 18.3: a badge with `pulse` also breathes in volume (1.5 %) with the page. Reduced motion: no bump or pulse.
 */
interface UsaBadgeElement extends UsaElement {
    value: string;
}

/**
 * `<usa-avatar-stack>` — overlapping avatars (its children: `<img>` or any
 * element) that spread apart with a spring on hover / focus; extra ones
 * collapse into a "+N" chip.
 * Attributes: `max` (visible avatars, 5), `size` (px, 36), `overlap` (0–1,
 * 0.35), `label` (group name), `variant`. Reduced motion: no spreading.
 */
interface UsaAvatarStackElement extends UsaElement {
}

/**
 * motionary/components/ui — animated UI components + style variants (v2.6).
 * `<usa-tabs>`, `<usa-drawer>`, `<usa-bottom-sheet>`, `<usa-pull-refresh>`,
 * `<usa-fab>`, `<usa-navbar>`, `<usa-slider>`,
 * `<usa-popover>`, `<usa-badge>`, `<usa-avatar-stack>`,
 * and `variant="minimal | neon | glass | brutalist | fluent | material"`
 * design tokens (`setVariant()`, `VARIANTS`).
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-tabs': UsaTabsElement;
        'usa-drawer': UsaDrawerElement;
        'usa-bottom-sheet': UsaBottomSheetElement;
        'usa-pull-refresh': UsaPullRefreshElement;
        'usa-fab': UsaFabElement;
        'usa-navbar': UsaNavbarElement;
        'usa-slider': UsaSliderElement;
        'usa-popover': UsaPopoverElement;
        'usa-badge': UsaBadgeElement;
        'usa-avatar-stack': UsaAvatarStackElement;
    }
}

/**
 * `<usa-cursor mode="dot | magnetic | glow">` — a custom cursor for
 * the page (place it once, e.g. at the end of `<body>`).
 * - `dot` — a ring that follows with spring lag around the real pointer;
 * (6.0: `mode="trail"` was removed — use the registered `comet-trail` effect;
 * unknown modes render as `dot`.)
 * - `magnetic` — the ring snaps onto and wraps hovered targets (`a`,
 *   `button`, `[data-cursor]`);
 * - `glow` — a large soft light following the pointer (great on dark UIs).
 * Attributes: `mode`, `color`, `size` (px, 28), `hide-native` (hide the
 * system cursor), `targets` (selector, magnetic). Only for fine pointers
 * (mouse / pen); never on touch. Reduced motion: not rendered.
 */
interface UsaCursorElement extends UsaElement {
    readonly active: boolean;
}

/**
 * `<usa-fullpage>` — full-screen sections (its element children) that snap
 * one at a time (CSS scroll snap), with keyboard paging (PageUp/PageDown,
 * arrows, Home/End), optional dot navigation and the current section in
 * `aria-current` + `usa:section`.
 * Attributes: `dots` (show the dot nav), `axis` (`y` default, `x`).
 * Methods: `go(i)`, `next()`, `prev()`. Reduced motion: snapping stays,
 * jumps are instant.
 */
interface UsaFullpageElement extends UsaElement {
    readonly index: number;
    go(i: number): void;
    next(): void;
    prev(): void;
}

/**
 * `<usa-loading-bar>` — a slim top loading bar for route changes and fetches
 * (NProgress-style): `start()` trickles towards 90 %, `done()` completes and
 * fades out, `set(0–1)` for real progress. `loadingBar` drives the first bar
 * on the page (created on demand). `role="progressbar"`, `aria-busy`.
 * Attributes: `color`, `height` (px, 3), `position` (`top` default, `bottom`).
 * Reduced motion: no trickle animation — the bar shows / hides.
 */
interface UsaLoadingBarElement extends UsaElement {
    readonly progress: number;
    start(): void;
    set(p: number): void;
    done(): void;
}

/**
 * `<usa-back-to-top>` — a floating button that appears after `offset` px
 * (300) of scrolling, shows page progress as a ring and springs the page
 * back to the top (then focuses `focus-target`, default `#main` / `body`).
 * Attributes: `offset`, `label` ("Back to top"), `focus-target`, `position`
 * (`bottom-right` default, `bottom-left`). Reduced motion: instant jump.
 */
interface UsaBackToTopElement extends UsaElement {
    readonly visible: boolean;
}

/**
 * `<usa-ambient effect="particles | snow | stars | noise | gradient">` — a
 * fixed, page-wide ambient layer behind (or, with `layer="front"`, over)
 * the content, never catching the pointer.
 * - `particles` — slow drifting dots; `snow` — falling flakes with sway;
 *   `stars` — twinkling starfield (canvas, paused in hidden tabs, DPR ≤ 2);
 * - `noise` — animated film grain (CSS, SVG turbulence);
 * - `gradient` — a gradient whose hue shifts with the scroll position.
 * Attributes: `effect`, `density` (0.2–3, 1), `color`, `opacity` (0.6),
 * `layer` (`back` default, `front`), `speed` (1). Reduced motion: one
 * static frame (no falling, twinkling or grain flicker).
 */
interface UsaAmbientElement extends UsaElement {
}

/**
 * `<usa-splash>` — an app splash / launch screen: shows its content (logo,
 * spinner) over the page, then leaves with `exit` (`fade` default, `scale`,
 * `slide-up`, `circle`) once the page has loaded (or when you call
 * `done()`), but never sooner than `min` ms (600) — no flash.
 * Attributes: `min`, `exit`, `manual` (wait for `done()`), `label`.
 * Events: `usa:done`. The page underneath is `aria-busy` until then.
 * Reduced motion: fades.
 */
interface UsaSplashElement extends UsaElement {
    done(): Promise<void>;
}

/**
 * `<usa-auto-skeleton loading>` — automatic skeletons: while `loading` is
 * set, every text block, image, button and input inside is drawn as a
 * shimmering placeholder of its own size — no separate skeleton markup.
 * Remove `loading` (or set `.loading = false`) and the content fades in.
 * `aria-busy` while loading. Opt elements out with `data-no-skeleton`.
 * Reduced motion: static placeholders, no shimmer or fade.
 */
interface UsaAutoSkeletonElement extends UsaElement {
    loading: boolean;
}

/** The switch's levels: Off (motion sensitivity `minimal`) + the three intensities. */
type MotionSwitchLevel = 'off' | MotionIntensity;
/**
 * `<usa-motion-switch>` — a segmented control letting users choose the
 * app's motion intensity (Off · Low · Normal · High), persisted.
 * `role="radiogroup"`; arrow keys move. Attributes: `labels` (comma list),
 * `label` ("Motion"). Events: `usa:change` (`{ level }`).
 */
interface UsaMotionSwitchElement extends UsaElement {
    value: MotionSwitchLevel;
}

/**
 * motionary/components/page — page & app-wide effects (v2.7).
 * Page transitions (`pageTransition()`, `enableMpaTransitions()`,
 * `themeTransition()`), `<usa-cursor>`, `smoothScroll()` / `scrollToTarget()`,
 * `<usa-fullpage>`, `<usa-loading-bar>` + `loadingBar`, `<usa-back-to-top>`,
 * `<usa-ambient>`, `<usa-splash>`, `<usa-auto-skeleton>` and the global motion
 * intensity (`setMotionIntensity()`, `<usa-motion-switch>`).
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-cursor': UsaCursorElement;
        'usa-fullpage': UsaFullpageElement;
        'usa-loading-bar': UsaLoadingBarElement;
        'usa-back-to-top': UsaBackToTopElement;
        'usa-ambient': UsaAmbientElement;
        'usa-splash': UsaSplashElement;
        'usa-auto-skeleton': UsaAutoSkeletonElement;
        'usa-motion-switch': UsaMotionSwitchElement;
    }
}

/**
 * `<usa-timeline>` — declarative choreography. Every descendant with
 * `data-tl="<preset>"` becomes a step, in document order; `data-at`
 * (`'-=200'`, `'<'`, `'label+=100'`, ms), `data-duration` and `data-label`
 * fine-tune it.
 *
 * Attributes: `trigger` (`view` default · `click` · `manual`), `scrub`
 * (progress follows scroll instead of playing), `overlap` (ms each step
 * overlaps the previous, default 0), `duration` (600), `stagger` (ms),
 * `repeat` (replay every time it enters the viewport). 4.1: `scrub` runs on native
 * ScrollTimeline / ViewTimeline when supported (`data-native` is set); `scrub="scroll"`
 * and `smooth` tune it (5.0: `scrub="js"` removed — the JS engine is automatic). Methods: `play()`,
 * `reverse()`, `seek(t)`; property `timeline`. Event `usa:complete`.
 * Reduced motion: steps appear in their final state.
 */
interface UsaTimelineElement extends UsaElement {
    readonly timeline: Timeline | null;
    play(): Promise<void>;
    reverse(): Promise<void>;
    seek(to: number | string): void;
}

/**
 * motionary/components/timeline — choreography (v3.1).
 * `timeline()` chains, overlaps, labels, seeks, reverses and scroll-scrubs
 * WAAPI animations on one playhead; `<usa-timeline>` builds one from
 * `data-tl` children.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-timeline': UsaTimelineElement;
    }
}

type SwipeDirection = 'left' | 'right' | 'up' | 'down';

/**
 * `<usa-swipeable>` — swipe-to-dismiss / swipe actions. The content follows
 * the finger (rubber-banded past `distance`), flies out on a swipe or a drag
 * past `distance`, otherwise springs home with the release velocity.
 *
 * Attributes: `axis` (`x` default · `y`), `distance` (px, 120), `preset`
 * (spring), `dismiss` (remove the element after flying out), `disabled`.
 * Keyboard: Delete/Backspace dismisses, ←/→ swipe. Events `usa:swipe`
 * (`{ direction }`, cancelable), `usa:dismiss`. Methods `swipe(dir)`, `reset()`.
 * Reduced motion: no follow / fly-out animation, events still fire.
 */
interface UsaSwipeableElement extends UsaElement {
    swipe(direction: SwipeDirection): void;
    reset(): void;
    readonly offset: number;
}

/**
 * `<usa-pinch-zoom>` — pinch (two fingers or Ctrl/⌘ + wheel / trackpad
 * pinch) to zoom its content, pan while zoomed, double-tap to toggle zoom;
 * scale and position spring back inside the bounds on release.
 *
 * Attributes: `min` (1), `max` (4), `double-tap` (zoom level, 2), `preset`.
 * Keyboard: `+` / `-` / `0`. Property `scale`, method `zoomTo(scale)`.
 * Event `usa:zoom` (`{ scale }`). Reduced motion: zoom changes instantly.
 */
interface UsaPinchZoomElement extends UsaElement {
    readonly scale: number;
    zoomTo(scale: number): void;
}

/**
 * motionary/components/gesture — unified gestures (v3.2).
 * `gesture()` recognises pan, swipe, pinch, long-press, tap and double-tap
 * with release velocities for springs; `<usa-swipeable>` (swipe-to-dismiss)
 * and `<usa-pinch-zoom>` are built on it.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-swipeable': UsaSwipeableElement;
        'usa-pinch-zoom': UsaPinchZoomElement;
    }
}

/**
 * `<usa-draw>` — line drawing: every stroke of the SVG inside draws itself.
 * Attributes: `trigger` (`view` default · `hover` · `click` · `scrub`),
 * `duration` (1600), `stagger` (0–0.9 share of the timeline, 0.2), `fill`
 * (fade the fill in after drawing), `repeat`. Method `play()`, property
 * `progress`, event `usa:complete`. Reduced motion: drawn immediately.
 */
interface UsaDrawElement extends UsaElement {
    play(): void;
    progress: number;
}

/**
 * `<usa-morph>` — morphs an SVG path through a list of shapes.
 * Put a `<svg><path></path></svg>` inside (one is created otherwise) and set
 * `paths="M… | M… | M…"` (same command structure morphs smoothly, others
 * switch at the midpoint). Attributes: `trigger` (`click` default · `hover`
 * · `auto` · `view`), `interval` (ms for auto, 2000), `duration` (600).
 * Property `index`, method `next()`, event `usa:change`.
 * Reduced motion: shapes switch without animating; `auto` does not cycle.
 */
interface UsaMorphElement extends UsaElement {
    readonly index: number;
    next(): Promise<void>;
}

/**
 * `<usa-mask-reveal>` — reveals its content through a growing mask shape.
 * Attributes: `shape` (`circle` default · `diamond` · `wipe` · `wipe-up` ·
 * `iris` · `star`), `duration` (900), `delay`, `trigger` (`view` · `hover`
 * · `click`), `repeat`, `at` (`x% y%` origin for circle). Event
 * `usa:complete`. Reduced motion: content is shown without the mask.
 */
interface UsaMaskRevealElement extends UsaElement {
    reveal(): Promise<void>;
}

/**
 * `<usa-anim-icon name="bell">` — an animated stroke icon that plays its
 * motion on `trigger` (`hover` default · `click` · `view` · `loop`).
 * Attributes: `name` (see `ANIM_ICONS`), `size` (24), `label` (accessible
 * name; decorative when absent). Method `play()`. Reduced motion: static.
 */
interface UsaAnimIconElement extends UsaElement {
    play(): void;
}

/**
 * motionary/components/svg — SVG animation (v3.3).
 * `<usa-draw>` (line drawing), `<usa-morph>` (path morph), `<usa-mask-reveal>`
 * (mask / clip-path reveals) and `<usa-anim-icon>` (animated icons), plus
 * `interpolatePath()`, `morphTo()`, `drawLines()`.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-draw': UsaDrawElement;
        'usa-morph': UsaMorphElement;
        'usa-mask-reveal': UsaMaskRevealElement;
        'usa-anim-icon': UsaAnimIconElement;
    }
}

/**
 * Shared shell for the WebGL elements: a canvas over (or behind) the
 * content that renders only while visible and the tab is shown, a DPR cap
 * of 2, and a graceful fallback (`data-fallback`) when WebGL, the shader
 * or the image (CORS) is unavailable — the original content / CSS stays.
 */
interface UsaGLElement extends UsaElement {
    /** `true` once WebGL rendering is active (otherwise the CSS fallback shows). */
    readonly active: boolean;
}

/**
 * motionary/components/webgl — lightweight canvas / WebGL (v3.4).
 * `<usa-shader>` (shader backgrounds), `<usa-distort>` (hover image
 * distortion), `<usa-liquid>` (ripple images) on a tiny single-quad runner
 * (`glQuad()`), with graceful fallbacks when WebGL is unavailable.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-shader': UsaGLElement;
        'usa-distort': UsaGLElement;
        'usa-liquid': UsaGLElement;
        'usa-post-fx': UsaGLElement;
    }
}

/**
 * `<usa-cube>` — a CSS 3D cube whose up-to-six element children are its faces
 * (front, right, back, left, top, bottom). Rotate with drag / swipe, arrow
 * keys, `autoplay` (ms) or `show(face | index)`; spring-driven.
 * Attributes: `size` (px, 200), `autoplay`, `perspective` (900).
 * `usa:change` (`{ index, face }`). Reduced motion: instant face switch.
 */
interface UsaCubeElement extends UsaElement {
    readonly index: number;
    show(face: number | string): void;
    next(): void;
    prev(): void;
}

/**
 * `<usa-depth>` — depth parallax: children with `data-depth` (-1…1, 0 = the
 * screen plane) move and scale by depth as the pointer moves, the device
 * tilts (`orientation`) or the page scrolls (`scroll`).
 * Attributes: `source` (`pointer` default · `orientation` · `scroll` ·
 * space-separated mix), `strength` (px at depth 1, 40), `rotate` (max tilt
 * of the whole scene in deg, 0). `requestPermission()` for iOS motion.
 * Reduced motion: layers stay flat.
 */
interface UsaDepthElement extends UsaElement {
    /** Current -1…1 input. */
    readonly tilt: {
        x: number;
        y: number;
    };
    requestPermission(): Promise<boolean>;
}

/**
 * motionary/components/depth — 3D (v3.5).
 * `<usa-cube>` (CSS 3D cube), `<usa-depth>` (layered depth parallax driven by
 * pointer, device orientation or scroll) and `deviceTilt()`. The 3D ring
 * carousel is `<usa-carousel-3d>` in `components/cards`.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-cube': UsaCubeElement;
        'usa-depth': UsaDepthElement;
    }
}

/**
 * `<usa-auto-animate>` — wraps `autoAnimate()`: any change to its children
 * (add, remove, re-order, filter, size) animates. Attributes `duration`
 * (300), `no-scale`. Works for lists and CSS grids alike.
 */
interface UsaAutoAnimateElement extends UsaElement {
    enable(): void;
    disable(): void;
}
/**
 * `<usa-masonry>` — a masonry (Pinterest-style) grid: children are placed in
 * the shortest column and glide to new spots when the width, the items or
 * their sizes change. Attributes `columns` (fixed count) or `min` (min
 * column width px, 220), `gap` (16). Without JS layout support it is a
 * plain CSS multi-column flow. Reduced motion: no glide.
 */
interface UsaMasonryElement extends UsaElement {
    layout(): void;
}

/**
 * motionary/components/layout — layout animation (v3.6).
 * `autoAnimate()` / `<usa-auto-animate>` (list & grid reflow),
 * `<usa-masonry>`, and `sharedTransition()` for shared-element transitions
 * (View Transitions API with a FLIP fallback).
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-auto-animate': UsaAutoAnimateElement;
        'usa-masonry': UsaMasonryElement;
    }
}

/**
 * `<usa-pack name="ecommerce">` — applies an effect pack (`ecommerce` ·
 * `portfolio` · `dashboard` · `game` · `landing`) to its subtree:
 * descendants opt in with `data-role` (see `PACKS`). Re-applies when
 * `name` changes; undone on disconnect.
 */
interface UsaPackElement extends UsaElement {
    readonly roles: string[];
}

/**
 * motionary/components/packs — effect packs (v3.9).
 * Ready-made motion for e-commerce, portfolio, dashboard, game UI and
 * landing pages: mark elements with `data-role` and apply a pack with
 * `<usa-pack name="…">` or `applyPack(name, root)`. Includes `flyToCart()`
 * and `countUp()`.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-pack': UsaPackElement;
    }
}

/** The component categories and their default tags. */
declare const COMPONENT_CATEGORIES: {
    readonly reveal: readonly ["usa-reveal", "usa-stagger", "usa-scroll-progress", "usa-scrolly"];
    readonly text: readonly ["usa-typewriter", "usa-split-text", "usa-scramble", "usa-counter", "usa-shimmer-text", "usa-text-rotate", "usa-wave-text", "usa-glitch", "usa-gradient-text", "usa-handwriting", "usa-scroll-highlight"];
    readonly interaction: readonly ["usa-ripple", "usa-magnetic", "usa-tilt", "usa-spotlight", "usa-press"];
    readonly feedback: readonly ["usa-spinner", "usa-skeleton", "usa-progress", "usa-toaster", "usa-check"];
    readonly background: readonly ["usa-aurora", "usa-particles", "usa-grain", "usa-marquee", "usa-acrylic", "usa-grid-glow", "usa-blobs", "usa-water-ripple", "usa-dot-network"];
    readonly transitions: readonly ["usa-dialog", "usa-accordion", "usa-view-switch"];
    readonly physics: readonly ["usa-spring", "usa-draggable", "usa-overscroll"];
    readonly cards: readonly ["usa-card", "usa-card-stack", "usa-sticky-stack", "usa-carousel-3d"];
    readonly click: readonly ["usa-click", "usa-button", "usa-icon-morph", "usa-like", "usa-hold", "usa-double-tap", "usa-checkbox"];
    readonly ui: readonly ["usa-tabs", "usa-drawer", "usa-bottom-sheet", "usa-pull-refresh", "usa-fab", "usa-navbar", "usa-slider", "usa-popover", "usa-badge", "usa-avatar-stack"];
    readonly page: readonly ["usa-cursor", "usa-fullpage", "usa-loading-bar", "usa-back-to-top", "usa-ambient", "usa-splash", "usa-auto-skeleton", "usa-motion-switch"];
    readonly timeline: readonly ["usa-timeline"];
    readonly gesture: readonly ["usa-swipeable", "usa-pinch-zoom"];
    readonly svg: readonly ["usa-draw", "usa-morph", "usa-mask-reveal", "usa-anim-icon"];
    readonly webgl: readonly ["usa-shader", "usa-distort", "usa-liquid", "usa-post-fx"];
    readonly depth: readonly ["usa-cube", "usa-depth"];
    readonly layout: readonly ["usa-auto-animate", "usa-masonry"];
    readonly packs: readonly ["usa-pack"];
    readonly fx: readonly ["usa-fx"];
};
type ComponentCategory = keyof typeof COMPONENT_CATEGORIES;

/**
 * `<usa-fx effect="pop" trigger="click">` — plays any registered effect
 * (`registerEffect()`) on its first element child (or itself with `self`).
 * `trigger`: `click` (default) · `hover` · `enter` · `load` · `loop` · `manual`;
 * `options` (JSON) is passed to the effect; `once`. Method `play()`.
 */
interface UsaFxElement extends UsaElement {
    readonly target: HTMLElement;
    play(): Promise<void>;
}

/**
 * motionary/components/fx — unified plugin-style effects (5.0).
 * `registerEffect({ name, kind, run })`, `playEffect(el, name)`,
 * `bindEffect(el, name, { trigger })`, `<usa-fx effect trigger>`. Built-ins:
 * every timeline preset (`enter`), `pulse` · `pop` · `jelly` · `wiggle` ·
 * `heartbeat` · `bounce` · `flash` · `tada` · `shake` (attention),
 * `burst` · `confetti` · `ripple` (click). More packs: `motionary/components/effects`.
 */

declare global {
    interface HTMLElementTagNameMap {
        'usa-fx': UsaFxElement;
    }
}

/**
 * Framework-neutral binding for `<usa-*>` elements (v3.8): set DOM
 * **properties** and listen to `usa:*` events, with update / destroy — the
 * shape Svelte actions, Solid directives and Angular directives all share.
 */
interface UsaBinding {
    /** DOM properties to set (`checked`, `value`, `open`, `index`…). */
    props?: Record<string, unknown>;
    /** Event handlers by name; `change` is shorthand for `usa:change`. */
    on?: Record<string, (e: CustomEvent) => void>;
}
/** Normalise an event key: `change` → `usa:change`, `usa:change` stays. */
declare const usaEventName: (k: string) => string;
/** Bind properties and `usa:*` listeners to an element; returns `{ update, destroy }`. */
declare function bindUsa(el: HTMLElement, binding?: UsaBinding): {
    update(b: UsaBinding): void;
    destroy(): void;
};

/** Documented attributes of every shipped `<usa-*>` element, keyed by tag (attribute values are strings / flags). */
interface LegacyAttributes {
    'usa-abacus': {
        'clear-label'?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        rods?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-accordion': {
        duration?: string | boolean | number;
        multiple?: string | boolean | number;
    };
    'usa-acrylic': {
        blur?: string | boolean | number;
        shimmer?: string | boolean | number;
        tint?: string | boolean | number;
        'tint-opacity'?: string | boolean | number;
    };
    'usa-activity-wall': {
        label?: string | boolean | number;
        paused?: string | boolean | number;
        speed?: string | boolean | number;
    };
    'usa-add-to-cart': {
        added?: string | boolean | number;
        cart?: string | boolean | number;
        from?: string | boolean | number;
        hold?: string | boolean | number;
        item?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-agent-desk': {
        paused?: string | boolean | number;
        sound?: string | boolean | number;
        speed?: string | boolean | number;
        tasks?: string | boolean | number;
    };
    'usa-agent-run': {
        autoplay?: string | boolean | number;
        'done-label'?: string | boolean | number;
        loop?: string | boolean | number;
        prompt?: string | boolean | number;
        speed?: string | boolean | number;
        stages?: string | boolean | number;
    };
    'usa-ai-stream': {
        'copied-label'?: string | boolean | number;
        'copy-label'?: string | boolean | number;
        'done-label'?: string | boolean | number;
        'error-label'?: string | boolean | number;
        label?: string | boolean | number;
        'retry-label'?: string | boolean | number;
        speed?: string | boolean | number;
        'stop-label'?: string | boolean | number;
        'stopped-label'?: string | boolean | number;
        'thinking-label'?: string | boolean | number;
    };
    'usa-align-switch': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-ambient': {
        color?: string | boolean | number;
        density?: string | boolean | number;
        effect?: string | boolean | number;
        opacity?: string | boolean | number;
        speed?: string | boolean | number;
    };
    'usa-analog-stick': {
        'dead-zone'?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-anemometer': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-anim-icon': {
        label?: string | boolean | number;
        name?: string | boolean | number;
        size?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-announcement-bar': {
        'close-label'?: string | boolean | number;
        dismissible?: string | boolean | number;
        interval?: string | boolean | number;
        label?: string | boolean | number;
        tone?: string | boolean | number;
    };
    'usa-aquarium': {
        breath?: string | boolean | number;
        colors?: string | boolean | number;
        disabled?: string | boolean | number;
        fish?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        seed?: string | boolean | number;
    };
    'usa-ascii-print': {
        cols?: string | boolean | number;
        duration?: string | boolean | number;
        invert?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
        ramp?: string | boolean | number;
        rows?: string | boolean | number;
        scene?: string | boolean | number;
        src?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-audio': {
        cooldown?: string | boolean | number;
        label?: string | boolean | number;
        source?: string | boolean | number;
        threshold?: string | boolean | number;
    };
    'usa-audio-mixer': {
        channels?: string | boolean | number;
        demo?: string | boolean | number;
        'demo-label'?: string | boolean | number;
        'fader-label'?: string | boolean | number;
        for?: string | boolean | number;
        label?: string | boolean | number;
        master?: string | boolean | number;
        'master-label'?: string | boolean | number;
        'mute-label'?: string | boolean | number;
        'mute-name'?: string | boolean | number;
        'pan-label'?: string | boolean | number;
        'pan-words'?: string | boolean | number;
        'solo-label'?: string | boolean | number;
        'solo-name'?: string | boolean | number;
    };
    'usa-aurora': {
        colors?: string | boolean | number;
        intensity?: string | boolean | number;
        speed?: string | boolean | number;
    };
    'usa-auto-animate': {
        duration?: string | boolean | number;
        'no-scale'?: string | boolean | number;
    };
    'usa-auto-skeleton': {
        loading?: string | boolean | number;
    };
    'usa-avatar-stack': {
        label?: string | boolean | number;
        max?: string | boolean | number;
        overlap?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-back-to-top': {
        'focus-target'?: string | boolean | number;
        label?: string | boolean | number;
        offset?: string | boolean | number;
    };
    'usa-badge': {
        dot?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        pulse?: string | boolean | number;
        'show-zero'?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-badge-wall': {
        label?: string | boolean | number;
    };
    'usa-balance-scale': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        'max-tilt'?: string | boolean | number;
        mystery?: string | boolean | number;
        unit?: string | boolean | number;
        weights?: string | boolean | number;
    };
    'usa-bar-chart': {
        horizontal?: string | boolean | number;
        label?: string | boolean | number;
        labels?: string | boolean | number;
        live?: string | boolean | number;
        max?: string | boolean | number;
        unit?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-bar-race': {
        colors?: string | boolean | number;
        'frame-label'?: string | boolean | number;
        frames?: string | boolean | number;
        interval?: string | boolean | number;
        label?: string | boolean | number;
        labels?: string | boolean | number;
        'pause-label'?: string | boolean | number;
        'play-label'?: string | boolean | number;
        top?: string | boolean | number;
        unit?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-barometer': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        set?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-bell-toggle': {
        count?: string | boolean | number;
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        pressed?: string | boolean | number;
    };
    'usa-bento': {
        collapse?: string | boolean | number;
        columns?: string | boolean | number;
        gap?: string | boolean | number;
        stagger?: string | boolean | number;
    };
    'usa-bezier-lab': {
        disabled?: string | boolean | number;
        duration?: string | boolean | number;
        label?: string | boolean | number;
        x1?: string | boolean | number;
        x2?: string | boolean | number;
        y1?: string | boolean | number;
        y2?: string | boolean | number;
    };
    'usa-bg-generator': {
        label?: string | boolean | number;
        palette?: string | boolean | number;
        seed?: string | boolean | number;
        style?: string | boolean | number;
    };
    'usa-binoculars': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        target?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-blobs': {
        blur?: string | boolean | number;
        colors?: string | boolean | number;
        speed?: string | boolean | number;
    };
    'usa-bloom-toggle': {
        checked?: string | boolean | number;
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        'hide-label'?: string | boolean | number;
        label?: string | boolean | number;
        petals?: string | boolean | number;
    };
    'usa-bobbin-winder': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        rate?: string | boolean | number;
        value?: string | boolean | number;
        weight?: string | boolean | number;
    };
    'usa-bookshelf': {
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        open?: string | boolean | number;
    };
    'usa-border-beam': {
        colors?: string | boolean | number;
        duration?: string | boolean | number;
        glow?: string | boolean | number;
        length?: string | boolean | number;
        radius?: string | boolean | number;
        reverse?: string | boolean | number;
        width?: string | boolean | number;
    };
    'usa-bottom-sheet': {
        open?: string | boolean | number;
        snap?: string | boolean | number;
        start?: string | boolean | number;
    };
    'usa-bounce-button': {
        direction?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-breadcrumbs': {
        label?: string | boolean | number;
        max?: string | boolean | number;
    };
    'usa-breath-guide': {
        breath?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        pattern?: string | boolean | number;
        rounds?: string | boolean | number;
    };
    'usa-breath-orb': {
        duration?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
    };
    'usa-bulge-volume': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-bullet-chart': {
        colors?: string | boolean | number;
        label?: string | boolean | number;
        labels?: string | boolean | number;
        max?: string | boolean | number;
        'met-label'?: string | boolean | number;
        'missed-label'?: string | boolean | number;
        ranges?: string | boolean | number;
        'target-label'?: string | boolean | number;
        targets?: string | boolean | number;
        unit?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-bunny-state': {
        label?: string | boolean | number;
        size?: string | boolean | number;
        state?: string | boolean | number;
    };
    'usa-button': {
        deform?: string | boolean | number;
        disabled?: string | boolean | number;
        haptic?: string | boolean | number;
        morph?: string | boolean | number;
        reset?: string | boolean | number;
        shape?: string | boolean | number;
        state?: string | boolean | number;
    };
    'usa-button-gauge': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        thickness?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-button-sewing': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        passes?: string | boolean | number;
    };
    'usa-cable-connect': {
        connected?: string | boolean | number;
        haptics?: string | boolean | number;
        'idle-label'?: string | boolean | number;
        label?: string | boolean | number;
        sound?: string | boolean | number;
    };
    'usa-calculator': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        sound?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-calendar-strip': {
        days?: string | boolean | number;
        label?: string | boolean | number;
        locale?: string | boolean | number;
        marks?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        name?: string | boolean | number;
        'next-label'?: string | boolean | number;
        'prev-label'?: string | boolean | number;
        start?: string | boolean | number;
        value?: string | boolean | number;
        'week-start'?: string | boolean | number;
    };
    'usa-campfire': {
        burn?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        heat?: string | boolean | number;
        label?: string | boolean | number;
        lit?: string | boolean | number;
    };
    'usa-candle': {
        breath?: string | boolean | number;
        burn?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        height?: string | boolean | number;
        label?: string | boolean | number;
        out?: string | boolean | number;
    };
    'usa-card': {
        color?: string | boolean | number;
        depth?: string | boolean | number;
        disabled?: string | boolean | number;
        effect?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-card-stack': {
        disabled?: string | boolean | number;
        loop?: string | boolean | number;
        offset?: string | boolean | number;
        threshold?: string | boolean | number;
        visible?: string | boolean | number;
    };
    'usa-carousel': {
        autoplay?: string | boolean | number;
        effect?: string | boolean | number;
        index?: string | boolean | number;
        label?: string | boolean | number;
        loop?: string | boolean | number;
        'no-controls'?: string | boolean | number;
        'no-dots'?: string | boolean | number;
    };
    'usa-carousel-3d': {
        autoplay?: string | boolean | number;
        index?: string | boolean | number;
        perspective?: string | boolean | number;
        radius?: string | boolean | number;
    };
    'usa-cart-badge': {
        'add-label'?: string | boolean | number;
        count?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
    };
    'usa-cart-drawer': {
        currency?: string | boolean | number;
        items?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-cassette-tape': {
        disabled?: string | boolean | number;
        duration?: string | boolean | number;
        for?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        'play-label'?: string | boolean | number;
        'rewind-label'?: string | boolean | number;
        side?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-celebrate': {
        'button-label'?: string | boolean | number;
        colors?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        levels?: string | boolean | number;
        steps?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-center-bars': {
        duration?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
    };
    'usa-chapter-nav': {
        for?: string | boolean | number;
        label?: string | boolean | number;
        orientation?: string | boolean | number;
    };
    'usa-chat-composer': {
        busy?: string | boolean | number;
        label?: string | boolean | number;
        placeholder?: string | boolean | number;
        rows?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-chat-head': {
        count?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        inset?: string | boolean | number;
        label?: string | boolean | number;
        side?: string | boolean | number;
    };
    'usa-check': {
        kind?: string | boolean | number;
        label?: string | boolean | number;
        size?: string | boolean | number;
        start?: string | boolean | number;
    };
    'usa-checkbox': {
        checked?: string | boolean | number;
        disabled?: string | boolean | number;
        indeterminate?: string | boolean | number;
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-checklist': {
        'done-label'?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-chem-thermometer': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        time?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-chess-clock': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        'left-label'?: string | boolean | number;
        'pause-label'?: string | boolean | number;
        'reset-label'?: string | boolean | number;
        'right-label'?: string | boolean | number;
        time?: string | boolean | number;
    };
    'usa-chip-input': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        name?: string | boolean | number;
        placeholder?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-circular-text': {
        color?: string | boolean | number;
        direction?: string | boolean | number;
        duration?: string | boolean | number;
        hover?: string | boolean | number;
        separator?: string | boolean | number;
        size?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-click': {
        color?: string | boolean | number;
        count?: string | boolean | number;
        disabled?: string | boolean | number;
        effect?: string | boolean | number;
        haptic?: string | boolean | number;
        shape?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-clip-trimmer': {
        duration?: string | boolean | number;
        end?: string | boolean | number;
        'end-label'?: string | boolean | number;
        for?: string | boolean | number;
        label?: string | boolean | number;
        loop?: string | boolean | number;
        min?: string | boolean | number;
        'pause-label'?: string | boolean | number;
        peaks?: string | boolean | number;
        'play-label'?: string | boolean | number;
        'playhead-label'?: string | boolean | number;
        start?: string | boolean | number;
        'start-label'?: string | boolean | number;
        'zoom-in-label'?: string | boolean | number;
        'zoom-out-label'?: string | boolean | number;
    };
    'usa-clock-control': {
        label?: string | boolean | number;
        speeds?: string | boolean | number;
    };
    'usa-clothesline': {
        'item-width'?: string | boolean | number;
        label?: string | boolean | number;
        sag?: string | boolean | number;
        strength?: string | boolean | number;
    };
    'usa-code-export': {
        for?: string | boolean | number;
        formats?: string | boolean | number;
    };
    'usa-code-shake': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        length?: string | boolean | number;
    };
    'usa-code-tabs': {
        'copied-label'?: string | boolean | number;
        'copy-label'?: string | boolean | number;
        group?: string | boolean | number;
        index?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-coffee-timer': {
        animated?: string | boolean | number;
        disabled?: string | boolean | number;
        drink?: string | boolean | number;
        duration?: string | boolean | number;
        label?: string | boolean | number;
        running?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-color-picker': {
        swatches?: string | boolean | number;
    };
    'usa-color-swatches': {
        colors?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        names?: string | boolean | number;
        shape?: string | boolean | number;
        size?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-combination-lock': {
        code?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        value?: string | boolean | number;
        wheels?: string | boolean | number;
    };
    'usa-combobox': {
        disabled?: string | boolean | number;
        hint?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        options?: string | boolean | number;
        placeholder?: string | boolean | number;
        required?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-command-palette': {
        hotkey?: string | boolean | number;
        inline?: string | boolean | number;
        label?: string | boolean | number;
        placeholder?: string | boolean | number;
    };
    'usa-comment-thread': {
        'hide-label'?: string | boolean | number;
        label?: string | boolean | number;
        'like-label'?: string | boolean | number;
        placeholder?: string | boolean | number;
        'reply-label'?: string | boolean | number;
        'send-label'?: string | boolean | number;
        'show-label'?: string | boolean | number;
        'show-one-label'?: string | boolean | number;
        you?: string | boolean | number;
    };
    'usa-compare': {
        hover?: string | boolean | number;
        intro?: string | boolean | number;
        label?: string | boolean | number;
        labels?: string | boolean | number;
        orientation?: string | boolean | number;
        position?: string | boolean | number;
    };
    'usa-comparison-table': {
        'badge-label'?: string | boolean | number;
        'diff-label'?: string | boolean | number;
        differences?: string | boolean | number;
        highlight?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-compass': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-connect-beam': {
        colors?: string | boolean | number;
        curve?: string | boolean | number;
        duration?: string | boolean | number;
        links?: string | boolean | number;
    };
    'usa-consent': {
        analytics?: string | boolean | number;
        disabled?: string | boolean | number;
        hint?: string | boolean | number;
        label?: string | boolean | number;
        marketing?: string | boolean | number;
        name?: string | boolean | number;
    };
    'usa-contact-sheet': {
        'frame-label'?: string | boolean | number;
        frames?: string | boolean | number;
        label?: string | boolean | number;
        'loupe-size'?: string | boolean | number;
        'per-strip'?: string | boolean | number;
        'picked-label'?: string | boolean | number;
        'rejected-label'?: string | boolean | number;
        start?: string | boolean | number;
        zoom?: string | boolean | number;
    };
    'usa-contents-island': {
        expanded?: string | boolean | number;
        feel?: string | boolean | number;
        fixed?: string | boolean | number;
        for?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        offset?: string | boolean | number;
        placement?: string | boolean | number;
        selector?: string | boolean | number;
    };
    'usa-context-menu': {
        label?: string | boolean | number;
        'long-press'?: string | boolean | number;
    };
    'usa-contextual-toolbar': {
        actions?: string | boolean | number;
        'copied-label'?: string | boolean | number;
        'failed-label'?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-contour-relief': {
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-copy-button': {
        disabled?: string | boolean | number;
        'done-label'?: string | boolean | number;
        duration?: string | boolean | number;
        'fail-label'?: string | boolean | number;
        for?: string | boolean | number;
        label?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-countdown': {
        label?: string | boolean | number;
        labels?: string | boolean | number;
        seconds?: string | boolean | number;
        to?: string | boolean | number;
        units?: string | boolean | number;
    };
    'usa-counter': {
        decimals?: string | boolean | number;
        duration?: string | boolean | number;
        from?: string | boolean | number;
        grouping?: string | boolean | number;
        locale?: string | boolean | number;
        prefix?: string | boolean | number;
        start?: string | boolean | number;
        suffix?: string | boolean | number;
        to?: string | boolean | number;
    };
    'usa-cta-popup': {
        'action-label'?: string | boolean | number;
        disabled?: string | boolean | number;
        hint?: string | boolean | number;
        label?: string | boolean | number;
        message?: string | boolean | number;
        open?: string | boolean | number;
        title?: string | boolean | number;
    };
    'usa-cube': {
        autoplay?: string | boolean | number;
        perspective?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-cube-gallery': {
        autoplay?: string | boolean | number;
        axis?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-cursor': {
        color?: string | boolean | number;
        'hide-native'?: string | boolean | number;
        mode?: string | boolean | number;
        size?: string | boolean | number;
        targets?: string | boolean | number;
    };
    'usa-cut-reveal': {
        cut?: string | boolean | number;
        duration?: string | boolean | number;
        pieces?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-data-table': {
        'filter-label'?: string | boolean | number;
        filterable?: string | boolean | number;
        placeholder?: string | boolean | number;
        'sort-column'?: string | boolean | number;
        'sort-direction'?: string | boolean | number;
    };
    'usa-date-picker': {
        'first-day'?: string | boolean | number;
        locale?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
    };
    'usa-delivery-tracker': {
        animated?: string | boolean | number;
        'call-label'?: string | boolean | number;
        disabled?: string | boolean | number;
        driver?: string | boolean | number;
        eta?: string | boolean | number;
        'eta-label'?: string | boolean | number;
        label?: string | boolean | number;
        'message-label'?: string | boolean | number;
        running?: string | boolean | number;
        stage?: string | boolean | number;
        status?: string | boolean | number;
        'status-label'?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-depth': {
        rotate?: string | boolean | number;
        source?: string | boolean | number;
        strength?: string | boolean | number;
    };
    'usa-desktop-windows': {
        'close-label'?: string | boolean | number;
        height?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-dialog': {
        kind?: string | boolean | number;
        label?: string | boolean | number;
        'no-backdrop-close'?: string | boolean | number;
        'no-esc'?: string | boolean | number;
        open?: string | boolean | number;
    };
    'usa-dice-roll': {
        count?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        seed?: string | boolean | number;
        'total-label'?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-diff-viewer': {
        'added-label'?: string | boolean | number;
        file?: string | boolean | number;
        label?: string | boolean | number;
        mode?: string | boolean | number;
        'removed-label'?: string | boolean | number;
        'split-label'?: string | boolean | number;
        'unified-label'?: string | boolean | number;
    };
    'usa-dip-switch': {
        bits?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        'on-label'?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-disclosure': {
        multiple?: string | boolean | number;
        spring?: string | boolean | number;
    };
    'usa-distort': {};
    'usa-dither-gradient': {
        angle?: string | boolean | number;
        colors?: string | boolean | number;
        label?: string | boolean | number;
        matrix?: string | boolean | number;
        paused?: string | boolean | number;
        pixel?: string | boolean | number;
        shape?: string | boolean | number;
        speed?: string | boolean | number;
    };
    'usa-dock': {
        bounce?: string | boolean | number;
        label?: string | boolean | number;
        magnify?: string | boolean | number;
        orientation?: string | boolean | number;
        range?: string | boolean | number;
    };
    'usa-domino-row': {
        count?: string | boolean | number;
        disabled?: string | boolean | number;
        'done-label'?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        pressed?: string | boolean | number;
    };
    'usa-donut-chart': {
        'center-label'?: string | boolean | number;
        colors?: string | boolean | number;
        label?: string | boolean | number;
        labels?: string | boolean | number;
        thickness?: string | boolean | number;
        unit?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-dot-matrix-gen': {
        autoplay?: string | boolean | number;
        'done-label'?: string | boolean | number;
        dot?: string | boolean | number;
        duration?: string | boolean | number;
        'idle-label'?: string | boolean | number;
        loop?: string | boolean | number;
        scene?: string | boolean | number;
        stages?: string | boolean | number;
    };
    'usa-dot-network': {
        color?: string | boolean | number;
        gap?: string | boolean | number;
        radius?: string | boolean | number;
    };
    'usa-dot-plot': {
        compare?: string | boolean | number;
        label?: string | boolean | number;
        labels?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        series?: string | boolean | number;
        unit?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-dotlottie': {
        'state-machine'?: string | boolean | number;
        theme?: string | boolean | number;
    };
    'usa-double-tap': {
        color?: string | boolean | number;
        delay?: string | boolean | number;
        disabled?: string | boolean | number;
        icon?: string | boolean | number;
    };
    'usa-download-button': {
        'done-label'?: string | boolean | number;
        duration?: string | boolean | number;
        label?: string | boolean | number;
        once?: string | boolean | number;
        progress?: string | boolean | number;
    };
    'usa-download-glow': {
        autoplay?: string | boolean | number;
        'done-label'?: string | boolean | number;
        duration?: string | boolean | number;
        file?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-download-menu': {};
    'usa-drafting-compass': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        step?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-draggable': {
        axis?: string | boolean | number;
        bounds?: string | boolean | number;
        disabled?: string | boolean | number;
        inertia?: string | boolean | number;
        preset?: string | boolean | number;
        snap?: string | boolean | number;
        'spring-back'?: string | boolean | number;
        step?: string | boolean | number;
    };
    'usa-draw': {
        duration?: string | boolean | number;
        repeat?: string | boolean | number;
        stagger?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-drawer': {};
    'usa-drop-control': {
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        sound?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-drum-pad': {
        cols?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        pads?: string | boolean | number;
        sound?: string | boolean | number;
    };
    'usa-eclipse-toggle': {
        checked?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-edge-glow': {
        colors?: string | boolean | number;
        fixed?: string | boolean | number;
        label?: string | boolean | number;
        level?: string | boolean | number;
        state?: string | boolean | number;
    };
    'usa-elastic-accordion': {
        disabled?: string | boolean | number;
        heading?: string | boolean | number;
        open?: string | boolean | number;
    };
    'usa-elastic-frame': {
        fill?: string | boolean | number;
        radius?: string | boolean | number;
        reach?: string | boolean | number;
        stretch?: string | boolean | number;
        stroke?: string | boolean | number;
        'stroke-width'?: string | boolean | number;
    };
    'usa-elastic-mesh': {
        accent?: string | boolean | number;
        animated?: string | boolean | number;
        color?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
        strength?: string | boolean | number;
    };
    'usa-elastic-scroll': {
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        height?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-elastic-slider': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        name?: string | boolean | number;
        step?: string | boolean | number;
        ticks?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-elastic-string': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        tension?: string | boolean | number;
    };
    'usa-elevator-panel': {
        disabled?: string | boolean | number;
        'door-ms'?: string | boolean | number;
        floor?: string | boolean | number;
        floors?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        sound?: string | boolean | number;
        'travel-ms'?: string | boolean | number;
    };
    'usa-embroidery-hoop': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        pattern?: string | boolean | number;
    };
    'usa-emoji-picker': {
        columns?: string | boolean | number;
        'empty-label'?: string | boolean | number;
        for?: string | boolean | number;
        label?: string | boolean | number;
        'recent-label'?: string | boolean | number;
        remember?: string | boolean | number;
        'search-label'?: string | boolean | number;
    };
    'usa-empty-state': {
        compact?: string | boolean | number;
        description?: string | boolean | number;
        heading?: string | boolean | number;
        'heading-level'?: string | boolean | number;
        icon?: string | boolean | number;
    };
    'usa-enlarger-timer': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-enlarging-easel': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        height?: string | boolean | number;
        label?: string | boolean | number;
        'min-border'?: string | boolean | number;
        paper?: string | boolean | number;
        width?: string | boolean | number;
    };
    'usa-equalizer': {
        bands?: string | boolean | number;
        label?: string | boolean | number;
        preset?: string | boolean | number;
    };
    'usa-expand-cards': {
        index?: string | boolean | number;
        label?: string | boolean | number;
        stack?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-fab': {
        direction?: string | boolean | number;
        gap?: string | boolean | number;
    };
    'usa-fabric-bolt': {
        bolt?: string | boolean | number;
        currency?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        price?: string | boolean | number;
        value?: string | boolean | number;
        width?: string | boolean | number;
    };
    'usa-fan-carousel': {
        index?: string | boolean | number;
        label?: string | boolean | number;
        loop?: string | boolean | number;
        spread?: string | boolean | number;
    };
    'usa-festival-banner': {
        dismissible?: string | boolean | number;
        label?: string | boolean | number;
        theme?: string | boolean | number;
    };
    'usa-field': {
        error?: string | boolean | number;
        hint?: string | boolean | number;
        label?: string | boolean | number;
        strength?: string | boolean | number;
    };
    'usa-file-drop': {
        accept?: string | boolean | number;
        label?: string | boolean | number;
        multiple?: string | boolean | number;
        simulate?: string | boolean | number;
    };
    'usa-file-tree': {};
    'usa-film-advance': {
        disabled?: string | boolean | number;
        frames?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-filter-chips': {
        'all-label'?: string | boolean | number;
        label?: string | boolean | number;
        match?: string | boolean | number;
        multiple?: string | boolean | number;
        options?: string | boolean | number;
        target?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-firefly-jar': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-flashlight-tabs': {
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        index?: string | boolean | number;
        label?: string | boolean | number;
        tabs?: string | boolean | number;
    };
    'usa-flight-status': {
        animated?: string | boolean | number;
        arrival?: string | boolean | number;
        departure?: string | boolean | number;
        destination?: string | boolean | number;
        disabled?: string | boolean | number;
        from?: string | boolean | number;
        label?: string | boolean | number;
        origin?: string | boolean | number;
        running?: string | boolean | number;
        status?: string | boolean | number;
        to?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-fling-dial': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        options?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-fling-marquee': {
        gap?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
        speed?: string | boolean | number;
    };
    'usa-fling-ruler': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        major?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        spacing?: string | boolean | number;
        step?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-fling-tabs': {
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        index?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-flip-coin': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        heads?: string | boolean | number;
        'heads-label'?: string | boolean | number;
        label?: string | boolean | number;
        tails?: string | boolean | number;
        'tails-label'?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-float-bubbles': {
        haptics?: string | boolean | number;
        items?: string | boolean | number;
        label?: string | boolean | number;
        'pop-label'?: string | boolean | number;
        reform?: string | boolean | number;
    };
    'usa-flow-edge': {
        colors?: string | boolean | number;
        glow?: string | boolean | number;
        idle?: string | boolean | number;
        radius?: string | boolean | number;
        width?: string | boolean | number;
    };
    'usa-fluff-mascot': {
        label?: string | boolean | number;
        mood?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-fluid-orb': {
        label?: string | boolean | number;
        level?: string | boolean | number;
        pressed?: string | boolean | number;
        size?: string | boolean | number;
        state?: string | boolean | number;
        states?: string | boolean | number;
        toggle?: string | boolean | number;
    };
    'usa-fluid-type': {
        accent?: string | boolean | number;
        animated?: string | boolean | number;
        color?: string | boolean | number;
        disabled?: string | boolean | number;
        fill?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-fluted-glass': {
        alt?: string | boolean | number;
        bend?: string | boolean | number;
        caption?: string | boolean | number;
        flutes?: string | boolean | number;
        src?: string | boolean | number;
    };
    'usa-follow-eyes': {
        count?: string | boolean | number;
        feel?: string | boolean | number;
        label?: string | boolean | number;
        lazy?: string | boolean | number;
    };
    'usa-form-stepper': {
        'back-label'?: string | boolean | number;
        'complete-label'?: string | boolean | number;
        disabled?: string | boolean | number;
        hint?: string | boolean | number;
        label?: string | boolean | number;
        'next-label'?: string | boolean | number;
        step?: string | boolean | number;
    };
    'usa-fortune-cookie': {
        'again-label'?: string | boolean | number;
        disabled?: string | boolean | number;
        fortunes?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        random?: string | boolean | number;
    };
    'usa-franking-meter': {
        currency?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-frost-card': {
        at?: string | boolean | number;
        feels?: string | boolean | number;
        label?: string | boolean | number;
        place?: string | boolean | number;
        scene?: string | boolean | number;
        series?: string | boolean | number;
        start?: string | boolean | number;
        temp?: string | boolean | number;
    };
    'usa-fullpage': {
        axis?: string | boolean | number;
        dots?: string | boolean | number;
    };
    'usa-fullscreen-menu': {
        label?: string | boolean | number;
        variant?: string | boolean | number;
    };
    'usa-funnel-chart': {
        colors?: string | boolean | number;
        'conversion-label'?: string | boolean | number;
        label?: string | boolean | number;
        labels?: string | boolean | number;
        unit?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-fx': {
        effect?: string | boolean | number;
        once?: string | boolean | number;
        options?: string | boolean | number;
        self?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-gantt': {
        'done-label'?: string | boolean | number;
        label?: string | boolean | number;
        today?: string | boolean | number;
        'today-label'?: string | boolean | number;
    };
    'usa-gauge': {
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
        zones?: string | boolean | number;
    };
    'usa-gear-train': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        rpm?: string | boolean | number;
        teeth?: string | boolean | number;
    };
    'usa-gen-art': {
        art?: string | boolean | number;
        label?: string | boolean | number;
        palette?: string | boolean | number;
        seed?: string | boolean | number;
    };
    'usa-generation-queue': {
        'cancel-label'?: string | boolean | number;
        'empty-label'?: string | boolean | number;
        jobs?: string | boolean | number;
        label?: string | boolean | number;
        'move-label'?: string | boolean | number;
        'moved-label'?: string | boolean | number;
        'progress-label'?: string | boolean | number;
        'remove-label'?: string | boolean | number;
        'removed-label'?: string | boolean | number;
        'retry-label'?: string | boolean | number;
        states?: string | boolean | number;
    };
    'usa-gesture-fx': {
        angle?: string | boolean | number;
        duration?: string | boolean | number;
        effect?: string | boolean | number;
        gesture?: string | boolean | number;
        options?: string | boolean | number;
        self?: string | boolean | number;
        velocity?: string | boolean | number;
    };
    'usa-gesture-sticker': {
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
    };
    'usa-gl-model': {};
    'usa-gl-scene': {
        animation?: string | boolean | number;
        'animation-speed'?: string | boolean | number;
        'auto-rotate'?: string | boolean | number;
        background?: string | boolean | number;
        color?: string | boolean | number;
        controls?: string | boolean | number;
        exposure?: string | boolean | number;
        label?: string | boolean | number;
        metallic?: string | boolean | number;
        roughness?: string | boolean | number;
        shape?: string | boolean | number;
        src?: string | boolean | number;
        video?: string | boolean | number;
        'video-scrub'?: string | boolean | number;
    };
    'usa-glance-card': {
        label?: string | boolean | number;
        name?: string | boolean | number;
        progress?: string | boolean | number;
        size?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-glass-accordion': {
        backdrop?: string | boolean | number;
        bounce?: string | boolean | number;
        collapsible?: string | boolean | number;
        controls?: string | boolean | number;
        label?: string | boolean | number;
        multiple?: string | boolean | number;
        tempo?: string | boolean | number;
        variant?: string | boolean | number;
    };
    'usa-glass-action-button': {
        colors?: string | boolean | number;
        disabled?: string | boolean | number;
        duration?: string | boolean | number;
        'error-label'?: string | boolean | number;
        fail?: string | boolean | number;
        from?: string | boolean | number;
        icon?: string | boolean | number;
        label?: string | boolean | number;
        material?: string | boolean | number;
        'pending-label'?: string | boolean | number;
        'reset-after'?: string | boolean | number;
        size?: string | boolean | number;
        'success-label'?: string | boolean | number;
        sweep?: string | boolean | number;
        tint?: string | boolean | number;
    };
    'usa-glass-badge': {
        color?: string | boolean | number;
        'dot-color'?: string | boolean | number;
        ink?: string | boolean | number;
        speed?: string | boolean | number;
        text?: string | boolean | number;
        tint?: string | boolean | number;
    };
    'usa-glass-button': {
        color?: string | boolean | number;
        disabled?: string | boolean | number;
        href?: string | boolean | number;
        icon?: string | boolean | number;
        'icon-position'?: string | boolean | number;
        ink?: string | boolean | number;
        label?: string | boolean | number;
        material?: string | boolean | number;
        pull?: string | boolean | number;
        size?: string | boolean | number;
        tempo?: string | boolean | number;
        tint?: string | boolean | number;
        type?: string | boolean | number;
    };
    'usa-glass-button-group': {
        color?: string | boolean | number;
        demo?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        loop?: string | boolean | number;
        material?: string | boolean | number;
        orientation?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-glass-card': {
        blur?: string | boolean | number;
        color?: string | boolean | number;
        live?: string | boolean | number;
        material?: string | boolean | number;
        padding?: string | boolean | number;
        radius?: string | boolean | number;
        tint?: string | boolean | number;
    };
    'usa-glass-checkbox': {
        color?: string | boolean | number;
        description?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        shape?: string | boolean | number;
        size?: string | boolean | number;
        swell?: string | boolean | number;
        theme?: string | boolean | number;
    };
    'usa-glass-date-reel': {
        disabled?: string | boolean | number;
        'hour-cycle'?: string | boolean | number;
        intro?: string | boolean | number;
        label?: string | boolean | number;
        locale?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        'minute-step'?: string | boolean | number;
        mode?: string | boolean | number;
        name?: string | boolean | number;
        quick?: string | boolean | number;
        readonly?: string | boolean | number;
    };
    'usa-glass-dialog': {
        actions?: string | boolean | number;
        destructive?: string | boolean | number;
        'dialog-icon'?: string | boolean | number;
        dim?: string | boolean | number;
        field?: string | boolean | number;
        heading?: string | boolean | number;
        icon?: string | boolean | number;
        label?: string | boolean | number;
        primary?: string | boolean | number;
        shortcut?: string | boolean | number;
        stack?: string | boolean | number;
        text?: string | boolean | number;
        trigger?: string | boolean | number;
        variant?: string | boolean | number;
        width?: string | boolean | number;
    };
    'usa-glass-dropdown': {
        align?: string | boolean | number;
        chevron?: string | boolean | number;
        from?: string | boolean | number;
        icon?: string | boolean | number;
        label?: string | boolean | number;
        offset?: string | boolean | number;
        over?: string | boolean | number;
        tempo?: string | boolean | number;
    };
    'usa-glass-folder': {
        count?: string | boolean | number;
        label?: string | boolean | number;
        locked?: string | boolean | number;
        open?: string | boolean | number;
        papers?: string | boolean | number;
        tone?: string | boolean | number;
    };
    'usa-glass-input': {
        autocomplete?: string | boolean | number;
        button?: string | boolean | number;
        clearable?: string | boolean | number;
        disabled?: string | boolean | number;
        'done-label'?: string | boolean | number;
        'hide-after'?: string | boolean | number;
        'invalid-message'?: string | boolean | number;
        label?: string | boolean | number;
        maxlength?: string | boolean | number;
        minlength?: string | boolean | number;
        'missing-message'?: string | boolean | number;
        name?: string | boolean | number;
        pattern?: string | boolean | number;
        placeholder?: string | boolean | number;
        required?: string | boolean | number;
        size?: string | boolean | number;
        'start-icon'?: string | boolean | number;
        type?: string | boolean | number;
    };
    'usa-glass-menu': {
        align?: string | boolean | number;
        icon?: string | boolean | number;
        'icon-only'?: string | boolean | number;
        label?: string | boolean | number;
        offset?: string | boolean | number;
        side?: string | boolean | number;
        tempo?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-glass-popover': {
        description?: string | boolean | number;
        from?: string | boolean | number;
        heading?: string | boolean | number;
        icon?: string | boolean | number;
        icons?: string | boolean | number;
        label?: string | boolean | number;
        options?: string | boolean | number;
        over?: string | boolean | number;
        'show-choice'?: string | boolean | number;
        tempo?: string | boolean | number;
        variant?: string | boolean | number;
        width?: string | boolean | number;
    };
    'usa-glass-search': {
        arrive?: string | boolean | number;
        empty?: string | boolean | number;
        label?: string | boolean | number;
        'layers-after'?: string | boolean | number;
        limit?: string | boolean | number;
        name?: string | boolean | number;
        placeholder?: string | boolean | number;
        tempo?: string | boolean | number;
        width?: string | boolean | number;
    };
    'usa-glass-select': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        options?: string | boolean | number;
        placeholder?: string | boolean | number;
        tempo?: string | boolean | number;
        width?: string | boolean | number;
    };
    'usa-glass-slide-confirm': {
        color?: string | boolean | number;
        demo?: string | boolean | number;
        disabled?: string | boolean | number;
        duration?: string | boolean | number;
        'error-label'?: string | boolean | number;
        fail?: string | boolean | number;
        fill?: string | boolean | number;
        hint?: string | boolean | number;
        icon?: string | boolean | number;
        label?: string | boolean | number;
        mirror?: string | boolean | number;
        'pending-label'?: string | boolean | number;
        'reset-after'?: string | boolean | number;
        shimmer?: string | boolean | number;
        size?: string | boolean | number;
        'success-label'?: string | boolean | number;
        threshold?: string | boolean | number;
    };
    'usa-glass-slider': {
        color?: string | boolean | number;
        dispersion?: string | boolean | number;
        'end-icon'?: string | boolean | number;
        label?: string | boolean | number;
        'lens-scale'?: string | boolean | number;
        magnification?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        name?: string | boolean | number;
        refraction?: string | boolean | number;
        'rest-frost'?: string | boolean | number;
        'show-value'?: string | boolean | number;
        size?: string | boolean | number;
        'start-icon'?: string | boolean | number;
        step?: string | boolean | number;
        theme?: string | boolean | number;
    };
    'usa-glass-sweep': {
        colors?: string | boolean | number;
        demo?: string | boolean | number;
        disabled?: string | boolean | number;
        duration?: string | boolean | number;
        from?: string | boolean | number;
        icon?: string | boolean | number;
        label?: string | boolean | number;
        material?: string | boolean | number;
        palette?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-glass-switch': {
        color?: string | boolean | number;
        description?: string | boolean | number;
        disabled?: string | boolean | number;
        'knob-bounce'?: string | boolean | number;
        label?: string | boolean | number;
        'label-side'?: string | boolean | number;
        'lens-scale'?: string | boolean | number;
        name?: string | boolean | number;
        refraction?: string | boolean | number;
        size?: string | boolean | number;
        theme?: string | boolean | number;
    };
    'usa-glass-tabs': {
        disabled?: string | boolean | number;
        highlight?: string | boolean | number;
        icons?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        options?: string | boolean | number;
        orientation?: string | boolean | number;
        size?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-glass-toaster': {
        align?: string | boolean | number;
        'clear-label'?: string | boolean | number;
        demo?: string | boolean | number;
        expanded?: string | boolean | number;
        gather?: string | boolean | number;
        label?: string | boolean | number;
        'less-label'?: string | boolean | number;
        'max-visible'?: string | boolean | number;
        offset?: string | boolean | number;
        position?: string | boolean | number;
        side?: string | boolean | number;
        title?: string | boolean | number;
    };
    'usa-glitch': {
        intensity?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-globe': {
        lon?: string | boolean | number;
        markers?: string | boolean | number;
        speed?: string | boolean | number;
        tilt?: string | boolean | number;
    };
    'usa-glucose-sparkline': {
        animated?: string | boolean | number;
        disabled?: string | boolean | number;
        end?: string | boolean | number;
        label?: string | boolean | number;
        middle?: string | boolean | number;
        running?: string | boolean | number;
        start?: string | boolean | number;
        trend?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-gpu-particles': {
        colors?: string | boolean | number;
        count?: string | boolean | number;
        label?: string | boolean | number;
        mode?: string | boolean | number;
        pointer?: string | boolean | number;
        size?: string | boolean | number;
        speed?: string | boolean | number;
        trail?: string | boolean | number;
    };
    'usa-gradient-editor': {
        'add-label'?: string | boolean | number;
        'added-label'?: string | boolean | number;
        angle?: string | boolean | number;
        'angle-label'?: string | boolean | number;
        'color-label'?: string | boolean | number;
        'copied-label'?: string | boolean | number;
        'copy-label'?: string | boolean | number;
        kind?: string | boolean | number;
        kinds?: string | boolean | number;
        label?: string | boolean | number;
        'max-stops'?: string | boolean | number;
        'min-stops'?: string | boolean | number;
        'position-label'?: string | boolean | number;
        'remove-label'?: string | boolean | number;
        'removed-label'?: string | boolean | number;
        'stop-label'?: string | boolean | number;
        stops?: string | boolean | number;
    };
    'usa-gradient-text': {
        angle?: string | boolean | number;
        colors?: string | boolean | number;
        speed?: string | boolean | number;
    };
    'usa-grain': {
        blend?: string | boolean | number;
        opacity?: string | boolean | number;
        scale?: string | boolean | number;
    };
    'usa-grainline': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-gravity-well': {
        accent?: string | boolean | number;
        animated?: string | boolean | number;
        color?: string | boolean | number;
        count?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
        seed?: string | boolean | number;
        strength?: string | boolean | number;
    };
    'usa-grid-glow': {
        color?: string | boolean | number;
        radius?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-groove-toggle': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        pressed?: string | boolean | number;
    };
    'usa-gyro-card': {
        glare?: string | boolean | number;
        max?: string | boolean | number;
    };
    'usa-halo-segmented': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        options?: string | boolean | number;
        theme?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-halo-slider': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        name?: string | boolean | number;
        step?: string | boolean | number;
        theme?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-handwriting': {
        duration?: string | boolean | number;
        font?: string | boolean | number;
        size?: string | boolean | number;
        stroke?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-heart-monitor': {
        bpm?: string | boolean | number;
        breath?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        high?: string | boolean | number;
        label?: string | boolean | number;
        low?: string | boolean | number;
        sound?: string | boolean | number;
    };
    'usa-heatmap': {
        colors?: string | boolean | number;
        label?: string | boolean | number;
        start?: string | boolean | number;
        unit?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-helpful-vote': {
        'ask-why'?: string | boolean | number;
        'no-label'?: string | boolean | number;
        question?: string | boolean | number;
        'send-label'?: string | boolean | number;
        thanks?: string | boolean | number;
        'why-label'?: string | boolean | number;
        'yes-label'?: string | boolean | number;
    };
    'usa-hero-video': {
        label?: string | boolean | number;
        poster?: string | boolean | number;
        scrub?: string | boolean | number;
    };
    'usa-hold': {
        color?: string | boolean | number;
        disabled?: string | boolean | number;
        duration?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-hold-action': {
        'complete-label'?: string | boolean | number;
        disabled?: string | boolean | number;
        duration?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-horizontal-scroll': {
        gap?: string | boolean | number;
        label?: string | boolean | number;
        'min-width'?: string | boolean | number;
        'panel-width'?: string | boolean | number;
        progress?: string | boolean | number;
    };
    'usa-hotspots': {
        label?: string | boolean | number;
        pulse?: string | boolean | number;
    };
    'usa-hourglass': {
        autostart?: string | boolean | number;
        disabled?: string | boolean | number;
        duration?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-houseplant': {
        breath?: string | boolean | number;
        disabled?: string | boolean | number;
        'dry-hours'?: string | boolean | number;
        haptics?: string | boolean | number;
        leaves?: string | boolean | number;
        moisture?: string | boolean | number;
        name?: string | boolean | number;
        speed?: string | boolean | number;
    };
    'usa-hover-card': {
        'close-delay'?: string | boolean | number;
        open?: string | boolean | number;
        'open-delay'?: string | boolean | number;
        placement?: string | boolean | number;
    };
    'usa-hover-reveal-list': {
        label?: string | boolean | number;
        size?: string | boolean | number;
        tilt?: string | boolean | number;
    };
    'usa-hud-panel': {
        color?: string | boolean | number;
        status?: string | boolean | number;
        title?: string | boolean | number;
    };
    'usa-hue-orbit': {
        count?: string | boolean | number;
        disabled?: string | boolean | number;
        hue?: string | boolean | number;
        label?: string | boolean | number;
        lightness?: string | boolean | number;
        saturation?: string | boolean | number;
    };
    'usa-hydrate': {
        duration?: string | boolean | number;
        effect?: string | boolean | number;
        stagger?: string | boolean | number;
    };
    'usa-icon': {
        color?: string | boolean | number;
        duration?: string | boolean | number;
        label?: string | boolean | number;
        motion?: string | boolean | number;
        name?: string | boolean | number;
        size?: string | boolean | number;
        stroke?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-icon-morph': {
        icons?: string | boolean | number;
        index?: string | boolean | number;
        labels?: string | boolean | number;
        preset?: string | boolean | number;
        size?: string | boolean | number;
        toggle?: string | boolean | number;
    };
    'usa-icon-picker': {
        'all-label'?: string | boolean | number;
        categories?: string | boolean | number;
        'category-labels'?: string | boolean | number;
        compact?: string | boolean | number;
        copy?: string | boolean | number;
        'count-label'?: string | boolean | number;
        empty?: string | boolean | number;
        height?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        placeholder?: string | boolean | number;
        'search-label'?: string | boolean | number;
        size?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-image-trail': {
        distance?: string | boolean | number;
        life?: string | boolean | number;
        max?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-image-tunnel': {
        depth?: string | boolean | number;
        label?: string | boolean | number;
        length?: string | boolean | number;
        'min-width'?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-infinite-scroll': {
        auto?: string | boolean | number;
        'button-label'?: string | boolean | number;
        'end-label'?: string | boolean | number;
        label?: string | boolean | number;
        'root-margin'?: string | boolean | number;
        stagger?: string | boolean | number;
    };
    'usa-infinity-loop': {
        duration?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
    };
    'usa-ink-flow': {
        accent?: string | boolean | number;
        animated?: string | boolean | number;
        color?: string | boolean | number;
        count?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
        seed?: string | boolean | number;
        strength?: string | boolean | number;
    };
    'usa-ink-switch': {
        checked?: string | boolean | number;
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        'hide-label'?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-inline-edit': {
        'allow-empty'?: string | boolean | number;
        label?: string | boolean | number;
        maxlength?: string | boolean | number;
        placeholder?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-install-button': {
        cdn?: string | boolean | number;
        dev?: string | boolean | number;
        manager?: string | boolean | number;
        managers?: string | boolean | number;
        package?: string | boolean | number;
    };
    'usa-iridescent-surface': {
        label?: string | boolean | number;
        still?: string | boolean | number;
        strength?: string | boolean | number;
        thickness?: string | boolean | number;
        tilt?: string | boolean | number;
    };
    'usa-iris-diaphragm': {
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-jelly-button': {
        disabled?: string | boolean | number;
        glyph?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-jelly-cube': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        room?: string | boolean | number;
    };
    'usa-jelly-switch': {
        checked?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-json-viewer': {
        'expand-depth'?: string | boolean | number;
        json?: string | boolean | number;
        label?: string | boolean | number;
        'max-nodes'?: string | boolean | number;
    };
    'usa-kanban': {
        label?: string | boolean | number;
    };
    'usa-keyframe-editor': {
        for?: string | boolean | number;
    };
    'usa-kite': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        value?: string | boolean | number;
        wind?: string | boolean | number;
    };
    'usa-knitting-counter': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        repeat?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-kpi': {
        caption?: string | boolean | number;
        delta?: string | boolean | number;
        invert?: string | boolean | number;
        label?: string | boolean | number;
        locale?: string | boolean | number;
        trend?: string | boolean | number;
    };
    'usa-label-maker': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        placeholder?: string | boolean | number;
        'print-label'?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-lantern': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-lava-lamp': {
        blobs?: string | boolean | number;
        breath?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        off?: string | boolean | number;
        seed?: string | boolean | number;
        speed?: string | boolean | number;
    };
    'usa-leaderboard': {
        label?: string | boolean | number;
        limit?: string | boolean | number;
        me?: string | boolean | number;
    };
    'usa-leaf-tabs': {
        duration?: string | boolean | number;
        haptics?: string | boolean | number;
        index?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-lens-aperture': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        time?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-lens-stack': {
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-letter-opener': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-letter-swap': {
        direction?: string | boolean | number;
        stagger?: string | boolean | number;
    };
    'usa-light-loader': {
        bare?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        size?: string | boolean | number;
        speed?: string | boolean | number;
        tint?: string | boolean | number;
    };
    'usa-light-study': {
        caption?: string | boolean | number;
        name?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-lightbox': {
        label?: string | boolean | number;
        loop?: string | boolean | number;
    };
    'usa-lighthouse': {
        breath?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        light?: string | boolean | number;
        presets?: string | boolean | number;
    };
    'usa-like': {
        color?: string | boolean | number;
        count?: string | boolean | number;
        disabled?: string | boolean | number;
        haptic?: string | boolean | number;
        label?: string | boolean | number;
        liked?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-line-chart': {
        area?: string | boolean | number;
        colors?: string | boolean | number;
        height?: string | boolean | number;
        label?: string | boolean | number;
        labels?: string | boolean | number;
        series?: string | boolean | number;
        smooth?: string | boolean | number;
        unit?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-line-loop': {
        bare?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        paused?: string | boolean | number;
        size?: string | boolean | number;
        speed?: string | boolean | number;
    };
    'usa-liquid': {};
    'usa-liquid-glass': {
        blur?: string | boolean | number;
        pressable?: string | boolean | number;
        radius?: string | boolean | number;
        strength?: string | boolean | number;
        tint?: string | boolean | number;
    };
    'usa-liquid-lens': {
        aberration?: string | boolean | number;
        follow?: string | boolean | number;
        label?: string | boolean | number;
        size?: string | boolean | number;
        x?: string | boolean | number;
        y?: string | boolean | number;
        zoom?: string | boolean | number;
    };
    'usa-liquid-metal': {
        accent?: string | boolean | number;
        animated?: string | boolean | number;
        color?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
        seed?: string | boolean | number;
        strength?: string | boolean | number;
    };
    'usa-liquid-nav': {
        label?: string | boolean | number;
        orientation?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-loading-bar': {
        color?: string | boolean | number;
        height?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-location-card': {
        address?: string | boolean | number;
        distance?: string | boolean | number;
        'from-lat'?: string | boolean | number;
        'from-lon'?: string | boolean | number;
        href?: string | boolean | number;
        lat?: string | boolean | number;
        lon?: string | boolean | number;
        name?: string | boolean | number;
        unit?: string | boolean | number;
    };
    'usa-lottie': {
        label?: string | boolean | number;
        loop?: string | boolean | number;
        speed?: string | boolean | number;
        src?: string | boolean | number;
    };
    'usa-lottie-icon': {
        color?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        size?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-lottie-player': {
        animation?: string | boolean | number;
        autoplay?: string | boolean | number;
        background?: string | boolean | number;
        fit?: string | boolean | number;
        hover?: string | boolean | number;
        label?: string | boolean | number;
        loop?: string | boolean | number;
        mode?: string | boolean | number;
        scrub?: string | boolean | number;
        segment?: string | boolean | number;
        speed?: string | boolean | number;
        src?: string | boolean | number;
    };
    'usa-luminous-switch': {
        checked?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        target?: string | boolean | number;
        theme?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-lyrics': {
        for?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-magnet-lines': {
        angle?: string | boolean | number;
        color?: string | boolean | number;
        columns?: string | boolean | number;
        length?: string | boolean | number;
        rows?: string | boolean | number;
    };
    'usa-magnetic': {
        disabled?: string | boolean | number;
        radius?: string | boolean | number;
        release?: string | boolean | number;
        strength?: string | boolean | number;
    };
    'usa-magnetic-cluster': {
        disabled?: string | boolean | number;
        items?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-magnetic-field': {
        accent?: string | boolean | number;
        animated?: string | boolean | number;
        color?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
        strength?: string | boolean | number;
    };
    'usa-mail-bag': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        value?: string | boolean | number;
        weight?: string | boolean | number;
    };
    'usa-mail-slot': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-marquee': {
        direction?: string | boolean | number;
        gap?: string | boolean | number;
        'pause-on-hover'?: string | boolean | number;
        paused?: string | boolean | number;
        speed?: string | boolean | number;
    };
    'usa-mask-reveal': {
        at?: string | boolean | number;
        delay?: string | boolean | number;
        duration?: string | boolean | number;
        repeat?: string | boolean | number;
        shape?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-masonry': {
        columns?: string | boolean | number;
        gap?: string | boolean | number;
        min?: string | boolean | number;
    };
    'usa-masonry-flow': {
        gap?: string | boolean | number;
        min?: string | boolean | number;
    };
    'usa-mega-menu': {
        'close-delay'?: string | boolean | number;
        delay?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-mention-input': {
        'empty-label'?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        people?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-menu': {
        effect?: string | boolean | number;
        placement?: string | boolean | number;
    };
    'usa-menu-toggle': {
        for?: string | boolean | number;
        label?: string | boolean | number;
        variant?: string | boolean | number;
    };
    'usa-merge-drops': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        merged?: string | boolean | number;
    };
    'usa-message-list': {
        label?: string | boolean | number;
    };
    'usa-meteors': {
        angle?: string | boolean | number;
        color?: string | boolean | number;
        count?: string | boolean | number;
        speed?: string | boolean | number;
    };
    'usa-meter-countdown': {
        animated?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        running?: string | boolean | number;
        title?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-metronome': {
        beats?: string | boolean | number;
        bpm?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        sound?: string | boolean | number;
        'start-label'?: string | boolean | number;
        'stop-label'?: string | boolean | number;
    };
    'usa-micro': {
        axis?: string | boolean | number;
        bounds?: string | boolean | number;
        disabled?: string | boolean | number;
        feedback?: string | boolean | number;
        feel?: string | boolean | number;
        fx?: string | boolean | number;
        haptics?: string | boolean | number;
        'hover-scale'?: string | boolean | number;
        lift?: string | boolean | number;
        'press-scale'?: string | boolean | number;
        reach?: string | boolean | number;
        snap?: string | boolean | number;
        spring?: string | boolean | number;
        strength?: string | boolean | number;
        tilt?: string | boolean | number;
    };
    'usa-micro-button': {
        disabled?: string | boolean | number;
        'error-label'?: string | boolean | number;
        feel?: string | boolean | number;
        fx?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        'loading-label'?: string | boolean | number;
        reset?: string | boolean | number;
        state?: string | boolean | number;
        'success-label'?: string | boolean | number;
        variant?: string | boolean | number;
    };
    'usa-micro-checkbox': {
        checked?: string | boolean | number;
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        indeterminate?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-micro-input': {
        autocomplete?: string | boolean | number;
        disabled?: string | boolean | number;
        error?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        hint?: string | boolean | number;
        label?: string | boolean | number;
        maxlength?: string | boolean | number;
        minlength?: string | boolean | number;
        name?: string | boolean | number;
        pattern?: string | boolean | number;
        required?: string | boolean | number;
        success?: string | boolean | number;
        type?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-micro-segmented': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        options?: string | boolean | number;
        value?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-micro-slider': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        name?: string | boolean | number;
        step?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-micro-stepper': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        name?: string | boolean | number;
        step?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-micro-switch': {
        checked?: string | boolean | number;
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        size?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-milestones': {
        layout?: string | boolean | number;
    };
    'usa-mochi-jump': {
        charge?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
    };
    'usa-modal': {
        effect?: string | boolean | number;
        label?: string | boolean | number;
        persistent?: string | boolean | number;
    };
    'usa-moment-grid': {
        columns?: string | boolean | number;
        haptics?: string | boolean | number;
        set?: string | boolean | number;
    };
    'usa-moment-tile': {
        bare?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        pressed?: string | boolean | number;
        size?: string | boolean | number;
        theme?: string | boolean | number;
    };
    'usa-moon-phase': {
        breath?: string | boolean | number;
        date?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        locale?: string | boolean | number;
    };
    'usa-morph': {
        duration?: string | boolean | number;
        interval?: string | boolean | number;
        paths?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-morph-card': {
        'close-label'?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-motion': {
        rules?: string | boolean | number;
    };
    'usa-motion-inspector': {
        interval?: string | boolean | number;
        scope?: string | boolean | number;
    };
    'usa-motion-prefs': {
        label?: string | boolean | number;
    };
    'usa-motion-prompt': {
        format?: string | boolean | number;
        label?: string | boolean | number;
        placeholder?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-motion-spec': {
        label?: string | boolean | number;
        rules?: string | boolean | number;
    };
    'usa-motion-switch': {
        label?: string | boolean | number;
        labels?: string | boolean | number;
    };
    'usa-motion-theme': {
        name?: string | boolean | number;
    };
    'usa-multi-select': {
        disabled?: string | boolean | number;
        hint?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        name?: string | boolean | number;
        options?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-music-box': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        notes?: string | boolean | number;
        pins?: string | boolean | number;
        sound?: string | boolean | number;
        steps?: string | boolean | number;
        tempo?: string | boolean | number;
    };
    'usa-music-player': {
        artist?: string | boolean | number;
        cover?: string | boolean | number;
        duration?: string | boolean | number;
        src?: string | boolean | number;
        title?: string | boolean | number;
    };
    'usa-native-preview': {
        name?: string | boolean | number;
        platform?: string | boolean | number;
        rules?: string | boolean | number;
    };
    'usa-nav-flyout': {
        'close-delay'?: string | boolean | number;
        delay?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-nav-morph': {
        active?: string | boolean | number;
        indicator?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-navbar': {
        target?: string | boolean | number;
        threshold?: string | boolean | number;
    };
    'usa-negative-carrier': {
        disabled?: string | boolean | number;
        flip?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        rotate?: string | boolean | number;
    };
    'usa-newton-cradle': {
        amp?: string | boolean | number;
        count?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-nixie-tube': {
        clock?: string | boolean | number;
        'hide-seconds'?: string | boolean | number;
        hour12?: string | boolean | number;
        label?: string | boolean | number;
        roll?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-node-canvas': {
        'cancelled-label'?: string | boolean | number;
        'connected-label'?: string | boolean | number;
        'connecting-label'?: string | boolean | number;
        'duplicate-label'?: string | boolean | number;
        'fit-label'?: string | boolean | number;
        graph?: string | boolean | number;
        grid?: string | boolean | number;
        'input-label'?: string | boolean | number;
        'invalid-label'?: string | boolean | number;
        label?: string | boolean | number;
        'loop-label'?: string | boolean | number;
        'output-label'?: string | boolean | number;
        'pick-label'?: string | boolean | number;
        'removed-label'?: string | boolean | number;
        'self-label'?: string | boolean | number;
        'wire-label'?: string | boolean | number;
    };
    'usa-notch-slider': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        name?: string | boolean | number;
        notches?: string | boolean | number;
        snap?: string | boolean | number;
        step?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-notification-bell': {
        label?: string | boolean | number;
    };
    'usa-number-stepper': {
        disabled?: string | boolean | number;
        hint?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        name?: string | boolean | number;
        required?: string | boolean | number;
        step?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-odometer': {
        decimals?: string | boolean | number;
        duration?: string | boolean | number;
        locale?: string | boolean | number;
        prefix?: string | boolean | number;
        suffix?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-orbit-gallery': {
        height?: string | boolean | number;
        'item-width'?: string | boolean | number;
        label?: string | boolean | number;
        'pause-label'?: string | boolean | number;
        'play-label'?: string | boolean | number;
        speed?: string | boolean | number;
        tilt?: string | boolean | number;
    };
    'usa-orbit-pass': {
        animated?: string | boolean | number;
        disabled?: string | boolean | number;
        eta?: string | boolean | number;
        label?: string | boolean | number;
        running?: string | boolean | number;
        title?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-orbit-progress': {
        label?: string | boolean | number;
        max?: string | boolean | number;
        theme?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-orbit-rings': {
        duration?: string | boolean | number;
        label?: string | boolean | number;
        radius?: string | boolean | number;
    };
    'usa-organic-card': {
        seed?: string | boolean | number;
        tint?: string | boolean | number;
    };
    'usa-otp': {
        label?: string | boolean | number;
        length?: string | boolean | number;
        mode?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-overscroll': {
        axis?: string | boolean | number;
        disabled?: string | boolean | number;
        max?: string | boolean | number;
        preset?: string | boolean | number;
    };
    'usa-pack': {
        name?: string | boolean | number;
    };
    'usa-page-flip': {
        index?: string | boolean | number;
        label?: string | boolean | number;
        'next-label'?: string | boolean | number;
        'page-label'?: string | boolean | number;
        'prev-label'?: string | boolean | number;
    };
    'usa-pagination': {
        label?: string | boolean | number;
        siblings?: string | boolean | number;
        total?: string | boolean | number;
    };
    'usa-panorama': {
        autorotate?: string | boolean | number;
        label?: string | boolean | number;
        src?: string | boolean | number;
    };
    'usa-paper-plane': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        manual?: string | boolean | number;
        reset?: string | boolean | number;
        'sending-label'?: string | boolean | number;
        'sent-label'?: string | boolean | number;
    };
    'usa-paper-safe': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        open?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-paper-trimmer': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        length?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-parallax-layers': {
        engine?: string | boolean | number;
        horizontal?: string | boolean | number;
        pointer?: string | boolean | number;
        preview?: string | boolean | number;
        range?: string | boolean | number;
        strength?: string | boolean | number;
    };
    'usa-parcel-twine': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        tied?: string | boolean | number;
        wraps?: string | boolean | number;
    };
    'usa-particle-button': {
        'active-icon'?: string | boolean | number;
        disabled?: string | boolean | number;
        icon?: string | boolean | number;
        label?: string | boolean | number;
        pressed?: string | boolean | number;
        theme?: string | boolean | number;
        toggle?: string | boolean | number;
    };
    'usa-particle-icon': {
        decorative?: string | boolean | number;
        icon?: string | boolean | number;
        label?: string | boolean | number;
        theme?: string | boolean | number;
    };
    'usa-particle-orb': {
        autoplay?: string | boolean | number;
        chips?: string | boolean | number;
        period?: string | boolean | number;
        points?: string | boolean | number;
        stage?: string | boolean | number;
    };
    'usa-particles': {
        color?: string | boolean | number;
        count?: string | boolean | number;
        interactive?: string | boolean | number;
        links?: string | boolean | number;
        paused?: string | boolean | number;
        size?: string | boolean | number;
        speed?: string | boolean | number;
    };
    'usa-password': {
        autocomplete?: string | boolean | number;
        disabled?: string | boolean | number;
        hint?: string | boolean | number;
        label?: string | boolean | number;
        maxlength?: string | boolean | number;
        minlength?: string | boolean | number;
        name?: string | boolean | number;
        placeholder?: string | boolean | number;
        required?: string | boolean | number;
        revealed?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-path-motion': {
        duration?: string | boolean | number;
        path?: string | boolean | number;
        rotate?: string | boolean | number;
        'show-path'?: string | boolean | number;
        spacing?: string | boolean | number;
        trace?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-pause-all': {
        label?: string | boolean | number;
        'resume-label'?: string | boolean | number;
        scope?: string | boolean | number;
    };
    'usa-paw-refresh': {
        duration?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        threshold?: string | boolean | number;
    };
    'usa-pebble-rating': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        readonly?: string | boolean | number;
        'show-value'?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-peek-buddy': {
        at?: string | boolean | number;
        edge?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        show?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-peel-button': {
        'done-label'?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        peeled?: string | boolean | number;
    };
    'usa-peel-card': {
        corner?: string | boolean | number;
        depth?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        peeled?: string | boolean | number;
    };
    'usa-peg-board': {
        'clear-label'?: string | boolean | number;
        colors?: string | boolean | number;
        cols?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        rows?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-pendulum-clock': {
        breath?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        run?: string | boolean | number;
        sound?: string | boolean | number;
        time?: string | boolean | number;
        wound?: string | boolean | number;
    };
    'usa-perf-monitor': {
        corner?: string | boolean | number;
        warn?: string | boolean | number;
    };
    'usa-physics-playground': {
        gravity?: string | boolean | number;
        label?: string | boolean | number;
        preset?: string | boolean | number;
        spawn?: string | boolean | number;
        src?: string | boolean | number;
    };
    'usa-piano-keys': {
        disabled?: string | boolean | number;
        from?: string | boolean | number;
        haptics?: string | boolean | number;
        keys?: string | boolean | number;
        label?: string | boolean | number;
        sound?: string | boolean | number;
    };
    'usa-pigeonholes': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        letters?: string | boolean | number;
    };
    'usa-pinch-stage': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        rotate?: string | boolean | number;
    };
    'usa-pinch-zoom': {
        'double-tap'?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        preset?: string | boolean | number;
    };
    'usa-pinwheel': {
        blades?: string | boolean | number;
        breath?: string | boolean | number;
        colors?: string | boolean | number;
        disabled?: string | boolean | number;
        friction?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-pixel-status': {
        bare?: string | boolean | number;
        label?: string | boolean | number;
        pixel?: string | boolean | number;
        state?: string | boolean | number;
    };
    'usa-pixel-transition': {
        color?: string | boolean | number;
        duration?: string | boolean | number;
        flipped?: string | boolean | number;
        grid?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-plan-picker': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        plans?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-player': {
        controls?: string | boolean | number;
        loop?: string | boolean | number;
        rate?: string | boolean | number;
        src?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-plugin-card': {
        author?: string | boolean | number;
        downloads?: string | boolean | number;
        engine?: string | boolean | number;
        integrity?: string | boolean | number;
        name?: string | boolean | number;
        src?: string | boolean | number;
        title?: string | boolean | number;
        version?: string | boolean | number;
    };
    'usa-plugin-store': {
        label?: string | boolean | number;
        query?: string | boolean | number;
    };
    'usa-pneumatic-tube': {
        at?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        stations?: string | boolean | number;
    };
    'usa-po-box': {
        code?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-polaroid-print': {
        caption?: string | boolean | number;
        develop?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-popover': {
        placement?: string | boolean | number;
    };
    'usa-post-fx': {};
    'usa-postage-scale': {
        currency?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        rates?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-postmark': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        town?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-presence': {
        name?: string | boolean | number;
        speaking?: string | boolean | number;
        src?: string | boolean | number;
        status?: string | boolean | number;
    };
    'usa-press': {
        bounce?: string | boolean | number;
        disabled?: string | boolean | number;
        scale?: string | boolean | number;
    };
    'usa-pricing': {
        currency?: string | boolean | number;
        label?: string | boolean | number;
        locale?: string | boolean | number;
        'month-unit'?: string | boolean | number;
        'monthly-label'?: string | boolean | number;
        period?: string | boolean | number;
        'year-unit'?: string | boolean | number;
        'yearly-label'?: string | boolean | number;
        'yearly-note'?: string | boolean | number;
    };
    'usa-prize-wheel': {
        duration?: string | boolean | number;
        label?: string | boolean | number;
        segments?: string | boolean | number;
        turns?: string | boolean | number;
    };
    'usa-process-trays': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        speed?: string | boolean | number;
        trays?: string | boolean | number;
    };
    'usa-product-gallery': {
        index?: string | boolean | number;
        nozoom?: string | boolean | number;
        zoom?: string | boolean | number;
    };
    'usa-product-stage': {
        'hint-label'?: string | boolean | number;
        label?: string | boolean | number;
        material?: string | boolean | number;
        'material-label'?: string | boolean | number;
        materials?: string | boolean | number;
        model?: string | boolean | number;
        spin?: string | boolean | number;
        'viewer-label'?: string | boolean | number;
    };
    'usa-progress': {
        indeterminate?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-progress-ring': {
        duration?: string | boolean | number;
        gradient?: string | boolean | number;
        max?: string | boolean | number;
        'no-label'?: string | boolean | number;
        value?: string | boolean | number;
        variant?: string | boolean | number;
    };
    'usa-progress-tabs': {
        index?: string | boolean | number;
        interval?: string | boolean | number;
        label?: string | boolean | number;
        'pause-label'?: string | boolean | number;
        'play-label'?: string | boolean | number;
    };
    'usa-prop-panel': {
        for?: string | boolean | number;
        label?: string | boolean | number;
        props?: string | boolean | number;
    };
    'usa-protractor': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        step?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-pull-cord': {
        label?: string | boolean | number;
        threshold?: string | boolean | number;
    };
    'usa-pull-refresh': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        threshold?: string | boolean | number;
    };
    'usa-quarter-ring': {
        duration?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
    };
    'usa-race-telemetry': {
        animated?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        lap?: string | boolean | number;
        'lap-label'?: string | boolean | number;
        laps?: string | boolean | number;
        running?: string | boolean | number;
        sector?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-radar': {
        label?: string | boolean | number;
        rings?: string | boolean | number;
        speed?: string | boolean | number;
        targets?: string | boolean | number;
    };
    'usa-radial-bars': {
        colors?: string | boolean | number;
        label?: string | boolean | number;
        labels?: string | boolean | number;
        max?: string | boolean | number;
        size?: string | boolean | number;
        unit?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-radial-menu': {
        icon?: string | boolean | number;
        label?: string | boolean | number;
        open?: string | boolean | number;
        radius?: string | boolean | number;
        spread?: string | boolean | number;
        start?: string | boolean | number;
    };
    'usa-radio-tuner': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        stations?: string | boolean | number;
        step?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-rain-gauge': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        shower?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-range-slider': {
        disabled?: string | boolean | number;
        high?: string | boolean | number;
        hint?: string | boolean | number;
        label?: string | boolean | number;
        low?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        'min-gap'?: string | boolean | number;
        name?: string | boolean | number;
        step?: string | boolean | number;
        unit?: string | boolean | number;
    };
    'usa-rating-bars': {
        label?: string | boolean | number;
        'reviews-label'?: string | boolean | number;
        'stars-label'?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-reaction-field': {
        accent?: string | boolean | number;
        animated?: string | boolean | number;
        color?: string | boolean | number;
        disabled?: string | boolean | number;
        feed?: string | boolean | number;
        kill?: string | boolean | number;
        label?: string | boolean | number;
        mode?: string | boolean | number;
        paused?: string | boolean | number;
        seed?: string | boolean | number;
        shape?: string | boolean | number;
    };
    'usa-reactions': {
        counts?: string | boolean | number;
        emojis?: string | boolean | number;
        picker?: string | boolean | number;
    };
    'usa-read-more': {
        feel?: string | boolean | number;
        less?: string | boolean | number;
        lines?: string | boolean | number;
        more?: string | boolean | number;
        open?: string | boolean | number;
    };
    'usa-red-envelope': {
        amount?: string | boolean | number;
        currency?: string | boolean | number;
        from?: string | boolean | number;
        message?: string | boolean | number;
        opened?: string | boolean | number;
    };
    'usa-refract-bar': {
        haptics?: string | boolean | number;
        tabs?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-retro-button': {
        disabled?: string | boolean | number;
        type?: string | boolean | number;
        variant?: string | boolean | number;
    };
    'usa-retro-grid': {
        angle?: string | boolean | number;
        cell?: string | boolean | number;
        color?: string | boolean | number;
        speed?: string | boolean | number;
        sun?: string | boolean | number;
    };
    'usa-reveal': {
        delay?: string | boolean | number;
        distance?: string | boolean | number;
        duration?: string | boolean | number;
        easing?: string | boolean | number;
        effect?: string | boolean | number;
        repeat?: string | boolean | number;
        'root-margin'?: string | boolean | number;
        threshold?: string | boolean | number;
    };
    'usa-reveal-footer': {
        landmark?: string | boolean | number;
        shift?: string | boolean | number;
    };
    'usa-revision-reveal': {
        disabled?: string | boolean | number;
        draft?: string | boolean | number;
        label?: string | boolean | number;
        text?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-ribbon-player': {
        artist?: string | boolean | number;
        duration?: string | boolean | number;
        playing?: string | boolean | number;
        time?: string | boolean | number;
        track?: string | boolean | number;
    };
    'usa-ride-status': {
        animated?: string | boolean | number;
        disabled?: string | boolean | number;
        driver?: string | boolean | number;
        label?: string | boolean | number;
        running?: string | boolean | number;
        status?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-ripple': {
        centered?: string | boolean | number;
        color?: string | boolean | number;
        disabled?: string | boolean | number;
        duration?: string | boolean | number;
        opacity?: string | boolean | number;
    };
    'usa-ripple-grid': {
        accent?: string | boolean | number;
        auto?: string | boolean | number;
        color?: string | boolean | number;
        dot?: string | boolean | number;
        gap?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-rive': {
        animation?: string | boolean | number;
        artboard?: string | boolean | number;
        autoplay?: string | boolean | number;
        fit?: string | boolean | number;
        label?: string | boolean | number;
        'runtime-src'?: string | boolean | number;
        src?: string | boolean | number;
        'state-machine'?: string | boolean | number;
    };
    'usa-rocker-switch': {
        checked?: string | boolean | number;
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        'hide-label'?: string | boolean | number;
        label?: string | boolean | number;
        'off-label'?: string | boolean | number;
        'on-label'?: string | boolean | number;
    };
    'usa-rotary-dial': {
        'clear-label'?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-route-sparkline': {
        animated?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        running?: string | boolean | number;
        status?: string | boolean | number;
        title?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-route-transition': {
        'cross-document'?: string | boolean | number;
        current?: string | boolean | number;
        effect?: string | boolean | number;
        engine?: string | boolean | number;
        history?: string | boolean | number;
        links?: string | boolean | number;
        selector?: string | boolean | number;
    };
    'usa-rubber-stamp': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        shape?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-safelight': {
        disabled?: string | boolean | number;
        filter?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        on?: string | boolean | number;
        paper?: string | boolean | number;
    };
    'usa-sand-player': {
        artist?: string | boolean | number;
        duration?: string | boolean | number;
        playing?: string | boolean | number;
        queue?: string | boolean | number;
        time?: string | boolean | number;
        track?: string | boolean | number;
        volume?: string | boolean | number;
    };
    'usa-sand-rake': {
        disabled?: string | boolean | number;
        fade?: string | boolean | number;
        gap?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        seed?: string | boolean | number;
        'smooth-label'?: string | boolean | number;
        stones?: string | boolean | number;
        tines?: string | boolean | number;
    };
    'usa-scatter-field': {
        columns?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        plain?: string | boolean | number;
        radius?: string | boolean | number;
        strength?: string | boolean | number;
    };
    'usa-scene': {
        autoplay?: string | boolean | number;
        camera?: string | boolean | number;
        strength?: string | boolean | number;
    };
    'usa-scoreboard': {
        'away-label'?: string | boolean | number;
        'away-score'?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        'home-label'?: string | boolean | number;
        'home-score'?: string | boolean | number;
        label?: string | boolean | number;
        period?: string | boolean | number;
        periods?: string | boolean | number;
        points?: string | boolean | number;
        width?: string | boolean | number;
    };
    'usa-scramble': {
        chars?: string | boolean | number;
        duration?: string | boolean | number;
        text?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-scratch-card': {
        brush?: string | boolean | number;
        color?: string | boolean | number;
        label?: string | boolean | number;
        'reveal-label'?: string | boolean | number;
        threshold?: string | boolean | number;
    };
    'usa-scroll-bg': {
        line?: string | boolean | number;
        target?: string | boolean | number;
    };
    'usa-scroll-cue': {
        'hide-after'?: string | boolean | number;
        kind?: string | boolean | number;
        label?: string | boolean | number;
        target?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-scroll-highlight': {
        color?: string | boolean | number;
        dim?: string | boolean | number;
        mode?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-scroll-progress': {
        label?: string | boolean | number;
        target?: string | boolean | number;
    };
    'usa-scroll-ring': {
        'back-to-top'?: string | boolean | number;
        engine?: string | boolean | number;
        for?: string | boolean | number;
        horizontal?: string | boolean | number;
        label?: string | boolean | number;
        preview?: string | boolean | number;
        size?: string | boolean | number;
        thickness?: string | boolean | number;
    };
    'usa-scroll-scene': {
        end?: string | boolean | number;
        markers?: string | boolean | number;
        pin?: string | boolean | number;
        preview?: string | boolean | number;
        scrub?: string | boolean | number;
        stagger?: string | boolean | number;
        start?: string | boolean | number;
        'toggle-class'?: string | boolean | number;
    };
    'usa-scroll-velocity': {
        max?: string | boolean | number;
        mode?: string | boolean | number;
        strength?: string | boolean | number;
    };
    'usa-scroll-zoom': {
        from?: string | boolean | number;
        label?: string | boolean | number;
        length?: string | boolean | number;
        'min-width'?: string | boolean | number;
        radius?: string | boolean | number;
    };
    'usa-scrollspy': {
        label?: string | boolean | number;
        offset?: string | boolean | number;
        selector?: string | boolean | number;
        target?: string | boolean | number;
    };
    'usa-scrolly': {
        offset?: string | boolean | number;
    };
    'usa-scrub-number': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        step?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-scrub-wave': {
        bars?: string | boolean | number;
        disabled?: string | boolean | number;
        duration?: string | boolean | number;
        feel?: string | boolean | number;
        for?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        'pause-label'?: string | boolean | number;
        peaks?: string | boolean | number;
        'play-label'?: string | boolean | number;
        seed?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-seam-gauge': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-search-bar': {
        expanded?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        placeholder?: string | boolean | number;
        shortcut?: string | boolean | number;
        suggestions?: string | boolean | number;
        width?: string | boolean | number;
    };
    'usa-search-field': {
        delay?: string | boolean | number;
        disabled?: string | boolean | number;
        'empty-text'?: string | boolean | number;
        'error-text'?: string | boolean | number;
        hint?: string | boolean | number;
        label?: string | boolean | number;
        'loading-text'?: string | boolean | number;
        'min-length'?: string | boolean | number;
        name?: string | boolean | number;
        placeholder?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-segmented': {
        label?: string | boolean | number;
        value?: string | boolean | number;
        variant?: string | boolean | number;
    };
    'usa-select': {
        disabled?: string | boolean | number;
        hint?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        options?: string | boolean | number;
        placeholder?: string | boolean | number;
        required?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-sewing-machine': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        length?: string | boolean | number;
        width?: string | boolean | number;
    };
    'usa-shader': {};
    'usa-shader-backdrop': {
        colors?: string | boolean | number;
        intensity?: string | boolean | number;
        label?: string | boolean | number;
        post?: string | boolean | number;
        preset?: string | boolean | number;
        speed?: string | boolean | number;
    };
    'usa-shape-divider': {
        animate?: string | boolean | number;
        color?: string | boolean | number;
        flip?: string | boolean | number;
        height?: string | boolean | number;
        layers?: string | boolean | number;
        position?: string | boolean | number;
        shape?: string | boolean | number;
    };
    'usa-share-button': {
        'copied-label'?: string | boolean | number;
        label?: string | boolean | number;
        native?: string | boolean | number;
        'share-title'?: string | boolean | number;
        targets?: string | boolean | number;
        url?: string | boolean | number;
    };
    'usa-sheet': {
        label?: string | boolean | number;
        persistent?: string | boolean | number;
        side?: string | boolean | number;
    };
    'usa-shimmer-text': {
        angle?: string | boolean | number;
        color?: string | boolean | number;
        duration?: string | boolean | number;
        shine?: string | boolean | number;
    };
    'usa-shortcut': {
        for?: string | boolean | number;
        keys?: string | boolean | number;
        label?: string | boolean | number;
        listen?: string | boolean | number;
    };
    'usa-shuffle-grid': {
        columns?: string | boolean | number;
        gap?: string | boolean | number;
        interval?: string | boolean | number;
        'pause-label'?: string | boolean | number;
        'play-label'?: string | boolean | number;
    };
    'usa-sidebar': {
        'collapse-label'?: string | boolean | number;
        collapsed?: string | boolean | number;
        'expand-label'?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-signature-pad': {
        'clear-label'?: string | boolean | number;
        color?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        placeholder?: string | boolean | number;
        'type-label'?: string | boolean | number;
        'undo-label'?: string | boolean | number;
        width?: string | boolean | number;
    };
    'usa-six-dot-orbit': {
        duration?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
    };
    'usa-size-chart': {
        bust?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        hip?: string | boolean | number;
        label?: string | boolean | number;
        sizes?: string | boolean | number;
        waist?: string | boolean | number;
    };
    'usa-skeleton': {
        avatar?: string | boolean | number;
        circle?: string | boolean | number;
        height?: string | boolean | number;
        lines?: string | boolean | number;
        loading?: string | boolean | number;
        radius?: string | boolean | number;
        width?: string | boolean | number;
    };
    'usa-skeleton-reveal': {
        loading?: string | boolean | number;
        variant?: string | boolean | number;
    };
    'usa-sketch-chart': {
        color?: string | boolean | number;
        label?: string | boolean | number;
        labels?: string | boolean | number;
        type?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-slide-confirm': {
        confirmed?: string | boolean | number;
        disabled?: string | boolean | number;
        done?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        threshold?: string | boolean | number;
    };
    'usa-slide-rule': {
        a?: string | boolean | number;
        b?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-slider': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        step?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-sliding-puzzle': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        moves?: string | boolean | number;
        seed?: string | boolean | number;
        'shuffle-label'?: string | boolean | number;
        size?: string | boolean | number;
        solved?: string | boolean | number;
    };
    'usa-slope-chart': {
        after?: string | boolean | number;
        before?: string | boolean | number;
        'from-label'?: string | boolean | number;
        label?: string | boolean | number;
        labels?: string | boolean | number;
        'to-label'?: string | boolean | number;
        unit?: string | boolean | number;
    };
    'usa-smooth-scroll': {
        anchors?: string | boolean | number;
        duration?: string | boolean | number;
        ease?: string | boolean | number;
        horizontal?: string | boolean | number;
        lerp?: string | boolean | number;
        offset?: string | boolean | number;
        preview?: string | boolean | number;
        touch?: string | boolean | number;
        'wheel-multiplier'?: string | boolean | number;
        wrapper?: string | boolean | number;
    };
    'usa-snap-carousel': {
        align?: string | boolean | number;
        autoplay?: string | boolean | number;
        gap?: string | boolean | number;
        index?: string | boolean | number;
        label?: string | boolean | number;
        'no-controls'?: string | boolean | number;
        'no-dots'?: string | boolean | number;
    };
    'usa-snow-globe': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        flakes?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        seed?: string | boolean | number;
    };
    'usa-softbody-panel': {
        damping?: string | boolean | number;
        grip?: string | boolean | number;
        label?: string | boolean | number;
        radius?: string | boolean | number;
        stiffness?: string | boolean | number;
        stretch?: string | boolean | number;
    };
    'usa-sortable-list': {
        dropped?: string | boolean | number;
        'grab-label'?: string | boolean | number;
        label?: string | boolean | number;
        moved?: string | boolean | number;
        picked?: string | boolean | number;
    };
    'usa-sparkline': {
        color?: string | boolean | number;
        label?: string | boolean | number;
        values?: string | boolean | number;
        variant?: string | boolean | number;
    };
    'usa-spatial-card': {};
    'usa-spinner': {
        kind?: string | boolean | number;
        label?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-spirit-level': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        range?: string | boolean | number;
        sensor?: string | boolean | number;
        'sensor-label'?: string | boolean | number;
        step?: string | boolean | number;
        tolerance?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-splash': {
        exit?: string | boolean | number;
        label?: string | boolean | number;
        manual?: string | boolean | number;
        min?: string | boolean | number;
    };
    'usa-split-flap': {
        charset?: string | boolean | number;
        interval?: string | boolean | number;
        length?: string | boolean | number;
        speed?: string | boolean | number;
        value?: string | boolean | number;
        words?: string | boolean | number;
    };
    'usa-split-pane': {
        height?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        orientation?: string | boolean | number;
        position?: string | boolean | number;
        step?: string | boolean | number;
    };
    'usa-split-text': {
        by?: string | boolean | number;
        delay?: string | boolean | number;
        duration?: string | boolean | number;
        from?: string | boolean | number;
        repeat?: string | boolean | number;
        stagger?: string | boolean | number;
        text?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-spotlight': {
        border?: string | boolean | number;
        color?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-spring': {
        damping?: string | boolean | number;
        delay?: string | boolean | number;
        duration?: string | boolean | number;
        effect?: string | boolean | number;
        mass?: string | boolean | number;
        preset?: string | boolean | number;
        repeat?: string | boolean | number;
        stiffness?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-spring-accordion': {
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        multiple?: string | boolean | number;
        open?: string | boolean | number;
    };
    'usa-spring-chain': {
        feel?: string | boolean | number;
        label?: string | boolean | number;
        links?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-spring-code': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        group?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        length?: string | boolean | number;
        mask?: string | boolean | number;
        mode?: string | boolean | number;
        name?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-spring-collapse': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        open?: string | boolean | number;
    };
    'usa-spring-copy': {
        'copied-label'?: string | boolean | number;
        disabled?: string | boolean | number;
        'failed-label'?: string | boolean | number;
        feel?: string | boolean | number;
        for?: string | boolean | number;
        fx?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        reset?: string | boolean | number;
        'show-text'?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-spring-counter': {
        decimals?: string | boolean | number;
        feel?: string | boolean | number;
        'from-zero'?: string | boolean | number;
        group?: string | boolean | number;
        label?: string | boolean | number;
        prefix?: string | boolean | number;
        suffix?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-spring-grid': {
        columns?: string | boolean | number;
        feel?: string | boolean | number;
        gap?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        'row-height'?: string | boolean | number;
    };
    'usa-spring-island': {
        close?: string | boolean | number;
        expanded?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-spring-lab': {
        damping?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        mass?: string | boolean | number;
        stiffness?: string | boolean | number;
    };
    'usa-spring-like': {
        compact?: string | boolean | number;
        count?: string | boolean | number;
        disabled?: string | boolean | number;
        dots?: string | boolean | number;
        feel?: string | boolean | number;
        fx?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        liked?: string | boolean | number;
    };
    'usa-spring-list': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        gap?: string | boolean | number;
        haptics?: string | boolean | number;
        items?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-spring-pager': {
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        index?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-spring-peek': {
        close?: string | boolean | number;
        delay?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-spring-pip': {
        corner?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        inset?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-spring-rating': {
        clearable?: string | boolean | number;
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        half?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        readonly?: string | boolean | number;
        'show-value'?: string | boolean | number;
        size?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-spring-scrollbar': {
        feel?: string | boolean | number;
        height?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-spring-sheet': {
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        open?: string | boolean | number;
        snaps?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-spring-stack': {
        feel?: string | boolean | number;
        gap?: string | boolean | number;
        haptics?: string | boolean | number;
        less?: string | boolean | number;
        more?: string | boolean | number;
        open?: string | boolean | number;
        peek?: string | boolean | number;
    };
    'usa-spring-swipe': {
        actions?: string | boolean | number;
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        open?: string | boolean | number;
    };
    'usa-spring-tags': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        'max-length'?: string | boolean | number;
        name?: string | boolean | number;
        placeholder?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-spring-toasts': {
        duration?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        position?: string | boolean | number;
    };
    'usa-squircle': {
        border?: string | boolean | number;
        'hover-radius'?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        nested?: string | boolean | number;
        press?: string | boolean | number;
        'press-radius'?: string | boolean | number;
        radius?: string | boolean | number;
        ratio?: string | boolean | number;
        smoothing?: string | boolean | number;
    };
    'usa-squish-indicator': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        options?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-squish-key': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        shape?: string | boolean | number;
        tone?: string | boolean | number;
    };
    'usa-squish-stepper': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        step?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-stack-slider': {
        index?: string | boolean | number;
        label?: string | boolean | number;
        loop?: string | boolean | number;
        'next-label'?: string | boolean | number;
        'prev-label'?: string | boolean | number;
        visible?: string | boolean | number;
    };
    'usa-stagger': {
        delay?: string | boolean | number;
        distance?: string | boolean | number;
        duration?: string | boolean | number;
        easing?: string | boolean | number;
        effect?: string | boolean | number;
        interval?: string | boolean | number;
        repeat?: string | boolean | number;
        threshold?: string | boolean | number;
    };
    'usa-stamp-sheet': {
        cols?: string | boolean | number;
        disabled?: string | boolean | number;
        face?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        rows?: string | boolean | number;
    };
    'usa-star-finder': {
        day?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        lat?: string | boolean | number;
        month?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-star-rating': {
        icon?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        readonly?: string | boolean | number;
        step?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-status-pill': {
        animated?: string | boolean | number;
        disabled?: string | boolean | number;
        icon?: string | boolean | number;
        label?: string | boolean | number;
        running?: string | boolean | number;
        status?: string | boolean | number;
        tone?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-steam-iron': {
        disabled?: string | boolean | number;
        fabric?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        steam?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-step-track': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        steps?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-step-wedge': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        increment?: string | boolean | number;
        label?: string | boolean | number;
        steps?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-stepper': {
        clickable?: string | boolean | number;
        label?: string | boolean | number;
        orientation?: string | boolean | number;
    };
    'usa-sticky-cta': {
        'close-label'?: string | boolean | number;
        dismissible?: string | boolean | number;
        label?: string | boolean | number;
        offset?: string | boolean | number;
        position?: string | boolean | number;
        watch?: string | boolean | number;
    };
    'usa-sticky-stack': {
        gap?: string | boolean | number;
        scale?: string | boolean | number;
        top?: string | boolean | number;
    };
    'usa-sticky-wall': {
        label?: string | boolean | number;
        seed?: string | boolean | number;
    };
    'usa-stopwatch': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        'lap-label'?: string | boolean | number;
        'reset-label'?: string | boolean | number;
        'start-label'?: string | boolean | number;
        'stop-label'?: string | boolean | number;
    };
    'usa-stories': {
        duration?: string | boolean | number;
        loop?: string | boolean | number;
    };
    'usa-story': {
        label?: string | boolean | number;
        template?: string | boolean | number;
        zoom?: string | boolean | number;
    };
    'usa-storyboard': {
        aspect?: string | boolean | number;
        autoplay?: string | boolean | number;
        'empty-label'?: string | boolean | number;
        fade?: string | boolean | number;
        fps?: string | boolean | number;
        label?: string | boolean | number;
        loop?: string | boolean | number;
        move?: string | boolean | number;
        'pause-label'?: string | boolean | number;
        'play-label'?: string | boolean | number;
        'shot-label'?: string | boolean | number;
        shots?: string | boolean | number;
        'timeline-label'?: string | boolean | number;
    };
    'usa-strength-meter': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        placeholder?: string | boolean | number;
    };
    'usa-stretch-dots': {
        'dot-label'?: string | boolean | number;
        for?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        stretch?: string | boolean | number;
    };
    'usa-studio-rail': {
        backdrop?: string | boolean | number;
        collapsed?: string | boolean | number;
        items?: string | boolean | number;
        name?: string | boolean | number;
        projects?: string | boolean | number;
        role?: string | boolean | number;
        storage?: string | boolean | number;
        user?: string | boolean | number;
        'user-role'?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-subscribe': {
        'button-label'?: string | boolean | number;
        invalid?: string | boolean | number;
        label?: string | boolean | number;
        placeholder?: string | boolean | number;
        success?: string | boolean | number;
    };
    'usa-suggestion-chips': {
        dismiss?: string | boolean | number;
        items?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-sun-timeline': {
        animated?: string | boolean | number;
        disabled?: string | boolean | number;
        dusk?: string | boolean | number;
        'dusk-label'?: string | boolean | number;
        label?: string | boolean | number;
        now?: string | boolean | number;
        'now-label'?: string | boolean | number;
        running?: string | boolean | number;
        sunset?: string | boolean | number;
        'sunset-label'?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-sundial': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        lat?: string | boolean | number;
        now?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-sweep-lines': {
        duration?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
    };
    'usa-swing-sign': {
        feel?: string | boolean | number;
        flipped?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        length?: string | boolean | number;
    };
    'usa-swipe-deck': {
        label?: string | boolean | number;
        threshold?: string | boolean | number;
    };
    'usa-swipeable': {
        axis?: string | boolean | number;
        disabled?: string | boolean | number;
        dismiss?: string | boolean | number;
        distance?: string | boolean | number;
        preset?: string | boolean | number;
    };
    'usa-switch': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        value?: string | boolean | number;
        variant?: string | boolean | number;
    };
    'usa-tab-bar': {
        indicator?: string | boolean | number;
        label?: string | boolean | number;
        selected?: string | boolean | number;
    };
    'usa-tabs': {
        indicator?: string | boolean | number;
    };
    'usa-tada-button': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        pressed?: string | boolean | number;
    };
    'usa-tag-cloud': {
        label?: string | boolean | number;
        'max-size'?: string | boolean | number;
        'min-size'?: string | boolean | number;
        still?: string | boolean | number;
    };
    'usa-talk-buddy': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        greeting?: string | boolean | number;
        haptics?: string | boolean | number;
        hint?: string | boolean | number;
        label?: string | boolean | number;
        lines?: string | boolean | number;
        random?: string | boolean | number;
    };
    'usa-tape-measure': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        'lock-label'?: string | boolean | number;
        max?: string | boolean | number;
        scale?: string | boolean | number;
        step?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-tea-cup': {
        breath?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        room?: string | boolean | number;
        speed?: string | boolean | number;
        tea?: string | boolean | number;
    };
    'usa-tear-pad': {
        'again-label'?: string | boolean | number;
        disabled?: string | boolean | number;
        'empty-label'?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        items?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-terminal': {
        loop?: string | boolean | number;
        prompt?: string | boolean | number;
        speed?: string | boolean | number;
        theme?: string | boolean | number;
        title?: string | boolean | number;
    };
    'usa-test-strip': {
        base?: string | boolean | number;
        count?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        mode?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-text-loupe': {
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-text-pressure': {
        'max-weight'?: string | boolean | number;
        'min-weight'?: string | boolean | number;
        radius?: string | boolean | number;
        stretch?: string | boolean | number;
    };
    'usa-text-reveal': {
        by?: string | boolean | number;
        once?: string | boolean | number;
        stagger?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-text-rotate': {
        effect?: string | boolean | number;
        interval?: string | boolean | number;
        paused?: string | boolean | number;
        words?: string | boolean | number;
    };
    'usa-text-splitter': {
        duration?: string | boolean | number;
        effect?: string | boolean | number;
        loop?: string | boolean | number;
        split?: string | boolean | number;
        stagger?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-textarea': {
        'auto-resize'?: string | boolean | number;
        disabled?: string | boolean | number;
        hint?: string | boolean | number;
        label?: string | boolean | number;
        'max-rows'?: string | boolean | number;
        maxlength?: string | boolean | number;
        name?: string | boolean | number;
        placeholder?: string | boolean | number;
        readonly?: string | boolean | number;
        required?: string | boolean | number;
        rows?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-theme-surface': {
        theme?: string | boolean | number;
    };
    'usa-theme-switcher': {
        label?: string | boolean | number;
        persist?: string | boolean | number;
        target?: string | boolean | number;
        themes?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-thermostat': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        rate?: string | boolean | number;
        room?: string | boolean | number;
        step?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-thread-tension': {
        disabled?: string | boolean | number;
        fabric?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-three-dot-bounce': {
        duration?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
    };
    'usa-tic-tac-toe': {
        computer?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        'restart-label'?: string | boolean | number;
        'think-ms'?: string | boolean | number;
    };
    'usa-tick-gauge': {
        bars?: string | boolean | number;
        days?: string | boolean | number;
        duration?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        sound?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-ticket-dispenser': {
        'call-label'?: string | boolean | number;
        digits?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        next?: string | boolean | number;
        per?: string | boolean | number;
        prefix?: string | boolean | number;
        serving?: string | boolean | number;
        sound?: string | boolean | number;
        'take-label'?: string | boolean | number;
    };
    'usa-tide-progress': {
        'hide-value'?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        shape?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-tile-relay': {
        duration?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-tile-toss': {
        'again-label'?: string | boolean | number;
        haptics?: string | boolean | number;
        items?: string | boolean | number;
        label?: string | boolean | number;
        seed?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-tilt': {
        disabled?: string | boolean | number;
        glare?: string | boolean | number;
        max?: string | boolean | number;
        perspective?: string | boolean | number;
        reverse?: string | boolean | number;
        scale?: string | boolean | number;
    };
    'usa-time-picker': {
        'am-label'?: string | boolean | number;
        'hour-label'?: string | boolean | number;
        hour12?: string | boolean | number;
        label?: string | boolean | number;
        'minute-label'?: string | boolean | number;
        name?: string | boolean | number;
        'pm-label'?: string | boolean | number;
        step?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-timeline': {
        duration?: string | boolean | number;
        overlap?: string | boolean | number;
        repeat?: string | boolean | number;
        scrub?: string | boolean | number;
        smooth?: string | boolean | number;
        stagger?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-tip': {
        delay?: string | boolean | number;
        placement?: string | boolean | number;
        text?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-title-sequence': {};
    'usa-toast-stack': {
        duration?: string | boolean | number;
        max?: string | boolean | number;
        position?: string | boolean | number;
    };
    'usa-toaster': {
        label?: string | boolean | number;
        max?: string | boolean | number;
        position?: string | boolean | number;
    };
    'usa-toggle-group': {
        label?: string | boolean | number;
        multiple?: string | boolean | number;
        name?: string | boolean | number;
        options?: string | boolean | number;
        required?: string | boolean | number;
        size?: string | boolean | number;
        value?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-token-editor': {
        apply?: string | boolean | number;
        format?: string | boolean | number;
        groups?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-tone-curve': {
        'added-label'?: string | boolean | number;
        channel?: string | boolean | number;
        channels?: string | boolean | number;
        for?: string | boolean | number;
        histogram?: string | boolean | number;
        label?: string | boolean | number;
        'max-points'?: string | boolean | number;
        'point-label'?: string | boolean | number;
        points?: string | boolean | number;
        'points-b'?: string | boolean | number;
        'points-g'?: string | boolean | number;
        'points-r'?: string | boolean | number;
        'preset-label'?: string | boolean | number;
        presets?: string | boolean | number;
        'removed-label'?: string | boolean | number;
    };
    'usa-tour': {
        'back-label'?: string | boolean | number;
        'count-label'?: string | boolean | number;
        'done-label'?: string | boolean | number;
        label?: string | boolean | number;
        'next-label'?: string | boolean | number;
        open?: string | boolean | number;
        padding?: string | boolean | number;
        'skip-label'?: string | boolean | number;
    };
    'usa-traffic-light': {
        auto?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        'push-label'?: string | boolean | number;
        times?: string | boolean | number;
        wait?: string | boolean | number;
    };
    'usa-trail-map': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        stops?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-transfer-button': {
        direction?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        progress?: string | boolean | number;
    };
    'usa-transit-progress': {
        animated?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        running?: string | boolean | number;
        stations?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-treemap': {
        colors?: string | boolean | number;
        label?: string | boolean | number;
        labels?: string | boolean | number;
        ratio?: string | boolean | number;
        unit?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-triple-pulse': {
        duration?: string | boolean | number;
        label?: string | boolean | number;
        paused?: string | boolean | number;
    };
    'usa-tristate-check': {
        checked?: string | boolean | number;
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        items?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-turntable': {
        'arm-label'?: string | boolean | number;
        artist?: string | boolean | number;
        cover?: string | boolean | number;
        duration?: string | boolean | number;
        label?: string | boolean | number;
        rpm?: string | boolean | number;
        'speed-label'?: string | boolean | number;
        src?: string | boolean | number;
        'start-label'?: string | boolean | number;
        'stop-label'?: string | boolean | number;
        track?: string | boolean | number;
    };
    'usa-twin-title': {
        feel?: string | boolean | number;
        from?: string | boolean | number;
        level?: string | boolean | number;
        offset?: string | boolean | number;
        stagger?: string | boolean | number;
        sub?: string | boolean | number;
        text?: string | boolean | number;
        trigger?: string | boolean | number;
    };
    'usa-typewriter': {
        delay?: string | boolean | number;
        'delete-speed'?: string | boolean | number;
        loop?: string | boolean | number;
        pause?: string | boolean | number;
        speed?: string | boolean | number;
        start?: string | boolean | number;
        text?: string | boolean | number;
        words?: string | boolean | number;
    };
    'usa-upload-progress': {
        message?: string | boolean | number;
        name?: string | boolean | number;
        size?: string | boolean | number;
        status?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-validation-summary': {
        hint?: string | boolean | number;
        label?: string | boolean | number;
        target?: string | boolean | number;
    };
    'usa-vending-machine': {
        coins?: string | boolean | number;
        cols?: string | boolean | number;
        currency?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        items?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-vernier-caliper': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        locked?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-video-card': {
        duration?: string | boolean | number;
        label?: string | boolean | number;
    };
    'usa-view-switch': {
        active?: string | boolean | number;
        duration?: string | boolean | number;
        effect?: string | boolean | number;
    };
    'usa-virtual-list': {
        height?: string | boolean | number;
        label?: string | boolean | number;
        overscan?: string | boolean | number;
        'row-height'?: string | boolean | number;
    };
    'usa-vital-wave': {
        animated?: string | boolean | number;
        disabled?: string | boolean | number;
        label?: string | boolean | number;
        period?: string | boolean | number;
        running?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-voice-button': {
        bars?: string | boolean | number;
        label?: string | boolean | number;
        listening?: string | boolean | number;
    };
    'usa-volume-knob': {
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
    };
    'usa-waffle-chart': {
        colors?: string | boolean | number;
        label?: string | boolean | number;
        labels?: string | boolean | number;
        shape?: string | boolean | number;
        total?: string | boolean | number;
        values?: string | boolean | number;
    };
    'usa-warm-moment': {
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        name?: string | boolean | number;
        off?: string | boolean | number;
        size?: string | boolean | number;
    };
    'usa-watch-crown': {
        clock?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        step?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-water-ripple': {
        color?: string | boolean | number;
        damping?: string | boolean | number;
        strength?: string | boolean | number;
    };
    'usa-wave-text': {
        amplitude?: string | boolean | number;
        speed?: string | boolean | number;
        stagger?: string | boolean | number;
        text?: string | boolean | number;
    };
    'usa-wax-seal': {
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        hold?: string | boolean | number;
        label?: string | boolean | number;
        sealed?: string | boolean | number;
    };
    'usa-weather-card': {
        condition?: string | boolean | number;
        label?: string | boolean | number;
        place?: string | boolean | number;
        temp?: string | boolean | number;
        unit?: string | boolean | number;
    };
    'usa-wheel-picker': {
        label?: string | boolean | number;
        rows?: string | boolean | number;
    };
    'usa-wifi-signal': {
        label?: string | boolean | number;
        level?: string | boolean | number;
        searching?: string | boolean | number;
    };
    'usa-wind-chime': {
        breath?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        notes?: string | boolean | number;
        sound?: string | boolean | number;
        wind?: string | boolean | number;
    };
    'usa-worker-canvas': {
        label?: string | boolean | number;
        scene?: string | boolean | number;
    };
    'usa-workout-player': {
        animated?: string | boolean | number;
        disabled?: string | boolean | number;
        distance?: string | boolean | number;
        label?: string | boolean | number;
        'reset-label'?: string | boolean | number;
        running?: string | boolean | number;
        'target-label'?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
    };
    'usa-xp-bar': {
        level?: string | boolean | number;
        per?: string | boolean | number;
        xp?: string | boolean | number;
    };
    'usa-zipper': {
        commit?: string | boolean | number;
        disabled?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        open?: string | boolean | number;
        teeth?: string | boolean | number;
    };
    'usa-zoom-lens': {
        label?: string | boolean | number;
        size?: string | boolean | number;
        zoom?: string | boolean | number;
    };
    'usa-zoom-slider': {
        disabled?: string | boolean | number;
        feel?: string | boolean | number;
        haptics?: string | boolean | number;
        label?: string | boolean | number;
        max?: string | boolean | number;
        min?: string | boolean | number;
        step?: string | boolean | number;
        ticks?: string | boolean | number;
        unit?: string | boolean | number;
        value?: string | boolean | number;
    };
}
/** The `usa:*` events each element dispatches, keyed by tag (`detail` shape: see the element's docs). */
interface LegacyEvents {
    'usa-abacus': {
        'usa:change': CustomEvent<any>;
        'usa:clear': CustomEvent<any>;
    };
    'usa-accordion': {
        'usa:toggle': CustomEvent<any>;
    };
    'usa-acrylic': {};
    'usa-activity-wall': {};
    'usa-add-to-cart': {
        'usa:add': CustomEvent<any>;
    };
    'usa-agent-desk': {
        'usa:done': CustomEvent<any>;
        'usa:stage': CustomEvent<any>;
    };
    'usa-agent-run': {
        'usa:done': CustomEvent<any>;
        'usa:stage': CustomEvent<any>;
    };
    'usa-ai-stream': {
        'usa:copy': CustomEvent<any>;
        'usa:done': CustomEvent<any>;
        'usa:retry': CustomEvent<any>;
        'usa:state': CustomEvent<any>;
        'usa:stop': CustomEvent<any>;
    };
    'usa-align-switch': {
        'usa:change': CustomEvent<any>;
    };
    'usa-ambient': {};
    'usa-analog-stick': {
        'usa:move': CustomEvent<any>;
        'usa:release': CustomEvent<any>;
    };
    'usa-anemometer': {
        'usa:change': CustomEvent<any>;
        'usa:gust': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-anim-icon': {};
    'usa-announcement-bar': {
        'usa:change': CustomEvent<any>;
        'usa:dismiss': CustomEvent<any>;
    };
    'usa-aquarium': {
        'usa:eat': CustomEvent<any>;
        'usa:feed': CustomEvent<any>;
        'usa:tap': CustomEvent<any>;
    };
    'usa-ascii-print': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-audio': {
        'usa:audio-error': CustomEvent<any>;
        'usa:beat': CustomEvent<any>;
    };
    'usa-audio-mixer': {
        'usa:change': CustomEvent<any>;
    };
    'usa-aurora': {};
    'usa-auto-animate': {};
    'usa-auto-skeleton': {};
    'usa-avatar-stack': {};
    'usa-back-to-top': {};
    'usa-badge': {};
    'usa-badge-wall': {
        'usa:unlock': CustomEvent<any>;
    };
    'usa-balance-scale': {
        'usa:balance': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
    };
    'usa-bar-chart': {};
    'usa-bar-race': {
        'usa:frame': CustomEvent<any>;
    };
    'usa-barometer': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
        'usa:set': CustomEvent<any>;
    };
    'usa-bell-toggle': {
        'usa:change': CustomEvent<any>;
    };
    'usa-bento': {};
    'usa-bezier-lab': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
    };
    'usa-bg-generator': {
        'usa:change': CustomEvent<any>;
    };
    'usa-binoculars': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
        'usa:sharp': CustomEvent<any>;
    };
    'usa-blobs': {};
    'usa-bloom-toggle': {
        'usa:change': CustomEvent<any>;
    };
    'usa-bobbin-winder': {
        'usa:empty': CustomEvent<any>;
        'usa:full': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-bookshelf': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-border-beam': {};
    'usa-bottom-sheet': {};
    'usa-bounce-button': {
        'usa:press': CustomEvent<any>;
    };
    'usa-breadcrumbs': {
        'usa:expand': CustomEvent<any>;
    };
    'usa-breath-guide': {
        'usa:done': CustomEvent<any>;
        'usa:phase': CustomEvent<any>;
    };
    'usa-breath-orb': {};
    'usa-bulge-volume': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-bullet-chart': {
        'usa:select': CustomEvent<any>;
    };
    'usa-bunny-state': {
        'usa:change': CustomEvent<any>;
    };
    'usa-button': {
        'usa:state': CustomEvent<any>;
        'usa:submit': CustomEvent<any>;
    };
    'usa-button-gauge': {
        'usa:change': CustomEvent<any>;
    };
    'usa-button-sewing': {
        'usa:done': CustomEvent<any>;
        'usa:reset': CustomEvent<any>;
        'usa:stitch': CustomEvent<any>;
    };
    'usa-cable-connect': {
        'usa:change': CustomEvent<any>;
    };
    'usa-calculator': {
        'usa:input': CustomEvent<any>;
        'usa:result': CustomEvent<any>;
    };
    'usa-calendar-strip': {
        'usa:change': CustomEvent<any>;
        'usa:page': CustomEvent<any>;
    };
    'usa-campfire': {
        'usa:light': CustomEvent<any>;
        'usa:log': CustomEvent<any>;
        'usa:out': CustomEvent<any>;
    };
    'usa-candle': {
        'usa:light': CustomEvent<any>;
        'usa:out': CustomEvent<any>;
    };
    'usa-card': {
        'usa:collapse': CustomEvent<any>;
        'usa:expand': CustomEvent<any>;
        'usa:flip': CustomEvent<any>;
    };
    'usa-card-stack': {
        'usa:empty': CustomEvent<any>;
        'usa:swipe': CustomEvent<any>;
    };
    'usa-carousel': {
        'usa:change': CustomEvent<any>;
    };
    'usa-carousel-3d': {
        'usa:change': CustomEvent<any>;
    };
    'usa-cart-badge': {
        'usa:add': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-cart-drawer': {
        'usa:change': CustomEvent<any>;
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-cassette-tape': {
        'usa:end': CustomEvent<any>;
        'usa:pause': CustomEvent<any>;
        'usa:play': CustomEvent<any>;
        'usa:rewind': CustomEvent<any>;
    };
    'usa-celebrate': {
        'usa:celebrate': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-center-bars': {};
    'usa-chapter-nav': {
        'usa:chapter': CustomEvent<any>;
    };
    'usa-chat-composer': {
        'usa:send': CustomEvent<any>;
        'usa:stop': CustomEvent<any>;
    };
    'usa-chat-head': {
        'usa:dismiss': CustomEvent<any>;
        'usa:dock': CustomEvent<any>;
        'usa:restore': CustomEvent<any>;
        'usa:tap': CustomEvent<any>;
    };
    'usa-check': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-checkbox': {
        'usa:change': CustomEvent<any>;
    };
    'usa-checklist': {
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
    };
    'usa-chem-thermometer': {
        'usa:change': CustomEvent<any>;
    };
    'usa-chess-clock': {
        'usa:flag': CustomEvent<any>;
        'usa:pause': CustomEvent<any>;
        'usa:reset': CustomEvent<any>;
        'usa:switch': CustomEvent<any>;
    };
    'usa-chip-input': {
        'usa:change': CustomEvent<any>;
    };
    'usa-circular-text': {};
    'usa-click': {
        'usa:click-effect': CustomEvent<any>;
    };
    'usa-clip-trimmer': {
        'usa:input': CustomEvent<any>;
        'usa:pause': CustomEvent<any>;
        'usa:play': CustomEvent<any>;
        'usa:seek': CustomEvent<any>;
        'usa:trim': CustomEvent<any>;
    };
    'usa-clock-control': {
        'usa:change': CustomEvent<any>;
    };
    'usa-clothesline': {
        'usa:swing': CustomEvent<any>;
    };
    'usa-code-export': {
        'usa:copy': CustomEvent<any>;
    };
    'usa-code-shake': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-code-tabs': {
        'usa:change': CustomEvent<any>;
        'usa:copy': CustomEvent<any>;
    };
    'usa-coffee-timer': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-color-picker': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-color-swatches': {
        'usa:change': CustomEvent<any>;
    };
    'usa-combination-lock': {
        'usa:change': CustomEvent<any>;
    };
    'usa-combobox': {
        'usa:change': CustomEvent<any>;
        'usa:query': CustomEvent<any>;
    };
    'usa-command-palette': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
        'usa:run': CustomEvent<any>;
    };
    'usa-comment-thread': {
        'usa:like': CustomEvent<any>;
        'usa:reply': CustomEvent<any>;
        'usa:toggle': CustomEvent<any>;
    };
    'usa-compare': {
        'usa:change': CustomEvent<any>;
    };
    'usa-comparison-table': {
        'usa:filter': CustomEvent<any>;
    };
    'usa-compass': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-connect-beam': {};
    'usa-consent': {
        'usa:change': CustomEvent<any>;
        'usa:consent': CustomEvent<any>;
    };
    'usa-contact-sheet': {
        'usa:change': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-contents-island': {
        'usa:section': CustomEvent<any>;
        'usa:toggle': CustomEvent<any>;
    };
    'usa-context-menu': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
        'usa:select': CustomEvent<any>;
    };
    'usa-contextual-toolbar': {
        'usa:action': CustomEvent<any>;
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-contour-relief': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-copy-button': {
        'usa:copy': CustomEvent<any>;
    };
    'usa-countdown': {
        'usa:done': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-counter': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-cta-popup': {
        'usa:close': CustomEvent<any>;
        'usa:confirm': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-cube': {
        'usa:change': CustomEvent<any>;
    };
    'usa-cube-gallery': {
        'usa:change': CustomEvent<any>;
    };
    'usa-cursor': {};
    'usa-cut-reveal': {
        'usa:done': CustomEvent<any>;
    };
    'usa-data-table': {
        'usa:filter': CustomEvent<any>;
        'usa:sort': CustomEvent<any>;
    };
    'usa-date-picker': {
        'usa:change': CustomEvent<any>;
    };
    'usa-delivery-tracker': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-depth': {};
    'usa-desktop-windows': {
        'usa:close': CustomEvent<any>;
        'usa:focus': CustomEvent<any>;
        'usa:move': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-dialog': {
        'usa:beforeclose': CustomEvent<any>;
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-dice-roll': {
        'usa:roll': CustomEvent<any>;
    };
    'usa-diff-viewer': {
        'usa:mode': CustomEvent<any>;
    };
    'usa-dip-switch': {
        'usa:change': CustomEvent<any>;
    };
    'usa-disclosure': {
        'usa:toggle': CustomEvent<any>;
    };
    'usa-distort': {};
    'usa-dither-gradient': {};
    'usa-dock': {};
    'usa-domino-row': {
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
    };
    'usa-donut-chart': {
        'usa:select': CustomEvent<any>;
    };
    'usa-dot-matrix-gen': {
        'usa:done': CustomEvent<any>;
        'usa:stage': CustomEvent<any>;
    };
    'usa-dot-network': {};
    'usa-dot-plot': {
        'usa:select': CustomEvent<any>;
    };
    'usa-dotlottie': {
        'usa:custom': CustomEvent<any>;
        'usa:error': CustomEvent<any>;
        'usa:runtime-missing': CustomEvent<any>;
        'usa:state': CustomEvent<any>;
    };
    'usa-double-tap': {
        'usa:double-tap': CustomEvent<any>;
    };
    'usa-download-button': {
        'usa:done': CustomEvent<any>;
        'usa:start': CustomEvent<any>;
    };
    'usa-download-glow': {
        'usa:done': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
        'usa:progress': CustomEvent<any>;
    };
    'usa-download-menu': {};
    'usa-drafting-compass': {
        'usa:change': CustomEvent<any>;
        'usa:circle': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-draggable': {
        'usa:drag': CustomEvent<any>;
        'usa:drag-end': CustomEvent<any>;
        'usa:drag-start': CustomEvent<any>;
        'usa:settle': CustomEvent<any>;
    };
    'usa-draw': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-drawer': {};
    'usa-drop-control': {
        'usa:change': CustomEvent<any>;
    };
    'usa-drum-pad': {
        'usa:hit': CustomEvent<any>;
    };
    'usa-eclipse-toggle': {
        'usa:change': CustomEvent<any>;
    };
    'usa-edge-glow': {
        'usa:change': CustomEvent<any>;
    };
    'usa-elastic-accordion': {
        'usa:toggle': CustomEvent<any>;
    };
    'usa-elastic-frame': {};
    'usa-elastic-mesh': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
    };
    'usa-elastic-scroll': {
        'usa:edge': CustomEvent<any>;
    };
    'usa-elastic-slider': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-elastic-string': {
        'usa:pluck': CustomEvent<any>;
    };
    'usa-elevator-panel': {
        'usa:arrive': CustomEvent<any>;
        'usa:call': CustomEvent<any>;
        'usa:door': CustomEvent<any>;
    };
    'usa-embroidery-hoop': {
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
    };
    'usa-emoji-picker': {
        'usa:pick': CustomEvent<any>;
    };
    'usa-empty-state': {};
    'usa-enlarger-timer': {
        'usa:cancel': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:done': CustomEvent<any>;
        'usa:start': CustomEvent<any>;
    };
    'usa-enlarging-easel': {
        'usa:change': CustomEvent<any>;
    };
    'usa-equalizer': {
        'usa:change': CustomEvent<any>;
    };
    'usa-expand-cards': {
        'usa:change': CustomEvent<any>;
    };
    'usa-fab': {
        'usa:toggle': CustomEvent<any>;
    };
    'usa-fabric-bolt': {
        'usa:change': CustomEvent<any>;
    };
    'usa-fan-carousel': {
        'usa:change': CustomEvent<any>;
    };
    'usa-festival-banner': {
        'usa:dismiss': CustomEvent<any>;
    };
    'usa-field': {
        'usa:invalid': CustomEvent<any>;
        'usa:valid': CustomEvent<any>;
    };
    'usa-file-drop': {
        'usa:files': CustomEvent<any>;
    };
    'usa-file-tree': {};
    'usa-film-advance': {
        'usa:advance': CustomEvent<any>;
        'usa:end': CustomEvent<any>;
        'usa:rewind': CustomEvent<any>;
    };
    'usa-filter-chips': {
        'usa:change': CustomEvent<any>;
    };
    'usa-firefly-jar': {
        'usa:change': CustomEvent<any>;
        'usa:release': CustomEvent<any>;
    };
    'usa-flashlight-tabs': {
        'usa:change': CustomEvent<any>;
    };
    'usa-flight-status': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-fling-dial': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-fling-marquee': {
        'usa:pause': CustomEvent<any>;
    };
    'usa-fling-ruler': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-fling-tabs': {
        'usa:change': CustomEvent<any>;
    };
    'usa-flip-coin': {
        'usa:flip': CustomEvent<any>;
    };
    'usa-float-bubbles': {
        'usa:pop': CustomEvent<any>;
    };
    'usa-flow-edge': {};
    'usa-fluff-mascot': {
        'usa:mood': CustomEvent<any>;
    };
    'usa-fluid-orb': {
        'usa:press': CustomEvent<any>;
        'usa:runtime-missing': CustomEvent<any>;
    };
    'usa-fluid-type': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
    };
    'usa-fluted-glass': {};
    'usa-follow-eyes': {
        'usa:blink': CustomEvent<any>;
    };
    'usa-form-stepper': {
        'usa:complete': CustomEvent<any>;
        'usa:invalid': CustomEvent<any>;
        'usa:step-change': CustomEvent<any>;
    };
    'usa-fortune-cookie': {
        'usa:crack': CustomEvent<any>;
        'usa:mend': CustomEvent<any>;
    };
    'usa-franking-meter': {
        'usa:change': CustomEvent<any>;
        'usa:print': CustomEvent<any>;
    };
    'usa-frost-card': {
        'usa:scrub': CustomEvent<any>;
    };
    'usa-fullpage': {
        'usa:section': CustomEvent<any>;
    };
    'usa-fullscreen-menu': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-funnel-chart': {
        'usa:select': CustomEvent<any>;
    };
    'usa-fx': {};
    'usa-gantt': {
        'usa:select': CustomEvent<any>;
    };
    'usa-gauge': {};
    'usa-gear-train': {};
    'usa-gen-art': {
        'usa:generate': CustomEvent<any>;
    };
    'usa-generation-queue': {
        'usa:cancel': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:remove': CustomEvent<any>;
        'usa:reorder': CustomEvent<any>;
        'usa:retry': CustomEvent<any>;
    };
    'usa-gesture-fx': {};
    'usa-gesture-sticker': {
        'usa:transform': CustomEvent<any>;
    };
    'usa-gl-model': {
        'usa:runtime-missing': CustomEvent<any>;
    };
    'usa-gl-scene': {
        'usa:error': CustomEvent<any>;
        'usa:load': CustomEvent<any>;
        'usa:runtime-missing': CustomEvent<any>;
    };
    'usa-glance-card': {};
    'usa-glass-accordion': {
        'usa:toggle': CustomEvent<any>;
    };
    'usa-glass-action-button': {
        'usa:action': CustomEvent<any>;
        'usa:error': CustomEvent<any>;
        'usa:reset': CustomEvent<any>;
        'usa:success': CustomEvent<any>;
    };
    'usa-glass-badge': {};
    'usa-glass-button': {
        'usa:press': CustomEvent<any>;
    };
    'usa-glass-button-group': {
        'usa:select': CustomEvent<any>;
    };
    'usa-glass-card': {};
    'usa-glass-checkbox': {
        'usa:change': CustomEvent<any>;
    };
    'usa-glass-date-reel': {
        'usa:change': CustomEvent<any>;
    };
    'usa-glass-dialog': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-glass-dropdown': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
        'usa:select': CustomEvent<any>;
    };
    'usa-glass-folder': {
        'usa:action': CustomEvent<any>;
        'usa:locked': CustomEvent<any>;
        'usa:toggle': CustomEvent<any>;
    };
    'usa-glass-input': {
        'usa:input': CustomEvent<any>;
        'usa:invalid': CustomEvent<any>;
        'usa:submit': CustomEvent<any>;
    };
    'usa-glass-menu': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
        'usa:select': CustomEvent<any>;
    };
    'usa-glass-popover': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-glass-search': {
        'usa:input': CustomEvent<any>;
        'usa:layer': CustomEvent<any>;
        'usa:select': CustomEvent<any>;
    };
    'usa-glass-select': {
        'usa:change': CustomEvent<any>;
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-glass-slide-confirm': {
        'usa:confirm': CustomEvent<any>;
        'usa:error': CustomEvent<any>;
        'usa:reset': CustomEvent<any>;
        'usa:success': CustomEvent<any>;
    };
    'usa-glass-slider': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-glass-sweep': {
        'usa:change': CustomEvent<any>;
        'usa:sweep': CustomEvent<any>;
    };
    'usa-glass-switch': {
        'usa:change': CustomEvent<any>;
    };
    'usa-glass-tabs': {
        'usa:change': CustomEvent<any>;
    };
    'usa-glass-toaster': {
        'usa:dismiss': CustomEvent<any>;
        'usa:show': CustomEvent<any>;
    };
    'usa-glitch': {};
    'usa-globe': {
        'usa:focus': CustomEvent<any>;
    };
    'usa-glucose-sparkline': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-gpu-particles': {
        'usa:backend': CustomEvent<any>;
    };
    'usa-gradient-editor': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-gradient-text': {};
    'usa-grain': {};
    'usa-grainline': {
        'usa:change': CustomEvent<any>;
    };
    'usa-gravity-well': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
    };
    'usa-grid-glow': {};
    'usa-groove-toggle': {
        'usa:change': CustomEvent<any>;
    };
    'usa-gyro-card': {
        'usa:tilt': CustomEvent<any>;
    };
    'usa-halo-segmented': {
        'usa:change': CustomEvent<any>;
    };
    'usa-halo-slider': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-handwriting': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-heart-monitor': {
        'usa:alarm': CustomEvent<any>;
        'usa:beat': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
    };
    'usa-heatmap': {
        'usa:select': CustomEvent<any>;
    };
    'usa-helpful-vote': {
        'usa:feedback': CustomEvent<any>;
        'usa:vote': CustomEvent<any>;
    };
    'usa-hero-video': {};
    'usa-hold': {
        'usa:cancel': CustomEvent<any>;
        'usa:confirm': CustomEvent<any>;
        'usa:progress': CustomEvent<any>;
    };
    'usa-hold-action': {
        'usa:cancel': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:confirm': CustomEvent<any>;
    };
    'usa-horizontal-scroll': {
        'usa:change': CustomEvent<any>;
    };
    'usa-hotspots': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-hourglass': {
        'usa:done': CustomEvent<any>;
        'usa:flip': CustomEvent<any>;
    };
    'usa-houseplant': {
        'usa:thirsty': CustomEvent<any>;
        'usa:water': CustomEvent<any>;
    };
    'usa-hover-card': {
        'usa:toggle': CustomEvent<any>;
    };
    'usa-hover-reveal-list': {
        'usa:change': CustomEvent<any>;
    };
    'usa-hud-panel': {
        'usa:boot': CustomEvent<any>;
    };
    'usa-hue-orbit': {
        'usa:change': CustomEvent<any>;
    };
    'usa-hydrate': {
        'usa:hydrated': CustomEvent<any>;
    };
    'usa-icon': {
        'usa:play': CustomEvent<any>;
    };
    'usa-icon-morph': {
        'usa:change': CustomEvent<any>;
    };
    'usa-icon-picker': {
        'usa:pick': CustomEvent<any>;
    };
    'usa-image-trail': {};
    'usa-image-tunnel': {
        'usa:change': CustomEvent<any>;
    };
    'usa-infinite-scroll': {
        'usa:end': CustomEvent<any>;
        'usa:load': CustomEvent<any>;
    };
    'usa-infinity-loop': {};
    'usa-ink-flow': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
    };
    'usa-ink-switch': {
        'usa:change': CustomEvent<any>;
    };
    'usa-inline-edit': {
        'usa:cancel': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:edit': CustomEvent<any>;
    };
    'usa-install-button': {
        'usa:copy': CustomEvent<any>;
    };
    'usa-iridescent-surface': {
        'usa:tilt': CustomEvent<any>;
    };
    'usa-iris-diaphragm': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-jelly-button': {
        'usa:press': CustomEvent<any>;
    };
    'usa-jelly-cube': {
        'usa:poke': CustomEvent<any>;
    };
    'usa-jelly-switch': {
        'usa:change': CustomEvent<any>;
    };
    'usa-json-viewer': {
        'usa:toggle': CustomEvent<any>;
    };
    'usa-kanban': {
        'usa:move': CustomEvent<any>;
    };
    'usa-keyframe-editor': {
        'usa:change': CustomEvent<any>;
    };
    'usa-kite': {
        'usa:change': CustomEvent<any>;
    };
    'usa-knitting-counter': {
        'usa:change': CustomEvent<any>;
        'usa:repeat': CustomEvent<any>;
    };
    'usa-kpi': {};
    'usa-label-maker': {
        'usa:cut': CustomEvent<any>;
        'usa:print': CustomEvent<any>;
    };
    'usa-lantern': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-lava-lamp': {
        'usa:power': CustomEvent<any>;
        'usa:warm': CustomEvent<any>;
    };
    'usa-leaderboard': {
        'usa:rank': CustomEvent<any>;
    };
    'usa-leaf-tabs': {
        'usa:change': CustomEvent<any>;
    };
    'usa-lens-aperture': {
        'usa:change': CustomEvent<any>;
    };
    'usa-lens-stack': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-letter-opener': {
        'usa:input': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
        'usa:reset': CustomEvent<any>;
    };
    'usa-letter-swap': {};
    'usa-light-loader': {};
    'usa-light-study': {
        'usa:change': CustomEvent<any>;
    };
    'usa-lightbox': {
        'usa:change': CustomEvent<any>;
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-lighthouse': {
        'usa:change': CustomEvent<any>;
    };
    'usa-like': {
        'usa:change': CustomEvent<any>;
    };
    'usa-line-chart': {
        'usa:point': CustomEvent<any>;
        'usa:toggle': CustomEvent<any>;
    };
    'usa-line-loop': {};
    'usa-liquid': {};
    'usa-liquid-glass': {};
    'usa-liquid-lens': {
        'usa:move': CustomEvent<any>;
    };
    'usa-liquid-metal': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
    };
    'usa-liquid-nav': {
        'usa:change': CustomEvent<any>;
    };
    'usa-loading-bar': {};
    'usa-location-card': {
        'usa:arrive': CustomEvent<any>;
    };
    'usa-lottie': {
        'usa:complete': CustomEvent<any>;
        'usa:error': CustomEvent<any>;
        'usa:load': CustomEvent<any>;
    };
    'usa-lottie-icon': {};
    'usa-lottie-player': {
        'usa:complete': CustomEvent<any>;
        'usa:error': CustomEvent<any>;
        'usa:load': CustomEvent<any>;
        'usa:runtime-missing': CustomEvent<any>;
    };
    'usa-luminous-switch': {
        'usa:change': CustomEvent<any>;
    };
    'usa-lyrics': {
        'usa:seek': CustomEvent<any>;
    };
    'usa-magnet-lines': {};
    'usa-magnetic': {};
    'usa-magnetic-cluster': {
        'usa:change': CustomEvent<any>;
        'usa:limit': CustomEvent<any>;
    };
    'usa-magnetic-field': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
    };
    'usa-mail-bag': {
        'usa:change': CustomEvent<any>;
        'usa:empty': CustomEvent<any>;
        'usa:full': CustomEvent<any>;
    };
    'usa-mail-slot': {
        'usa:post': CustomEvent<any>;
    };
    'usa-marquee': {};
    'usa-mask-reveal': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-masonry': {};
    'usa-masonry-flow': {
        'usa:layout': CustomEvent<any>;
    };
    'usa-mega-menu': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-mention-input': {
        'usa:mention': CustomEvent<any>;
    };
    'usa-menu': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
        'usa:select': CustomEvent<any>;
    };
    'usa-menu-toggle': {
        'usa:toggle': CustomEvent<any>;
    };
    'usa-merge-drops': {
        'usa:change': CustomEvent<any>;
    };
    'usa-message-list': {
        'usa:message': CustomEvent<any>;
    };
    'usa-meteors': {};
    'usa-meter-countdown': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-metronome': {
        'usa:beat': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:start': CustomEvent<any>;
        'usa:stop': CustomEvent<any>;
    };
    'usa-micro': {
        'usa:drag-end': CustomEvent<any>;
        'usa:press': CustomEvent<any>;
        'usa:release': CustomEvent<any>;
    };
    'usa-micro-button': {
        'usa:action': CustomEvent<any>;
        'usa:state': CustomEvent<any>;
    };
    'usa-micro-checkbox': {
        'usa:change': CustomEvent<any>;
    };
    'usa-micro-input': {
        'usa:input': CustomEvent<any>;
        'usa:invalid': CustomEvent<any>;
        'usa:valid': CustomEvent<any>;
    };
    'usa-micro-segmented': {
        'usa:change': CustomEvent<any>;
    };
    'usa-micro-slider': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-micro-stepper': {
        'usa:change': CustomEvent<any>;
    };
    'usa-micro-switch': {
        'usa:change': CustomEvent<any>;
    };
    'usa-milestones': {
        'usa:reach': CustomEvent<any>;
    };
    'usa-mochi-jump': {
        'usa:jump': CustomEvent<any>;
        'usa:land': CustomEvent<any>;
    };
    'usa-modal': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-moment-grid': {};
    'usa-moment-tile': {
        'usa:change': CustomEvent<any>;
        'usa:press': CustomEvent<any>;
    };
    'usa-moon-phase': {
        'usa:change': CustomEvent<any>;
    };
    'usa-morph': {
        'usa:change': CustomEvent<any>;
    };
    'usa-morph-card': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-motion': {
        'usa:motion-error': CustomEvent<any>;
    };
    'usa-motion-inspector': {
        'usa:change': CustomEvent<any>;
    };
    'usa-motion-prefs': {
        'usa:change': CustomEvent<any>;
    };
    'usa-motion-prompt': {
        'usa:copy': CustomEvent<any>;
        'usa:suggest': CustomEvent<any>;
    };
    'usa-motion-spec': {
        'usa:copy': CustomEvent<any>;
    };
    'usa-motion-switch': {
        'usa:change': CustomEvent<any>;
    };
    'usa-motion-theme': {};
    'usa-multi-select': {
        'usa:change': CustomEvent<any>;
    };
    'usa-music-box': {
        'usa:change': CustomEvent<any>;
        'usa:play': CustomEvent<any>;
        'usa:step': CustomEvent<any>;
        'usa:stop': CustomEvent<any>;
    };
    'usa-music-player': {
        'usa:pause': CustomEvent<any>;
        'usa:play': CustomEvent<any>;
        'usa:seek': CustomEvent<any>;
    };
    'usa-native-preview': {
        'usa:replay': CustomEvent<any>;
    };
    'usa-nav-flyout': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-nav-morph': {
        'usa:change': CustomEvent<any>;
    };
    'usa-navbar': {
        'usa:hide': CustomEvent<any>;
        'usa:show': CustomEvent<any>;
    };
    'usa-negative-carrier': {
        'usa:change': CustomEvent<any>;
    };
    'usa-newton-cradle': {
        'usa:settle': CustomEvent<any>;
        'usa:swing': CustomEvent<any>;
    };
    'usa-nixie-tube': {
        'usa:change': CustomEvent<any>;
    };
    'usa-node-canvas': {
        'usa:change': CustomEvent<any>;
        'usa:connect': CustomEvent<any>;
        'usa:disconnect': CustomEvent<any>;
        'usa:move': CustomEvent<any>;
        'usa:reject': CustomEvent<any>;
    };
    'usa-notch-slider': {
        'usa:change': CustomEvent<any>;
        'usa:detent': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-notification-bell': {
        'usa:notify': CustomEvent<any>;
        'usa:read': CustomEvent<any>;
    };
    'usa-number-stepper': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-odometer': {};
    'usa-orbit-gallery': {
        'usa:change': CustomEvent<any>;
        'usa:select': CustomEvent<any>;
    };
    'usa-orbit-pass': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-orbit-progress': {};
    'usa-orbit-rings': {};
    'usa-organic-card': {};
    'usa-otp': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-overscroll': {};
    'usa-pack': {};
    'usa-page-flip': {
        'usa:change': CustomEvent<any>;
    };
    'usa-pagination': {
        'usa:change': CustomEvent<any>;
    };
    'usa-panorama': {
        'usa:look': CustomEvent<any>;
        'usa:xr': CustomEvent<any>;
        'usa:xr-request': CustomEvent<any>;
    };
    'usa-paper-plane': {
        'usa:send': CustomEvent<any>;
        'usa:sent': CustomEvent<any>;
    };
    'usa-paper-safe': {
        'usa:close': CustomEvent<any>;
        'usa:empty': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
        'usa:take': CustomEvent<any>;
    };
    'usa-paper-trimmer': {
        'usa:change': CustomEvent<any>;
        'usa:cut': CustomEvent<any>;
        'usa:reset': CustomEvent<any>;
    };
    'usa-parallax-layers': {
        'usa:progress': CustomEvent<any>;
    };
    'usa-parcel-twine': {
        'usa:tie': CustomEvent<any>;
        'usa:untie': CustomEvent<any>;
        'usa:wrap': CustomEvent<any>;
    };
    'usa-particle-button': {
        'usa:activate': CustomEvent<any>;
    };
    'usa-particle-icon': {};
    'usa-particle-orb': {
        'usa:stage': CustomEvent<any>;
    };
    'usa-particles': {};
    'usa-password': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-path-motion': {
        'usa:done': CustomEvent<any>;
    };
    'usa-pause-all': {
        'usa:pause-all': CustomEvent<any>;
    };
    'usa-paw-refresh': {
        'usa:done': CustomEvent<any>;
        'usa:refresh': CustomEvent<any>;
    };
    'usa-pebble-rating': {
        'usa:change': CustomEvent<any>;
    };
    'usa-peek-buddy': {
        'usa:peek': CustomEvent<any>;
    };
    'usa-peel-button': {
        'usa:peel': CustomEvent<any>;
        'usa:press': CustomEvent<any>;
    };
    'usa-peel-card': {
        'usa:change': CustomEvent<any>;
    };
    'usa-peg-board': {
        'usa:change': CustomEvent<any>;
    };
    'usa-pendulum-clock': {
        'usa:stop': CustomEvent<any>;
        'usa:strike': CustomEvent<any>;
        'usa:wind': CustomEvent<any>;
    };
    'usa-perf-monitor': {
        'usa:jank': CustomEvent<any>;
    };
    'usa-physics-playground': {
        'usa:collision': CustomEvent<any>;
        'usa:error': CustomEvent<any>;
        'usa:load': CustomEvent<any>;
        'usa:runtime-missing': CustomEvent<any>;
    };
    'usa-piano-keys': {
        'usa:note': CustomEvent<any>;
        'usa:release': CustomEvent<any>;
    };
    'usa-pigeonholes': {
        'usa:done': CustomEvent<any>;
        'usa:sort': CustomEvent<any>;
    };
    'usa-pinch-stage': {
        'usa:change': CustomEvent<any>;
        'usa:transform': CustomEvent<any>;
    };
    'usa-pinch-zoom': {
        'usa:zoom': CustomEvent<any>;
    };
    'usa-pinwheel': {
        'usa:spin': CustomEvent<any>;
        'usa:stop': CustomEvent<any>;
    };
    'usa-pixel-status': {
        'usa:change': CustomEvent<any>;
    };
    'usa-pixel-transition': {
        'usa:change': CustomEvent<any>;
    };
    'usa-plan-picker': {
        'usa:change': CustomEvent<any>;
    };
    'usa-player': {
        'usa:finish': CustomEvent<any>;
        'usa:ready': CustomEvent<any>;
    };
    'usa-plugin-card': {
        'usa:runtime-missing': CustomEvent<any>;
        'usa:toggle': CustomEvent<any>;
        'usa:verified': CustomEvent<any>;
    };
    'usa-plugin-store': {
        'usa:install': CustomEvent<any>;
        'usa:install-error': CustomEvent<any>;
    };
    'usa-pneumatic-tube': {
        'usa:arrive': CustomEvent<any>;
        'usa:send': CustomEvent<any>;
    };
    'usa-po-box': {
        'usa:fail': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-polaroid-print': {
        'usa:developed': CustomEvent<any>;
        'usa:snap': CustomEvent<any>;
    };
    'usa-popover': {};
    'usa-post-fx': {};
    'usa-postage-scale': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-postmark': {
        'usa:change': CustomEvent<any>;
        'usa:stamp': CustomEvent<any>;
    };
    'usa-presence': {};
    'usa-press': {};
    'usa-pricing': {
        'usa:change': CustomEvent<any>;
        'usa:select': CustomEvent<any>;
    };
    'usa-prize-wheel': {
        'usa:result': CustomEvent<any>;
    };
    'usa-process-trays': {
        'usa:finish': CustomEvent<any>;
        'usa:move': CustomEvent<any>;
        'usa:ready': CustomEvent<any>;
        'usa:reset': CustomEvent<any>;
    };
    'usa-product-gallery': {
        'usa:change': CustomEvent<any>;
    };
    'usa-product-stage': {
        'usa:material': CustomEvent<any>;
        'usa:rotate': CustomEvent<any>;
        'usa:runtime-missing': CustomEvent<any>;
        'usa:zoom': CustomEvent<any>;
    };
    'usa-progress': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-progress-ring': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-progress-tabs': {
        'usa:change': CustomEvent<any>;
    };
    'usa-prop-panel': {
        'usa:prop': CustomEvent<any>;
    };
    'usa-protractor': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-pull-cord': {
        'usa:change': CustomEvent<any>;
    };
    'usa-pull-refresh': {};
    'usa-quarter-ring': {};
    'usa-race-telemetry': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-radar': {
        'usa:ping': CustomEvent<any>;
    };
    'usa-radial-bars': {
        'usa:select': CustomEvent<any>;
    };
    'usa-radial-menu': {
        'usa:select': CustomEvent<any>;
        'usa:toggle': CustomEvent<any>;
    };
    'usa-radio-tuner': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
        'usa:tune': CustomEvent<any>;
    };
    'usa-rain-gauge': {
        'usa:change': CustomEvent<any>;
        'usa:empty': CustomEvent<any>;
        'usa:full': CustomEvent<any>;
    };
    'usa-range-slider': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-rating-bars': {
        'usa:select': CustomEvent<any>;
    };
    'usa-reaction-field': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
    };
    'usa-reactions': {
        'usa:react': CustomEvent<any>;
    };
    'usa-read-more': {
        'usa:toggle': CustomEvent<any>;
    };
    'usa-red-envelope': {
        'usa:open': CustomEvent<any>;
    };
    'usa-refract-bar': {
        'usa:change': CustomEvent<any>;
    };
    'usa-retro-button': {};
    'usa-retro-grid': {};
    'usa-reveal': {
        'usa:complete': CustomEvent<any>;
        'usa:enter': CustomEvent<any>;
        'usa:leave': CustomEvent<any>;
    };
    'usa-reveal-footer': {
        'usa:reveal': CustomEvent<any>;
    };
    'usa-revision-reveal': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
    };
    'usa-ribbon-player': {
        'usa:ended': CustomEvent<any>;
        'usa:seek': CustomEvent<any>;
        'usa:skip': CustomEvent<any>;
    };
    'usa-ride-status': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-ripple': {};
    'usa-ripple-grid': {
        'usa:ripple': CustomEvent<any>;
    };
    'usa-rive': {
        'usa:error': CustomEvent<any>;
        'usa:load': CustomEvent<any>;
        'usa:runtime-missing': CustomEvent<any>;
    };
    'usa-rocker-switch': {
        'usa:change': CustomEvent<any>;
    };
    'usa-rotary-dial': {
        'usa:clear': CustomEvent<any>;
        'usa:dial': CustomEvent<any>;
        'usa:erase': CustomEvent<any>;
    };
    'usa-route-sparkline': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-route-transition': {
        'usa:navigate': CustomEvent<any>;
        'usa:navigated': CustomEvent<any>;
    };
    'usa-rubber-stamp': {
        'usa:stamp': CustomEvent<any>;
    };
    'usa-safelight': {
        'usa:change': CustomEvent<any>;
    };
    'usa-sand-player': {
        'usa:ended': CustomEvent<any>;
        'usa:seek': CustomEvent<any>;
        'usa:skip': CustomEvent<any>;
        'usa:volume': CustomEvent<any>;
    };
    'usa-sand-rake': {
        'usa:rake': CustomEvent<any>;
        'usa:smooth': CustomEvent<any>;
    };
    'usa-scatter-field': {
        'usa:scatter': CustomEvent<any>;
    };
    'usa-scene': {
        'usa:shot': CustomEvent<any>;
    };
    'usa-scoreboard': {
        'usa:period': CustomEvent<any>;
        'usa:score': CustomEvent<any>;
    };
    'usa-scramble': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-scratch-card': {
        'usa:reveal': CustomEvent<any>;
    };
    'usa-scroll-bg': {
        'usa:change': CustomEvent<any>;
    };
    'usa-scroll-cue': {};
    'usa-scroll-highlight': {};
    'usa-scroll-progress': {
        'usa:progress': CustomEvent<any>;
    };
    'usa-scroll-ring': {
        'usa:progress': CustomEvent<any>;
        'usa:top': CustomEvent<any>;
    };
    'usa-scroll-scene': {
        'usa:enter': CustomEvent<any>;
        'usa:leave': CustomEvent<any>;
        'usa:progress': CustomEvent<any>;
        'usa:runtime-missing': CustomEvent<any>;
    };
    'usa-scroll-velocity': {};
    'usa-scroll-zoom': {
        'usa:progress': CustomEvent<any>;
    };
    'usa-scrollspy': {
        'usa:change': CustomEvent<any>;
    };
    'usa-scrolly': {
        'usa:step': CustomEvent<any>;
    };
    'usa-scrub-number': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-scrub-wave': {
        'usa:ended': CustomEvent<any>;
        'usa:play': CustomEvent<any>;
        'usa:seek': CustomEvent<any>;
    };
    'usa-seam-gauge': {
        'usa:change': CustomEvent<any>;
    };
    'usa-search-bar': {
        'usa:search': CustomEvent<any>;
        'usa:toggle': CustomEvent<any>;
    };
    'usa-search-field': {
        'usa:error': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
        'usa:query': CustomEvent<any>;
        'usa:results': CustomEvent<any>;
        'usa:select': CustomEvent<any>;
    };
    'usa-segmented': {
        'usa:change': CustomEvent<any>;
    };
    'usa-select': {
        'usa:change': CustomEvent<any>;
    };
    'usa-sewing-machine': {
        'usa:change': CustomEvent<any>;
        'usa:cut': CustomEvent<any>;
        'usa:sew': CustomEvent<any>;
    };
    'usa-shader': {};
    'usa-shader-backdrop': {
        'usa:backend': CustomEvent<any>;
    };
    'usa-shape-divider': {};
    'usa-share-button': {
        'usa:share': CustomEvent<any>;
    };
    'usa-sheet': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-shimmer-text': {};
    'usa-shortcut': {
        'usa:trigger': CustomEvent<any>;
    };
    'usa-shuffle-grid': {
        'usa:shuffle': CustomEvent<any>;
    };
    'usa-sidebar': {
        'usa:select': CustomEvent<any>;
        'usa:toggle': CustomEvent<any>;
    };
    'usa-signature-pad': {
        'usa:change': CustomEvent<any>;
    };
    'usa-six-dot-orbit': {};
    'usa-size-chart': {
        'usa:change': CustomEvent<any>;
    };
    'usa-skeleton': {
        'usa:loaded': CustomEvent<any>;
    };
    'usa-skeleton-reveal': {
        'usa:reveal': CustomEvent<any>;
    };
    'usa-sketch-chart': {
        'usa:drawn': CustomEvent<any>;
    };
    'usa-slide-confirm': {
        'usa:confirm': CustomEvent<any>;
        'usa:reset': CustomEvent<any>;
    };
    'usa-slide-rule': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-slider': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-sliding-puzzle': {
        'usa:move': CustomEvent<any>;
        'usa:shuffle': CustomEvent<any>;
        'usa:solve': CustomEvent<any>;
    };
    'usa-slope-chart': {
        'usa:select': CustomEvent<any>;
    };
    'usa-smooth-scroll': {
        'usa:ready': CustomEvent<any>;
        'usa:runtime-missing': CustomEvent<any>;
        'usa:scroll': CustomEvent<any>;
    };
    'usa-snap-carousel': {
        'usa:change': CustomEvent<any>;
        'usa:runtime-missing': CustomEvent<any>;
    };
    'usa-snow-globe': {
        'usa:settle': CustomEvent<any>;
        'usa:shake': CustomEvent<any>;
    };
    'usa-softbody-panel': {
        'usa:release': CustomEvent<any>;
        'usa:rest': CustomEvent<any>;
        'usa:stretch': CustomEvent<any>;
    };
    'usa-sortable-list': {
        'usa:sort': CustomEvent<any>;
    };
    'usa-sparkline': {};
    'usa-spatial-card': {
        'usa:focus-depth': CustomEvent<any>;
    };
    'usa-spinner': {};
    'usa-spirit-level': {
        'usa:input': CustomEvent<any>;
        'usa:level': CustomEvent<any>;
        'usa:sensor': CustomEvent<any>;
    };
    'usa-splash': {
        'usa:done': CustomEvent<any>;
    };
    'usa-split-flap': {
        'usa:change': CustomEvent<any>;
    };
    'usa-split-pane': {
        'usa:change': CustomEvent<any>;
    };
    'usa-split-text': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-spotlight': {};
    'usa-spring': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-spring-accordion': {
        'usa:toggle': CustomEvent<any>;
    };
    'usa-spring-chain': {};
    'usa-spring-code': {
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
    };
    'usa-spring-collapse': {
        'usa:toggle': CustomEvent<any>;
    };
    'usa-spring-copy': {
        'usa:copy': CustomEvent<any>;
    };
    'usa-spring-counter': {
        'usa:change': CustomEvent<any>;
    };
    'usa-spring-grid': {
        'usa:reorder': CustomEvent<any>;
    };
    'usa-spring-island': {
        'usa:toggle': CustomEvent<any>;
    };
    'usa-spring-lab': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
    };
    'usa-spring-like': {
        'usa:change': CustomEvent<any>;
    };
    'usa-spring-list': {
        'usa:reorder': CustomEvent<any>;
    };
    'usa-spring-pager': {
        'usa:change': CustomEvent<any>;
    };
    'usa-spring-peek': {
        'usa:tap': CustomEvent<any>;
        'usa:toggle': CustomEvent<any>;
    };
    'usa-spring-pip': {
        'usa:corner': CustomEvent<any>;
    };
    'usa-spring-rating': {
        'usa:change': CustomEvent<any>;
    };
    'usa-spring-scrollbar': {
        'usa:section': CustomEvent<any>;
    };
    'usa-spring-sheet': {
        'usa:snap': CustomEvent<any>;
    };
    'usa-spring-stack': {
        'usa:toggle': CustomEvent<any>;
    };
    'usa-spring-swipe': {
        'usa:action': CustomEvent<any>;
        'usa:toggle': CustomEvent<any>;
    };
    'usa-spring-tags': {
        'usa:change': CustomEvent<any>;
        'usa:reject': CustomEvent<any>;
    };
    'usa-spring-toasts': {
        'usa:dismiss': CustomEvent<any>;
        'usa:show': CustomEvent<any>;
    };
    'usa-squircle': {
        'usa:shape': CustomEvent<any>;
    };
    'usa-squish-indicator': {
        'usa:change': CustomEvent<any>;
    };
    'usa-squish-key': {
        'usa:press': CustomEvent<any>;
    };
    'usa-squish-stepper': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-stack-slider': {
        'usa:change': CustomEvent<any>;
    };
    'usa-stagger': {
        'usa:complete': CustomEvent<any>;
        'usa:enter': CustomEvent<any>;
    };
    'usa-stamp-sheet': {
        'usa:empty': CustomEvent<any>;
        'usa:refill': CustomEvent<any>;
        'usa:tear': CustomEvent<any>;
    };
    'usa-star-finder': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-star-rating': {
        'usa:change': CustomEvent<any>;
    };
    'usa-status-pill': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-steam-iron': {
        'usa:change': CustomEvent<any>;
    };
    'usa-step-track': {
        'usa:change': CustomEvent<any>;
    };
    'usa-step-wedge': {
        'usa:change': CustomEvent<any>;
    };
    'usa-stepper': {
        'usa:change': CustomEvent<any>;
    };
    'usa-sticky-cta': {
        'usa:dismiss': CustomEvent<any>;
    };
    'usa-sticky-stack': {};
    'usa-sticky-wall': {
        'usa:pick': CustomEvent<any>;
    };
    'usa-stopwatch': {
        'usa:lap': CustomEvent<any>;
        'usa:reset': CustomEvent<any>;
        'usa:start': CustomEvent<any>;
        'usa:stop': CustomEvent<any>;
    };
    'usa-stories': {
        'usa:change': CustomEvent<any>;
        'usa:end': CustomEvent<any>;
    };
    'usa-story': {
        'usa:step': CustomEvent<any>;
    };
    'usa-storyboard': {
        'usa:end': CustomEvent<any>;
        'usa:pause': CustomEvent<any>;
        'usa:play': CustomEvent<any>;
        'usa:shot': CustomEvent<any>;
    };
    'usa-strength-meter': {
        'usa:change': CustomEvent<any>;
    };
    'usa-stretch-dots': {
        'usa:change': CustomEvent<any>;
    };
    'usa-studio-rail': {
        'usa:action': CustomEvent<any>;
        'usa:collapse': CustomEvent<any>;
        'usa:select': CustomEvent<any>;
    };
    'usa-subscribe': {
        'usa:done': CustomEvent<any>;
        'usa:error': CustomEvent<any>;
        'usa:subscribe': CustomEvent<any>;
    };
    'usa-suggestion-chips': {
        'usa:pick': CustomEvent<any>;
    };
    'usa-sun-timeline': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-sundial': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-sweep-lines': {};
    'usa-swing-sign': {
        'usa:flip': CustomEvent<any>;
    };
    'usa-swipe-deck': {
        'usa:empty': CustomEvent<any>;
        'usa:swipe': CustomEvent<any>;
    };
    'usa-swipeable': {
        'usa:dismiss': CustomEvent<any>;
        'usa:swipe': CustomEvent<any>;
    };
    'usa-switch': {
        'usa:change': CustomEvent<any>;
    };
    'usa-tab-bar': {
        'usa:change': CustomEvent<any>;
    };
    'usa-tabs': {
        'usa:change': CustomEvent<any>;
    };
    'usa-tada-button': {
        'usa:change': CustomEvent<any>;
    };
    'usa-tag-cloud': {};
    'usa-talk-buddy': {
        'usa:say': CustomEvent<any>;
    };
    'usa-tape-measure': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
        'usa:lock': CustomEvent<any>;
        'usa:retract': CustomEvent<any>;
    };
    'usa-tea-cup': {
        'usa:cool': CustomEvent<any>;
        'usa:pour': CustomEvent<any>;
        'usa:sip': CustomEvent<any>;
        'usa:steeped': CustomEvent<any>;
    };
    'usa-tear-pad': {
        'usa:restack': CustomEvent<any>;
        'usa:tear': CustomEvent<any>;
    };
    'usa-terminal': {
        'usa:done': CustomEvent<any>;
    };
    'usa-test-strip': {
        'usa:change': CustomEvent<any>;
    };
    'usa-text-loupe': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
    };
    'usa-text-pressure': {};
    'usa-text-reveal': {};
    'usa-text-rotate': {
        'usa:change': CustomEvent<any>;
    };
    'usa-text-splitter': {
        'usa:done': CustomEvent<any>;
        'usa:runtime-missing': CustomEvent<any>;
        'usa:split': CustomEvent<any>;
    };
    'usa-textarea': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-theme-surface': {
        'usa:theme': CustomEvent<any>;
    };
    'usa-theme-switcher': {
        'usa:change': CustomEvent<any>;
    };
    'usa-thermostat': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
        'usa:mode': CustomEvent<any>;
    };
    'usa-thread-tension': {
        'usa:change': CustomEvent<any>;
    };
    'usa-three-dot-bounce': {};
    'usa-tic-tac-toe': {
        'usa:end': CustomEvent<any>;
        'usa:move': CustomEvent<any>;
    };
    'usa-tick-gauge': {
        'usa:settle': CustomEvent<any>;
    };
    'usa-ticket-dispenser': {
        'usa:call': CustomEvent<any>;
        'usa:take': CustomEvent<any>;
    };
    'usa-tide-progress': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-tile-relay': {};
    'usa-tile-toss': {
        'usa:flick': CustomEvent<any>;
        'usa:land': CustomEvent<any>;
        'usa:toss': CustomEvent<any>;
    };
    'usa-tilt': {};
    'usa-time-picker': {
        'usa:change': CustomEvent<any>;
    };
    'usa-timeline': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-tip': {
        'usa:close': CustomEvent<any>;
        'usa:open': CustomEvent<any>;
    };
    'usa-title-sequence': {};
    'usa-toast-stack': {
        'usa:dismiss': CustomEvent<any>;
        'usa:show': CustomEvent<any>;
    };
    'usa-toaster': {
        'usa:toast': CustomEvent<any>;
    };
    'usa-toggle-group': {
        'usa:change': CustomEvent<any>;
    };
    'usa-token-editor': {
        'usa:change': CustomEvent<any>;
        'usa:export': CustomEvent<any>;
        'usa:import': CustomEvent<any>;
    };
    'usa-tone-curve': {
        'usa:change': CustomEvent<any>;
    };
    'usa-tour': {
        'usa:end': CustomEvent<any>;
        'usa:step': CustomEvent<any>;
    };
    'usa-traffic-light': {
        'usa:change': CustomEvent<any>;
        'usa:count': CustomEvent<any>;
        'usa:request': CustomEvent<any>;
    };
    'usa-trail-map': {
        'usa:arrive': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
    };
    'usa-transfer-button': {
        'usa:complete': CustomEvent<any>;
        'usa:transfer': CustomEvent<any>;
    };
    'usa-transit-progress': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-treemap': {
        'usa:select': CustomEvent<any>;
    };
    'usa-triple-pulse': {};
    'usa-tristate-check': {
        'usa:change': CustomEvent<any>;
    };
    'usa-turntable': {
        'usa:end': CustomEvent<any>;
        'usa:pause': CustomEvent<any>;
        'usa:play': CustomEvent<any>;
        'usa:scratch': CustomEvent<any>;
        'usa:seek': CustomEvent<any>;
    };
    'usa-twin-title': {
        'usa:reveal': CustomEvent<any>;
    };
    'usa-typewriter': {
        'usa:complete': CustomEvent<any>;
    };
    'usa-upload-progress': {
        'usa:done': CustomEvent<any>;
        'usa:error': CustomEvent<any>;
        'usa:retry': CustomEvent<any>;
    };
    'usa-validation-summary': {
        'usa:validate': CustomEvent<any>;
    };
    'usa-vending-machine': {
        'usa:credit': CustomEvent<any>;
        'usa:refund': CustomEvent<any>;
        'usa:refuse': CustomEvent<any>;
        'usa:take': CustomEvent<any>;
        'usa:vend': CustomEvent<any>;
    };
    'usa-vernier-caliper': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
        'usa:lock': CustomEvent<any>;
    };
    'usa-video-card': {
        'usa:open': CustomEvent<any>;
    };
    'usa-view-switch': {
        'usa:change': CustomEvent<any>;
    };
    'usa-virtual-list': {
        'usa:range': CustomEvent<any>;
    };
    'usa-vital-wave': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-voice-button': {};
    'usa-volume-knob': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-waffle-chart': {
        'usa:select': CustomEvent<any>;
    };
    'usa-warm-moment': {
        'usa:change': CustomEvent<any>;
    };
    'usa-watch-crown': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-water-ripple': {};
    'usa-wave-text': {};
    'usa-wax-seal': {
        'usa:break': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
        'usa:seal': CustomEvent<any>;
    };
    'usa-weather-card': {};
    'usa-wheel-picker': {
        'usa:change': CustomEvent<any>;
    };
    'usa-wifi-signal': {};
    'usa-wind-chime': {
        'usa:ring': CustomEvent<any>;
    };
    'usa-worker-canvas': {
        'usa:backend': CustomEvent<any>;
    };
    'usa-workout-player': {
        'usa:action': CustomEvent<any>;
        'usa:change': CustomEvent<any>;
        'usa:complete': CustomEvent<any>;
        'usa:tick': CustomEvent<any>;
    };
    'usa-xp-bar': {
        'usa:levelup': CustomEvent<any>;
        'usa:xp': CustomEvent<any>;
    };
    'usa-zipper': {
        'usa:close': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
    'usa-zoom-lens': {
        'usa:zoom': CustomEvent<any>;
    };
    'usa-zoom-slider': {
        'usa:change': CustomEvent<any>;
        'usa:input': CustomEvent<any>;
    };
}
/** Every shipped `<usa-*>` tag. */
type WithMoNames<T> = T & {
    [K in keyof T as K extends `usa-${infer Name}` ? `mo-${Name}` : never]: T[K];
};
type UsaElementAttributeMap = WithMoNames<LegacyAttributes>;
type UsaElementEventMap = WithMoNames<LegacyEvents>;
type UsaElementTag = keyof UsaElementAttributeMap;

/**
 * motionary/angular — Angular integration (v3.8; 11.5: top-level entry `motionary/angular`, parity with the
 * React / Vue / Svelte / Solid entries). The old path `motionary/angular` is the same file and is
 * deprecated (removed in 13.0). Angular renders `<usa-*>` tags once the component (or NgModule) allows
 * custom elements with `CUSTOM_ELEMENTS_SCHEMA`; property binding `[checked]="on"` works as is. Events: 13.5.0 —
 * `(usa:change)="…"` does NOT compile in Angular 17+ (a colon in an event binding names a global target), so bind
 * `usa:*` events with a small `[usaOn]` directive over `bindUsa`. This entry is framework-free (no `@angular/*` import):
 *
 * ```ts
 * import { APP_INITIALIZER, CUSTOM_ELEMENTS_SCHEMA, Component, Directive, ElementRef, Input, inject } from '@angular/core';
 * import { bindUsa, provideUsa, usaDetail } from 'motionary/angular';
 *
 * // app.config.ts
 * providers: [provideUsa(APP_INITIALIZER, ['click', 'ui'])]
 *
 * @Directive({ selector: '[usaOn]', standalone: true })
 * export class UsaOn {
 *   private b = bindUsa(inject(ElementRef).nativeElement);
 *   @Input({ required: true }) set usaOn(on: Record<string, (e: CustomEvent) => void>) { this.b.update({ on }); }
 *   ngOnDestroy() { this.b.destroy(); }
 * }
 *
 * @Component({ standalone: true, imports: [UsaOn], schemas: [CUSTOM_ELEMENTS_SCHEMA],
 *   template: `<usa-switch [checked]="on" [usaOn]="{ change: onChange }"></usa-switch>` })
 * class App { on = false; onChange = (e: CustomEvent) => (this.on = usaDetail(e).checked); }
 * ```
 * Parity with the other wrappers: register (`defineUsa` · `usaInitializer` · `provideUsa`, like Vue's `UsaPlugin`),
 * tag list (`USA_TAGS`, like React), custom-element predicate (`isUsaElement`, like Vue), imperative binding
 * (`bindUsa`, like Svelte / Solid), event names (`usaEventName`) and event payloads (`usaDetail`).
 */

/** All `<usa-*>` tags shipped by the package (same list as `motionary/react`'s wrappers). */
declare const USA_TAGS: string[];
/** `true` for every `<usa-*>` tag — e.g. for a custom schema check or a template linter. */
declare const isUsaElement: (tag: string) => boolean;
/** `APP_INITIALIZER` factory: registers the elements in the browser (no-op during SSR). */
declare function usaInitializer(categories?: ComponentCategory[]): () => () => void;
/** A provider for `providers: [...]`: pass Angular's `APP_INITIALIZER` token (this entry never imports `@angular/core`). */
declare function provideUsa<T>(appInitializer: T, categories?: ComponentCategory[]): {
    provide: T;
    multi: true;
    useFactory: () => () => void;
};
/** Register the elements directly (e.g. in `main.ts` before `bootstrapApplication`). */
declare function defineUsa(categories?: ComponentCategory[]): void;
/** Read `event.detail` from a `usa:*` event in a `[usaOn]` handler: `onChange = (e: CustomEvent) => (this.on = usaDetail(e).checked)`. */
declare const usaDetail: <T = any>(e: Event) => T;

export { USA_TAGS, bindUsa, defineUsa, isUsaElement, provideUsa, usaDetail, usaEventName, usaInitializer };
export type { UsaBinding, UsaElementAttributeMap, UsaElementEventMap, UsaElementTag };
