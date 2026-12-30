type MotionSensitivity = 'full' | 'gentle' | 'minimal' | 'static';
type Cleanup = () => void;
/**
 * Members shared by every `<usa-*>` element. Attribute helpers, a cleanup
 * bag that is emptied on disconnect, and motion helpers that degrade to the
 * final state without WAAPI or under reduced motion.
 */
interface UsaElement extends HTMLElement {
    /** `true` while reduced motion applies to this element. */
    readonly reduced: boolean;
}

interface SearchResult {
    value: string;
    label: string;
    description?: string;
}
type SearchProvider = (query: string, context: {
    signal: AbortSignal;
}) => Promise<SearchResult[]> | SearchResult[];
interface UsaSearchFieldElement extends UsaElement {
    value: string;
    provider: SearchProvider | undefined;
    readonly input: HTMLInputElement | null;
    readonly results: SearchResult[];
    search(query?: string): void;
    clear(): void;
    cancel(): void;
    reset(): void;
}
/** Debounced native search with an application-supplied provider, abortable requests and stale-result protection. */
declare function defineSearchField(tag?: string): CustomElementConstructor | undefined;

interface UsaTextareaElement extends UsaElement {
    value: string;
    readonly input: HTMLTextAreaElement | null;
    focusInput(): void;
    reset(): void;
}
/** Native multiline entry with optional bounded auto-resize, a UTF-16 character counter and form reset. */
declare function defineTextarea(tag?: string): CustomElementConstructor | undefined;

interface UsaFormStepperElement extends UsaElement {
    step: number;
    readonly count: number;
    next(): boolean;
    back(): boolean;
    goTo(index: number): boolean;
    reset(): void;
    refresh(): void;
}
/** Validated steps around original light-DOM fields. Completion emits an event; the application owns submission. */
declare function defineFormStepper(tag?: string): CustomElementConstructor | undefined;

interface FormChoice {
    value: string;
    label: string;
    disabled?: boolean;
    group?: string;
}

interface FormIssue {
    target: string;
    message: string;
}
interface UsaValidationSummaryElement extends UsaElement {
    errors: FormIssue[];
    validate(): boolean;
    clear(): void;
}
/** Native validity summary or supplied errors; links focus real controls. No values are collected or emitted. */
declare function defineValidationSummary(tag?: string): CustomElementConstructor | undefined;

/** Styled native select: platform keyboard, optgroups, validation and real form submission. */
interface UsaSelectElement extends UsaElement {
    value: string;
    options: FormChoice[];
    reset(): void;
    readonly input: HTMLSelectElement | null;
}
declare function defineSelect(tag?: string): CustomElementConstructor | undefined;

interface UsaComboboxElement extends UsaElement {
    value: string;
    options: FormChoice[];
    show(): void;
    hide(): void;
    reset(): void;
}
declare function defineCombobox(tag?: string): CustomElementConstructor | undefined;

interface UsaMultiSelectElement extends UsaElement {
    values: string[];
    options: FormChoice[];
    reset(): void;
}
declare function defineMultiSelect(tag?: string): CustomElementConstructor | undefined;

/**
 * A light / dark switch drawn as an eclipse: a disc slides over the sun, the rays retract and a thin corona stays.
 * A native `<button role="switch">` handles pointer, Enter and Space. Attributes: `checked`, `label`, `disabled`.
 * Event `usa:change` ({ checked }). It reports the state only; the page decides what dark means.
 */
interface UsaEclipseToggleElement extends UsaElement {
    checked: boolean;
    toggle(force?: boolean): boolean;
}
declare function defineEclipseToggle(tag?: string): CustomElementConstructor | undefined;

/**
 * A hue picker drawn as an orbit: swatches sit on a ring, the picked one swells and the ring turns it to the top
 * (always the short way round) while the core fills with its colour. Native radio inputs carry the choice, so arrow
 * keys, Tab and screen readers work as usual.
 *
 * Attributes: `hue` (0–359, snapped to the nearest swatch, 210), `count` (swatches, 6–24, 12), `saturation` (0–100, 78),
 * `lightness` (0–100, 58), `label`, `disabled`. Properties `hue`, `color`. Event `usa:change` ({ hue, color }).
 */
interface UsaHueOrbitElement extends UsaElement {
    hue: number;
    readonly color: string;
}
declare function hueColor(hue: number, saturation: number, lightness: number): string;
declare function defineHueOrbit(tag?: string): CustomElementConstructor | undefined;

/**
 * A slider with detents: notch marks along the track, a thumb that follows on a spring, a tick that pops as the
 * value passes each notch, and a gentle snap onto a notch when released close to it. A native range input carries
 * the value, so it works with arrow / Page / Home / End keys and submits with a form.
 *
 * Attributes: `value`, `min` (0), `max` (100), `step` (1), `notches` (marks including both ends, 2–21, 5),
 * `snap` (snap reach as a share of the range, 0–0.2, 0.04; 0 turns snapping off), `unit`, `name`, `label`, `disabled`.
 * Events `usa:input` / `usa:change` ({ value }), `usa:detent` ({ value, index }) when a notch is crossed or reached.
 */
interface UsaNotchSliderElement extends UsaElement {
    value: number;
}
declare function defineNotchSlider(tag?: string): CustomElementConstructor | undefined;

/**
 * A vertical volume pill that bulges under the finger: press or drag anywhere on it to set the level, the pill swells
 * around the touch point and settles on a spring when released. A native range input (visually tucked away, still
 * focusable) carries the value for arrow / Page / Home / End keys and screen readers.
 *
 * Attributes: `value` (0–100, 60), `label`, `disabled`. Events `usa:input` / `usa:change` ({ value }).
 */
interface UsaBulgeVolumeElement extends UsaElement {
    value: number;
}
declare function defineBulgeVolume(tag?: string): CustomElementConstructor | undefined;

/**
 * A copy-to-clipboard button whose two squares redraw into a tick and whose label rolls to "Copied", then back.
 * The text comes from the `text` attribute, or from the element named by `for` (its value or text content).
 * A native button handles pointer and keyboard; the outcome is announced through a polite live region.
 *
 * Attributes: `text`, `for` (an element id), `label` (Copy), `done-label` (Copied), `fail-label` (Press Ctrl+C),
 * `duration` (ms the confirmation stays, 400–10000, 1600), `disabled`. Method `copy()` → Promise<boolean>.
 * Event `usa:copy` ({ ok, length }): only the success and the length leave the element, never the copied text.
 */
interface UsaCopyButtonElement extends UsaElement {
    copy(): Promise<boolean>;
}
declare function defineCopyButton(tag?: string): CustomElementConstructor | undefined;

/**
 * A loading indicator in which a highlight is handed from tile to tile around a small grid, each tile squashing a
 * little as it takes the baton. Pure CSS animation: it pauses while off screen and stands still under reduced motion.
 *
 * Attributes: `size` (2 or 3 tiles a side, 2), `duration` (ms for one lap, 600–6000, 1400), `label` (Loading),
 * `paused`. The label is announced once through `role="status"`.
 */
interface UsaTileRelayElement extends UsaElement {
    paused: boolean;
}
/** Clockwise order of the outer ring of an n×n grid (row-major indices). */
declare function relayOrder(n: number): number[];
declare function defineTileRelay(tag?: string): CustomElementConstructor | undefined;

/**
 * A soft, rubbery key: it sinks while held and wobbles back up past its rest height when let go. A native button
 * carries pointer, Enter and Space; a click from assistive tech still gets a short dip.
 *
 * Attributes: `label` (the key's text, A), `shape` (square | round | pill, square), `tone` (dark | light, dark),
 * `disabled`. Method `press()`. Event `usa:press` (no detail).
 */
interface UsaSquishKeyElement extends UsaElement {
    press(): void;
}
declare function defineSquishKey(tag?: string): CustomElementConstructor | undefined;

/**
 * Six dots chase each other round a small circle, each one shrinking as it trails the leader.
 *
 * Attributes: `label` (Loading, read once through `role="status"`), `duration` (ms for one lap, 300–8000, 1200),
 * `paused`. Pure CSS: it pauses while off screen and stands still under reduced motion.
 */
interface UsaSixDotOrbitElement extends UsaElement {
    paused: boolean;
}
declare function defineSixDotOrbit(tag?: string): CustomElementConstructor | undefined;

/**
 * Five upright bars stretch and settle from their centre line in a ripple, like a quiet equaliser.
 *
 * Attributes: `label` (Loading, read once through `role="status"`), `duration` (ms for one lap, 300–8000, 1000),
 * `paused`. Pure CSS: it pauses while off screen and stands still under reduced motion.
 */
interface UsaCenterBarsElement extends UsaElement {
    paused: boolean;
}
declare function defineCenterBars(tag?: string): CustomElementConstructor | undefined;

/**
 * A faint ring with a quarter arc that sweeps round it, easing in and out of each turn.
 *
 * Attributes: `label` (Loading, read once through `role="status"`), `duration` (ms for one lap, 300–8000, 900),
 * `paused`. Pure CSS: it pauses while off screen and stands still under reduced motion.
 */
interface UsaQuarterRingElement extends UsaElement {
    paused: boolean;
}
declare function defineQuarterRing(tag?: string): CustomElementConstructor | undefined;

/**
 * Three rings breathe out from a still centre dot, one after another, and fade as they widen.
 *
 * Attributes: `label` (Loading, read once through `role="status"`), `duration` (ms for one lap, 300–8000, 1800),
 * `paused`. Pure CSS: it pauses while off screen and stands still under reduced motion.
 */
interface UsaTriplePulseElement extends UsaElement {
    paused: boolean;
}
declare function defineTriplePulse(tag?: string): CustomElementConstructor | undefined;

/**
 * A soft disc that slowly swells and settles like a breath, with a halo that follows half a beat behind.
 *
 * Attributes: `label` (Loading, read once through `role="status"`), `duration` (ms for one lap, 300–8000, 4000),
 * `paused`. Pure CSS: it pauses while off screen and stands still under reduced motion.
 */
interface UsaBreathOrbElement extends UsaElement {
    paused: boolean;
}
declare function defineBreathOrb(tag?: string): CustomElementConstructor | undefined;

/**
 * Three dots hop in turn and squash a little as they land.
 *
 * Attributes: `label` (Loading, read once through `role="status"`), `duration` (ms for one lap, 300–8000, 1000),
 * `paused`. Pure CSS: it pauses while off screen and stands still under reduced motion.
 */
interface UsaThreeDotBounceElement extends UsaElement {
    paused: boolean;
}
declare function defineThreeDotBounce(tag?: string): CustomElementConstructor | undefined;

/**
 * A short stroke runs round an infinity sign without end.
 *
 * Attributes: `label` (Loading, read once through `role="status"`), `duration` (ms for one lap, 300–8000, 1600),
 * `paused`. Pure CSS: it pauses while off screen and stands still under reduced motion.
 */
interface UsaInfinityLoopElement extends UsaElement {
    paused: boolean;
}
declare function defineInfinityLoop(tag?: string): CustomElementConstructor | undefined;

/**
 * Placeholder text lines with a light band sweeping across them while content loads.
 *
 * Attributes: `label` (Loading, read once through `role="status"`), `duration` (ms for one lap, 300–8000, 1600),
 * `paused`. Pure CSS: it pauses while off screen and stands still under reduced motion.
 */
interface UsaSweepLinesElement extends UsaElement {
    paused: boolean;
}
declare function defineSweepLines(tag?: string): CustomElementConstructor | undefined;

/**
 * A Wi-Fi style signal indicator: a dot and three arcs. `level` lights 0–3 arcs; `searching` sweeps the arcs outward
 * in turn until a level is set. It is a picture with a text alternative (`role="img"`), not a control.
 *
 * Attributes: `level` (0–3, 3), `searching`, `label` (Signal). The text alternative reads "Signal: 2 of 3" or
 * "Signal: searching".
 */
interface UsaWifiSignalElement extends UsaElement {
    level: number;
}
declare function defineWifiSignal(tag?: string): CustomElementConstructor | undefined;

/** The pieces a reveal animates: words (spaces kept as their own pieces) or characters. */
declare function revealPieces(text: string, by: 'word' | 'char'): string[];
/**
 * A line of text that rises into place piece by piece, each piece clearing a soft blur, when it scrolls into view.
 * Screen readers get the whole text once; the pieces are hidden from them.
 *
 * Attributes: `text` (Moments), `by` (word | char, char), `stagger` (ms between pieces, 10–300, 45), `once`
 * (reveal the first time only; otherwise it hides again off screen). Method `replay()`.
 */
interface UsaTextRevealElement extends UsaElement {
    replay(): void;
}
declare function defineTextReveal(tag?: string): CustomElementConstructor | undefined;

/**
 * A round button that wobbles like jelly when pressed. A native button carries pointer, Enter and Space; the wobble is
 * skipped under reduced motion. Attributes: `label` (the accessible name, Add), `glyph` (the visible sign, +),
 * `disabled`. Method `press()`. Event `usa:press` (no detail).
 */
interface UsaJellyButtonElement extends UsaElement {
    press(): void;
}
declare function defineJellyButton(tag?: string): CustomElementConstructor | undefined;

/**
 * A pill button whose arrow hops in its direction when pressed, and whose body dips a little under the finger.
 * Attributes: `label` (Up), `direction` (up | down | left | right, up), `disabled`. Method `press()`.
 * Event `usa:press` (no detail).
 */
interface UsaBounceButtonElement extends UsaElement {
    press(): void;
}
declare function defineBounceButton(tag?: string): CustomElementConstructor | undefined;

/**
 * A favourite toggle: a star tile that celebrates with a "tada" when it is turned on. A native toggle button
 * (`aria-pressed`) carries pointer, Enter and Space. Attributes: `pressed`, `label` (Favourite), `disabled`.
 * Event `usa:change` ({ pressed }).
 */
interface UsaTadaButtonElement extends UsaElement {
    pressed: boolean;
    toggle(force?: boolean): boolean;
}
declare function defineTadaButton(tag?: string): CustomElementConstructor | undefined;

/**
 * A raised tile that sinks into a groove when turned on and rises back out when turned off; its mark turns with it.
 * A native toggle button (`aria-pressed`) carries pointer, Enter and Space. Attributes: `pressed`, `label` (Pin),
 * `disabled`. Event `usa:change` ({ pressed }).
 */
interface UsaGrooveToggleElement extends UsaElement {
    pressed: boolean;
    toggle(force?: boolean): boolean;
}
declare function defineGrooveToggle(tag?: string): CustomElementConstructor | undefined;

/** The text a badge shows: nothing at 0, the count, or `max+` past `max`. */
declare function badgeText(count: number, max: number): string;
/**
 * A bag button with a count badge and an add button beside it. Adding pops the badge and gives the bag a small nudge.
 * Both are native buttons; the bag's accessible name carries the count ("Cart, 2 items"), and a polite live region
 * announces each change. The element only counts: the page decides what adding means.
 *
 * Attributes: `count` (0–9999, 0), `max` (shown as `max+` beyond it, 1–999, 99), `label` (Cart), `add-label`
 * (Add to cart), `disabled`. Method `add(n = 1)`. Events `usa:add` ({ count }) and `usa:open` (no detail, the bag).
 */
interface UsaCartBadgeElement extends UsaElement {
    count: number;
    add(n?: number): number;
}
declare function defineCartBadge(tag?: string): CustomElementConstructor | undefined;

/** Split typed or pasted text into trimmed, non-empty chip values. */
declare function splitChips(text: string): string[];
/**
 * A tag field: type and press Enter or a comma to turn the text into a chip that pops in; Backspace in an empty field
 * takes the last chip back, and each chip has its own remove button. Duplicates are ignored. A native text input does
 * the typing; a polite live region announces each added or removed chip.
 *
 * Attributes: `value` (comma-separated chips), `label` (Tags), `placeholder` (Add tag), `max` (0 = no limit, 0–50),
 * `name` (submits one hidden input per chip with a form), `disabled`. Property `values`.
 * Event `usa:change` ({ values }).
 */
interface UsaChipInputElement extends UsaElement {
    values: string[];
}
declare function defineChipInput(tag?: string): CustomElementConstructor | undefined;

interface PlanOption {
    name: string;
    detail: string;
}
/** `"Basic|Free, Pro|$12 a month"` → [{ name: 'Basic', detail: 'Free' }, …]; at most 6 plans. */
declare function parsePlans(text: string): PlanOption[];
/**
 * A row of plan cards where a frame glides to the chosen card with a little overshoot and a tick pops in. The cards
 * are a native radio group in a fieldset, so arrow keys move the choice and a form gets the value.
 *
 * Attributes: `plans` (`Name|detail` pairs separated by commas; Basic|Free, Pro|$12, Team|$29), `value` (a plan's
 * name; the first by default), `label` (Plan), `name` (form field name), `disabled`.
 * Event `usa:change` ({ value, index }).
 */
interface UsaPlanPickerElement extends UsaElement {
    value: string;
}
declare function definePlanPicker(tag?: string): CustomElementConstructor | undefined;

declare const ALIGNMENTS: readonly ["left", "center", "right"];
type Alignment = typeof ALIGNMENTS[number];
/**
 * A three-way text alignment switch: a thumb slides under the chosen icon and a small preview of lines above it
 * re-aligns with a staggered spring. A native radio group carries the choice, so arrow keys move it.
 *
 * Attributes: `value` (left | center | right, left), `label` (Text alignment), `disabled`.
 * Event `usa:change` ({ value }).
 */
interface UsaAlignSwitchElement extends UsaElement {
    value: Alignment;
}
declare function defineAlignSwitch(tag?: string): CustomElementConstructor | undefined;

/**
 * A range slider whose value bubble rides the thumb on a spring: it lags, leans into fast drags and wobbles upright
 * when you stop. A row of ticks below dims the ones passed. A native range input carries the value for pointer, keys
 * and screen readers.
 *
 * Attributes: `value` (16), `min` (0), `max` (32), `step` (1), `ticks` (0–21, 9), `label` (Value), `unit`, `name`,
 * `disabled`. Events `usa:input` / `usa:change` ({ value }).
 */
interface UsaElasticSliderElement extends UsaElement {
    value: number;
}
declare function defineElasticSlider(tag?: string): CustomElementConstructor | undefined;

/** Keep the digits of `text`, at most `length` of them. */
declare function digitsOf(text: string, length: number): string[];
/**
 * A one-time code field: one box per digit that moves focus on as you type, takes a pasted code across the boxes,
 * and shakes and clears when the page calls `reject()`. `accept()` marks it as right. The code never leaves the element
 * in an event; the page reads `value` when `usa:complete` fires.
 *
 * Attributes: `length` (4–8, 4), `label` (Verification code), `disabled`. Property `value`. Methods `reject()`,
 * `accept()`, `clear()`. Events `usa:complete` ({ length }) when every box is filled.
 */
interface UsaCodeShakeElement extends UsaElement {
    readonly value: string;
    reject(): void;
    accept(): void;
    clear(): void;
}
declare function defineCodeShake(tag?: string): CustomElementConstructor | undefined;

declare const STRENGTH_WORDS: readonly ["Too short", "Weak", "Fair", "Good", "Strong"];
/**
 * A rough 0–4 strength score: length first, then the mix of lower case, upper case, digits and symbols, with a
 * penalty for one repeated character. A hint for people, not a security check.
 */
declare function passwordScore(text: string): number;
/**
 * A password field with a four-segment strength meter under it: segments fill with a spring as the score rises and
 * the word beside them changes (Weak, Fair, Good, Strong). A show / hide button reveals the text. The score is
 * announced politely; the password never leaves the element in an event.
 *
 * Attributes: `label` (Password), `name` (form field name), `placeholder`, `disabled`. Property `score`.
 * Event `usa:change` ({ score }) when the score changes.
 */
interface UsaStrengthMeterElement extends UsaElement {
    readonly score: number;
}
declare function defineStrengthMeter(tag?: string): CustomElementConstructor | undefined;

/**
 * A step indicator: dots on a line, with a filled bead that springs from dot to dot and stretches as it travels.
 * Back and next buttons move it; the current step is announced ("Step 2 of 4"). It shows progress only: the page
 * decides what each step holds.
 *
 * Attributes: `steps` (2–8, 4), `value` (current step, 1-based, 1), `label` (Progress), `disabled`. Methods `next()`,
 * `prev()`. Event `usa:change` ({ value }).
 */
interface UsaStepTrackElement extends UsaElement {
    value: number;
    next(): number;
    prev(): number;
}
declare function defineStepTrack(tag?: string): CustomElementConstructor | undefined;

/**
 * A single disclosure card whose body opens on a spring: it overshoots its height a little and settles, and the
 * chevron turns with it. The element's own children become the body. A native button with `aria-expanded` /
 * `aria-controls` toggles it; the closed body is `hidden`, so its content leaves the tab order.
 *
 * Attributes: `heading` (Details), `open`, `disabled`. Method `toggle(force?)`. Event `usa:toggle` ({ open }).
 */
interface UsaElasticAccordionElement extends UsaElement {
    open: boolean;
    toggle(force?: boolean): boolean;
}
declare function defineElasticAccordion(tag?: string): CustomElementConstructor | undefined;

/** Split `"A, B, C"` into trimmed, non-empty, unique option labels (at most 8; falls back to A, B, C). */
declare function parseOptions$1(text: string): string[];
/**
 * A row of round, soft keys where the picked one swells on a spring (it overshoots and settles) while the others
 * shrink back: the "A / B / C" selection indicator. A native radio group, so arrow keys move the pick and it joins
 * forms through `name`.
 *
 * Attributes: `options` ("A,B,C"), `value` (an option, default the first), `label` (Choice), `name`, `disabled`.
 * Event `usa:change` ({ value, index }).
 */
interface UsaSquishIndicatorElement extends UsaElement {
    value: string;
    readonly options: string[];
}
declare function defineSquishIndicator(tag?: string): CustomElementConstructor | undefined;

/**
 * A vertical navigation rail that collapses to icons. A pill glides to the current item with a small overshoot; the
 * rail's width springs between its two sizes. The element's own `<a>` / `<button>` children are the items: each may
 * carry `data-icon` (a short glyph or emoji shown when collapsed) and `aria-current="page"` for the current one.
 * Collapsed labels stay in the accessibility tree (visually hidden), so each item keeps its name.
 *
 * Attributes: `label` (Sidebar, the nav's accessible name), `collapsed`, `collapse-label` (Collapse sidebar), `expand-label` (Expand sidebar).
 * Method `toggle(force?)`. Events `usa:toggle` ({ collapsed }), `usa:select` ({ index, item }).
 */
interface UsaSidebarElement extends UsaElement {
    collapsed: boolean;
    toggle(force?: boolean): boolean;
}
declare function defineSidebar(tag?: string): CustomElementConstructor | undefined;

/**
 * An "On this page" table of contents that follows the reader: the link of the section in view gets
 * `aria-current="location"` and a marker slides to it. Without link children it builds the list from the headings
 * inside `target` (their text is copied as plain text; headings without an id are skipped). Clicking a link scrolls
 * smoothly (instantly under reduced motion), moves focus to the heading and updates the address hash.
 *
 * Attributes: `target` (CSS selector of the content; the document by default), `selector` (h2[id], h3[id]),
 * `label` (On this page), `offset` (px kept clear at the top, e.g. under a sticky header; 80).
 * Method `refresh()` (rebuild after the content changed). Event `usa:change` ({ id, index }).
 */
interface UsaScrollspyElement extends UsaElement {
    readonly current: string;
    refresh(): void;
}
declare function defineScrollspy(tag?: string): CustomElementConstructor | undefined;

type BillingPeriod = 'monthly' | 'yearly';
/**
 * A pricing table with a monthly / yearly switch. Switching rolls each price to its new value and the period suffix
 * crossfades; a featured plan is lifted with a badge. Each element child is one plan:
 * `<div data-name="Pro" data-monthly="12" data-yearly="120" data-featured data-badge="Popular" data-cta="Start Pro">`
 * — its own content (usually a feature list) becomes the plan's body. The switch is a native radio pair; each plan's
 * call to action is a native button.
 *
 * Attributes: `period` (monthly | yearly), `currency` ($), `label` (Billing period), `monthly-label` (Monthly),
 * `yearly-label` (Yearly), `yearly-note` (shown next to Yearly, e.g. "2 months free"), `locale`, `month-unit` (/mo), `year-unit` (/yr).
 * Events `usa:change` ({ period }), `usa:select` ({ plan, period, price }).
 */
interface UsaPricingElement extends UsaElement {
    period: BillingPeriod;
}
declare function definePricing(tag?: string): CustomElementConstructor | undefined;

/**
 * A slim bar for one or more announcements. With several element children it rolls from one message to the next
 * every `interval` ms; rolling pauses while the bar is hovered or focused, and a pause button stops it for good
 * (WCAG 2.2.2). The close button folds the bar away and the element becomes `hidden`. Nothing is stored: whether a
 * dismissed bar stays dismissed on the next visit is up to the page (listen for `usa:dismiss`).
 *
 * Attributes: `interval` (ms, 2500–20000; 5000), `dismissible` (adds a close button), `label`
 * (Announcements), `close-label` (Dismiss), `tone` (neutral | accent | warning).
 * Methods `dismiss()`, `next()`, `previous()`. Events `usa:change` ({ index }), `usa:dismiss`.
 */
interface UsaAnnouncementBarElement extends UsaElement {
    readonly index: number;
    dismiss(): void;
    next(): void;
    previous(): void;
}
declare function defineAnnouncementBar(tag?: string): CustomElementConstructor | undefined;

/**
 * A call-to-action bar that slides in once the reader has scrolled past the point where the page's own call to
 * action was (the `watch` element, or `offset` pixels), and slides away again when that comes back into view. While
 * hidden it is `inert`, so its buttons leave the tab order. Its own children are the bar's content.
 *
 * Attributes: `watch` (selector of the element whose leaving the top of the viewport shows the bar), `offset`
 * (px scrolled before showing when there is no `watch`; 320), `position` (bottom | top), `label` (Call to action),
 * `dismissible` (adds a close button; once closed it stays closed until the element is re-mounted), `close-label`.
 * Events `usa:show`, `usa:hide`, `usa:dismiss`.
 */
interface UsaStickyCtaElement extends UsaElement {
    readonly shown: boolean;
}
declare function defineStickyCta(tag?: string): CustomElementConstructor | undefined;

/**
 * A bento grid: tiles of different sizes that rise in one after another the first time the grid scrolls into view.
 * A soft light follows the pointer across the tile under it and the tile lifts a little. Each element child is a
 * tile; `data-span` (columns, 1–4) and `data-rows` (rows, 1–3) size it. The tiles keep their own content and
 * semantics; on narrow screens (under `collapse` px) every tile takes the full width.
 *
 * Attributes: `columns` (2–6; 4), `gap` (px; 12), `collapse` (px; 560), `stagger` (ms between tiles; 70).
 */
type UsaBentoElement = UsaElement;
declare function defineBento(tag?: string): CustomElementConstructor | undefined;

/** Line drawings for the built-in illustrations (24×24 grid, stroked). */
declare const EMPTY_ICONS: Record<string, string[]>;
/**
 * An "empty" placeholder that shows what to do next: a line illustration draws itself in when the block scrolls into
 * view and settles with a small bounce, then the heading, the description and the actions rise in turn. The
 * element's own children (buttons, links) become the actions. Motion is finite; the illustration is decorative.
 *
 * Attributes: `icon` (inbox | search | folder | cloud | bell | cart; inbox), `heading` (Nothing here yet),
 * `description`, `heading-level` (2–6; 3), `compact`.
 * Method `replay()`.
 */
interface UsaEmptyStateElement extends UsaElement {
    replay(): void;
}
declare function defineEmptyState(tag?: string): CustomElementConstructor | undefined;

/**
 * A zoomable lightbox for the images inside it. A thumbnail opens a native modal `<dialog>` and the picture grows
 * out of the thumbnail's place; previous / next buttons, arrow keys and a swipe move through the set; a double
 * click, the zoom button or `+` / `-` zoom to 2× and dragging then pans. Escape or the close button shrinks it back
 * and focus returns to the thumbnail. A thumbnail inside `<a href>` opens the linked image (only image addresses —
 * http(s), relative or data:image — are loaded; nothing is navigated); `data-full` on the `<img>` does the same.
 * A `<figcaption>` next to the image, or else its `alt`, becomes the caption.
 *
 * Attributes: `label` (Image viewer), `loop` (wrap around at the ends).
 * Methods `open(index)`, `close()`. Events `usa:open` ({ index }), `usa:change` ({ index }), `usa:close`.
 */
interface UsaLightboxElement extends UsaElement {
    readonly index: number;
    open(index?: number): void;
    close(): void;
}
declare function defineLightbox(tag?: string): CustomElementConstructor | undefined;

type SortDirection = 'ascending' | 'descending' | 'none';
/** A cell's sort key: its `data-value`, else its text; numbers (incl. 1,234.5 / 12% / $9) compare as numbers. */
declare function sortKey(cell: Element | undefined): string | number;
/** Compare two sort keys (numbers before text). */
declare function compareKeys(a: string | number, b: string | number): number;
/**
 * Progressive enhancement for the `<table>` inside it: header buttons sort by a column (`aria-sort` on the header,
 * numbers compared as numbers), an optional search box filters rows, and the rows glide to their new places
 * (FLIP) instead of jumping. A polite status line reads "12 of 40 rows". The table stays a real table; without
 * JavaScript it is simply unsorted. Columns marked `data-sort="false"` on their `<th>` are left alone.
 *
 * Attributes: `filterable` (adds the search box), `filter-label` (Filter rows), `placeholder` (Filter…),
 * `sort-column` (0-based), `sort-direction` (ascending | descending).
 * Methods `sort(column, direction?)`, `filter(query)`. Events `usa:sort` ({ column, direction }),
 * `usa:filter` ({ query, count }).
 */
interface UsaDataTableElement extends UsaElement {
    sort(column: number, direction?: SortDirection): void;
    filter(query: string): number;
}
declare function defineDataTable(tag?: string): CustomElementConstructor | undefined;

/**
 * A row of filter chips that rearranges a collection. Each chip is a toggle button (`aria-pressed`); "All" clears the
 * choice. The items of the `target` container that carry a `data-tags` list ("design motion") stay when they match a
 * chosen tag (any of them, or all of them with `match="all"`); the others fade out and the rest glide together
 * (FLIP). Hidden items get `hidden`, so they leave the tab order and the accessibility tree. A polite status line
 * reads "6 of 12 shown".
 *
 * Attributes: `options` (comma-separated tags; collected from the items when absent), `value` (comma-separated
 * chosen tags), `target` (selector of the container; the next sibling element by default), `multiple`,
 * `match` (any | all), `label` (Filter), `all-label` (All).
 * Event `usa:change` ({ value, count }).
 */
interface UsaFilterChipsElement extends UsaElement {
    value: string[];
}
declare function defineFilterChips(tag?: string): CustomElementConstructor | undefined;

/**
 * Pulsing points on a picture that open short notes. The first `<img>` (or `<picture>`) child is the picture; every
 * other element child with `data-x` / `data-y` (percent of the picture) is one note, with an optional `data-title`.
 * Each point is a native button with `aria-expanded`; its note pops out of the point and sits on whichever side has
 * room. One note is open at a time; Escape, a click outside or the point again closes it and focus stays on the
 * point. The points pulse a few times when the picture scrolls into view (continuously with `pulse="loop"`).
 *
 * Attributes: `pulse` (once | loop | off; once), `label` (Points of interest).
 * Methods `open(index)`, `close()`. Events `usa:open` ({ index }), `usa:close`.
 */
interface UsaHotspotsElement extends UsaElement {
    readonly index: number;
    open(index: number): void;
    close(): void;
}
declare function defineHotspots(tag?: string): CustomElementConstructor | undefined;

/** The resting pose of a card `offset` places from the active one: angle (deg), x (% of card width), y (px), scale. */
declare function fanPose(offset: number, spread: number): {
    angle: number;
    x: number;
    y: number;
    scale: number;
    z: number;
};
/**
 * Cards held like a hand of playing cards: the active card stands upright in front, the others fan out to both
 * sides. Previous / next buttons, the arrow keys, a swipe or a click on a side card bring a card forward, and every
 * card swings to its new place on a spring. Each element child is one card. The cards behind are `inert` and
 * `aria-hidden`, so only the front card's content is reachable; a polite status says "Card 2 of 5".
 *
 * Attributes: `index` (0-based; the middle card by default), `spread` (degrees between cards, 3–20; 9), `loop`,
 * `label` (Cards). Methods `next()`, `previous()`, `go(index)`. Event `usa:change` ({ index }).
 */
interface UsaFanCarouselElement extends UsaElement {
    index: number;
    next(): void;
    previous(): void;
    go(index: number): void;
}
declare function defineFanCarousel(tag?: string): CustomElementConstructor | undefined;

/**
 * A row of narrow panels where one is open wide: hovering, focusing or clicking another panel makes it grow while the
 * rest narrow, and its content slides in. Each element child is one panel; its `data-title` labels the panel's
 * toggle button (shown sideways while the panel is narrow) and `data-image` sets a cover picture. The toggle is a
 * native button with `aria-expanded`; closed panels' content is `hidden`. Under 640 px wide (`stack`) the panels
 * stack vertically.
 *
 * Attributes: `index` (open panel; 0), `trigger` (hover | click; hover), `stack` (px; 640), `label` (Panels).
 * Event `usa:change` ({ index }).
 */
interface UsaExpandCardsElement extends UsaElement {
    index: number;
}
declare function defineExpandCards(tag?: string): CustomElementConstructor | undefined;

/** A JSON path segment list as text: `$.items[2].name`. */
declare function jsonPath(parts: (string | number)[]): string;
/**
 * A collapsible JSON tree. Objects and arrays open and close with a height spring and show their size ("{3}",
 * "[12]") while closed; values are coloured by type. It is a WAI-ARIA tree: one tab stop, ↑ ↓ move, → opens / goes in,
 * ← closes / goes up, Home / End jump. All text is set as text, never as markup. The data comes from the `data`
 * property, the `json` attribute or a child `<script type="application/json">`; invalid JSON shows the parse error.
 *
 * Attributes: `json`, `expand-depth` (levels open at first; 1), `max-nodes` (rendering stops after this many; 2000),
 * `label` (JSON). Property `data`. Methods `expandAll()`, `collapseAll()`. Event `usa:toggle` ({ path, open }).
 */
interface UsaJsonViewerElement extends UsaElement {
    data: unknown;
    expandAll(): void;
    collapseAll(): void;
}
declare function defineJsonViewer(tag?: string): CustomElementConstructor | undefined;

type VelocityMode = 'skew' | 'stretch' | 'blur' | 'tilt';
/** Map a scroll speed (px per frame at 60 fps) to the effect amount, softly capped at ±1. */
declare function velocityAmount(pxPerFrame: number, strength?: number): number;
/**
 * Content that reacts to how fast the page scrolls: the faster the scroll, the more it skews, stretches, blurs or
 * tilts, and it eases back to rest when the scroll stops. Only while the element is on screen; nothing moves under
 * reduced motion. The element's own children are the content.
 *
 * Attributes: `mode` (skew | stretch | blur | tilt; skew), `strength` (0.1–3; 1), `max` (the largest skew / tilt in
 * degrees, 1–30; 10).
 */
interface UsaScrollVelocityElement extends UsaElement {
    readonly amount: number;
}
declare function defineScrollVelocity(tag?: string): CustomElementConstructor | undefined;

/** The track's x offset (px, ≤ 0) for a section `progress` (0–1) through, given the overflow width. */
declare function trackOffset(progress: number, overflow: number): number;
/**
 * A section that turns vertical scrolling into sideways movement: while it passes, its panels slide left across a
 * pinned frame, and a thin bar shows how far along you are. The section is as tall as the sideways distance needs.
 * Each element child is one panel. When a panel's link or button gets keyboard focus, the page scrolls so that panel
 * is in view. Under reduced motion, without `position: sticky`, or below `min-width` px wide, it falls back to a
 * plain horizontal scroller with snap points.
 *
 * Attributes: `panel-width` (CSS width of a panel; 80vw), `gap` (px; 24), `progress` (show the bar; on unless
 * "false"), `min-width` (px; 640), `label` (Gallery).
 * Event `usa:change` ({ index }).
 */
interface UsaHorizontalScrollElement extends UsaElement {
    readonly index: number;
}
declare function defineHorizontalScroll(tag?: string): CustomElementConstructor | undefined;

/**
 * An area where moving the pointer leaves a trail of pictures: every `distance` px a picture pops up under the
 * pointer, tilted a little, and shrinks away after `life` ms. The pictures come from the element's `<img>` children
 * (in turn); its other children are the area's real content and stay on top. The trail is decorative
 * (`aria-hidden`); it does nothing for touch scrolling or under reduced motion.
 *
 * Attributes: `distance` (px between pictures, 20–400; 90), `life` (ms, 200–3000; 900), `max` (pictures at once,
 * 1–30; 10), `size` (picture width in px, 40–480; 160).
 */
type UsaImageTrailElement = UsaElement;
declare function defineImageTrail(tag?: string): CustomElementConstructor | undefined;

/**
 * An editorial list where hovering a row shows its picture floating beside the pointer: the picture follows on a
 * spring, leans with the pointer's speed and crossfades between rows. Keyboard focus on a row shows the picture next
 * to that row. Each element child is one row (usually a link); its `data-image` is the picture. The picture is
 * decorative (`aria-hidden`); the rows keep their own semantics. Under reduced motion the picture appears in place
 * without following.
 *
 * Attributes: `size` (picture width in px, 80–480; 240), `tilt` (max lean in degrees, 0–20; 8), `label` (List).
 * Event `usa:change` ({ index }) when the shown row changes (-1 when none).
 */
interface UsaHoverRevealListElement extends UsaElement {
    readonly index: number;
}
declare function defineHoverRevealList(tag?: string): CustomElementConstructor | undefined;

/**
 * A liquid-glass surface: the backdrop is blurred, brightened and — where the browser can filter a backdrop through
 * SVG — bent at the edges like thick glass. A specular highlight follows the pointer, the rim catches light, and a
 * press squashes the pane a little before it springs back. The element's own children sit on the glass. Without
 * backdrop filters it falls back to a frosted tint; under reduced motion the highlight stays put.
 *
 * Attributes: `strength` (refraction, 0–100; 40), `blur` (px, 0–40; 14), `tint` (CSS colour; a faint white),
 * `radius` (px; 24), `pressable` (the squash on press). 18.4: the pane breathes in volume (0.6 %) with the page while it is on screen.
 */
type UsaLiquidGlassElement = UsaElement;
declare function defineLiquidGlass(tag?: string): CustomElementConstructor | undefined;

/** Keep only path-data characters (commands, numbers, separators); anything else makes the path empty. */
declare function cleanPathData(d: string): string;
/**
 * Moves things along an SVG path. The path comes from the `path` attribute (path data in a 0–100 box) or from the
 * first `<path>` of an `<svg>` child. The element's other children ride the path, spaced along it; with `rotate`
 * they turn to face the way they travel, and with `trace` the path draws itself behind the leader.
 * `trigger="scroll"` ties the progress to the element's passage through the viewport, `view` plays once when it
 * scrolls into view, `loop` plays continuously (while on screen; a pause button is added), and `hover` plays while
 * the pointer is over it. Under reduced motion the riders rest at the end.
 *
 * Attributes: `path`, `trigger` (scroll | view | loop | hover; view), `duration` (ms; 2400), `rotate`, `trace`,
 * `spacing` (gap between riders as a fraction of the path, 0–0.5; 0.08), `show-path` (draw the full path faintly).
 * Property `progress` (0–1). Event `usa:done` (view mode, when it reaches the end).
 */
interface UsaPathMotionElement extends UsaElement {
    progress: number;
}
declare function definePathMotion(tag?: string): CustomElementConstructor | undefined;

type CutStyle = 'slice' | 'shred' | 'split' | 'tear';
/** The clip-path polygons of `count` strips (horizontal for slice, vertical for shred), in percent. */
declare function stripClips(style: CutStyle, count: number): string[];
/**
 * A cut transition for any content: copies of it are cut into strips (`slice` horizontal, `shred` vertical), two
 * halves (`split`) or two torn halves (`tear`) that fly in from alternating sides and meet, then the real content
 * takes their place. `play('out')` cuts it apart again and leaves it hidden. The copies are `aria-hidden`, `inert`
 * and stripped of ids; while they move, the real content is only made transparent, so it keeps its place in the
 * layout and in the accessibility tree. Plays
 * when it scrolls into view unless `trigger="manual"`. Reduced motion fades instead.
 *
 * Attributes: `cut` (slice | shred | split | tear; slice), `pieces` (strips for slice / shred, 2–24; 6),
 * `duration` (ms; 900), `trigger` (view | manual; view).
 * Method `play(direction?: 'in' | 'out')` (a promise). Event `usa:done` ({ direction }).
 */
interface UsaCutRevealElement extends UsaElement {
    play(direction?: 'in' | 'out'): Promise<void>;
}
declare function defineCutReveal(tag?: string): CustomElementConstructor | undefined;

/** The suggestions that contain `query` (case-insensitive), the ones that start with it first, at most `max`. */
declare function matchSuggestions(items: string[], query: string, max?: number): string[];
/**
 * A search button that widens into a search field. The field is a native `input type="search"` inside a form with
 * `role="search"`; pressing the shortcut key (`/` by default) anywhere outside another field opens and focuses it, and
 * Escape empties and then closes it. Suggestions come from `suggestions` (comma list) or child `<option>` elements and
 * follow the ARIA combobox pattern (arrow keys, Enter, Escape). Submitting emits `usa:search`.
 *
 * Attributes: `label` (Search), `placeholder`, `suggestions`, `shortcut` (/; "none" turns it off), `expanded`,
 * `width` (CSS width when open; 320px), `name` (q).
 * Events `usa:search` ({ query }), `usa:toggle` ({ expanded }).
 */
interface UsaSearchBarElement extends UsaElement {
    expanded: boolean;
    readonly value: string;
}
declare function defineSearchBar(tag?: string): CustomElementConstructor | undefined;

/** A plain, permissive email check: something@something.tld, no spaces, at most 254 characters. */
declare function isEmail(text: string): boolean;
/**
 * A newsletter sign-up: an email field and a button in one pill. A bad address shakes the field and says why; a good
 * one emits `usa:subscribe` with the address. The element never sends anything itself: if no listener calls
 * `preventDefault()` it shows the thank-you state at once; a listener that does can call `done()` or `error(message)`
 * when its own request finishes (the button shows a spinner meanwhile). The button then shrinks to a drawn tick.
 * Messages go to a polite live region. Any element children are kept above the form as its intro.
 *
 * Attributes: `label` (Email address), `placeholder` (you@example.com), `button-label` (Subscribe),
 * `success` (Thanks! Check your inbox.), `invalid` (Enter a valid email address).
 * Events `usa:subscribe` ({ email }, cancelable), `usa:done`, `usa:error` ({ message }).
 */
interface UsaSubscribeElement extends UsaElement {
    readonly state: 'idle' | 'sending' | 'done' | 'error';
    done(): void;
    error(message?: string): void;
    reset(): void;
}
declare function defineSubscribe(tag?: string): CustomElementConstructor | undefined;

/** A progress value (0–100) as a whole-number percentage label. */
declare function percentLabel(p: number): string;
/**
 * A download button that fills with progress and ends on a drawn tick. Pressing it emits `usa:start`; the page then sets
 * `progress` (0–100) as its download moves on, and at 100 the button turns into "done" and emits `usa:done`. For a demo
 * or a known wait, `duration` (ms) fills it by itself. The button is a native `button` with `aria-busy` while running; a
 * live region reads the percentage in tens. Pressing again when done starts over unless `once` is set.
 *
 * Attributes: `label` (Download), `done-label` (Downloaded), `progress` (0–100), `duration` (ms; 0 = driven by the page),
 * `once`.
 * Events `usa:start`, `usa:done`.
 */
interface UsaDownloadButtonElement extends UsaElement {
    progress: number;
    readonly state: 'idle' | 'busy' | 'done';
    reset(): void;
}
declare function defineDownloadButton(tag?: string): CustomElementConstructor | undefined;

/** How far (0–1) a block whose top is at `top` and height `height` has risen into a viewport `vh` tall. */
declare function riseProgress(top: number, height: number, vh: number): number;
/**
 * A footer that is uncovered rather than scrolled in: as it rises into view its content slides up from beneath the page
 * above, grows to full size and loses a soft shadow, like a drawer under the last section. The children stay in normal
 * flow inside a `footer` (or `role="contentinfo"` is left to the page when `landmark="false"`), so links and focus order
 * are untouched. Under reduced motion it is a plain footer.
 *
 * Attributes: `shift` (percent of its height the content starts below; 0–100; 50), `landmark` (on unless "false").
 * Event `usa:reveal` once it is fully in view.
 */
interface UsaRevealFooterElement extends UsaElement {
    readonly progress: number;
}
declare function defineRevealFooter(tag?: string): CustomElementConstructor | undefined;

declare const DIVIDER_SHAPES: readonly ["wave", "curve", "tilt", "arrow", "zigzag", "steps"];
type DividerShape = (typeof DIVIDER_SHAPES)[number];
/**
 * SVG path data for a divider `w` × `h` (the filled part is at the top, the edge runs along the bottom). `phase`
 * (radians) moves the wave crests; `amp` (0–1) scales the edge's depth.
 */
declare function dividerPath(shape: string, w?: number, h?: number, phase?: number, amp?: number): string;
/**
 * A section divider drawn in SVG: wave, curve, tilt, arrow, zigzag or steps, in the text color (or `color`). Put it
 * between two sections; `position="bottom"` turns it upside down for the foot of a section, `flip` mirrors it. The
 * wave can have up to three layers that drift slowly (`animate`); they stop off screen and stand still under reduced
 * motion. Decorative only: `aria-hidden`.
 *
 * Attributes: `shape` (wave), `height` (px; 80), `position` (top | bottom), `flip`, `color`, `layers` (1–3; 1),
 * `animate`.
 */
interface UsaShapeDividerElement extends UsaElement {
}
declare function defineShapeDivider(tag?: string): CustomElementConstructor | undefined;

declare const CUE_KINDS: readonly ["mouse", "chevron", "line"];
/**
 * A "scroll down" hint for the bottom of a hero: a mouse with a rolling wheel, a pair of blinking chevrons or a line
 * with a falling dash. It is a real button: pressing it scrolls to `target` (or one screen down). It fades away once
 * the page has scrolled past `hide-after` px and comes back near the top. The looping hint stops under reduced motion.
 *
 * Attributes: `kind` (mouse | chevron | line; mouse), `label` (Scroll down), `target` (selector), `hide-after` (px; 40),
 * `text` (visible caption; none).
 * Events `usa:hide`, `usa:show`.
 */
interface UsaScrollCueElement extends UsaElement {
    readonly away: boolean;
}
declare function defineScrollCue(tag?: string): CustomElementConstructor | undefined;

/** The rows to render: [start, end) and the pixel offset of `start`, for a scroll position and a fixed row height. */
declare function virtualWindow(scrollTop: number, viewport: number, rowHeight: number, count: number, overscan?: number): {
    start: number;
    end: number;
    offset: number;
};
/**
 * A scrolling list that only puts the rows on screen into the page, so tens of thousands of items stay fast. Items come
 * from the `items` property (strings, or objects shown through `render`), from a child `script type="application/json"`
 * holding an array, or from the child `li` elements. Rows have one fixed height. The list is a focusable region with
 * `role="list"`; each row says where it sits (`aria-setsize`, `aria-posinset`), and arrow keys, Page Up / Down, Home and
 * End scroll it. Rows that scroll in fade up slightly unless motion is reduced.
 *
 * Attributes: `row-height` (px; 40), `height` (CSS height; 320px), `overscan` (rows; 4), `label` (List).
 * Event `usa:range` ({ start, end }) when the rendered rows change.
 */
interface UsaVirtualListElement extends UsaElement {
    items: unknown[];
    render?: (item: unknown, index: number) => string | Node;
    scrollToIndex(index: number): void;
}
declare function defineVirtualList(tag?: string): CustomElementConstructor | undefined;

/**
 * Loads more as the reader reaches the end. When the bottom of the content comes within `root-margin` of the screen,
 * the element emits `usa:load` with the next page number and shows a spinner; the page appends the new items (to the
 * element, or to its first child list) and calls `done()`, or `end()` when there is nothing more. New items rise in one
 * after another. A real "Load more" button sits under the list for keyboards, for browsers without
 * IntersectionObserver and for `auto="false"`; a polite live region says when items were added and when the list ends.
 *
 * Attributes: `root-margin` (200px), `auto` (on unless "false"), `label` (Loading more), `button-label` (Load more),
 * `end-label` (You have reached the end), `stagger` (ms between new items; 40).
 * Events `usa:load` ({ page }), `usa:end`.
 */
interface UsaInfiniteScrollElement extends UsaElement {
    readonly page: number;
    readonly loading: boolean;
    done(): void;
    end(): void;
    reset(): void;
}
declare function defineInfiniteScroll(tag?: string): CustomElementConstructor | undefined;

/** Where to put a menu `w` × `h` opened at (x, y) so it stays `pad` px inside a `vw` × `vh` viewport (flips at edges). */
declare function placeMenu(x: number, y: number, w: number, h: number, vw: number, vh: number, pad?: number): {
    left: number;
    top: number;
    originX: 'left' | 'right';
    originY: 'top' | 'bottom';
};
/**
 * A right-click menu for an area. The element's `menu` child (or the child marked `data-menu`) holds the items as
 * buttons or links (an `hr` separates groups, `aria-disabled="true"` disables one); the other children are the area.
 * Right-click, a long press on touch, the Menu key or Shift+F10 opens it at the pointer (or at the area's corner), it
 * grows from that corner and stays inside the window. It follows the ARIA menu pattern: arrow keys, Home / End, first
 * letter, Enter, Escape and Tab close it and focus returns to the area. Holding Shift while right-clicking keeps the
 * browser's own menu.
 *
 * Attributes: `label` (Actions), `long-press` (ms; 500; 0 turns it off).
 * Events `usa:open` ({ x, y }), `usa:select` ({ index, label }), `usa:close`.
 */
interface UsaContextMenuElement extends UsaElement {
    readonly open: boolean;
    show(x?: number, y?: number): void;
    close(): void;
}
declare function defineContextMenu(tag?: string): CustomElementConstructor | undefined;

/** A split position (percent) kept between `min` and `max` (themselves kept within 0–100), rounded to 0.1. */
declare function clampSplit(pct: number, min?: number, max?: number): number;
/**
 * Two panes with a handle between them. Drag the handle (mouse, pen or touch) or focus it and use the arrow keys
 * (Shift for bigger steps), Home / End for the limits and Enter to fold the first pane to its minimum and back. Double
 * click springs back to where it started. The handle is a `role="separator"` with `aria-valuenow`, labelled and tied to
 * the first pane. The first two element children are the panes.
 *
 * Attributes: `orientation` (horizontal | vertical; horizontal = side by side), `position` (percent of the first pane;
 * 50), `min` (10), `max` (90), `step` (5), `height` (CSS height; 320px), `label` (Resize panes).
 * Event `usa:change` ({ position }) when a drag or key press ends.
 */
interface UsaSplitPaneElement extends UsaElement {
    position: number;
}
declare function defineSplitPane(tag?: string): CustomElementConstructor | undefined;

/** A window position kept inside a desktop `W` × `H` so at least its title bar (`grip` px) stays reachable. */
declare function clampWindow(x: number, y: number, w: number, W: number, H: number, grip?: number): {
    x: number;
    y: number;
};
/**
 * A little desktop of overlapping windows. Each element child becomes a window titled by its `data-title` (and sized by
 * `data-width`); drag a window by its title bar, click it to bring it to the front, close it with its × button and open
 * it again from the dock at the bottom. Windows open with a short pop and close back toward their dock button. By
 * keyboard: the title bar is a focusable handle; arrow keys move the window (Shift for 40 px), Escape closes it; the dock
 * buttons are toggle buttons (`aria-pressed` = the window in front).
 *
 * Attributes: `height` (CSS height; 420px), `label` (Desktop), `close-label` (Close).
 * Events `usa:focus` ({ index }), `usa:close` ({ index }), `usa:open` ({ index }), `usa:move` ({ index, x, y }).
 */
interface UsaDesktopWindowsElement extends UsaElement {
    readonly active: number;
    open(index: number): void;
    close(index: number): void;
}
declare function defineDesktopWindows(tag?: string): CustomElementConstructor | undefined;

/**
 * The pose of a card `offset` places behind the front card (0 = front, negative = already passed) in a stack that shows
 * `visible` cards: lift (px, negative = up), scale, opacity and stacking order.
 */
declare function stackPose(offset: number, visible?: number): {
    y: number;
    scale: number;
    opacity: number;
    z: number;
};
/**
 * A stack of cards with the current one in front and the next few peeking out behind, smaller. Next sends the front card
 * off to the side and the next one steps forward; previous brings it back. Swipe or drag the front card sideways, use the
 * buttons, or the arrow keys on the stack. Cards behind the front are `inert`; a counter and a polite live region say
 * which card is showing.
 *
 * Attributes: `index` (0), `visible` (1–5 cards behind; 3), `loop`, `label` (Cards), `prev-label` (Previous),
 * `next-label` (Next).
 * Event `usa:change` ({ index }).
 */
interface UsaStackSliderElement extends UsaElement {
    index: number;
    next(): void;
    prev(): void;
}
declare function defineStackSlider(tag?: string): CustomElementConstructor | undefined;

/** The transform that makes a box at `to` look like it sits at `from` (FLIP "invert" step). */
declare function invertRect(from: {
    left: number;
    top: number;
    width: number;
    height: number;
}, to: {
    left: number;
    top: number;
    width: number;
    height: number;
}): string;
/**
 * A card that grows into its detail view. The first element child is the card (wrapped in a real button); the child
 * marked `data-detail` is what opens. Pressing the card opens a native modal `<dialog>` whose panel morphs out of the
 * card's own box (one shared-element FLIP) while the backdrop fades in; closing, Escape or a click on the backdrop
 * shrinks it back into the card and returns focus. Under reduced motion it simply opens and closes.
 *
 * Attributes: `label` (accessible name of the card button; the card's text otherwise), `close-label` (Close).
 * Events `usa:open`, `usa:close`.
 */
interface UsaMorphCardElement extends UsaElement {
    readonly open: boolean;
    show(): void;
    close(): void;
}
declare function defineMorphCard(tag?: string): CustomElementConstructor | undefined;

/** Scale, corner radius (px) and caption opacity at scroll `progress` (0–1), growing from `from` to full size by 0.7. */
declare function zoomAt(progress: number, from?: number, radius?: number): {
    scale: number;
    radius: number;
    caption: number;
};
/**
 * A picture or video that starts as a small rounded card and grows to fill the screen as you scroll through the section,
 * then lets a caption rise over it. The first element child is the media; any further children form the caption. The
 * section is pinned with `position: sticky` for `length` of scrolling. Under reduced motion, below `min-width` px wide or
 * without sticky support it is the media at full width with the caption under it.
 *
 * Attributes: `from` (starting scale; 0.05–1; 0.45), `radius` (starting corner radius px; 28), `length` (CSS length of
 * the scroll; 250vh), `min-width` (px; 640), `label`.
 * Event `usa:progress` ({ progress }) at 0, 0.25, 0.5, 0.75 and 1.
 */
interface UsaScrollZoomElement extends UsaElement {
    readonly progress: number;
}
declare function defineScrollZoom(tag?: string): CustomElementConstructor | undefined;

/** Element rectangles keyed by element, for a FLIP step. */
declare function measure(els: Iterable<Element>): Map<Element, DOMRect>;
/**
 * FLIP: after the DOM has changed, animate each element from where it was (`before`) to where it is now.
 * Elements that were not measured before fade and scale in. Returns the started animations.
 */
declare function flip(before: Map<Element, DOMRect>, els: Iterable<Element>, duration?: number): Animation[];
/**
 * Tween a number from `from` to `to` over `ms`, calling `update` each frame (reduced motion: one call with `to`).
 * Returns a cancel function.
 */
declare function tween(from: number, to: number, ms: number, update: (v: number, done: boolean) => void, el?: Element): () => void;
/** An image address that is safe to load: http(s), data:image, or a relative / root-relative path; otherwise ''. */
declare function safeImageUrl(u: string): string;
/** A CSS color the browser accepts, or ''. Without `CSS.supports` only plain words, hex, rgb/hsl/oklch() pass. */
declare function cleanColor(value: string): string;

/** Index of the section whose box spans the line `line` px from the viewport top (the last one above it otherwise). */
declare function sectionAt(tops: number[], line: number): number;
/**
 * Background (and text) color that changes as you scroll from one section to the next. Each element child is a
 * section with `data-bg` and optionally `data-fg`; when a section crosses the `line` (a fraction of the screen height),
 * the element (or the `target`, e.g. `body`) eases to its colors. Colors are checked with `CSS.supports`. Under reduced
 * motion the colors still change, without the fade. Pick pairs with enough contrast; the element does not check it.
 *
 * Attributes: `target` (selector; the element itself), `line` (0–1; 0.5).
 * Event `usa:change` ({ index, color }).
 */
interface UsaScrollBgElement extends UsaElement {
    readonly index: number;
}
declare function defineScrollBg(tag?: string): CustomElementConstructor | undefined;

/**
 * Where item `i` of `n` sits in the tunnel at scroll `progress` (0–1): depth `z` (px, negative = far away), sideways
 * offsets (alternating left / right, up / down) and opacity (fades in from the far end, out as it passes the viewer).
 */
declare function tunnelPose(progress: number, i: number, n: number, depth?: number): {
    x: number;
    y: number;
    z: number;
    opacity: number;
};
/**
 * A scroll-driven tunnel of pictures: as you scroll through the section, each image flies out of the distance toward
 * you, alternating left and right, and fades as it passes. Each element child (an `img`, a `figure`, a link…) is one
 * image. The section is pinned for `length` of scrolling (per image). Under reduced motion, below `min-width` px or
 * without sticky / 3D support it is a plain grid of the same children.
 *
 * Attributes: `depth` (px; 1600), `length` (scroll per image, vh; 70), `size` (CSS width of an image),
 * `min-width` (px; 640), `label` (Gallery).
 * Event `usa:change` ({ index }) as the nearest image changes.
 */
interface UsaImageTunnelElement extends UsaElement {
    readonly index: number;
}
declare function defineImageTunnel(tag?: string): CustomElementConstructor | undefined;

/** The item facing the viewer when the ring is turned `rotation` degrees (items `360 / n` apart, item 0 at 0°). */
declare function frontIndex(rotation: number, n: number): number;
/** The ring radius (px) that keeps `n` items of width `w` with a `gap` between them around the circle. */
declare function ringRadius(n: number, w: number, gap?: number): number;
/**
 * Pictures on a slowly turning 3D ring. Drag (or swipe) to spin it, and it coasts to a stop on the nearest picture;
 * the arrow keys turn it one picture at a time; the picture in front is the focusable one and pressing it emits
 * `usa:select`. Each element child is one picture and is wrapped in a button. The idle turn stops while the pointer or
 * focus is on the ring, off screen and under reduced motion, and a pause button stops it for good.
 *
 * Attributes: `speed` (degrees per second; 6; 0 = still), `tilt` (degrees; -8), `item-width` (px; 180),
 * `height` (CSS height; 420px), `label` (Gallery), `pause-label` (Pause), `play-label` (Play).
 * Events `usa:change` ({ index }), `usa:select` ({ index }).
 */
interface UsaOrbitGalleryElement extends UsaElement {
    index: number;
}
declare function defineOrbitGallery(tag?: string): CustomElementConstructor | undefined;

/** The line's sag (px below the ends) at `t` (0–1 along it) for a parabola with `sag` at the middle. */
declare function sagAt(t: number, sag: number): number;
/** One step of a damped spring: returns the new [angle, velocity] after `dt` seconds. */
declare function swingStep(angle: number, velocity: number, dt: number, stiffness?: number, damping?: number): [number, number];
/**
 * Photos (or cards) pegged to a sagging line. Moving the pointer across them gives each a push that makes it swing on
 * its peg and settle; pulling one down with the pointer stretches the line a little. Keyboard focus inside a card gives
 * it a small swing too, so the effect is never pointer-only. Each element child hangs from its own peg at the height of
 * the curve. The swinging stops off screen and does not happen under reduced motion.
 *
 * Attributes: `sag` (px; 24), `item-width` (CSS width; 160px), `strength` (push per px/ms; 1), `label`.
 * Event `usa:swing` ({ index }) when a card is pushed.
 */
interface UsaClotheslineElement extends UsaElement {
    swing(index: number, amount?: number): void;
}
declare function defineClothesline(tag?: string): CustomElementConstructor | undefined;

/**
 * Path data for a `w` × `h` box with corner radius `r` whose four edges bow outward at their middles by
 * `top`, `right`, `bottom` and `left` px (negative pulls them in).
 */
declare function elasticPath(w: number, h: number, r: number, bow: {
    top: number;
    right: number;
    bottom: number;
    left: number;
}): string;
/**
 * A frame made of rubber: when the pointer comes near an edge from outside or inside, that edge bows toward it, and it
 * snaps back with a wobble when the pointer moves away. Keyboard focus inside gives the frame a small pulse. The frame is
 * drawn as an SVG path behind the children, in `--fill` / `--stroke` (or `fill` / `stroke`). Under reduced motion it
 * is a still rounded box.
 *
 * Attributes: `stretch` (px; 22), `reach` (px from an edge that pulls it; 70), `radius` (px; 18), `fill`, `stroke`,
 * `stroke-width` (px; 2).
 */
interface UsaElasticFrameElement extends UsaElement {
}
declare function defineElasticFrame(tag?: string): CustomElementConstructor | undefined;

/**
 * A card whose border carries a travelling beam of light: a short bright arc that runs around the edge, fading from one
 * color into another, with an optional soft glow under it. Built from a masked conic gradient and a registered custom
 * property, so it costs no script per frame; it pauses off screen. Browsers without `@property` show a still gradient
 * border, and so does reduced motion.
 *
 * Attributes: `duration` (seconds per lap; 1–60; 6), `colors` (two comma-separated colors), `length` (degrees of the
 * beam; 20–300; 70), `width` (border px; 1–8; 2), `radius` (px; 18), `glow`, `reverse`.
 */
interface UsaBorderBeamElement extends UsaElement {
}
declare function defineBorderBeam(tag?: string): CustomElementConstructor | undefined;

/**
 * Feature tabs that play themselves: the active tab fills a progress bar and, when it is full, the next tab opens.
 * Each child is a panel; its `data-tab` names the tab (or its first heading, or "1", "2", …). The tabs follow the ARIA
 * tab pattern with roving focus (arrow keys, Home, End). Autoplay waits while the pointer or focus is inside, while the
 * element is off screen and after the pause button is pressed; it is off under reduced motion, where panels switch at
 * once. The bar is a CSS animation, so no script runs per frame.
 *
 * Attributes: `index` (0), `interval` (ms per tab; 5000; 0 = no autoplay), `label` (Features), `pause-label` (Pause),
 * `play-label` (Play).
 * Event `usa:change` ({ index }).
 */
interface UsaProgressTabsElement extends UsaElement {
    index: number;
    readonly playing: boolean;
    select(index: number): void;
}
declare function defineProgressTabs(tag?: string): CustomElementConstructor | undefined;

/**
 * Code blocks behind tabs (npm / pnpm / yarn, JS / TS, …) with a sliding underline and a copy button. Each child is a
 * block (usually a `pre`); its `data-tab` names the tab. Elements with the same `group` switch together. The copy
 * button copies the visible block's text and turns into a drawn tick for a moment; the events never carry the code.
 *
 * Attributes: `index` (0), `group` (none), `label` (Code), `copy-label` (Copy), `copied-label` (Copied).
 * Events `usa:change` ({ index, label }), `usa:copy` ({ index }).
 */
interface UsaCodeTabsElement extends UsaElement {
    index: number;
    copy(): Promise<boolean>;
}
declare function defineCodeTabs(tag?: string): CustomElementConstructor | undefined;

/**
 * "Was this helpful?" under an article: two thumb buttons. The chosen thumb pops on a spring and the row turns into a
 * thank-you line. With `ask-why`, a "No" opens a short text box first (and its Send button) before saying thanks. Nothing
 * is sent anywhere: the page reads `usa:vote` / `usa:feedback` and stores the answer itself.
 *
 * Attributes: `question` (Was this helpful?), `yes-label` (Yes), `no-label` (No), `thanks` (Thanks for the feedback!),
 * `ask-why`, `why-label` (What was missing?), `send-label` (Send).
 * Events `usa:vote` ({ vote }), `usa:feedback` ({ vote, text }).
 */
interface UsaHelpfulVoteElement extends UsaElement {
    readonly vote: '' | 'yes' | 'no';
    reset(): void;
}
declare function defineHelpfulVote(tag?: string): CustomElementConstructor | undefined;

declare const SHARE_TARGETS: readonly ["copy", "x", "linkedin", "facebook", "email"];
type ShareTarget = (typeof SHARE_TARGETS)[number];
/** The address that shares `url` (and `title`) on `target`; `''` for copy or an unknown target or a non-http(s) url. */
declare function shareUrl(target: string, url: string, title?: string): string;
/**
 * A share button. Pressing it fans out a row of targets on a spring (copy link, X, LinkedIn, Facebook, email); the
 * targets are ordinary links that open the network's own share page, and "Copy link" copies the address and draws a
 * tick. With `native`, devices that have the Web Share sheet use it instead. Esc or a click outside folds the row back.
 *
 * Attributes: `url` (this page), `share-title` (the document title), `targets` (copy, x, linkedin, email), `label` (Share),
 * `copied-label` (Link copied), `native`.
 * Events `usa:open`, `usa:close`, `usa:share` ({ target }).
 */
interface UsaShareButtonElement extends UsaElement {
    readonly open: boolean;
    toggle(force?: boolean): void;
}
declare function defineShareButton(tag?: string): CustomElementConstructor | undefined;

/**
 * Text that edits in place. The text is shown inside a button with a small pencil; pressing it (or Enter / F2 on it)
 * swaps in a text field of the same width, already selected. Enter or leaving the field saves and the saved text flashes
 * once; Escape puts the old text back. Empty text is refused unless `allow-empty` is set.
 *
 * Attributes: `value` (the child text), `label` (Edit), `placeholder`, `maxlength` (200), `allow-empty`.
 * Events `usa:edit`, `usa:change` ({ value, previous }), `usa:cancel`.
 */
interface UsaInlineEditElement extends UsaElement {
    value: string;
    edit(): void;
}
declare function defineInlineEdit(tag?: string): CustomElementConstructor | undefined;

/** The font size (px) for a tag of `weight` (1–10) between `min` and `max` px, on a gentle square-root curve. */
declare function tagSize(weight: number, min?: number, max?: number): number;
/**
 * A word cloud from the children (links, buttons or plain spans). Each child's `data-weight` (1–10) sets its size;
 * heavier tags are drawn bolder. The tags rise in one after another when the cloud first scrolls into view and then bob
 * very slightly, each on its own beat; hovering or focusing one lifts it and dims the rest. The children stay where they
 * are in the reading order. Under reduced motion they are simply shown.
 *
 * Attributes: `min-size` (px; 14), `max-size` (px; 40), `still` (no bobbing), `label` (Tags).
 */
interface UsaTagCloudElement extends UsaElement {
}
declare function defineTagCloud(tag?: string): CustomElementConstructor | undefined;

/** The level (0–4) of `value` on a scale up to `max`: 0 only for zero, then four equal bands. */
declare function heatLevel(value: number, max: number): number;
/**
 * An activity calendar: one small square per day, seven to a column, shaded in five steps from empty to busiest (like a
 * contribution graph). The squares fade in on a diagonal sweep when the calendar first scrolls into view. It is an ARIA
 * grid with one tab stop: arrow keys move day by day and week by week, Home / End go to the ends of a week, and each cell
 * reads "<date or day number>: <value> <unit>". Hover or focus shows the same text in a tooltip; Enter or a click emits
 * `usa:select`. Set the numbers with `values` (or the `data` property); `start` (YYYY-MM-DD) dates the first square.
 *
 * Attributes: `values` (comma-separated numbers), `start` (date of the first value), `label` (Activity), `unit`
 * (contributions), `colors` (five comma-separated colors, empty → busiest).
 * Event `usa:select` ({ index, value }).
 */
interface UsaHeatmapElement extends UsaElement {
    data: number[];
}
declare function defineHeatmap(tag?: string): CustomElementConstructor | undefined;

/** Where each slice starts and how long it is, as fractions of the ring (a 0.5% gap between slices when more than one). */
declare function donutArcs(values: readonly number[]): {
    start: number;
    length: number;
}[];
/**
 * A donut chart whose slices draw in one after another when it scrolls into view, with the total counting up in the
 * middle. Hovering or focusing a slice (or its legend entry) lifts it out and shows its value and share in the middle.
 * The legend is a list of real buttons, so the chart works by keyboard and is read as text; the SVG is decorative.
 *
 * Attributes: `values` (comma-separated numbers), `labels` (comma-separated), `colors` (comma-separated), `label` (Chart),
 * `unit` (none), `thickness` (ring width as a share of the radius; 0.1–0.9; 0.38), `center-label` (Total).
 * Event `usa:select` ({ index, value }).
 */
interface UsaDonutChartElement extends UsaElement {
    data: number[];
}
declare function defineDonutChart(tag?: string): CustomElementConstructor | undefined;

/** The index a dragged item should take: how many of the other items' middles lie above the pointer `y`. */
declare function dropIndex$1(y: number, middles: readonly number[]): number;
/**
 * A list you reorder by dragging. Each item (the `li`s of a child `ul` / `ol`, or the direct children) gets a grip
 * button; drag it and the other items glide out of the way. By keyboard: focus a grip, press Space or Enter to pick the
 * item up, the arrow keys to move it, Space or Enter to drop it, Escape to put it back. Every step is read out in a polite
 * live region. The items themselves are moved in the DOM, so a form inside keeps its order.
 *
 * Attributes: `label` (Reorder), `grab-label` (Move), `picked` ({item} picked up), `moved` ({item}, position {n} of
 * {total}), `dropped` ({item} dropped).
 * Event `usa:sort` ({ from, to }).
 */
interface UsaSortableListElement extends UsaElement {
    readonly order: number[];
}
declare function defineSortableList(tag?: string): CustomElementConstructor | undefined;

/**
 * The background position (px) that shows the point (`x`, `y`) of a `w` × `h` image, magnified `zoom` times, in the
 * middle of a round lens `size` px wide.
 */
declare function lensOffset(x: number, y: number, w: number, h: number, zoom: number, size: number): {
    x: number;
    y: number;
};
/**
 * A magnifying lens for a product photo. Move the pointer over the image (or press and drag on a touch screen) and a
 * round lens follows it, showing that spot enlarged. By keyboard: focus the image, then the arrow keys move the lens
 * (Shift for bigger steps), + and − change the zoom, Escape hides it. The lens uses the image's own `currentSrc`, so a
 * responsive image is magnified at the size the browser chose. It scales in on a spring, or just appears under reduced
 * motion.
 *
 * Attributes: `zoom` (1.5–6; 2.5), `size` (lens diameter px; 80–400; 170), `label` (Zoom).
 * Events `usa:zoom` ({ zoom }).
 */
interface UsaZoomLensElement extends UsaElement {
    zoom: number;
}
declare function defineZoomLens(tag?: string): CustomElementConstructor | undefined;

/** Total and average of star counts given from the top star down (`[five, four, three, two, one]`). */
declare function ratingSummary(counts: readonly number[]): {
    total: number;
    average: number;
};
/**
 * A review summary: the average score counts up beside a row of stars that fill to it, and one bar per star level grows
 * to its share, top to bottom, when the block scrolls into view. Each bar is a button (for "show only 4-star reviews"),
 * reading for example "4 stars: 120 reviews, 31%".
 *
 * Attributes: `values` (counts from the top star down; 5 numbers for a 5-star scale), `label` (Ratings), `reviews-label`
 * (reviews), `stars-label` (stars).
 * Event `usa:select` ({ stars }).
 */
interface UsaRatingBarsElement extends UsaElement {
    readonly average: number;
}
declare function defineRatingBars(tag?: string): CustomElementConstructor | undefined;

/** Dash offset of a progress ring of radius `r` with `done` of `total` filled. */
declare function ringDash(done: number, total: number, r?: number): {
    length: number;
    offset: number;
};
/**
 * An onboarding checklist. Each child becomes one task with a real checkbox (a child that already holds a checkbox keeps
 * it). Ticking a task draws a line through it and moves a progress ring in the header on; when every task is ticked the
 * ring pops, the heading changes to `done-label` and `usa:complete` fires. Unticking works too. The count is read out
 * politely.
 *
 * Attributes: `label` (Getting started), `done-label` (All done!).
 * Events `usa:change` ({ index, checked, done, total }), `usa:complete`.
 */
interface UsaChecklistElement extends UsaElement {
    readonly done: number;
}
declare function defineChecklist(tag?: string): CustomElementConstructor | undefined;

/** Start position (% of the box), delay (s), duration (s) and tail length (px) of meteor `i`, the same on every load. */
declare function meteorAt(i: number): {
    left: number;
    top: number;
    delay: number;
    duration: number;
    tail: number;
};
/**
 * A panel with shooting stars streaking across behind its content. Each meteor is a CSS-animated streak with a glowing
 * head and a fading tail; the layout is the same on every load. The streaks stop while the panel is off screen, and are
 * not drawn at all under reduced motion. The children sit on top and keep their reading order.
 *
 * Attributes: `count` (1–60; 18), `angle` (degrees; 215), `color` (#fff), `speed` (0.25–4; 1).
 */
interface UsaMeteorsElement extends UsaElement {
}
declare function defineMeteors(tag?: string): CustomElementConstructor | undefined;

/** An SVG path from (x1, y1) to (x2, y2) that bows sideways by `curve` (a share of the distance; 0 = straight). */
declare function beamPath(x1: number, y1: number, x2: number, y2: number, curve?: number): string;
/**
 * Animated beams between parts of a diagram: a faint line joins each pair of named children and a bright pulse of light
 * travels along it, again and again — for "your app → our API → the services" pictures. Name the children with
 * `data-node` and list the joins in `links` as `from>to` pairs. The lines are redrawn when the layout changes. They are
 * decorative (`aria-hidden`); the children stay as written. The pulses stop off screen and under reduced motion, where
 * the lines stay.
 *
 * Attributes: `links` (comma-separated `from>to` pairs), `curve` (−1–1; 0.2), `colors` (two comma-separated colors),
 * `duration` (seconds per pulse; 0.5–20; 3).
 */
interface UsaConnectBeamElement extends UsaElement {
    redraw(): void;
}
declare function defineConnectBeam(tag?: string): CustomElementConstructor | undefined;

/**
 * A synthwave floor: a grid of glowing lines laid in perspective that rolls toward the viewer and fades into the
 * horizon, with an optional striped sun. Pure CSS (a tilted plane with a moving gradient), so no script runs per frame;
 * it pauses off screen and holds still under reduced motion. The children sit on top.
 *
 * Attributes: `angle` (tilt in degrees; 30–85; 65), `cell` (grid size px; 20–200; 60), `color` (line color), `speed`
 * (0.25–4; 1), `sun`.
 */
interface UsaRetroGridElement extends UsaElement {
}
declare function defineRetroGrid(tag?: string): CustomElementConstructor | undefined;

/** The starting angle (degrees) of item `i` of `n` on one ring; rings after the first are offset by half a step. */
declare function orbitAngle(i: number, n: number, ring?: number): number;
/**
 * Icons orbiting a centre on concentric rings, like an integrations diagram. The first child marked `data-center` (or
 * the first child) sits in the middle; the others go on ring 1, 2 or 3 (`data-ring`, otherwise spread over the rings)
 * and travel around it while staying upright, inner rings faster, alternate rings the other way. Hover or focus inside
 * pauses the motion so an item can be read or clicked; it also stops off screen and holds still under reduced motion.
 *
 * Attributes: `radius` (px between rings; 40–200; 72), `duration` (seconds per lap of the inner ring; 4–120; 24),
 * `label` (none).
 */
interface UsaOrbitRingsElement extends UsaElement {
}
declare function defineOrbitRings(tag?: string): CustomElementConstructor | undefined;

/**
 * Hover text where every letter rolls out of view and a copy rolls in behind it, one after another — for links,
 * buttons and menu items. It works on its first child element (a link or button) or on its own text. Only plain text is
 * split; the visible letters are hidden from assistive technology and the whole word is kept for it in one piece, so
 * the link still reads "Pricing". Keyboard focus plays it too. Under reduced motion the text simply stays.
 *
 * Attributes: `stagger` (ms between letters; 0–120; 24), `direction` (up | down; up).
 */
interface UsaLetterSwapElement extends UsaElement {
}
declare function defineLetterSwap(tag?: string): CustomElementConstructor | undefined;

/**
 * How strongly a dot `dist` px from a ripple's centre is lit `t` ms after it started: a ring of `width` px that travels
 * at `speed` px/ms and fades out as it grows. 0–1.
 */
declare function rippleAt(dist: number, t: number, speed?: number, width?: number, life?: number): number;
/**
 * A field of dots behind the content that ripples like water: click or tap anywhere on it and a ring of light spreads out
 * from that point, lifting the dots it passes. With `auto` (ms) a ripple starts from a random spot now and then while it
 * is on screen. Drawn on a canvas only while a ripple is running; it holds still off screen and under reduced motion. The
 * background is decorative; Enter or Space on the focused field starts a ripple from the middle.
 *
 * Attributes: `gap` (px between dots; 8–60; 20), `dot` (dot radius px; 0.5–6; 1.5), `color` (dot color), `accent`
 * (ripple color), `auto` (ms; 0 = off), `label` (Ripple field).
 * Event `usa:ripple` ({ x, y }).
 */
interface UsaRippleGridElement extends UsaElement {
    ripple(x?: number, y?: number): void;
}
declare function defineRippleGrid(tag?: string): CustomElementConstructor | undefined;

/**
 * A guided product tour. Each child with `data-step` is one step: its `data-target` (a CSS selector) names the part of
 * the page to point at, `data-title` its heading and its content the text. A child button with `data-start` starts the
 * tour (so does `start()` or the `open` attribute). The page dims except for a soft cut-out around the target, and a
 * card with Back / Next / Done and Skip sits next to it, scrolling the target into view first. The card is a labelled
 * non-modal dialog that takes focus; Escape ends the tour and focus goes back to where it was.
 *
 * Attributes: `open`, `label` (Tour), `next-label` (Next), `back-label` (Back), `done-label` (Done), `skip-label` (Skip),
 * `count-label` ("{n} of {total}"), `padding` (cut-out padding in px; 8).
 * Events `usa:step` ({ index }), `usa:end` ({ completed }).
 */
interface UsaTourElement extends UsaElement {
    readonly index: number;
    start(index?: number): void;
    next(): void;
    back(): void;
    end(): void;
}
declare function defineTour(tag?: string): CustomElementConstructor | undefined;

/**
 * A signature pad. Draw with a mouse, pen or finger: strokes are smoothed into curves and get thinner when drawn fast,
 * like ink (pen pressure is used when the device reports it). Undo takes back the last stroke and Clear empties the
 * pad. People who cannot draw can type their name instead; it is set in a handwriting style. With `name` the
 * signature is also put into a hidden form field as a PNG data URL, so a surrounding form submits it.
 *
 * Attributes: `label` (Signature), `color` (ink; #111827), `width` (base stroke in px; 2.5), `name`, `clear-label`
 * (Clear), `undo-label` (Undo), `type-label` (Or type your name), `placeholder` (Sign here).
 * Event `usa:change` ({ empty, strokes, typed }). Methods `clear()`, `undo()`, `toDataURL()`; property `empty`.
 */
interface UsaSignaturePadElement extends UsaElement {
    readonly empty: boolean;
    clear(): void;
    undo(): void;
    toDataURL(type?: string): string;
}
declare function defineSignaturePad(tag?: string): CustomElementConstructor | undefined;

/**
 * Drum-style wheels like a phone's time picker, built from the native `select` children (one wheel per select). Each
 * wheel scrolls and snaps to a row, the rows lean back in 3D the further they are from the centre, and the select
 * underneath is kept in sync, so forms and `change` listeners keep working. Each wheel is a `spinbutton`: arrow keys,
 * Page Up / Down, Home and End move it, and its value is read out. Clicking a row picks it.
 *
 * Attributes: `label` (Picker), `rows` (visible rows, odd, 3–9; 5).
 * Event `usa:change` ({ index, values }) where `index` is the wheel that moved and `values` the selected values.
 */
interface UsaWheelPickerElement extends UsaElement {
    readonly values: string[];
}
declare function defineWheelPicker(tag?: string): CustomElementConstructor | undefined;

/**
 * @-mentions for a text field. Wraps the child `textarea` or `input` (one is created when there is none). Typing the
 * trigger character opens a list of matching people under the field that pops in; arrow keys move through it, Enter or
 * Tab inserts the name, Escape closes it, and clicking a name works too. The field is a combobox, so screen readers
 * hear the active suggestion. Names come from `people` (comma-separated).
 *
 * Attributes: `people`, `trigger` (@), `max` (suggestions shown; 6), `label` (Message), `empty-label` (No matches).
 * Event `usa:mention` ({ name }).
 */
interface UsaMentionInputElement extends UsaElement {
    people: string[];
    readonly mentions: string[];
}
declare function defineMentionInput(tag?: string): CustomElementConstructor | undefined;

type EmojiEntry = {
    emoji: string;
    name: string;
    group: string;
};
/** Every built-in emoji with its keywords and group. */
declare const EMOJI: EmojiEntry[];
/** Emoji whose keywords contain every word of `query` (case-insensitive); all of them for an empty query. */
declare function filterEmoji(query: string, set?: readonly EmojiEntry[]): EmojiEntry[];
/**
 * An emoji panel: a search field, one tab per group, a "recent" row (kept in local storage when it is available) and a
 * grid of buttons that you walk with the arrow keys. Picking an emoji pops it and, with `for`, inserts it at the caret
 * of that input or textarea.
 *
 * Attributes: `for` (selector of a field to type into), `label` (Emoji), `search-label` (Search emoji),
 * `recent-label` (Recent), `empty-label` (No emoji found), `columns` (6–12; 8), `remember` (local storage key; off when
 * absent).
 * Event `usa:pick` ({ emoji, name }).
 */
interface UsaEmojiPickerElement extends UsaElement {
}
declare function defineEmojiPicker(tag?: string): CustomElementConstructor | undefined;

/** "3 replies" style text: `{n}` in `label` is replaced by the count; a separate singular form is used for 1. */
declare function replyCount(n: number, one?: string, many?: string): string;
/**
 * A threaded discussion built from nested `article` children: each has `data-author`, optional `data-time` and
 * `data-likes`, its text, and its replies as nested `article`s. Every comment gets an avatar with the author's initial,
 * a thread line, a like button that counts (and pops), a Reply button that opens a small form, and, when it has
 * replies, a toggle that folds them away with the count. Posted replies slide in under the comment and fire an event;
 * nothing is sent anywhere. The articles stay where they are, so the content reads the same without JavaScript.
 *
 * Attributes: `label` (Comments), `you` (author name for new replies; You), `reply-label` (Reply), `like-label` (Like),
 * `send-label` (Post), `hide-label` ("Hide replies"), `show-label` ("{n} replies"), `show-one-label` ("1 reply"),
 * `placeholder` (Write a reply…).
 * Events `usa:like` ({ index, liked, likes }), `usa:reply` ({ index, text }), `usa:toggle` ({ index, open }).
 */
interface UsaCommentThreadElement extends UsaElement {
}
declare function defineCommentThread(tag?: string): CustomElementConstructor | undefined;

/**
 * 17.13 helpers shared by the studio widgets (tour, wheel-picker, mention-input, diff-viewer, the charts, split-flap, …).
 * Pure functions with no DOM access, so they are easy to test. Original implementations; see docs/studio-17-13.md.
 */
/** Clamp `n` to [min, max]; a non-finite `n` becomes `min`. */
declare const clampTo: (n: number, min: number, max: number) => number;
/**
 * Where a tour card of size `card` goes next to the `target` rectangle inside a `view` of the given size: below the
 * target when it fits, otherwise above, otherwise whichever side has more room. The card is kept `margin` px inside
 * the view horizontally and centred on the target where possible.
 */
declare function tourPlace(target: {
    top: number;
    left: number;
    width: number;
    height: number;
}, card: {
    width: number;
    height: number;
}, view: {
    width: number;
    height: number;
}, gap?: number, margin?: number): {
    top: number;
    left: number;
    side: 'below' | 'above';
};
/** The wheel row under the centre line for a scroll offset: rounded, clamped to the `n` rows. */
declare function wheelIndex(scrollTop: number, rowHeight: number, n: number): number;
/** How far a wheel row leans back, in degrees, when it is `offset` rows from the centre (±80° at most). */
declare const wheelTilt: (offset: number) => number;
/**
 * The mention being typed just before `caret`: the `trigger` character at the start of the text or after a space,
 * followed by up to 30 non-space characters. Returns its start index and the query, or `null`.
 */
declare function mentionQuery(text: string, caret: number, trigger?: string): {
    start: number;
    query: string;
} | null;
/** Names that start with the query first, then names that contain it; case-insensitive; at most `max`. */
declare function matchNames(names: readonly string[], query: string, max?: number): string[];
type DiffLine = {
    type: 'same' | 'add' | 'del';
    text: string;
    a?: number;
    b?: number;
};
/**
 * A line diff of `before` → `after` from their longest common subsequence. Removed lines come before the lines that
 * replace them. `a` / `b` are 1-based line numbers in the old / new text. Inputs over 2000 lines each are cut there.
 */
declare function diffLines(before: string, after: string): DiffLine[];
/** The part of `a` and `b` that differs, as [start, endA, endB] after the shared prefix and suffix. */
declare function changedSpan(a: string, b: string): [number, number, number];
/** Round tick values covering [min, max], about `count` of them (1, 2, 2.5 or 5 × a power of ten apart). */
declare function niceTicks(min: number, max: number, count?: number): number[];
/**
 * An SVG path through `values` spread over `width` × `height` (y up), scaled to [min, max]. With `smooth` the line is a
 * monotone cubic curve (no overshoot between points); otherwise straight segments. Non-finite values are skipped.
 */
declare function linePath(values: readonly number[], width: number, height: number, min: number, max: number, smooth?: boolean): string;
/** Each funnel stage's width as a share of the first, and its conversion from the previous stage and from the first. */
declare function funnelRows(values: readonly number[]): {
    share: number;
    step: number;
    overall: number;
}[];
/**
 * Squarified treemap: rectangles for `values` (largest first is best) filling `width` × `height`, in input order.
 * Zero or negative values get an empty rectangle.
 */
declare function squarify(values: readonly number[], width: number, height: number): {
    x: number;
    y: number;
    w: number;
    h: number;
}[];
/** Whole days since 1970-01-01 for a `YYYY-MM-DD` date (UTC), or NaN. */
declare function dayNumber(text: string): number;
/** A bar's left edge and width as percentages of the [min, max] day range (end day included). */
declare function ganttSpan(start: number, end: number, min: number, max: number): {
    left: number;
    width: number;
};
/**
 * Which category fills each of `cells` waffle cells, by largest remainder so the counts add up exactly.
 * Cells after the categories (when the values sum to less than `total`) get -1.
 */
declare function waffleCells(values: readonly number[], total?: number, cells?: number): number[];
/** How many flaps a split-flap character turns through to get from `from` to `to` in `charset` (always forward). */
declare function flapSteps(from: string, to: string, charset: string): number;
/** A stable shuffle of 0…n-1 for `seed` (Fisher–Yates over a small hash; no Math.random). */
declare function shuffleOrder(n: number, seed?: number): number[];
/** Pointer pull on a letter: 1 at the pointer, falling smoothly to 0 at `radius` px away. */
declare function pressureAt(distance: number, radius: number): number;
/** The angle (degrees, 0 = right, clockwise) from (x, y) toward (px, py). */
declare const angleTo: (x: number, y: number, px: number, py: number) => number;
/** Width of a signature stroke for a pointer speed (px per ms): faster is thinner, within 0.45×–1.6× of `base`. */
declare const strokeWidth: (speed: number, base?: number) => number;

/**
 * A code diff from two child `pre` elements, `data-before` and `data-after`. Lines are compared, then shown unified
 * (one column with − and + lines) or split (old and new side by side); a toggle switches between them. Changed lines
 * cascade in, and inside a pair of changed lines the characters that differ are marked. A header gives the file name
 * and the +added / −removed counts. The table is real text with line numbers that screen readers can step through.
 *
 * Attributes: `mode` (unified, split; unified), `file`, `label` (Diff), `unified-label` (Unified), `split-label` (Split),
 * `added-label` (added), `removed-label` (removed).
 * Event `usa:mode` ({ mode }).
 */
interface UsaDiffViewerElement extends UsaElement {
    readonly lines: DiffLine[];
}
declare function defineDiffViewer(tag?: string): CustomElementConstructor | undefined;

/** Series from a `values` attribute: series separated by `|`, numbers by commas or spaces; at most 6 × 200. */
declare function parseSeries$1(text: string): number[][];
/**
 * A line chart that draws itself in when it scrolls into view, with a soft area fill under each line and round y-axis
 * ticks. Hover anywhere on the plot (or focus it and use the arrow keys) to move a crosshair from point to point; a
 * tooltip lists every series at that point. Legend entries are toggle buttons that hide and show a series. A hidden
 * table carries the same numbers for screen readers.
 *
 * Attributes: `values` ("1,4,3 | 2,2,5"), `labels` (x labels, comma-separated), `series` (series names), `colors`,
 * `label` (Chart), `unit`, `smooth` (on unless "false"), `area` (on unless "false"), `height` (px; 220).
 * Events `usa:point` ({ index }), `usa:toggle` ({ series, visible }).
 */
interface UsaLineChartElement extends UsaElement {
    data: number[][];
}
declare function defineLineChart(tag?: string): CustomElementConstructor | undefined;

/**
 * A conversion funnel. Each stage is a centred bar as wide as its share of the first stage; the bars grow out from the
 * middle one after another when the funnel scrolls into view, the numbers count up, and between stages a small badge
 * shows how many made it to the next step. Every stage is a button that reports a pick, and the whole funnel is an
 * ordered list, so it reads in order as text.
 *
 * Attributes: `values` (comma-separated), `labels` (comma-separated), `colors`, `label` (Funnel), `unit`,
 * `conversion-label` ("{p} continue").
 * Event `usa:select` ({ index, value, step, overall }).
 */
interface UsaFunnelChartElement extends UsaElement {
}
declare function defineFunnelChart(tag?: string): CustomElementConstructor | undefined;

/**
 * A squarified treemap: each value becomes a tile whose area matches its share, laid out to keep tiles close to
 * square. Tiles scale in from their own centres, biggest first, when the map scrolls into view, and label themselves
 * when there is room. Every tile is a button in one tab stop (arrow keys move between them in reading order) with its
 * name, value and share, and a pick is reported.
 *
 * Attributes: `values`, `labels`, `colors`, `label` (Treemap), `unit`, `ratio` (width / height; 1.8).
 * Event `usa:select` ({ index, value, share }).
 */
interface UsaTreemapElement extends UsaElement {
}
declare function defineTreemap(tag?: string): CustomElementConstructor | undefined;

/**
 * A small Gantt timeline from list items: each `li` is a task with `data-start` and `data-end` (YYYY-MM-DD), optional
 * `data-progress` (0–100), `data-color` and `data-after` (the 1-based number of a task it follows, drawn as a link).
 * Bars grow from their start date one after another, a progress fill runs inside them, week lines sit behind, and a
 * "today" marker shows where the schedule stands. Each task row reads its name, dates and progress as text.
 *
 * Attributes: `today` (YYYY-MM-DD; none), `label` (Timeline), `today-label` (Today), `done-label` (done).
 * Event `usa:select` ({ index }).
 */
interface UsaGanttElement extends UsaElement {
}
declare function defineGantt(tag?: string): CustomElementConstructor | undefined;

/**
 * A waffle chart: a 10 × 10 grid where every square is one percent, coloured by category. The squares pop in along a
 * diagonal wave when the chart scrolls into view. Hovering or focusing a legend entry lifts that category's squares and
 * dims the rest. The legend is a list of buttons with each share in words, so the grid itself is decorative.
 *
 * Attributes: `values`, `labels`, `colors`, `label` (Chart), `total` (what a full grid stands for; 100 or the sum),
 * `shape` (square, round; square).
 * Event `usa:select` ({ index, value, cells }).
 */
interface UsaWaffleChartElement extends UsaElement {
}
declare function defineWaffleChart(tag?: string): CustomElementConstructor | undefined;

/**
 * A split-flap display, like an old departures board. Each character sits on a flap that folds down through the
 * alphabet until it reaches its letter, one column slightly after the other. Set `value` to change the text, or give
 * `words` to cycle through a list. Screen readers get the plain text through a polite live region, once per change.
 * Under reduced motion the letters change without flipping.
 *
 * Attributes: `value` (the child text), `words` (comma-separated; cycles), `interval` (ms between words; 3000),
 * `length` (columns; the longest text), `charset` (letters to flip through; A–Z, 0–9 and :.-/), `speed` (ms per flap; 60).
 * Event `usa:change` ({ value }).
 */
interface UsaSplitFlapElement extends UsaElement {
    value: string;
}
declare function defineSplitFlap(tag?: string): CustomElementConstructor | undefined;

/** The share (0–1) of fully transparent pixels in RGBA `data`, sampling every `step`-th pixel. */
declare function clearedShare(data: ArrayLike<number>, step?: number): number;
/**
 * A scratch-off card. Its content sits under a foil that you rub away with a mouse, pen or finger; sparkles trail the
 * scratch, and once enough is gone the rest of the foil fades and falls away. A Reveal button (shown to keyboard and
 * screen reader users, and to everyone if drawing is not possible) uncovers it in one go. The content is always in the
 * page for assistive technology; the foil is decorative.
 *
 * Attributes: `color` (foil; silver), `label` (Scratch to reveal), `reveal-label` (Reveal), `threshold` (share that
 * finishes it; 0.5), `brush` (px; 22).
 * Event `usa:reveal` ({ by }) — "scratch" or "button".
 */
interface UsaScratchCardElement extends UsaElement {
    readonly revealed: boolean;
    reveal(): void;
}
declare function defineScratchCard(tag?: string): CustomElementConstructor | undefined;

/** How far (degrees, 0 to -180) a page has turned when dragged `dx` px across a page `width` px wide. */
declare const turnAngle: (dx: number, width: number) => number;
/**
 * A book whose pages turn in 3D. Each child is one page (a `section`, `figure` or any element). Pages turn around the
 * spine with a shadow that deepens mid-turn; drag a page edge to turn it by hand (let go past halfway and it finishes,
 * otherwise it falls back), or use the Previous / Next buttons, the arrow keys on the book, or a swipe. Only the open
 * page is exposed to assistive technology, and a polite status says which page it is. Reduced motion swaps pages
 * without turning them.
 *
 * Attributes: `index` (0-based; 0), `label` (Book), `prev-label` (Previous page), `next-label` (Next page),
 * `page-label` ("Page {n} of {total}").
 * Event `usa:change` ({ index }).
 */
interface UsaPageFlipElement extends UsaElement {
    index: number;
    next(): void;
    prev(): void;
}
declare function definePageFlip(tag?: string): CustomElementConstructor | undefined;

/** An SVG path for a full circle of radius `r` centred at (cx, cy), starting at the top and going clockwise. */
declare function circlePath(r: number, cx?: number, cy?: number): string;
/**
 * Text set around a circle that turns slowly, like a badge or a "scroll down" seal. The text comes from `text` (it is
 * repeated with a separator to fill the ring); the children sit in the middle, so a link or icon can live there.
 * Hovering slows it down, speeds it up or reverses it (`hover`). It stops off screen and under reduced motion. The ring
 * is decorative; the text is also given once as plain text for screen readers.
 *
 * Attributes: `text`, `separator` (" • "), `duration` (seconds per turn; 16), `direction` (cw, ccw; cw), `hover` (slow,
 * fast, reverse, pause, none; slow), `size` (px; 140), `color`.
 */
interface UsaCircularTextElement extends UsaElement {
}
declare function defineCircularText(tag?: string): CustomElementConstructor | undefined;

/**
 * Two faces that swap through a grid of pixels. The first child is the front, the second the back. On hover, focus
 * inside or a tap, square pixels blink in at random until they cover the card, the faces swap underneath, and the
 * pixels blink out again. Under reduced motion the faces cross-fade. The hidden face is `inert` and hidden from
 * assistive technology, so only what is shown can be read or reached.
 *
 * Attributes: `grid` (pixels per row, 4–30; 12), `color` (pixel colour; the accent), `duration` (ms for each half;
 * 320), `trigger` (hover, click; hover), `flipped`.
 * Event `usa:change` ({ flipped }).
 */
interface UsaPixelTransitionElement extends UsaElement {
    flipped: boolean;
    toggle(force?: boolean): void;
}
declare function definePixelTransition(tag?: string): CustomElementConstructor | undefined;

/**
 * A field of short lines that turn to point at the pointer, like iron filings around a magnet; lines near the pointer
 * also grow a little. Without a pointer (or on touch after the finger lifts) they settle back to a resting angle.
 * The children sit on top. One frame is drawn per pointer move at most, and nothing moves under reduced motion.
 *
 * Attributes: `rows` (3–30; 9), `columns` (3–40; 12), `color` (the ink, faded), `angle` (resting angle in degrees; -30),
 * `length` (line length in px; 18).
 */
interface UsaMagnetLinesElement extends UsaElement {
}
declare function defineMagnetLines(tag?: string): CustomElementConstructor | undefined;

/**
 * A headline whose letters swell as the pointer comes near: each letter gets heavier, taller and wider by how close
 * the pointer is, so a soft bulge follows it along the word. With a variable font the weight axis is used; otherwise
 * the letters scale. Away from the pointer they ease back. Screen readers get the text once, unsplit; nothing moves
 * under reduced motion.
 *
 * Attributes: `radius` (reach in px; 160), `min-weight` (300), `max-weight` (900), `stretch` (extra height at the
 * pointer, 0–1; 0.35).
 */
interface UsaTextPressureElement extends UsaElement {
}
declare function defineTextPressure(tag?: string): CustomElementConstructor | undefined;

/**
 * A grid of tiles (logos, avatars, photos) that every few seconds trade places, gliding to their new spots. The
 * shuffle only changes where tiles are drawn (CSS order), never the document order, so keyboard and screen reader
 * order stay as written. It pauses while hovered, focused or off screen, and not at all under reduced motion; a
 * pause button lets anyone stop it.
 *
 * Attributes: `interval` (ms; 2800), `columns` (2–10; 4), `gap` (px; 10), `pause-label` (Pause), `play-label` (Play).
 * Event `usa:shuffle` ({ order }).
 */
interface UsaShuffleGridElement extends UsaElement {
    shuffle(): void;
}
declare function defineShuffleGrid(tag?: string): CustomElementConstructor | undefined;

/** The motions an icon can play (17.14). */
declare const ICON_MOTIONS: readonly ["spin", "pulse", "beat", "bounce", "wiggle", "shake", "ring", "float", "flip", "draw", "pop", "blink"];
type IconMotion = (typeof ICON_MOTIONS)[number];
/** When a motion plays: always, on hover or focus of the nearest control, on click, or once when scrolled into view. */
declare const ICON_TRIGGERS: readonly ["loop", "hover", "click", "view"];
type IconTrigger = (typeof ICON_TRIGGERS)[number];
/** An icon's `<svg>` element, built with DOM calls (no markup parsing). Unknown names give an empty svg. */
declare function iconElement(name: string): SVGSVGElement;
/**
 * One icon from the built-in set of 753 line icons (`ICONS`, see docs/icons-17-14.md), drawn with `currentColor` so it
 * takes the colour of the text around it. It can play one of twelve small motions: `spin`, `pulse`, `beat`, `bounce`,
 * `wiggle`, `shake`, `ring`, `float`, `flip`, `draw` (the lines trace themselves), `pop` and `blink`, either on a loop,
 * on hover or focus of the nearest button or link (or the icon itself), on click, or once when it scrolls into view.
 * Without a `label` the icon is decorative and hidden from screen readers; with one it is an image with that name.
 * Nothing moves under reduced motion.
 *
 * Attributes: `name`, `size` (px; 24), `stroke` (line width, 0.5–4; 2), `color`, `label`, `motion`, `trigger` (loop,
 * hover, click, view; hover), `duration` (ms of one run; depends on the motion).
 * Event `usa:play` ({ name, motion }) when a motion starts by hover, click or view.
 */
interface UsaIconElement extends UsaElement {
    /** Play the icon's motion once now (no-op without a motion or under reduced motion). */
    play(): void;
}
declare function defineIcon(tag?: string): CustomElementConstructor | undefined;

/** What a pick copies to the clipboard with `copy`: the name, an `<mo-icon>` tag, or the svg markup. */
declare function iconCopyText(name: string, kind: string): string;
/**
 * Index of the next cell when moving through a grid of `count` cells laid out `columns` wide: arrows move by one cell
 * or one row, Home and End jump to the ends; the index stays inside the grid.
 */
declare function gridStep(index: number, key: string, count: number, columns: number): number;
/**
 * A searchable picker for the built-in icon set: a search field, category chips and a grid of icon buttons, with a
 * live count. Arrow keys walk the grid, Home and End jump to its ends, Enter or a click picks. The picked icon pops,
 * can be copied to the clipboard as a name, an `<mo-icon>` tag or svg markup, and is sent with a form through a hidden
 * input when the picker has a `name`. Typing matches words in icon names and category names (English or Chinese).
 *
 * Attributes: `value` (the starting pick), `name` (form field), `copy` (name, tag, svg; off), `categories` (comma list
 * of category ids to offer; all), `category-labels` (comma list of chip labels in category order), `size` (icon px;
 * 24), `height` (grid px; 360), `compact` (hide the names under icons), `label` (Icons), `search-label` (Search icons),
 * `placeholder` (Search icons…), `all-label` (All), `empty` (No icons match.), `count-label` ({n} icons).
 * Event `usa:pick` ({ name, category, copied }).
 */
interface UsaIconPickerElement extends UsaElement {
    /** The picked icon's name, or ''. */
    readonly value: string;
    /** Show the icons matching a search (as if typed in the field). */
    search(query: string): void;
}
declare function defineIconPicker(tag?: string): CustomElementConstructor | undefined;

/**
 * A round button that fans its own children out on a circle around it. The children (buttons or links) are moved into
 * the menu and put back when the element is removed. The toggle says whether the menu is open (`aria-expanded`); the
 * arrow keys move round the items, Home and End jump to the ends, Escape closes the menu and focus goes back to the
 * toggle. Picking an item closes the menu, then fires `usa:select`.
 *
 * Attributes: `open`, `label` (Menu), `radius` (px; 84), `start` (degrees, 0 = east, -90 = north; -90),
 * `spread` (degrees; 360), `icon` (the toggle's text; ＋).
 * Events `usa:toggle` ({ open }), `usa:select` ({ index, label }).
 */
interface UsaRadialMenuElement extends UsaElement {
    readonly open: boolean;
    toggle(force?: boolean): void;
}
declare function defineRadialMenu(tag?: string): CustomElementConstructor | undefined;

/**
 * A preview card that opens when the pointer rests on a trigger or the trigger takes keyboard focus, and closes a
 * moment after both leave, so the pointer can move onto the card (to follow a link in it) without it vanishing. The
 * child with `data-trigger` is the trigger and the child with `data-card` the card; the card describes the trigger
 * (`aria-describedby`) and Escape closes it. Nothing opens on touch alone, so the trigger's own link still works.
 *
 * Attributes: `open-delay` (ms; 300), `close-delay` (ms; 200), `placement` (bottom | top | start | end; bottom),
 * `open`.
 * Event `usa:toggle` ({ open }).
 */
interface UsaHoverCardElement extends UsaElement {
    readonly open: boolean;
    show(): void;
    hide(): void;
}
declare function defineHoverCard(tag?: string): CustomElementConstructor | undefined;

/**
 * A row of toggle buttons, one pressed at a time or, with `multiple`, any number. Each button says whether it is
 * pressed (`aria-pressed`); the arrow keys move between them and Space or Enter presses. With `required` the last
 * pressed button cannot be let go, so there is always a value. With `name` the value goes into a hidden input for
 * forms (several values joined by commas).
 *
 * Attributes: `options` (comma-separated labels), `values` (comma-separated values; the labels by default),
 * `value` (comma-separated), `multiple`, `required`, `name`, `label` (Options), `size` (sm | md | lg; md).
 * Event `usa:change` ({ value, index }) — `value` is an array of the pressed values; `index` the button just pressed.
 */
interface UsaToggleGroupElement extends UsaElement {
    readonly value: string[];
}
declare function defineToggleGroup(tag?: string): CustomElementConstructor | undefined;

/**
 * A compact time field: an hour and a minute spin button with small up / down buttons, plus an AM / PM switch when
 * `hour12` is set. The arrow keys step (minutes by `step`, snapping to it), Page Up / Down step an hour, Home / End go
 * to the ends, and typing digits sets a part directly. The value is always 24-hour "HH:MM"; with `name` it goes into a
 * hidden input for forms.
 *
 * Attributes: `value` ("HH:MM"; 09:00), `step` (minutes; 5), `hour12`, `name`, `label` (Time), `hour-label` (Hours),
 * `minute-label` (Minutes), `am-label` (AM), `pm-label` (PM).
 * Event `usa:change` ({ value }).
 */
interface UsaTimePickerElement extends UsaElement {
    readonly value: string;
}
declare function defineTimePicker(tag?: string): CustomElementConstructor | undefined;

/**
 * A row of colour swatches to pick one from, like a product's colour choice. It is a radio group: the arrow keys move
 * and pick, the picked swatch shows a check in black or white (whichever reads better on it) and its name next to the
 * row. With `name` the picked colour goes into a hidden input for forms.
 *
 * Attributes: `colors` (comma-separated CSS colours), `names` (comma-separated), `value` (a colour from the list; the
 * first by default), `name`, `label` (Colour), `shape` (circle | square; circle), `size` (px; 32).
 * Event `usa:change` ({ value, index, name }).
 */
interface UsaColorSwatchesElement extends UsaElement {
    readonly value: string;
}
declare function defineColorSwatches(tag?: string): CustomElementConstructor | undefined;

/**
 * A strip of days to pick a date from, the kind booking and diary apps put above a list: a week (or `days` days) of
 * weekday and date buttons, with back and forward buttons that move a whole strip. Today is marked, days in `marks`
 * get a dot, and days outside `min` / `max` cannot be picked. The arrow keys move a day (paging when they run off the
 * end) and Home / End jump to the ends of the strip. Dates are "YYYY-MM-DD"; weekday names come from `locale`.
 *
 * Attributes: `value`, `start` (the first day shown; otherwise the week holding `value` or today), `days` (3–14; 7),
 * `week-start` (0 Sunday … 6 Saturday; 1), `marks` (comma-separated dates), `min`, `max`, `locale`, `label` (Dates),
 * `prev-label` (Earlier), `next-label` (Later), `name`.
 * Events `usa:change` ({ value }), `usa:page` ({ start }).
 */
interface UsaCalendarStripElement extends UsaElement {
    readonly value: string;
    readonly start: string;
}
declare function defineCalendarStrip(tag?: string): CustomElementConstructor | undefined;

/**
 * Turns a plain HTML comparison table (plans, products, versions) into an easier one to read. Cells that say yes or no
 * ("yes", "✓", "是" … / "no", "—", "否" …) get a green check or a grey cross, the words staying for screen readers; one
 * column can be highlighted with a badge such as "Popular"; the first column sticks while the table scrolls sideways;
 * and an "Only differences" switch hides the rows where every column says the same. The table itself is the content
 * and is put back unchanged when the element is removed.
 *
 * Attributes: `highlight` (the column to highlight, counting the compared columns from 1), `badge-label` (Popular),
 * `diff-label` (Only differences), `differences` (start with only the differences shown), `label`.
 * Event `usa:filter` ({ differences, hidden }).
 */
interface UsaComparisonTableElement extends UsaElement {
    readonly differences: boolean;
}
declare function defineComparisonTable(tag?: string): CustomElementConstructor | undefined;

/**
 * Progress rings for a handful of measures at once, one inside the other, each sweeping three quarters of a circle in
 * proportion to its value out of `max`, like an activity tracker. The arcs draw in when the chart scrolls into view.
 * Beside the rings a legend lists each measure with its value; every legend row is a button that picks that ring and
 * dims the others. The chart is labelled and the legend reads as text.
 *
 * Attributes: `values` (comma-separated), `max` (100, or a comma-separated max per ring), `labels`, `colors`, `unit`,
 * `label` (Progress), `size` (px; 220).
 * Event `usa:select` ({ index, value, max }).
 */
interface UsaRadialBarsElement extends UsaElement {
}
declare function defineRadialBars(tag?: string): CustomElementConstructor | undefined;

/**
 * A bar chart race: the same names ranked frame after frame (years, months, rounds), the bars gliding past each other
 * as the order changes, with the frame's name large in the corner. It plays by itself once it scrolls into view (not
 * when reduced motion is asked for), and a play / pause button and a slider let you scrub through the frames. The
 * moving bars are hidden from screen readers; the current frame is written out in order as text instead.
 *
 * Attributes: `labels` (comma-separated names), `frames` (frame names separated by `|`), `values` (one comma-separated
 * list per frame, frames separated by `;`), `colors`, `top` (bars shown; 8), `interval` (ms per frame; 1600),
 * `unit`, `label` (Ranking), `play-label` (Play), `pause-label` (Pause), `frame-label` (Frame).
 * Event `usa:frame` ({ index, name, leader }).
 */
interface UsaBarRaceElement extends UsaElement {
    readonly frame: number;
    go(index: number): void;
}
declare function defineBarRace(tag?: string): CustomElementConstructor | undefined;

/**
 * Bullet charts: one compact row per measure with its actual value as a dark bar, its target as a short upright line,
 * and qualitative bands (poor, fair, good) behind them, the way dashboards show results against goals. A row whose
 * value meets its target gets a check. The bars grow in when the chart scrolls into view; every row is a button that
 * reports a pick, and its label reads value, target and whether it was met.
 *
 * Attributes: `values`, `targets`, `labels` (all comma-separated), `ranges` (band edges as fractions of `max` or plain
 * numbers; 0.5,0.8,1), `max` (the largest value or target by default), `colors` (bar colours), `unit`,
 * `label` (Results), `target-label` ("target {t}"), `met-label` (met), `missed-label` (below target).
 * Event `usa:select` ({ index, value, target, met }).
 */
interface UsaBulletChartElement extends UsaElement {
}
declare function defineBulletChart(tag?: string): CustomElementConstructor | undefined;

/**
 * A slope chart: each item is a line from its value at one point (before) to its value at another (after), so rises,
 * falls and changes of order stand out at a glance. Lines that rise are green, lines that fall red, flat ones grey;
 * the end labels are nudged apart so they never overlap. Below the chart each item is a button with its change in
 * percent; picking one (or hovering its line) brings it forward and fades the rest.
 *
 * Attributes: `before`, `after`, `labels` (all comma-separated), `from-label` (Before), `to-label` (After), `unit`,
 * `label` (Change).
 * Event `usa:select` ({ index, before, after, change }) — `change` as a fraction of `before` (0.25 = +25%).
 */
interface UsaSlopeChartElement extends UsaElement {
}
declare function defineSlopeChart(tag?: string): CustomElementConstructor | undefined;

/**
 * A dot plot: one row per item with its value as a dot on a shared scale, and with `compare` a second dot joined to
 * the first by a bar, a "dumbbell" that shows the gap between two series (last year and this year, plan and actual).
 * The dots slide in from the left edge when the chart scrolls into view; a legend names the two series, grid lines
 * mark round numbers, and every row is a button that reports a pick and reads out both values.
 *
 * Attributes: `values`, `compare`, `labels` (all comma-separated), `series` (two comma-separated names),
 * `min` / `max` (scale ends; from the data by default), `unit`, `label` (Comparison).
 * Event `usa:select` ({ index, value, compare }) — `compare` is null without the `compare` attribute.
 */
interface UsaDotPlotElement extends UsaElement {
}
declare function defineDotPlot(tag?: string): CustomElementConstructor | undefined;

type MicroFeedback = 'shake' | 'nod' | 'pop' | 'wiggle' | 'jelly' | 'nudge' | 'bump' | 'attention';

/**
 * `<mo-micro>` gives whatever it wraps spring micro-interactions from the 17.16 engine: press, hover, lift, magnetic,
 * tilt, glow, squish, drag and focus, in any mix, all adding up in one transform. Feedback impulses (`shake`, `nod`,
 * `pop`, `wiggle`, `jelly`, `nudge`, `bump`, `attention`) play through `feedback(kind)` or the `feedback` attribute.
 *
 * Attributes: `fx` (behaviours, space separated; press hover), `feel` (crisp | snappy | smooth | bouncy | playful |
 * calm | heavy), `spring` (one spring for everything: a preset name or "380ms 0.3"), `haptics`, `disabled`,
 * `press-scale` (0.96), `hover-scale` (1.03), `lift` (4), `strength` (magnet pull 0–1; 0.35), `reach` (14),
 * `tilt` (8), `bounds` (parent | none), `snap` (drag grid px), `axis` (x | y | both), `feedback` (plays when set).
 * Events: `usa:press`, `usa:release`, `usa:drag-end` ({ x, y }).
 */
interface UsaMicroElement extends UsaElement {
    feedback(kind: MicroFeedback | string): void;
    readonly position: {
        x: number;
        y: number;
    };
    moveTo(x: number, y: number, instant?: boolean): void;
}
declare function defineMicro(tag?: string): CustomElementConstructor | undefined;

/**
 * A switch on real springs. The knob carries its speed (it stretches as it travels and squashes into the end), can be
 * dragged with rubber-band ends and flicked, and widens while held. Space, Enter or a click toggles it.
 *
 * Attributes: `checked`, `disabled`, `label` (visible text; also its name), `name` + `value` (form value when on;
 * "on"), `size` (sm | md | lg; md), `feel`, `haptics`. Event `usa:change` ({ checked }).
 */
interface UsaMicroSwitchElement extends UsaElement {
    checked: boolean;
    toggle(force?: boolean): void;
}
declare function defineMicroSwitch(tag?: string): CustomElementConstructor | undefined;

/**
 * A checkbox whose box squashes under the finger, fills with a springy pop and then draws its tick; unchecking
 * rubs the tick out first. `indeterminate` shows a bar (`aria-checked="mixed"`) until it is clicked.
 *
 * Attributes: `checked`, `indeterminate`, `disabled`, `label` (visible text), `name` + `value` (form value; "on"),
 * `feel`, `haptics`. Event `usa:change` ({ checked }).
 */
interface UsaMicroCheckboxElement extends UsaElement {
    checked: boolean;
    indeterminate: boolean;
}
declare function defineMicroCheckbox(tag?: string): CustomElementConstructor | undefined;

/**
 * A text field with spring feedback: the label floats up on a spring, the focus line grows out from where it was
 * clicked, the field shakes once when it turns out invalid (the message is announced), a tick pops in when it is
 * valid with `success`, and the character count bumps as it nears `maxlength`.
 *
 * Attributes: `label` (required for a name), `type` (text | email | password | url | tel | search | number),
 * `value`, `name`, `required`, `pattern`, `minlength`, `maxlength`, `autocomplete`, `hint`, `error` (message used
 * when invalid; else the browser's), `success` (tick when valid), `disabled`, `feel`, `haptics`.
 * Events: `usa:input` ({ value }), `usa:invalid` ({ message }), `usa:valid` ({ value }). Method `validate()`.
 */
interface UsaMicroInputElement extends UsaElement {
    value: string;
    validate(): boolean;
}
declare function defineMicroInput(tag?: string): CustomElementConstructor | undefined;

type MicroButtonState = 'idle' | 'loading' | 'success' | 'error';
/**
 * An action button that shows the whole life of an action with springs: it dips when pressed, folds into a round
 * spinner while the work runs, pops a tick on success or shakes with a cross on failure, then springs back to its
 * label. Each state is announced. Give it the work with `run(task)` (a promise or a function returning one) — for
 * instance from the `usa:action` event — or drive it with the `state` attribute.
 *
 * Attributes: `label`, `loading-label` (announced; Working…), `success-label` (Done), `error-label` (Try again),
 * `state` (idle | loading | success | error), `reset` (ms before going back to idle; 1800; 0 stays), `variant`
 * (solid | soft | ghost), `fx` (micro behaviours of the button; press hover focus), `disabled`, `feel`, `haptics`.
 * Events: `usa:action` ({ run }) on click while idle, `usa:state` ({ state }).
 */
interface UsaMicroButtonElement extends UsaElement {
    readonly state: MicroButtonState;
    run(task: Promise<unknown> | (() => unknown)): Promise<boolean>;
    setState(state: MicroButtonState): void;
}
declare function defineMicroButton(tag?: string): CustomElementConstructor | undefined;

/**
 * A slider with springs all the way through: the thumb trails the finger by a hair and settles onto the step it was
 * let go near, squashes with its speed, and a value bubble pops up while it moves. Dragging past an end stretches
 * the whole track like rubber, and it wobbles back; pushing past an end with the keys gives the same little bump.
 *
 * Attributes: `min` (0), `max` (100), `step` (1), `value`, `label` (accessible name; Value), `unit` (added to the
 * spoken and shown value), `name`, `disabled`, `feel`, `haptics`.
 * Events: `usa:input` ({ value }) while it moves, `usa:change` ({ value }) when it is let go.
 */
interface UsaMicroSliderElement extends UsaElement {
    value: number;
}
declare function defineMicroSlider(tag?: string): CustomElementConstructor | undefined;

/**
 * A segmented control whose pill slides on two springs: the edge in front moves on a quick spring and the edge
 * behind on a slower one, so the pill stretches toward the new choice and catches up with a soft overshoot. Options
 * dip when pressed. A radio group: arrow keys move and choose, Home / End jump.
 *
 * Attributes: `options` (comma-separated labels), `values` (comma-separated; the labels by default), `value`,
 * `label` (group name; Options), `name`, `disabled`, `feel`, `haptics`. Event `usa:change` ({ value, index }).
 */
interface UsaMicroSegmentedElement extends UsaElement {
    value: string;
}
declare function defineMicroSegmented(tag?: string): CustomElementConstructor | undefined;

/**
 * A number stepper whose digits roll on a spring (up for more, down for less) and whose buttons repeat faster and
 * faster while held. At a limit the number leans against it and springs back instead of changing, so the end is felt
 * rather than only greyed out. The number is a spin button: Up / Down, Page Up / Page Down, Home / End.
 *
 * Attributes: `min` (0), `max` (99), `step` (1), `value`, `label` (Quantity), `name`, `disabled`, `feel`, `haptics`.
 * Event `usa:change` ({ value }).
 */
interface UsaMicroStepperElement extends UsaElement {
    value: number;
}
declare function defineMicroStepper(tag?: string): CustomElementConstructor | undefined;

/**
 * A like toggle with spring physics: the heart squashes on press, pops past full size when it fills, throws a ring
 * and a burst of dots, and the count rolls to its new number (up when liking, down when taking it back). Unliking
 * just deflates. Under reduced motion it switches without the burst.
 *
 * Attributes: `liked`, `count` (number shown beside the heart; leave out to hide it), `compact` (1.2k style),
 * `label` (accessible name; Like), `dots` (burst size; 8), `fx` (micro behaviours; press hover focus), `disabled`,
 * `feel`, `haptics`.
 * Events: `usa:change` ({ liked, count }).
 */
interface UsaSpringLikeElement extends UsaElement {
    liked: boolean;
    readonly count: number;
    toggle(force?: boolean): void;
}
declare function defineSpringLike(tag?: string): CustomElementConstructor | undefined;

/**
 * A star rating whose stars are springs: hovering lifts and previews the stars under the pointer, choosing one pops
 * the stars up to it one after another, and clearing deflates them. Works as a slider with the arrow keys, Home
 * and End; with `half` the pointer picks half stars and the keys move by halves.
 *
 * Attributes: `value` (0 = none), `max` (5), `half`, `label` (accessible name; Rating), `readonly`, `clearable`
 * (choosing the current value again clears it), `show-value` (shows "4 / 5" beside the stars), `size` (px; 30),
 * `disabled`, `feel`, `haptics`.
 * Events: `usa:change` ({ value }).
 */
interface UsaSpringRatingElement extends UsaElement {
    value: number;
}
declare function defineSpringRating(tag?: string): CustomElementConstructor | undefined;

/**
 * A copy-to-clipboard button: the copy icon springs away and a tick pops in when the text is on the clipboard, or
 * the button shakes with a cross when the browser refuses. The outcome is announced and it springs back after a
 * moment. Copies `text`, or the text of the element named by `for` (an id), or of its own `code` preview.
 *
 * Attributes: `text`, `for` (id of an element whose text or value is copied), `label` (Copy), `copied-label`
 * (Copied), `failed-label` (Couldn't copy), `show-text` (shows the text in a code style), `reset` (ms; 1600),
 * `fx` (micro behaviours; press hover focus), `disabled`, `feel`, `haptics`.
 * Events: `usa:copy` ({ ok, text }).
 */
interface UsaSpringCopyElement extends UsaElement {
    copy(): Promise<boolean>;
}
declare function defineSpringCopy(tag?: string): CustomElementConstructor | undefined;

/**
 * A tag field where every chip is a spring: new tags pop in, removed ones shrink away, and a duplicate makes the
 * chip that already has it shake. Enter, comma or a paste with commas adds tags; Backspace in the empty field
 * first marks the last chip and then removes it. Each chip's × button removes it, and every change is announced.
 *
 * Attributes: `value` (comma-separated tags), `label` (accessible name; Tags), `placeholder` (Add a tag…), `max`
 * (most tags), `max-length` (characters per tag; 40), `name` (adds a hidden input with the comma-joined tags),
 * `disabled`, `feel`, `haptics`.
 * Events: `usa:change` ({ tags, added, removed }), `usa:reject` ({ text, reason: 'duplicate' | 'full' }).
 */
interface UsaSpringTagsElement extends UsaElement {
    tags: string[];
    addTag(text: string): string[];
    removeTag(index: number): void;
}
declare function defineSpringTags(tag?: string): CustomElementConstructor | undefined;

/**
 * A one-time-code field of separate boxes on springs: each character pops into its box, focus hops on to the next
 * one, a pasted or autofilled code fills every box in a ripple, Backspace steps back. `reject()` shakes the row and
 * clears it, `accept()` nods and turns it green: call them from `usa:complete` once the code is checked.
 *
 * Attributes: `length` (6), `mode` (numeric | alphanumeric), `group` (boxes per group, with a dash between; 0),
 * `label` (accessible name; Verification code), `value`, `name` (adds a hidden input), `mask` (shows dots),
 * `disabled`, `feel`, `haptics`.
 * Events: `usa:change` ({ value }), `usa:complete` ({ value }).
 */
interface UsaSpringCodeElement extends UsaElement {
    value: string;
    accept(): void;
    reject(): void;
    clear(): void;
}
declare function defineSpringCode(tag?: string): CustomElementConstructor | undefined;

/**
 * A list you reorder by dragging the handles: the picked item lifts and tilts with its speed, the others spring out
 * of its way, and on release it settles into its slot. With the keyboard, Space or Enter on a handle picks the item
 * up, the arrow keys move it (the others make room the same way), Space or Enter drops it and Escape puts it back.
 * Every move is announced.
 *
 * Content: the element's direct children become the items (their text is the item's name), or `items` gives
 * pipe-separated names. Attributes: `items`, `label` (accessible name; Reorder list), `gap` (px; 8), `disabled`,
 * `feel`, `haptics`.
 * Events: `usa:reorder` ({ from, to, order }) — `order` lists the original indexes in their new order.
 */
interface UsaSpringListElement extends UsaElement {
    readonly order: number[];
    move(from: number, to: number): void;
}
declare function defineSpringList(tag?: string): CustomElementConstructor | undefined;

/**
 * A list row that swipes open to reveal actions, on springs: the row follows the finger, stretches like rubber past
 * the actions, and is flung open or shut by the speed of the release. The ⋯ button opens and closes it for the
 * keyboard and screen readers, Escape closes it, and choosing an action closes it again.
 *
 * Content: the element's children are the row's content. Attributes: `actions` (pipe-separated labels, each may end
 * with `:danger`, `:ok` or `:neutral` for its colour; Archive|Delete:danger), `open`, `label` (accessible name of the
 * ⋯ button; More actions), `disabled`, `feel`, `haptics`.
 * Events: `usa:action` ({ index, label }), `usa:toggle` ({ open }).
 */
interface UsaSpringSwipeElement extends UsaElement {
    open: boolean;
}
declare function defineSpringSwipe(tag?: string): CustomElementConstructor | undefined;

interface SpringToastOptions {
    tone?: 'info' | 'success' | 'error' | 'warning';
    /** ms before it leaves by itself; 0 keeps it until dismissed (default from the `duration` attribute). */
    duration?: number;
}
/**
 * A stack of toasts on springs: each new toast drops in with a little overshoot and pushes the others back into a
 * tidy pile, which fans out while the pointer or focus is on it. A toast leaves after its time (paused while the
 * stack is hovered or focused), with its × button, or by being swiped sideways — it follows the finger and is thrown
 * off by the release speed. New toasts are announced politely, errors assertively.
 *
 * Attributes: `position` (top-start | top-center | top-end | bottom-start | bottom-center | bottom-end; bottom-end),
 * `duration` (ms; 4000), `max` (toasts kept; 5), `label` (accessible name of the region; Notifications), `feel`,
 * `haptics`.
 * Events: `usa:show` ({ id, text, tone }), `usa:dismiss` ({ id, reason: 'timeout' | 'close' | 'swipe' | 'overflow' | 'clear' }).
 */
interface UsaSpringToastsElement extends UsaElement {
    show(text: string, options?: SpringToastOptions): number;
    dismiss(id: number): void;
    clear(): void;
}
declare function defineSpringToasts(tag?: string): CustomElementConstructor | undefined;

/**
 * An accordion whose panels open on springs: the height follows a spring (so a fast toggle reverses smoothly from
 * where it is), the content drifts in after it, and the chevron flips with a little overshoot. Headers are real
 * buttons with `aria-expanded`; the arrow keys, Home and End move between them.
 *
 * Content: each direct child is a section; its `data-title` (or first heading) is the header and the rest its
 * panel. Attributes: `open` (indexes of open sections, e.g. "0" or "0, 2"), `multiple` (several may be open),
 * `feel`, `haptics`.
 * Events: `usa:toggle` ({ index, open }).
 */
interface UsaSpringAccordionElement extends UsaElement {
    readonly openIndexes: number[];
    toggle(index: number, force?: boolean): void;
}
declare function defineSpringAccordion(tag?: string): CustomElementConstructor | undefined;

/**
 * A number whose digits roll on springs: each digit column spins up or down to its new digit with a soft overshoot
 * (the ones digit bounciest), and new columns grow in. Screen readers get the plain number. Set `value` (or the
 * property) to roll; it rolls from its old value, and from 0 the first time it scrolls into view with `from-zero`.
 *
 * Attributes: `value` (0), `decimals` (0), `group` (thousands separator, e.g. "," ; none), `prefix`, `suffix`,
 * `from-zero`, `label` (read before the number), `feel`.
 * Events: `usa:change` ({ value }) when the value changes after the first render.
 */
interface UsaSpringCounterElement extends UsaElement {
    value: number;
}
declare function defineSpringCounter(tag?: string): CustomElementConstructor | undefined;

/**
 * One collapsible panel with a damped open: the height follows a spring with a short overshoot, the content drifts
 * in child by child, the chevron flips with a little bounce, and a second click mid-way reverses from where the
 * panel is. The header is a real button with `aria-expanded` and `aria-controls`.
 *
 * Content: the element's children are the panel. Attributes: `label` (header text; Details), `open`, `disabled`,
 * `feel`, `haptics`.
 * Events: `usa:toggle` ({ open }).
 */
interface UsaSpringCollapseElement extends UsaElement {
    open: boolean;
    toggle(force?: boolean): void;
}
declare function defineSpringCollapse(tag?: string): CustomElementConstructor | undefined;

/**
 * Long text clamped to a few lines that unfolds on a damped spring: the height eases open with a short settle, the
 * fade at the bottom melts away as it goes, and "Show less" folds it back from wherever it is. When the text fits in
 * the clamp, no button is shown. The toggle is a real button with `aria-expanded`; the full text stays in the DOM
 * for screen readers and find-in-page.
 *
 * Content: the element's children are the text. Attributes: `lines` (lines shown when closed; 3), `more` (Read more),
 * `less` (Show less), `open`, `feel`.
 * Events: `usa:toggle` ({ open }).
 */
interface UsaReadMoreElement extends UsaElement {
    open: boolean;
    /** Whether the text is longer than the clamp (and so has a button). */
    readonly clamped: boolean;
}
declare function defineReadMore(tag?: string): CustomElementConstructor | undefined;

/**
 * A bottom sheet inside its own frame, with snap points and a damped, physical feel: it rises on a spring with a
 * short settle, follows the finger, stretches like rubber past its top snap, and a release is carried by its speed
 * to the nearest snap, or closes it when flicked down. The backdrop dims with it. The grabber is a button: Enter
 * steps through the snaps, the arrow keys move up and down, Escape closes and focus returns to the trigger.
 *
 * Content: children with `data-sheet` go in the sheet; the rest stay on the page behind it, under a trigger button.
 * Attributes: `snaps` (fractions or percentages of the frame's height; 0.5, 0.92), `open` (present to open; a number
 * opens that snap), `label` (the sheet's accessible name; Sheet), `trigger` (the trigger's text; Open sheet),
 * `feel`, `haptics`.
 * Events: `usa:snap` ({ index }, -1 when closed).
 */
interface UsaSpringSheetElement extends UsaElement {
    /** The snap the sheet rests at, -1 when closed. */
    readonly snap: number;
    show(index?: number): void;
    close(): void;
}
declare function defineSpringSheet(tag?: string): CustomElementConstructor | undefined;

/**
 * Pages that slide sideways with a damped, physical feel: the track follows the finger, resists like rubber past the
 * first and last page, and a release is carried by its speed to the next page (one page per flick, as on a phone)
 * with a short settle. The dots stretch toward the page they are heading for. Previous / next buttons and the dots are
 * real buttons; the arrow keys, Home and End move between pages, and pages out of view are inert.
 *
 * Content: each direct child is a page. Attributes: `index` (the page shown; 0), `label` (the region's accessible
 * name; Pages), `feel`, `haptics`.
 * Events: `usa:change` ({ index }).
 */
interface UsaSpringPagerElement extends UsaElement {
    index: number;
    readonly count: number;
    next(): void;
    prev(): void;
}
declare function defineSpringPager(tag?: string): CustomElementConstructor | undefined;

/**
 * A scroll area whose ends stretch like rubber: scrolling or dragging past the top or bottom pulls the content a
 * little further with growing resistance, and it springs back with a damped settle when let go, on every platform
 * (iOS already does this natively, so there it is left to the system). Scrolling itself stays native: the wheel,
 * touch, the keyboard and scroll anchoring all work as usual, and the area is a focusable, labelled region.
 *
 * Content: the element's children scroll. Attributes: `height` (CSS length of the area; 320px), `label` (accessible
 * name; Scrollable content), `feel`, `haptics`.
 * Events: `usa:edge` ({ edge: 'top' | 'bottom' }) when a pull past an end goes further than 56 px.
 */
interface UsaElasticScrollElement extends UsaElement {
    /** The scrolling box, for scrollTo() and scroll events. */
    readonly scroller: HTMLElement | null;
}
declare function defineElasticScroll(tag?: string): CustomElementConstructor | undefined;

/**
 * A pile of cards (notifications, updates) that fans open into a list on damped springs: each card slides to its
 * place on its own, slightly later spring, so the list unrolls with a soft cascade and settles; closing gathers
 * them back behind the first. Collapsed, only the first card is reachable; the toggle is a real button with
 * `aria-expanded`, and clicking the pile opens it too.
 *
 * Content: each direct child is a card. Attributes: `open`, `more` (the toggle's text while closed; Show all),
 * `less` (Show less), `peek` (px each hidden card shows below the one above; 10), `gap` (px between open cards; 10),
 * `feel`, `haptics`.
 * Events: `usa:toggle` ({ open }).
 */
interface UsaSpringStackElement extends UsaElement {
    open: boolean;
}
declare function defineSpringStack(tag?: string): CustomElementConstructor | undefined;

/** The four corners a floating window can dock to. */
type PipCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
declare const PIP_CORNERS: readonly PipCorner[];
/** A corner name from text such as "top left", "tl" or "bottom-right" (default bottom-right). */
declare function parseCorner(text: string | null | undefined): PipCorner;
/** Top-left position (px) of a `w` × `h` window docked to `corner` of a `fw` × `fh` frame, `inset` px from its edges. */
declare function cornerPoint(corner: PipCorner, w: number, h: number, fw: number, fh: number, inset?: number): {
    x: number;
    y: number;
};
/**
 * The corner a released window flies to: the one nearest to where its momentum would carry its centre. `x`, `y` are
 * its top-left position, `vx`, `vy` its speed in px/s.
 */
declare function pipCorner(x: number, y: number, vx: number, vy: number, w: number, h: number, fw: number, fh: number): PipCorner;
/** The corner an arrow key moves to from `corner` (the same corner when the key points off the frame). */
declare function cornerStep(corner: PipCorner, key: string): PipCorner;
/**
 * The shape of an island morphing between its compact and expanded size: `t` = 0 is compact, 1 expanded (a spring
 * may carry it a little past either end). The corner radius stays a pill while the box is short and eases to
 * `radius` as it grows.
 */
declare function islandShape(t: number, compact: {
    w: number;
    h: number;
}, expanded: {
    w: number;
    h: number;
}, radius?: number): {
    width: number;
    height: number;
    radius: number;
};
/** Length and offset (px) of a scrollbar thumb on a `track` px track; at least `min` px long. */
declare function thumbMetrics(scrollTop: number, scrollHeight: number, clientHeight: number, track: number, min?: number): {
    size: number;
    offset: number;
};
/** The scroll position that puts the thumb at `offset` px (the inverse of `thumbMetrics`). */
declare function scrollForThumb(offset: number, size: number, track: number, scrollHeight: number, clientHeight: number): number;
/** The labelled section a scroll position is in: the last one whose top (px, ascending) is at or above it; -1 before the first. */
declare function labelAt(tops: readonly number[], scrollTop: number, lead?: number): number;
/**
 * Whether a slide-to-confirm released at `x` px (of `max`) with speed `v` px/s confirms: when it is past `threshold`
 * of the way, or its momentum would carry it to the end.
 */
declare function slideOutcome(x: number, v: number, max: number, threshold?: number): boolean;
/** A smooth SVG path through points (quadratic curves through the midpoints), as a rope drawn through its links. */
declare function chainPath(points: readonly {
    x: number;
    y: number;
}[]): string;
/** Size of link `i` of `n` in a chain whose head is `head` px: each link a little smaller, down to 35%. */
declare function linkSize(i: number, n: number, head: number): number;
/** `x` folded into `[0, period)`, for a loop that wraps around. */
declare function wrapOffset(x: number, period: number): number;
/**
 * A speed easing toward `target` over a frame of `dt` ms, with time constant `tau` ms: a fling slows down and an
 * idle marquee picks its cruise speed back up on the same damped curve, whatever the frame rate.
 */
declare function cruise(v: number, target: number, dt: number, tau?: number): number;

/**
 * A floating window (picture-in-picture style) inside its own frame. It follows the finger, stretches like rubber
 * past the frame's edges, and a release is carried by its speed to the nearest corner, where it settles on a spring.
 * The window is focusable: the arrow keys send it to the neighbouring corner.
 *
 * Content: the child with `data-pip` is the window; the rest is the page behind it. Attributes: `corner`
 * (top-left, top-right, bottom-left or bottom-right; bottom-right), `inset` (px from the frame's edges; 12),
 * `label` (the window's accessible name; Floating window), `feel`, `haptics`. Size the frame with
 * `--usa-pip-height` and the window with `--usa-pip-width`.
 * Events: `usa:corner` ({ corner }).
 */
interface UsaSpringPipElement extends UsaElement {
    corner: PipCorner;
}
declare function defineSpringPip(tag?: string): CustomElementConstructor | undefined;

/**
 * A pill that morphs into a card and back on one spring: width, height and corner radius move together and overshoot
 * a little, the compact content fades out as the expanded content grows in. A press while it is compact plays a short
 * squash (`pulse()`), as when a notification arrives. The compact face is a real button with `aria-expanded`;
 * Escape, the close button or a press outside collapse it and focus returns to the button.
 *
 * Content: the child with `data-compact` is the compact face, the rest is the expanded card. Attributes: `expanded`
 * (present to open), `label` (the button's accessible name when the compact face has no text), `close` (the close
 * button's name; Collapse), `feel`, `haptics`. Set the expanded width with `--usa-island-width` and the colours with
 * `--usa-island-bg` / `--usa-island-ink`.
 * Events: `usa:toggle` ({ expanded }).
 */
interface UsaSpringIslandElement extends UsaElement {
    expanded: boolean;
    expand(): void;
    collapse(): void;
    toggle(): void;
    /** A short squash, as a notification arriving. */
    pulse(): void;
}
declare function defineSpringIsland(tag?: string): CustomElementConstructor | undefined;

/**
 * Press and hold a card to peek at it: the card sinks a little while the press lasts, then a preview grows out of it
 * on a spring, over a dimmed, blurred page. The preview follows the finger; pull it down (or tap outside, or press
 * Escape) and it shrinks back into the card. A quick tap is left to the page (`usa:tap`). The card is focusable:
 * Enter, Space or the context-menu key open the preview, which is a modal dialog, and focus returns to the card.
 *
 * Content: the child with `data-peek` is the preview; the rest is the card. Attributes: `delay` (ms the press must
 * last; 420), `label` (the preview's accessible name; Preview), `close` (the close button's name; Close), `feel`,
 * `haptics`. Set the preview's width with `--usa-peek-width`.
 * Events: `usa:toggle` ({ open }), `usa:tap` ({}).
 */
interface UsaSpringPeekElement extends UsaElement {
    readonly open: boolean;
    show(): void;
    close(): void;
}
declare function defineSpringPeek(tag?: string): CustomElementConstructor | undefined;

/**
 * A scroll area with its own slim scrollbar on a spring: the thumb trails the scroll a moment and settles, squashes
 * when a wheel or swipe pushes past an end, and fades out when the area is idle. Drag the thumb to scroll fast; a
 * bubble beside it names the section under it (children with `data-label`, or the h2 / h3 headings). A press on the
 * track pages toward it. Scrolling itself stays native, so the wheel, touch, keyboard and find-in-page work as usual;
 * the custom bar is decoration for pointers and is hidden from screen readers.
 *
 * Content: anything; it scrolls. Attributes: `height` (the area's height; 320px), `label` (the region's accessible
 * name; Scrollable content), `feel`.
 * Events: `usa:section` ({ index, label }) when the labelled section at the top changes.
 */
interface UsaSpringScrollbarElement extends UsaElement {
    readonly scroller: HTMLElement | null;
    /** The labelled section at the top, -1 before the first. */
    readonly section: number;
}
declare function defineSpringScrollbar(tag?: string): CustomElementConstructor | undefined;

/**
 * Slide to confirm: a knob in a track that follows the finger, stretches like rubber past the end, and springs back
 * with a wobble when let go too early. Past `threshold` of the way, or flicked hard enough to get there, it rides to
 * the end and confirms. The prompt shimmers until then. The knob is a real button: Enter or Space confirms (the
 * slide is for pointers), and the outcome is announced.
 *
 * Attributes: `label` (the prompt and the button's name; Slide to confirm), `done` (shown once confirmed;
 * Confirmed), `threshold` (0.05–1 of the way; 0.8), `confirmed` (present when confirmed), `disabled`, `feel`,
 * `haptics`. Size it with `--usa-slide-width` and `--usa-slide-h`.
 * Events: `usa:confirm` ({}), `usa:reset` ({}).
 */
interface UsaSlideConfirmElement extends UsaElement {
    readonly confirmed: boolean;
    confirm(): void;
    reset(): void;
}
declare function defineSlideConfirm(tag?: string): CustomElementConstructor | undefined;

/**
 * A chain of links on damped springs that follows the pointer: the head chases it, each link chases the one before,
 * so the tail swings, lags and settles like a rope. A press plucks it. With no pointer over it the head drifts along
 * a slow figure-eight. Decorative: it is one image for screen readers, it pauses off screen, and under reduced motion
 * it rests as a still curve.
 *
 * Attributes: `links` (3–40; 12), `size` (the head's size in px; 18), `label` (the image's accessible name; Spring
 * chain), `feel`. Colour with `--usa-chain-color`, height with `--usa-chain-height`.
 */
interface UsaSpringChainElement extends UsaElement {
    /** Give every link a push, as a press does. */
    pluck(): void;
}
declare function defineSpringChain(tag?: string): CustomElementConstructor | undefined;

/**
 * A marquee you can grab: it drifts at a cruise speed, follows the finger when dragged, keeps a flick's momentum and
 * then eases back to its cruise speed on a damped curve, wrapping around without a seam. It slows to a stop under the
 * pointer and while focus is inside, and a pause button stops it for good. The arrow keys give it a push. Under
 * reduced motion it does not move and becomes a plain horizontal scroller.
 *
 * Content: the items (each direct child). Attributes: `speed` (cruise speed in px/s, negative for the other way;
 * 40), `gap` (px between items; 24), `paused` (present to start paused), `label` (the region's accessible name;
 * Scrolling list), `haptics`.
 * Events: `usa:pause` ({ paused }).
 */
interface UsaFlingMarqueeElement extends UsaElement {
    paused: boolean;
    /** Push the marquee with a speed in px/s (positive moves the items toward the start). */
    fling(velocity: number): void;
}
declare function defineFlingMarquee(tag?: string): CustomElementConstructor | undefined;

/**
 * A ruler you fling to pick a value, as the weight and height pickers of health apps do: the scale follows the
 * finger under a fixed needle, a flick keeps coasting with its speed, and it settles on the nearest step with a short
 * spring. Past either end it stretches like rubber. A tap on the scale moves to the step under the finger. It is a
 * real slider for the keyboard and screen readers: the arrow keys move one step, Page Up / Page Down one major step,
 * Home and End to the ends.
 *
 * Attributes: `min` (0), `max` (100), `step` (1), `value` (min), `major` (steps between labelled ticks; 10),
 * `spacing` (px between steps; 10), `unit` (shown after the value and read out with it), `label` (the slider's
 * name; Value), `disabled`, `feel`, `haptics`. Height: `--usa-ruler-height`.
 * Events: `usa:input` ({ value }, while dragging, each time a new step passes the needle), `usa:change` ({ value }).
 */
interface UsaFlingRulerElement extends UsaElement {
    value: number;
}
declare function defineFlingRuler(tag?: string): CustomElementConstructor | undefined;

/**
 * A rotary dial with detents, like a combination lock or a camera's mode dial. Drag it round and it turns with the
 * finger; a flick keeps it spinning, and it clicks into the nearest detent with a short, bouncy settle (a haptic tick
 * as each option passes the pointer, where `haptics` is set). A tap on an option turns to it. It is a slider for the
 * keyboard and screen readers: the arrow keys turn one option (wrapping round), Home and End go to the first and last.
 *
 * Attributes: `options` (comma-separated labels; 0 to 9), `value` (the selected label; the first), `label` (the
 * dial's name; Dial), `disabled`, `feel`, `haptics`. Size: `--usa-dial-size`.
 * Events: `usa:input` ({ value, index }, while turning, as each option reaches the pointer), `usa:change` ({ value, index }).
 */
interface UsaFlingDialElement extends UsaElement {
    value: string;
    index: number;
    readonly options: string[];
}
declare function defineFlingDial(tag?: string): CustomElementConstructor | undefined;

/**
 * A grid of tiles you rearrange like the icons of a phone's home screen: pick a tile up (drag it with a mouse, or
 * press and hold it on a touch screen), and it lifts and follows the finger while the others jiggle and spring out of
 * its way into their new places; let go and it settles into its slot with the speed it was thrown at. With the
 * keyboard, Space or Enter picks the focused tile up, the arrow keys move it through the grid (Home and End to the
 * ends), Space or Enter drops it and Escape puts everything back; each step is announced.
 *
 * Content: each child is a tile (its `data-key` names it in `order` and the event; its `aria-label`, `data-label` or
 * text is read out). Attributes: `columns` (1–12; 4), `gap` (px; 12), `row-height` (px; square tiles when unset),
 * `label` (the list's name; Items), `feel`, `haptics`.
 * Events: `usa:reorder` ({ from, to, order }, `order` being the keys in their new order).
 */
interface UsaSpringGridElement extends UsaElement {
    /** The tiles' keys (`data-key`, else their first position) in their current order. */
    readonly order: string[];
}
declare function defineSpringGrid(tag?: string): CustomElementConstructor | undefined;

/** The most steps a ruler draws; a finer `step` over a long range is widened to stay under it. */
declare const RULER_MAX_STEPS = 2000;
/** Number of decimals a `step` needs to be shown exactly (0.25 → 2, 5 → 0). */
declare function stepDecimals(step: number): number;
/**
 * A ruler's range: `min` and `max` in order, a positive `step` no finer than `RULER_MAX_STEPS` steps, and how many
 * steps lie between them.
 */
declare function rulerRange(min: number, max: number, step: number): {
    min: number;
    max: number;
    step: number;
    steps: number;
};
/** The value of step `i` (clamped to the range), rounded to the step's decimals. */
declare function rulerValue(i: number, min: number, step: number, steps: number): number;
/** The step nearest to `value`. */
declare function rulerIndex(value: number, min: number, step: number, steps: number): number;
/**
 * The step a ruler flung at `position` (in steps, possibly past an end) with `velocity` (steps per second) comes to
 * rest on: its momentum carries it on, then it snaps to the nearest step inside the range.
 */
declare function rulerRest(position: number, velocity: number, steps: number): number;
/** Split `"A, B, C"` into trimmed, non-empty option labels (2 to 36; falls back to 0 to 9). */
declare function parseDialOptions(text: string | null | undefined): string[];
/** Angle in degrees (0 = straight up, clockwise) of the point (`x`, `y`) seen from the centre (`cx`, `cy`). */
declare function dialAngle(x: number, y: number, cx: number, cy: number): number;
/** The shortest turn (degrees, −180 to 180) from angle `a` to angle `b`. */
declare function dialDelta(a: number, b: number): number;
/**
 * The option a dial turned to `rotation` degrees points at, for `n` options spaced evenly round it. Turning the
 * dial clockwise brings the options before the current one under the pointer, as on a real dial.
 */
declare function detentAt(rotation: number, n: number): number;
/** The rotation (degrees) nearest to `rotation` that puts option `index` under the pointer. */
declare function detentRotation(index: number, n: number, rotation?: number): number;
/**
 * Where a dial released at `rotation` with `velocity` (degrees per second) settles: its momentum spins it on, and it
 * stops on the nearest detent.
 */
declare function dialRest(rotation: number, velocity: number, n: number): number;
/** Top-left (px) of slot `i` in a grid of `cols` columns of `cell` × `rowH` px cells, `gap` px apart. */
declare function gridSlot(i: number, cols: number, cell: number, gap: number, rowH?: number): {
    x: number;
    y: number;
};
/** The slot (0 to `count` − 1) whose cell is nearest to the point (`x`, `y`), in px from the grid's top-left. */
declare function slotAtPoint(x: number, y: number, cols: number, cell: number, gap: number, count: number, rowH?: number): number;
/** The slot an arrow key (or Home / End) moves a picked-up item to in a grid of `cols` columns and `count` items. */
declare function slotStep(index: number, key: string, cols: number, count: number): number;
/** The order of `n` items after the one at `from` moves to `to` (indices of the original items). */
declare function gridReorder(n: number, from: number, to: number): number[];
type HeadSide = 'left' | 'right';
/**
 * Where a chat head released at (`x`, `y`) (its top-left, px) with speed (`vx`, `vy`) px/s comes to rest in a
 * `fw` × `fh` frame: against the side its momentum points at, at the height it would coast to, `inset` px from the
 * edges. `size` is the head's diameter.
 */
declare function headRest(x: number, y: number, vx: number, vy: number, size: number, fw: number, fh: number, inset?: number): {
    side: HeadSide;
    x: number;
    y: number;
};
/**
 * How strongly a chat head at (`x`, `y`) (its centre) is drawn to a target at (`tx`, `ty`): 0 beyond `radius`,
 * rising to 1 at the target.
 */
declare function magnetPull(x: number, y: number, tx: number, ty: number, radius: number): number;
/**
 * The tab indicator at scroll position `p` (in tabs, 0 = first; fractions while a swipe is under way) for tabs at
 * `rects` (x and width, px). Between two tabs the leading edge runs ahead and the trailing edge catches up, so the
 * indicator stretches in the middle of a move and is exactly the tab's size at rest.
 */
declare function indicatorAt(p: number, rects: readonly {
    x: number;
    w: number;
}[]): {
    x: number;
    w: number;
};
/**
 * One step of a damped pendulum: `angle` (radians from hanging straight down), `velocity` (rad/s), over `dt` ms, for
 * a string `length` px long under gravity, losing `damping` of its speed per second. Sub-stepped, so a long frame
 * stays stable.
 */
declare function pendulumStep(angle: number, velocity: number, dt: number, length: number, damping?: number): {
    angle: number;
    velocity: number;
};
/** The angular speed (rad/s) a push of `vx` px/s at the bottom of a sign on a `length` px string gives it, capped. */
declare function swingImpulse(vx: number, length: number): number;
/** True when a pendulum has all but stopped (so its frame loop can rest). */
declare function pendulumAtRest(angle: number, velocity: number): boolean;

/**
 * A floating chat head, as messaging apps put on top of everything: a round button you drag anywhere in its frame.
 * Let go and it is thrown to the left or right edge its speed points at, coasting up or down on the way, and docks
 * there with a spring. While it is dragged a close target rises at the bottom; bring the head near it and the target
 * pulls it in like a magnet, and letting go there dismisses it (`restore()` brings it back). A tap (or Enter / Space)
 * reports `usa:tap`; the arrow keys move it between the sides and up and down, Delete dismisses it.
 *
 * Content: the child with `data-head` is drawn inside the head (an avatar or initials); the rest is the page behind
 * it. Attributes: `side` (left or right; right), `count` (a badge; none at 0), `label` (the button's name; Chat),
 * `inset` (px from the edges; 10), `feel`, `haptics`. Frame height: `--usa-chead-height`, head size: `--usa-chead-size`.
 * Events: `usa:dock` ({ side }), `usa:dismiss` ({}), `usa:restore` ({}), `usa:tap` ({}).
 */
interface UsaChatHeadElement extends UsaElement {
    side: HeadSide;
    readonly dismissed: boolean;
    dismiss(): void;
    restore(): void;
}
declare function defineChatHead(tag?: string): CustomElementConstructor | undefined;

/**
 * Tabs whose panels you swipe between, with an indicator tied to the swipe, as the top tabs of Android apps and
 * many social apps work: drag the panels sideways and the pill under the tab names follows the finger, its leading
 * edge running ahead and its trailing edge catching up so it stretches between two tabs. A flick goes to the next
 * tab, past the first or last the panels resist like rubber, and the panel height eases to the new panel's. The
 * tab names are a real tab list: the arrow keys, Home and End move between them, and hidden panels are inert.
 *
 * Content: each child with `data-tab="Name"` is a panel, its value the tab's name. Attributes: `index` (the tab
 * shown; 0), `label` (the tab list's accessible name; Tabs), `feel`, `haptics`.
 * Events: `usa:change` ({ index, label }).
 */
interface UsaFlingTabsElement extends UsaElement {
    index: number;
    readonly count: number;
}
declare function defineFlingTabs(tag?: string): CustomElementConstructor | undefined;

/**
 * A sign hanging from a nail on two strings, like the "open / closed" card on a shop door: it swings as a real
 * pendulum does, slowing down over a few swings. Grab it and drag it sideways, then let go and it swings back with
 * the speed you gave it; a mouse brushing past nudges it. A click (or Enter / Space) turns it over to the back face
 * with a flip and a small swing. Under reduced motion it hangs still and turns over at once.
 *
 * Content: the child with `data-back` is the back face; the rest is the front. Attributes: `flipped` (start on the
 * back), `length` (px of string; 60), `label` (the sign's name; Sign), `feel`, `haptics`. Width:
 * `--usa-swing-width`. Events: `usa:flip` ({ flipped }). Methods: `swing(force)` gives it a push (1 = a firm one;
 * negative to the left).
 */
interface UsaSwingSignElement extends UsaElement {
    flipped: boolean;
    swing(force?: number): void;
}
declare function defineSwingSign(tag?: string): CustomElementConstructor | undefined;

/**
 * An image or a small built-in scene drawn in characters, as an ASCII shader does, that prints itself in: a print
 * head runs down the grid laying the characters down line by line, the freshest lines still flickering before they
 * settle. With `src` it reads the image's pixels (same origin or served with CORS); without it, or when the pixels
 * cannot be read, it shows a lit sphere (`scene="orb"`) or rippling waves (`scene="waves"`) that move slowly while
 * in view. The characters are real text, so they can be selected and copied; screen readers get `label`. Under
 * reduced motion it appears printed at once and the scene stands still.
 *
 * Attributes: `src`, `scene` (orb, waves; orb), `cols` (16–160; 64), `rows` (4–200; from the image or square),
 * `ramp` (characters from empty to dense;  .:-=+*#%@), `invert` (dense characters for dark pixels, on a light
 * ground), `duration` (ms of the print; 300–8000; 1800), `trigger` (view, load, manual; view), `paused` (the
 * scene stands still), `label` (ASCII art). Colours: `--usa-ascii-ground`, `--usa-ascii-ink`.
 * Events: `usa:complete` ({ cols, rows }) when a print ends. Methods: `print()` prints it again, `text()` returns
 * the characters.
 */
interface UsaAsciiPrintElement extends UsaElement {
    print(): void;
    text(): string;
}
declare function defineAsciiPrint(tag?: string): CustomElementConstructor | undefined;

/**
 * A gradient drawn the way 1-bit and retro game art draws one: only the colours you list, blended by an ordered
 * (Bayer) dither pattern of chunky pixels instead of smooth steps, and drifting slowly while in view. Use it as the
 * background of a card or a hero: its children sit on top. It is drawn on a small canvas scaled up with crisp
 * pixels; without canvas it falls back to a smooth CSS gradient of the same colours. Decorative unless it has a
 * `label`. Under reduced motion, `paused` or `speed="0"` it stands still.
 *
 * Attributes: `colors` (2–8 comma-separated colours, dark to light), `shape` (linear, radial, conic; linear),
 * `angle` (degrees, CSS convention; 160), `pixel` (size of a dither pixel in CSS px; 1–24; 4), `matrix` (2, 4 or 8;
 * 4), `speed` (drift; 0–3; 0.35), `paused`, `label` (makes it an image with that name). Corner radius:
 * `--usa-dither-radius`. Methods: `redraw()`.
 */
interface UsaDitherGradientElement extends UsaElement {
    redraw(): void;
}
declare function defineDitherGradient(tag?: string): CustomElementConstructor | undefined;

/**
 * A dark tab bar lit by a flashlight that follows the pointer: the tab names are dim until the light passes over
 * them, the bar's edge catches the light, and a pill rests under the chosen tab. When the pointer leaves, the light
 * glides back to the chosen tab on a spring; keyboard focus moves it too. A real tab list: the arrow keys, Home and
 * End move between the tabs and show their panels. Under reduced motion the light and the pill jump instead of
 * gliding.
 *
 * Content: each child with `data-tab="Name"` is a panel, its value the tab's name; the panels stay where they are in
 * the light DOM and are only shown or hidden. Without panels, `tabs` ("Home, Docs, Blog") names the tabs.
 * Attributes: `index` (the chosen tab; 0), `tabs`, `label` (the tab list's name; Tabs), `feel`, `haptics`. Colours:
 * `--usa-flash-ground`, `--usa-flash-light`. Events: `usa:change` ({ index, label }).
 */
interface UsaFlashlightTabsElement extends UsaElement {
    index: number;
    readonly count: number;
}
declare function defineFlashlightTabs(tag?: string): CustomElementConstructor | undefined;

/**
 * 17.21 helpers shared by the parts inspired by public posts on X (ascii-print, dither-gradient, flashlight-tabs,
 * edge-glow, contents-island, stretch-dots). Pure functions with no DOM access, so they are easy to test. The posts
 * that inspired each part are listed in docs/inspired-parts-17-21.md and on showcase/inspired.html; these are original
 * implementations of the ideas, with no code, art or wording taken from them.
 */
/** The default character ramp, from empty to dense. */
declare const ASCII_RAMP = " .:-=+*#%@";
/** A ramp of 2 to 70 distinct characters (line breaks and tabs dropped, order kept); anything shorter falls back to `ASCII_RAMP`. */
declare function parseRamp(text: string | null | undefined): string;
/** The character of `ramp` for a brightness `luma` (0 empty – 1 dense). */
declare function charFor(luma: number, ramp?: string): string;
/**
 * How many rows of characters cover a source `aspect` (height / width) at `cols` columns. A monospace cell is about
 * 0.6 as wide as it is tall at `line-height: 1`, so a square takes 0.6 × cols rows. 4 to 200 rows.
 */
declare function asciiRows(cols: number, aspect: number, cell?: number): number;
/** A stable pseudo-random number in [0, 1) for an integer `n`. */
declare function hash01(n: number): number;
/** The built-in scenes an ASCII print can show without an image. */
declare const ASCII_SCENES: readonly ["orb", "waves"];
type AsciiScene = (typeof ASCII_SCENES)[number];
/**
 * Brightness (0–1) of a built-in scene at (`u`, `v`) in a unit square (0,0 top left) at time `t` seconds. `orb`: a
 * lit sphere with a light circling it and a soft highlight. `waves`: the interference of two ripples.
 */
declare function sceneLuma(scene: string, u: number, v: number, t?: number): number;
/** Rows of fresh, still-changing characters behind the print head. */
declare const PRINT_TAIL_ROWS = 2;
/**
 * State of the character at `row`, `col` while a print is `progress` (0–1) through a grid of `rows` × `cols`: the
 * head lays characters down left to right, line by line, and the last `PRINT_TAIL_ROWS` lines are still flickering.
 * 0 = not printed yet, 1 = printed but still changing, 2 = settled.
 */
declare function printState(row: number, col: number, progress: number, rows: number, cols: number): 0 | 1 | 2;
/** Fraction (0–1) of the grid's height the print head has reached. */
declare function printHead(progress: number, rows: number): number;
/**
 * One frame of ASCII art: `sample(u, v)` gives the brightness at the centre of each cell, `progress` the print (1 =
 * done), `seed` varies the flickering characters behind the head from frame to frame. `invert` maps bright to empty
 * (dark text on a light ground). Rows are joined with line breaks.
 */
declare function asciiFrame(sample: (u: number, v: number) => number, cols: number, rows: number, ramp?: string, progress?: number, seed?: number, invert?: boolean): string;
/** Relative brightness (0–1) of an 8-bit RGBA pixel; transparent pixels count as empty. */
declare function pixelLuma(r: number, g: number, b: number, a?: number): number;
/** The ordered-dither (Bayer) matrix of size 2, 4 or 8 as thresholds in (0, 1), row by row. */
declare function bayerMatrix(size: number): number[];
/** Threshold of the `size` matrix at pixel (`x`, `y`). */
declare function bayerAt(x: number, y: number, size: number, matrix?: number[]): number;
/**
 * Which of `count` palette colours a gradient position `t` (0–1) shows at a pixel whose dither threshold is
 * `threshold`: between two neighbouring colours, a pixel takes the next one when the remainder passes its threshold.
 */
declare function ditherPick(t: number, count: number, threshold: number): number;
/** The default dither palette (night, violet, ember, sand). */
declare const DITHER_COLORS: string[];
/** Split a colour list on commas outside parentheses: `"#000, rgb(1, 2, 3)"` → 2 colours; 2 to 8, else the default. */
declare function parseColorList(text: string | null | undefined, fallback?: string[]): string[];
/** `#rgb`, `#rrggbb` (alpha ignored) or `rgb()` / `rgba()` as [r, g, b]; anything else is null. */
declare function parseRgb(color: string): [number, number, number] | null;
/** The gradient shapes a dither gradient can draw. */
declare const DITHER_SHAPES: readonly ["linear", "radial", "conic"];
/**
 * Gradient position (0–1) at pixel (`x`, `y`) of a `w` × `h` field. `linear` runs along `angle` degrees (CSS
 * convention: 0 = to top, 90 = to right), `radial` from the centre out, `conic` round the centre from `angle`.
 * `phase` drifts the bands (they bounce back at the ends, so the field never jumps) and adds a soft warp.
 */
declare function gradientAt(shape: string, x: number, y: number, w: number, h: number, angle?: number, phase?: number): number;
/** The states of an assistant edge glow. */
declare const GLOW_STATES: readonly ["idle", "listening", "thinking", "speaking"];
type GlowState = (typeof GLOW_STATES)[number];
/** A valid glow state, else `idle`. */
declare function parseGlowState(v: string | null | undefined): GlowState;
/** The default glow colours (an original palette: violet, cyan, rose, amber). */
declare const GLOW_COLORS: string[];
/**
 * Follow a level towards `target` over `dt` ms the way a VU meter does: quick to rise (`attack` ms), slower to fall
 * (`release` ms).
 */
declare function envelope(current: number, target: number, dt: number, attack?: number, release?: number): number;
/**
 * How a glow looks for a state and a level (0–1): `opacity` of the whole glow, `spread` (px the haze reaches out),
 * `turn` (seconds per lap of the colours) and `inner` (strength of the inner glow).
 */
declare function glowLook(state: string, level?: number): {
    opacity: number;
    spread: number;
    turn: number;
    inner: number;
};
/** How far (0–1) a box of `view` px showing `top` px of `height` px of content has been read; content that fits counts as read. */
declare function readProgress(top: number, height: number, view: number): number;
/**
 * The section being read: the last one whose top (`tops`, in px from the top of the content, in order) is at or
 * above `y + offset`; the first section before any is reached, and the last once `progress` reaches 1. -1 for none.
 */
declare function sectionInView(tops: readonly number[], y: number, offset?: number, progress?: number): number;
/** `0.426` → `"43%"`. */
declare function percentText(p: number): string;
/**
 * How centred a slide is (0–1): 1 when its centre is on the viewport's centre, falling to 0 one slide `size` away.
 */
declare function slideFocus(center: number, viewCenter: number, size: number): number;
/** The flex-grow of a dot whose slide is `focus` centred: 1 at rest up to `stretch` (1–8) for the slide in view. */
declare function dotGrow(focus: number, stretch?: number): number;
/** Index of the centre in `centers` nearest to `viewCenter`; -1 for none. */
declare function nearestIndex(centers: readonly number[], viewCenter: number): number;
/** `"Slide {n} of {total}"` with the placeholders filled in (`{n}` is 1-based). */
declare function fillLabel(template: string, n: number, total: number): string;

/**
 * A soft, moving rim of colour around a card, a chat box or the whole screen that shows what a voice assistant is
 * doing: a thin edge of colours turning slowly, an inner glow and an outer haze. `idle` hides it; `listening` makes
 * it breathe with `level` (feed it your microphone level, 0–1, as often as you like: it rises fast and falls back
 * slowly, like a meter); `thinking` turns it fast and shimmers; `speaking` pulses with `level`, or on its own when
 * no level is given. With `fixed` it lines the edges of the viewport. The colours turn on a registered custom
 * property, so they cost no script per frame. It never takes pointer input or focus. Under reduced motion the
 * colours stand still and the states change without fading.
 *
 * Attributes: `state` (idle, listening, thinking, speaking; idle), `level` (0–1), `colors` (2–8 colours), `fixed`,
 * `label` (announced with the state when given, e.g. "Assistant: listening"). Thickness: `--usa-glow-thickness`,
 * corner radius: `--usa-glow-radius`. Events: `usa:change` ({ state }). Properties: `state`, `level` (set them
 * directly to update without re-rendering).
 */
interface UsaEdgeGlowElement extends UsaElement {
    state: GlowState;
    level: number;
}
declare function defineEdgeGlow(tag?: string): CustomElementConstructor | undefined;

/**
 * A floating "island" over long content that shows where you are: the title of the section you are reading, a ring
 * that fills as you read and the percentage read. Tap it and it grows on a spring into the table of contents; pick
 * a section to scroll to it (its heading gets focus) and the island shrinks back. The sections are the headings in
 * the content (`for`, else the parent element); the island sticks to the top of the scrolling box it is in, or with
 * `fixed` to the top (or `placement="bottom"`) of the viewport. Escape or a press outside closes it. Under reduced
 * motion it opens and closes without a spring and scrolls without smoothing.
 *
 * Attributes: `for` (CSS selector of the content), `selector` (the section headings; h2), `label` (Contents),
 * `expanded`, `fixed`, `placement` (top, bottom; top), `offset` (px below the top where a section starts to count;
 * 80), `feel`, `haptics`. Colours: `--usa-island-ground`, `--usa-island-light`, `--usa-island-accent`.
 * Events: `usa:toggle` ({ expanded }), `usa:section` ({ index, title }). Methods: `toggle(force)`, `refresh()`
 * (read the headings again after the content changed).
 */
interface UsaContentsIslandElement extends UsaElement {
    expanded: boolean;
    readonly section: number;
    readonly progress: number;
    toggle(force?: boolean): void;
    refresh(): void;
}
declare function defineContentsIsland(tag?: string): CustomElementConstructor | undefined;

/**
 * Scroll indicators that stretch as you scroll: the dot of the slide in view grows into a pill while its
 * neighbours shrink, continuously with the scroll position rather than switching at the end, so the dots move with
 * your finger. Each child is a slide in a snapping horizontal scroller; or point `for` at a scroller you already
 * have and only the dots are drawn. A dot is a button that scrolls to its slide (smoothly, unless reduced motion
 * is on); the scroller itself scrolls with touch, trackpad and the arrow keys.
 *
 * Attributes: `for` (CSS selector of an existing horizontal scroller whose children are the slides), `stretch`
 * (how long the current dot grows, in dots; 1–8; 3), `label` (Slides), `dot-label` (each dot's name, with `{n}` and
 * `{total}`; Slide {n} of {total}), `haptics`. Sizes: `--usa-sdots-size` (slide width; 78%), `--usa-sdots-gap`,
 * `--usa-sdots-dot`. Events: `usa:change` ({ index }). Properties: `index` (read), `count`. Methods:
 * `go(index)`.
 */
interface UsaStretchDotsElement extends UsaElement {
    readonly index: number;
    readonly count: number;
    go(index: number): void;
}
declare function defineStretchDots(tag?: string): CustomElementConstructor | undefined;

/**
 * A switch that fills with ink: turned on, a drop of ink lands where the thumb is and spreads across the track while
 * the thumb slides over, flicking a few droplets out behind it; turned off, the ink drains back into the thumb. A
 * real switch (`role="switch"` on a native button, so Enter and Space toggle it). Under reduced motion the track
 * fills at once and nothing splashes.
 *
 * Attributes: `checked`, `label` (accessible name, also shown beside the switch unless `hide-label`), `hide-label`,
 * `disabled`, `feel`, `haptics`. Ink colour: `--usa-inksw-ink`; size: `--usa-inksw-width`, `--usa-inksw-height`.
 * Events: `usa:change` ({ checked }).
 */
interface UsaInkSwitchElement extends UsaElement {
    checked: boolean;
}
declare function defineInkSwitch(tag?: string): CustomElementConstructor | undefined;

/**
 * A toggle shaped like a flower bud: turned on, its petals unfold one after another round the centre, take on their
 * colour and settle with a little bounce; turned off, they fold back into a green bud. A real switch (`role="switch"`
 * on a native button). Under reduced motion the flower opens and closes at once.
 *
 * Attributes: `checked`, `petals` (5–8; 6), `label` (accessible name, shown beside it unless `hide-label`),
 * `hide-label`, `disabled`, `feel`, `haptics`. Petal colour: `--usa-bloom-color`; size: `--usa-bloom-size`.
 * Events: `usa:change` ({ checked }).
 */
interface UsaBloomToggleElement extends UsaElement {
    checked: boolean;
}
declare function defineBloomToggle(tag?: string): CustomElementConstructor | undefined;

/**
 * A rocker switch like the power switch on a power strip: a paddle that tips about its middle, the pressed half
 * sinking in and the other rising, with a small light that comes on with it. A press anywhere on it flips it; a
 * press on the half that is already down gives it a little nudge. A real switch (`role="switch"` on a native
 * button). Under reduced motion it tips at once.
 *
 * Attributes: `checked`, `on-label` (I), `off-label` (O), `label` (accessible name, shown under it unless
 * `hide-label`), `hide-label`, `disabled`, `feel`, `haptics`. Light colour: `--usa-rocker-on`; size:
 * `--usa-rocker-width`, `--usa-rocker-height`. Events: `usa:change` ({ checked }).
 */
interface UsaRockerSwitchElement extends UsaElement {
    checked: boolean;
}
declare function defineRockerSwitch(tag?: string): CustomElementConstructor | undefined;

/**
 * Tabs whose panels turn like the pages of a book: choosing a later tab lifts the current page and folds it away to
 * the left before the next one swings down into place; choosing an earlier tab turns back the other way. A real tab
 * list: the arrow keys, Home and End move between the tabs. The panels stay where they are in the light DOM and are
 * only shown or hidden. Under reduced motion the panels change at once.
 *
 * Content: each child with `data-tab="Name"` is a panel, its value the tab's name. Attributes: `index` (0), `label`
 * (the tab list's name; Tabs), `duration` (ms per half turn; 120–1000; 240), `haptics`.
 * Events: `usa:change` ({ index, label }).
 */
interface UsaLeafTabsElement extends UsaElement {
    index: number;
    readonly count: number;
}
declare function defineLeafTabs(tag?: string): CustomElementConstructor | undefined;

/**
 * A progress indicator filled with water: the level rises to the value on a spring, its surface rolls in two waves,
 * and a quick jump makes the water slosh before it calms down. A round flask by default, or a long bar with
 * `shape="bar"`. A real `progressbar` with its value read out; `value` and `max` update it in place. The waves move
 * only while it is on screen; under reduced motion the water is still and the level changes at once.
 *
 * Attributes: `value` (0), `max` (100), `shape` (circle, bar; circle), `label` (accessible name; Progress),
 * `hide-value`. Colour: `--usa-tide-color`; size: `--usa-tide-size` (circle), `--usa-tide-height` (bar).
 * Events: `usa:complete` ({ value }) when it fills up. Properties: `value`, `max`.
 */
interface UsaTideProgressElement extends UsaElement {
    value: number;
    max: number;
}
declare function defineTideProgress(tag?: string): CustomElementConstructor | undefined;

/**
 * A rating built as a cairn: each step is a stone on a small stack, the biggest at the bottom. Choose a level and
 * the stones up to it drop onto the stack one after another and settle with a small bounce; choose a lower level
 * and the stones above it lift off. Outlines show where the remaining stones would go. A slider: the arrow keys,
 * Home, End and the digit keys set it, a tap on a stone picks that level. Under reduced motion the stones appear and
 * go at once.
 *
 * Attributes: `value` (0), `max` (3–8; 5), `label` (accessible name; Rating), `readonly`, `disabled`, `show-value`,
 * `feel`, `haptics`. Stone colour: `--usa-pebble-color`; width of the biggest: `--usa-pebble-base` (px; 64).
 * Events: `usa:change` ({ value }).
 */
interface UsaPebbleRatingElement extends UsaElement {
    value: number;
}
declare function definePebbleRating(tag?: string): CustomElementConstructor | undefined;

/**
 * A button with a row of dominoes on it: press it and the first one tips over, knocking down the next, and so on
 * along the row, a little faster each time, until the last one lies flat; each leans on its neighbour at the angle
 * it would really rest at. Press it again and they stand back up, last one first. A toggle button
 * (`aria-pressed`), so it can stand for an action that is done or undone. Under reduced motion the row falls or
 * stands at once.
 *
 * Attributes: `pressed`, `count` (4–16; 8), `label` (the button's text; Push), `done-label` (its text once the row
 * has fallen; the label), `disabled`, `feel`, `haptics`. Sizes and colour: `--usa-domino-height` (36px),
 * `--usa-domino-width`, `--usa-domino-gap` (14px), `--usa-domino-color`.
 * Events: `usa:change` ({ pressed }) on a press, `usa:complete` ({ pressed }) when the row has settled.
 */
interface UsaDominoRowElement extends UsaElement {
    pressed: boolean;
}
declare function defineDominoRow(tag?: string): CustomElementConstructor | undefined;

/**
 * 17.22 helpers shared by the parts rebuilt from 观默 (@guanmo_ai)'s UI Moments gallery on X (ink-switch,
 * bloom-toggle, rocker-switch, leaf-tabs, tide-progress, pebble-rating, domino-row, flip-coin). Pure functions with no
 * DOM access, so they are easy to test. Original implementations of the ideas named in the gallery; no code, art or
 * wording from it. Sources: docs/ui-moments-17-22.md and showcase/guanmo.html.
 */
/** The radius (px) a circle centred at (`cx`, `cy`) needs to cover a `w` × `h` box: the distance to its farthest corner. */
declare function coverRadius(cx: number, cy: number, w: number, h: number): number;
/** Where the `n` ink splashes fly when the ink lands: unit offsets fanned out behind the thumb, alternating up and down. */
declare function splashes(n: number, seed?: number): {
    x: number;
    y: number;
    size: number;
}[];
/**
 * The pose of petal `i` of `n` while a flower is `open` (0 closed – 1 open; a spring may overshoot): its angle round
 * the centre (degrees), how far it has opened (0–1+, from a later start for each petal, so they unfold one after
 * another) and its scale.
 */
declare function petalPose(i: number, n: number, open: number, stagger?: number): {
    angle: number;
    open: number;
    scale: number;
};
/** Which way a page turns from tab `from` to tab `to`: 1 forward (the leaf folds to the left), -1 back, 0 none. */
declare function leafTurn(from: number, to: number): -1 | 0 | 1;
/** `value` of `max` as a 0–1 fill (max ≤ 0 counts as empty). */
declare function tideLevel(value: number, max?: number): number;
/**
 * An SVG path (in a `w` × `h` box) of water filled to `level` (0–1) whose surface is a sine wave of amplitude `amp`
 * (px), `waves` crests across and moved along by `phase` (radians). The wave flattens out at empty and full so the
 * water never spills past the box.
 */
declare function wavePath(level: number, amp: number, phase: number, w?: number, h?: number, waves?: number, steps?: number): string;
/** Extra wave height (px) when the water level moves at `speed` (fill per second): it sloshes, then calms. Up to `max`. */
declare function slosh(speed: number, max?: number): number;
/**
 * A cairn of `max` pebbles, bottom first: each one's width (px) and its centre's height above the ground (px). The
 * stones get smaller towards the top and sit slightly off centre, as a stacked cairn does.
 */
declare function cairn(max: number, base?: number, height?: number): {
    w: number;
    h: number;
    y: number;
    x: number;
}[];
/** A rating clamped to whole steps between 0 and `max`. */
declare function stepRating(v: number, max: number): number;
/**
 * The angle (degrees) a domino of `height` leans at when it falls onto the next one `spacing` away (measured between
 * their near faces): it pivots on its far bottom edge until its top touches the next domino.
 */
declare function dominoLean(spacing: number, height: number): number;
/** The resting angles of a row of `count` fallen dominoes: each leans on the next, the last one lies flat. */
declare function dominoRest(count: number, spacing: number, height: number): number[];
/** When (ms after the push) domino `i` starts to fall, a little sooner each time as the run picks up speed. */
declare function dominoDelay(i: number, step?: number): number;
/** A coin side: `heads` or `tails` (anything else is heads). */
type CoinSide = 'heads' | 'tails';
declare const parseSide: (v: string | null | undefined) => CoinSide;
/**
 * The rotation (degrees about the vertical axis) a coin at `current` degrees turns to so that it lands on `side`
 * after at least `spins` full turns: heads faces the viewer at multiples of 360, tails at 180 past them.
 */
declare function coinRotation(current: number, side: CoinSide, spins?: number): number;
/** The side a coin turned to `rotation` degrees shows. */
declare function coinSide(rotation: number): CoinSide;

/**
 * A coin you toss: press it and it flies up spinning, comes down, squashes a little as it lands and settles on heads
 * or tails at random, while its shadow shrinks and grows under it. The side it landed on is announced. A button;
 * `toss('heads' | 'tails')` decides the side, for a demo or a test. Under reduced motion it turns to the new side
 * at once.
 *
 * Attributes: `value` (the side showing: heads, tails; heads), `heads` (text on the heads side; H), `tails` (T),
 * `heads-label` (how the side is announced; Heads), `tails-label` (Tails), `label` (accessible name; Toss a coin),
 * `disabled`, `haptics`. Size: `--usa-coin-size` (84px). Events: `usa:flip` ({ value }) when it lands.
 * Methods: `toss(side?)`.
 */
interface UsaFlipCoinElement extends UsaElement {
    readonly value: CoinSide;
    toss(side?: CoinSide): void;
}
declare function defineFlipCoin(tag?: string): CustomElementConstructor | undefined;

/**
 * A string stretched between two pins that you can pull and let go: held, it runs straight from each pin to the point
 * you hold it at (and resists more the further you pull); let go, it swings back and forth through its line, dying
 * away like a plucked string. Enter or Space plucks it from the keyboard, and `pluck(strength)` from script. A focusable
 * `button` named by `label`; the swing itself is decorative. Under reduced motion it springs straight back.
 *
 * Attributes: `label` (accessible name; Pluck the string), `tension` (0.2–3, 1: higher swings faster), `max` (how far
 * it can be pulled, px; 60), `disabled`, `haptics`. Colour: `--usa-estring-color`; pins: `--usa-estring-pin`.
 * Events: `usa:pluck` ({ strength }) when it is let go or plucked, 0–1. Method: `pluck(strength?)`.
 */
interface UsaElasticStringElement extends UsaElement {
    pluck(strength?: number): void;
}
declare function defineElasticString(tag?: string): CustomElementConstructor | undefined;

/**
 * Two drops of liquid: drag the small one towards the big one and a bridge of liquid reaches out between them as they
 * near; let go close enough and it is drawn in and they merge into one larger drop (their areas add up). A tap on the
 * drops, Enter or Space merges or splits them, so it works as a toggle button (`aria-pressed`). The liquid look is a
 * blur-and-threshold SVG filter. Under reduced motion the drops jump straight to their places.
 *
 * Attributes: `merged`, `label` (accessible name; Merge the drops), `disabled`, `feel`, `haptics`. Colour:
 * `--usa-merge-color`; width: `--usa-merge-width`.
 * Events: `usa:change` ({ merged }). Property: `merged`.
 */
interface UsaMergeDropsElement extends UsaElement {
    merged: boolean;
}
declare function defineMergeDrops(tag?: string): CustomElementConstructor | undefined;

/**
 * A block of jelly sitting in a tray: drag it and it follows on a rubber leash, stretching along the way it moves and
 * thinning across it (its volume stays the same); let go and it wobbles back home. A tap squashes it flat and lets it
 * spring up again. Arrow keys nudge it, Enter or Space pokes it. Under reduced motion it moves without wobbling.
 *
 * Attributes: `label` (accessible name; Poke the jelly), `room` (px it may wander freely; 70), `disabled`, `feel`,
 * `haptics`. Colour: `--usa-jelly-color`; size: `--usa-jelly-size`.
 * Events: `usa:poke` ({ x, y }): the offset it was let go from (0, 0 for a tap or key). Method: `poke()`.
 */
interface UsaJellyCubeElement extends UsaElement {
    poke(): void;
}
declare function defineJellyCube(tag?: string): CustomElementConstructor | undefined;

/**
 * A voice-note player: a round play button beside a waveform that is also the seek bar. The played part of the wave
 * fills in as it plays; point at the wave and the bars under the pointer swell, drag (or tap) to seek, and the time
 * readout follows. With `for` naming an `<audio>` or `<video>` on the page it plays and seeks that media; without
 * one it runs a silent timer, which is handy for demos. The wave is a real `slider` (arrow keys step a second, Page
 * keys a tenth, Home and End); the button is a toggle button. Under reduced motion the bars do not swell.
 *
 * Attributes: `for` (id of the media), `duration` (s; 30, or the media's), `value` (s; 0), `bars` (48), `peaks`
 * (bar heights 0–1, comma separated; otherwise made up from `seed`), `seed` (1), `label` (accessible name of the
 * wave; Seek), `play-label` (Play), `pause-label` (Pause), `disabled`, `feel`, `haptics`. Colour: `--usa-scrub-color`.
 * Events: `usa:seek` ({ time }) when the user seeks, `usa:play` ({ playing }), `usa:ended`. Properties: `value`,
 * `duration`, `playing`. Methods: `play()`, `pause()`.
 */
interface UsaScrubWaveElement extends UsaElement {
    value: number;
    readonly duration: number;
    readonly playing: boolean;
    play(): void;
    pause(): void;
}
declare function defineScrubWave(tag?: string): CustomElementConstructor | undefined;

/**
 * A zoom control drawn as a row of ticks: the ticks near the handle stand up taller, like icons in a dock, and lean in
 * further while you drag; a bubble over the handle reads out the value. Drag or tap anywhere on the row, and the
 * handle springs to the nearest step when you let go. Minus and plus buttons step it from either end. A real `slider`:
 * arrow keys step, Page keys move a tenth, Home and End go to the ends. Under reduced motion the ticks hold still.
 *
 * Attributes: `min` (25), `max` (200), `step` (5), `value` (100), `unit` (%), `ticks` (25), `label` (accessible
 * name; Zoom), `disabled`, `feel`, `haptics`. Colour: `--usa-zoom-color`.
 * Events: `usa:input` ({ value }) while dragging, `usa:change` ({ value }) when it settles. Property: `value`.
 */
interface UsaZoomSliderElement extends UsaElement {
    value: number;
}
declare function defineZoomSlider(tag?: string): CustomElementConstructor | undefined;

/**
 * 17.23 helpers shared by the second set of parts rebuilt from 观默 (@guanmo_ai)'s UI Moments gallery (elastic-string,
 * merge-drops, jelly-cube, scrub-wave, zoom-slider, paper-plane, bell-toggle, tristate-check). Pure functions with no
 * DOM access, so they are easy to test. Original implementations of the ideas named in the gallery; no code, art or
 * wording from it. Sources: docs/ui-moments-17-23.md and showcase/guanmo-more.html.
 */
/**
 * How far a string pulled `pull` px off its line actually bends: freely up to half of `max`, then with growing
 * resistance, never past `max`. Keeps the sign.
 */
declare function pluckBend(pull: number, max?: number): number;
/**
 * The SVG path of a string `w` px long resting at height `y`. Held at (`at` × w, `y + bend`), it runs straight to the
 * point it is held at from both pins, the way a plucked string does; `at` is kept away from the pins.
 */
declare function stringPath(w: number, y: number, bend: number, at?: number): string;
/** The SVG path of a string swinging in its first mode: a smooth arch whose middle is `amp` px off the line. */
declare function swingPath(w: number, y: number, amp: number): string;
/**
 * The swing of a released string `t` ms after it was let go from `amp` px: a cosine at `freq` Hz under an exponential
 * decay that loses 1/e of its height every `decay` ms.
 */
declare function stringSwing(amp: number, t: number, freq?: number, decay?: number): number;
/** A string's swing frequency (Hz) for a `tension` (0.2–3, 1 = normal): it rises with the square root, as a real string's does. */
declare function stringFreq(tension: number): number;
/** The radius of the drop two drops of radius `a` and `b` make when they merge: their areas add up. */
declare function mergedRadius(a: number, b: number): number;
/**
 * How strongly two drops pull on each other when their centres are `dist` px apart: 0 out of reach, rising to 1 when
 * their edges touch. `reach` is how far past touching the pull starts (px).
 */
declare function dropPull(dist: number, a: number, b: number, reach?: number): number;
/** Whether a drop let go `dist` px from the other drop's centre merges into it: when they overlap by a third of the small one. */
declare const dropsMerge: (dist: number, big: number, small: number) => boolean;
/**
 * The squash and stretch of a jelly block moving at (`vx`, `vy`) px/s: it stretches along the motion and thins across
 * it, keeping its volume, by up to `max`. `angle` is the motion's direction in degrees.
 */
declare function jellyStretch(vx: number, vy: number, max?: number, per?: number): {
    angle: number;
    along: number;
    across: number;
};
/** The CSS transform of a jelly block at (`x`, `y`) px, stretched as `jellyStretch()` says, with an extra squash `press` (0–1). */
declare function jellyTransform(x: number, y: number, stretch: {
    angle: number;
    along: number;
    across: number;
}, press?: number): string;
/** A drag (`dx`, `dy`) kept inside a box: free up to `room` px from home, then rubber-banded. */
declare function jellyLeash(dx: number, dy: number, room?: number): {
    x: number;
    y: number;
};
/** `n` bar heights (0.12–1) for a waveform, the same for the same `seed`: louder in the middle, like a voice note. */
declare function wavePeaks(n: number, seed?: number): number[];
/** Bar heights from a comma or space separated list of numbers (0–1); bad entries and an empty list give `null`. */
declare function parsePeaks(list: string | null | undefined): number[] | null;
/** `m:ss` (or `h:mm:ss`) for `s` seconds. */
declare function clockTime(s: number): string;
/**
 * How much bar `i` of `n` swells when the pointer is at `at` (0–1 across the wave): 1 under the pointer, fading to 0
 * over `reach` bars on each side (a cosine bump). Nothing when `at` is null.
 */
declare function swell(i: number, n: number, at: number | null, reach?: number): number;
/**
 * The lift of tick `i` of `n` while the thumb is at `f` (0–1): ticks right by the thumb grow most, like icons in a
 * dock, falling off over `reach` ticks. 0–1.
 */
declare function tickLift(i: number, n: number, f: number, reach?: number): number;
/** The text of a zoom value: `150%`, or with another unit `1.5×`. */
declare function zoomText(v: number, unit?: string): string;
/**
 * Where a paper plane is `t` (0–1) into its flight off a button: it dips back a little, then climbs away up and to the
 * right on a curve, nose following its path, shrinking as it goes. `dist` is how far it flies (px).
 */
declare function planeFlight(t: number, dist?: number): {
    x: number;
    y: number;
    angle: number;
    scale: number;
    opacity: number;
};
/** A paper plane button's state. */
type PlaneState = 'idle' | 'sending' | 'sent';
/**
 * A bell's swing (degrees) `t` ms after it was rung `amp` degrees: a damped pendulum. The clapper lags a quarter swing
 * behind and swings a little further (`clapper`).
 */
declare function bellSwing(t: number, amp?: number, freq?: number, decay?: number): {
    bell: number;
    clapper: number;
};
/** A badge count as shown: nothing for 0 or less, `99+` past 99. */
declare function bellBadge(n: number): string;
/** The state of a parent checkbox over children that are `checked`: all, none, or some (mixed). */
declare function groupState(checked: boolean[]): 'all' | 'none' | 'some';
/** What the children become when the parent is pressed: all checked, unless they already all are. */
declare const pressParent: (checked: boolean[]) => boolean[];
/**
 * The mark inside a checkbox as an SVG polyline in a 24 × 24 box, morphing with `m`: 0 a flat bar (mixed), 1 a tick.
 * The bar's three points slide to the tick's, so the line bends into the tick rather than being redrawn.
 */
declare function markPoints(m: number): string;

/**
 * A send button whose paper plane takes off: press it and the plane dips back, then climbs away up and to the right,
 * nose along its path, while the label slides out. Once it has gone the button says it was sent with a tick, and after
 * a while a new plane glides in and the button is ready again. With `manual` the button waits on "Sending…" until
 * `done()` is called, so the real request can finish first. The state is announced to screen readers. Under reduced
 * motion the plane is gone at once instead of flying.
 *
 * Attributes: `label` (Send), `sending-label` (Sending…), `sent-label` (Sent), `reset` (ms before it is ready again;
 * 2400, 0 = stay sent), `manual`, `disabled`, `feel`, `haptics`. Colours: `--usa-plane-color` (button),
 * `--usa-plane-ink` (text and plane).
 * Events: `usa:send` when pressed, `usa:sent` when it shows as sent. Property: `state` (idle, sending, sent). Methods:
 * `send()`, `done()`, `reset()`.
 */
interface UsaPaperPlaneElement extends UsaElement {
    readonly state: PlaneState;
    send(): void;
    done(): void;
    reset(): void;
}
declare function definePaperPlane(tag?: string): CustomElementConstructor | undefined;

/**
 * A notifications switch shaped like a bell. Turn it on and the bell rings: it swings on its hook like a damped
 * pendulum with the clapper lagging behind. Turn it off and a slash is drawn across it while it sags. A count badge
 * pops in over it when there is something new, and `ring()` shakes it again without changing the setting. A toggle
 * button (`aria-pressed`); the count is part of its name. Under reduced motion the bell does not swing.
 *
 * Attributes: `pressed` (on), `count` (0), `label` (accessible name; Notifications), `disabled`, `feel`, `haptics`.
 * Colours: `--usa-bell-color`, `--usa-bell-badge`; size: `--usa-bell-size`.
 * Events: `usa:change` ({ pressed }). Properties: `pressed`, `count`. Method: `ring()`.
 */
interface UsaBellToggleElement extends UsaElement {
    pressed: boolean;
    count: number;
    ring(): void;
}
declare function defineBellToggle(tag?: string): CustomElementConstructor | undefined;

/**
 * A "select all" checkbox over a list. When only some items are ticked the parent shows a bar (mixed); tick the rest
 * and the bar bends into a tick, the same line reshaping instead of being redrawn. Pressing the parent ticks every item
 * in a quick ripple down the list, or clears them all when they already were all ticked. Each box is a real
 * `checkbox` (the parent reports `mixed`). Under reduced motion the marks change at once.
 *
 * Attributes: `items` (names, separated by `|`, or by commas when there is no `|`), `checked` (the names or 1-based
 * numbers ticked, same separators), `label` (the parent's text; Select all), `disabled`, `feel`, `haptics`. Colour:
 * `--usa-tri-color`.
 * Events: `usa:change` ({ checked, state }): the ticked names and all, none or some. Properties: `checked` (names),
 * `state`.
 */
interface UsaTristateCheckElement extends UsaElement {
    checked: string[];
    readonly state: 'all' | 'none' | 'some';
}
declare function defineTristateCheck(tag?: string): CustomElementConstructor | undefined;

/**
 * A little buddy that talks when you tap it: it squashes like a soft toy, wobbles back, and a speech bubble pops up
 * beside it typing out its next line. A hint over it ("Tap me") fades once it has spoken; while it waits it blinks now and
 * then and its eyes follow the pointer. The buddy is a `button`; each line is read out whole from a polite live region
 * (the typing is only visual). Under reduced motion the line shows at once and nothing squashes or blinks.
 *
 * Attributes: `lines` (what it says, split at `|`), `greeting` (in the bubble before the first tap), `hint` (Tap me),
 * `label` (the button's name; Talk), `random` (any other line instead of the next one), `disabled`, `feel`, `haptics`.
 * Size: `--usa-buddy-size`; colours: `--usa-toy-color`, `--usa-toy-eye`, `--usa-bubble-bg`.
 * Events: `usa:say` ({ index, text }). Property: `index` (the line said last, −1 before the first). Method: `say(index?)`.
 */
interface UsaTalkBuddyElement extends UsaElement {
    readonly index: number;
    say(index?: number): void;
}
declare function defineTalkBuddy(tag?: string): CustomElementConstructor | undefined;

/**
 * A card with a little buddy hiding behind one of its edges: point at the card (or move focus into it) and the buddy
 * rises over that edge to have a look, eyes on the pointer, then ducks back down when you leave. With `trigger="view"`
 * it peeks once the card scrolls into view, and with `trigger="always"` it stays out. The card holds the element's own
 * content; the buddy is decorative (`aria-hidden`). Under reduced motion it just appears and disappears.
 *
 * Attributes: `edge` (top | right | bottom | left; top), `at` (where along the edge, 0–1; 0.5), `trigger` (hover | view |
 * always; hover), `show` (how much of the buddy comes out, 0–1; 0.6), `feel`, `haptics`.
 * Size: `--usa-buddy-size`; colours: `--usa-toy-color`, `--usa-toy-eye`, `--usa-peek-card`.
 * Events: `usa:peek` ({ out }). Property: `out`. Methods: `show()`, `hide()`.
 */
interface UsaPeekBuddyElement extends UsaElement {
    readonly out: boolean;
    show(): void;
    hide(): void;
}
declare function definePeekBuddy(tag?: string): CustomElementConstructor | undefined;

/**
 * Soap bubbles with a little something inside each, bobbing and swaying in a box. Tap one and it pops: the skin bursts
 * into a ring, what was inside drops to the floor with a bounce, and after a moment a fresh bubble forms around it and
 * floats back up. Each bubble is a `button` named after what it holds; a pop is announced politely. Under reduced
 * motion the bubbles hold still, and a pop shows the thing on the floor at once.
 *
 * Attributes: `items` (what floats, split at `|`; emoji or short words), `reform` (ms before a popped bubble comes back;
 * 2400, 0 never), `label` (the box's name; Bubbles), `pop-label` (each button's name, `{item}` stands for its content;
 * Pop {item}), `haptics`.
 * Size: `--usa-bubbles-height`, `--usa-bubble-size`; colour: `--usa-bubble-tint`.
 * Events: `usa:pop` ({ index, item }). Property: `popped` (how many are popped now). Methods: `pop(index)`, `reset()`.
 */
interface UsaFloatBubblesElement extends UsaElement {
    readonly popped: number;
    pop(index: number): void;
    reset(): void;
}
declare function defineFloatBubbles(tag?: string): CustomElementConstructor | undefined;

/**
 * A card like a sticker whose corner lifts a little when you point at it. Drag that corner (or press it) and the card
 * peels back along a 45° crease, the folded flap lying over the face and the card's back showing through the gap; let
 * go past the middle and it stays peeled, short of it and it springs flat again. The first child is the face, the
 * second the back. The corner is a toggle `button` (`aria-pressed`), and the back can't be reached until it is peeled.
 * Under reduced motion it peels and flattens without springing.
 *
 * Attributes: `corner` (tl | tr | bl | br; br), `depth` (how far it peels, as a share of the shorter side; 0.55),
 * `peeled` (start peeled), `label` (the corner button's name; Peel back), `feel`, `haptics`.
 * Colours: `--usa-peel-front`, `--usa-peel-back`, `--usa-peel-back-ink`, `--usa-peel-flap`.
 * Events: `usa:change` ({ peeled }). Property: `peeled`. Method: `toggle(force?)`.
 */
interface UsaPeelCardElement extends UsaElement {
    readonly peeled: boolean;
    toggle(force?: boolean): void;
}
declare function definePeelCard(tag?: string): CustomElementConstructor | undefined;

/**
 * A box that icon tiles are tossed into: they fall in from above one after another, bounce off the walls and the floor,
 * tumble and settle in a heap at whatever tilt they landed. Tap a tile to flick it back up; "Toss again" throws the
 * whole set in afresh. Tiles are `button`s named after what they show. The toss starts when the box scrolls into view
 * (or at once with `trigger="load"`). Under reduced motion the tiles simply lie in a row on the floor.
 *
 * Attributes: `items` (the tiles, split at `|`; emoji or short words), `seed` (a number for the same toss every time),
 * `trigger` (view | load; view), `label` (the box's name; Tiles), `again-label` (Toss again), `haptics`.
 * Size: `--usa-toss-height`, `--usa-tile-size`; colour: `--usa-tile-bg`.
 * Events: `usa:toss` ({ count }) when a toss starts, `usa:land` ({ count }) when every tile has settled,
 * `usa:flick` ({ index, item }). Property: `settled`. Methods: `toss()`, `flick(index)`.
 */
interface UsaTileTossElement extends UsaElement {
    readonly settled: boolean;
    toss(): void;
    flick(index: number): void;
}
declare function defineTileToss(tag?: string): CustomElementConstructor | undefined;

/**
 * A soft round mochi on a little stage that jumps. Press and hold it and it squashes down as it gathers itself (a small
 * bar shows how charged it is); let go and it springs up, stretched tall while it flies, then lands with a squash and a
 * wobble, its shadow shrinking and growing under it. A quick tap is a small hop. It is a `button`: hold Space to charge
 * and release to jump, or press Enter for a hop. Under reduced motion it doesn't move, but still reports the jump.
 *
 * Attributes: `max` (the highest jump in px; 90), `charge` (ms to charge fully; 900), `label` (the button's name; Jump),
 * `disabled`, `haptics`.
 * Size: `--usa-mochi-size`; colours: `--usa-mochi-color`, `--usa-toy-eye`.
 * Events: `usa:jump` ({ power, height }) at take-off, `usa:land` ({ height }) once it has settled.
 * Property: `jumping`. Method: `jump(power?)`.
 */
interface UsaMochiJumpElement extends UsaElement {
    readonly jumping: boolean;
    jump(power?: number): void;
}
declare function defineMochiJump(tag?: string): CustomElementConstructor | undefined;

/**
 * A title with an outline twin behind it. When it comes into view the letters hop up into place one after another,
 * then the twin, an outline of the same words, slides out from under them to sit a few pixels down and to the right,
 * and a small spaced-out caption settles in beneath. Point at it and the twin springs back towards the letters, and out
 * again when you leave. The text is read once, whole; the letters and the twin are decorative. Under reduced motion it
 * is there from the start, twin and all.
 *
 * Attributes: `text` (the title; the element's own text when not set), `sub` (a caption under it), `level` (1–6 makes it
 * a heading of that level), `offset` (how far the twin sits apart, px; 6), `stagger` (ms between letters; 45), `from`
 * (start | end | center; start), `trigger` (view | load; view), `feel`.
 * Colours: `--usa-twin-color`, `--usa-twin-outline`, `--usa-twin-stroke`.
 * Events: `usa:reveal` ({ text }). Method: `replay()`.
 */
interface UsaTwinTitleElement extends UsaElement {
    replay(): void;
}
declare function defineTwinTitle(tag?: string): CustomElementConstructor | undefined;

/**
 * A pair (or a row) of round eyes that watch the pointer wherever it goes on the page, each pupil turning on its own so
 * they converge on things close by. Now and then they blink; when the pointer comes right up to them they open wide in
 * surprise. Drop them beside a form field, a mascot or an empty state. Decorative unless given a `label`, then it is an
 * image with that name. Under reduced motion the pupils look straight ahead and nothing blinks.
 *
 * Attributes: `count` (how many eyes, 1–6; 2), `label` (makes it `role="img"` with that name), `lazy` (only watch the
 * pointer while it is over the eyes), `feel`.
 * Size: `--usa-eye-size`; colours: `--usa-eye-white`, `--usa-eye-ring`, `--usa-eye-pupil`, `--usa-eye-lid`.
 * Events: `usa:blink` ({ auto }), auto false when `blink()` asked for it. Methods: `blink()`, `lookAt(x, y)` (client coordinates).
 */
interface UsaFollowEyesElement extends UsaElement {
    blink(): void;
    lookAt(x: number, y: number): void;
}
declare function defineFollowEyes(tag?: string): CustomElementConstructor | undefined;

/**
 * A Newton's cradle: a row of steel balls on strings. Press it and the left ball swings in, the click passes through
 * the middle balls and the ball at the other end swings out, back and forth, each swing a little lower until it is
 * still. Drag either end ball out and let go to choose how hard it swings. The cradle is a `button` (Enter or Space
 * swings it). Under reduced motion it doesn't move, but still reports the swing.
 *
 * Attributes: `count` (balls, 3–7; 5), `amp` (how far a press lifts the end ball, degrees; 32), `label` (the button's
 * name; Swing the cradle), `disabled`, `haptics`.
 * Size: `--usa-cradle-ball`, `--usa-cradle-len`; colour `--usa-cradle-color`, `--usa-desk-metal`.
 * Events: `usa:swing` ({ amp }) when an end ball is let go, `usa:settle` ({ clicks }) once it is still.
 * Property: `swinging`. Method: `swing(amp?)`.
 */
interface UsaNewtonCradleElement extends UsaElement {
    readonly swinging: boolean;
    swing(amp?: number): void;
}
declare function defineNewtonCradle(tag?: string): CustomElementConstructor | undefined;

/**
 * A snow globe on a little stand. Its own content (an emoji, an icon, a small picture) stands inside on a bank of
 * snow. Press it and the snow is thrown up and swirls, then drifts down through the water and settles again; grab it
 * and shake it from side to side for more. The globe is a `button` (Enter or Space shakes it). Under reduced motion the
 * snow stays on the ground, but the shake is still reported.
 *
 * Attributes: `flakes` (6–120; 40), `seed` (the same number lays the snow the same way), `label` (the button's name;
 * Shake the snow globe), `disabled`, `feel`, `haptics`.
 * Size: `--usa-globe-size`; colours `--usa-globe-water`, `--usa-snow`, `--usa-globe-base`.
 * Events: `usa:shake` ({ power }), `usa:settle` ({ flakes }) once every flake has come to rest.
 * Property: `settled`. Method: `shake(power?)`.
 */
interface UsaSnowGlobeElement extends UsaElement {
    readonly settled: boolean;
    shake(power?: number): void;
}
declare function defineSnowGlobe(tag?: string): CustomElementConstructor | undefined;

/**
 * A sheet of paper and a rubber stamp. Click anywhere on the paper and the stamp comes down there, squashes as it
 * inks, and lifts away, leaving its mark at a slight tilt with the uneven ink of a real stamp; marks pile up, the
 * oldest going once there are `max`. The paper is a `button`: Enter or Space stamps near the middle. Each mark is
 * announced. Under reduced motion the mark simply appears.
 *
 * Attributes: `text` (what the stamp says; Approved), `shape` (rect | round), `max` (marks kept, 1–40; 12), `label`
 * (the button's name; Stamp the paper), `disabled`, `haptics`.
 * Size: `--usa-stamp-height`, `--usa-stamp-size`; colours `--usa-stamp-ink`, `--usa-stamp-paper`, `--usa-stamp-handle`.
 * Events: `usa:stamp` ({ x, y, count }) as the ink touches the paper.
 * Property: `count`. Methods: `stamp(x?, y?)`, `clear()`.
 */
interface UsaRubberStampElement extends UsaElement {
    readonly count: number;
    stamp(x?: number, y?: number): void;
    clear(): void;
}
declare function defineRubberStamp(tag?: string): CustomElementConstructor | undefined;

/**
 * An hourglass timer. Flip it and it turns over with a spring, and the sand runs through the neck: the top bulb, a cone,
 * empties slowly at first and fast at the end while a heap grows below, and the time left counts down underneath. Flip
 * it again halfway and the sand that had run is on top, so it measures what had passed. The glass is a `button` (Enter
 * or Space flips it); the time left is its description. It starts empty, waiting for a flip, unless `autostart`. Under
 * reduced motion it doesn't turn over, but the sand still runs.
 *
 * Attributes: `duration` (seconds; 60), `autostart`, `label` (the button's name; Flip the hourglass), `disabled`, `feel`,
 * `haptics`.
 * Size: `--usa-hour-size`; colours `--usa-hour-sand`, `--usa-hour-glass`, `--usa-hour-frame`.
 * Events: `usa:flip` ({ remaining }) in ms, `usa:done` ({ duration }) in ms when the sand has run out.
 * Properties: `remaining` (ms), `running`. Methods: `flip()`, `reset()`.
 */
interface UsaHourglassElement extends UsaElement {
    readonly remaining: number;
    readonly running: boolean;
    flip(): void;
    reset(): void;
}
declare function defineHourglass(tag?: string): CustomElementConstructor | undefined;

/**
 * Dice on a felt tray. Press the tray and the dice tumble: each turns over and over in 3D, hops a couple of times,
 * lower each time, and lands showing its number; the total is written underneath and announced. The tray is a
 * `button` (Enter or Space rolls). Under reduced motion the dice turn straight to their numbers.
 *
 * Attributes: `count` (dice, 1–4; 2), `value` (the numbers they start on, comma separated), `seed` (the same number
 * rolls the same numbers), `label` (the button's name; Roll the dice), `total-label` (the result line; `{total}` and
 * `{values}` are filled in; Total {total}), `disabled`, `haptics`.
 * Size: `--usa-die-size`; colours `--usa-die-color`, `--usa-die-pip`, `--usa-die-one`, `--usa-dice-felt`.
 * Events: `usa:roll` ({ values, total }) when they land.
 * Properties: `values`, `rolling`. Method: `roll(values?)`.
 */
interface UsaDiceRollElement extends UsaElement {
    readonly values: number[];
    readonly rolling: boolean;
    roll(values?: number[]): void;
}
declare function defineDiceRoll(tag?: string): CustomElementConstructor | undefined;

/**
 * A fortune cookie. Press it and it wobbles, cracks into two halves that fall apart, and a paper slip slides out with a
 * fortune on it, read out whole. A second button puts the cookie back together for another go. The cookie is a
 * `button`. Under reduced motion it opens without moving.
 *
 * Attributes: `fortunes` (split at `|`), `random` (any fortune but the last one, instead of each in turn), `label` (the
 * cookie button's name; Crack the fortune cookie), `again-label` (the second button; Another cookie), `disabled`,
 * `haptics`.
 * Size: `--usa-cookie-size`; colours `--usa-cookie-color`, `--usa-cookie-slip`.
 * Events: `usa:crack` ({ index, text }) as the slip comes out, `usa:mend` ({ index }) when the cookie is whole again.
 * Properties: `open`, `index`. Methods: `crack(index?)`, `mend()`.
 */
interface UsaFortuneCookieElement extends UsaElement {
    readonly open: boolean;
    readonly index: number;
    crack(index?: number): void;
    mend(): void;
}
declare function defineFortuneCookie(tag?: string): CustomElementConstructor | undefined;

/**
 * A tray of sand, like a desk zen garden, with a few stones in it. Drag across it and a rake follows, drawing parallel
 * grooves that turn with it; with `fade` the sand slowly smooths itself over, otherwise the grooves stay until you press
 * Smooth. The tray takes focus: the arrow keys rake from where the rake is (hold Shift for longer strokes). Under reduced
 * motion the grooves don't fade on their own.
 *
 * Attributes: `tines` (1–9; 4), `gap` (px between tines; 9), `stones` (0–5; 3), `seed` (where the stones lie; 2),
 * `fade` (seconds for a groove to smooth over; 0 never), `label` (the tray's name; Sand tray: drag or use the arrow keys
 * to rake), `smooth-label` (Smooth), `disabled`, `haptics`.
 * Size: `--usa-rake-height`; colours `--usa-rake-sand`, `--usa-rake-frame`.
 * Events: `usa:rake` ({ strokes }) at the end of each stroke, `usa:smooth` ({ strokes }) when the sand is smoothed.
 * Property: `strokes`. Method: `smooth()`.
 */
interface UsaSandRakeElement extends UsaElement {
    readonly strokes: number;
    smooth(): void;
}
declare function defineSandRake(tag?: string): CustomElementConstructor | undefined;

/**
 * A tear-off pad, like a desk calendar or a block of notes. Each child element is a sheet (or each entry of `items`),
 * the first on top. Pull the top sheet down or to the side and it bends away from the binding; pull it far enough and
 * it tears off and flutters down, turning and fading, to show the next. A button tears off the top sheet too, and once
 * the pad is empty it puts the sheets back. Only the top sheet can be reached; each new one is announced. Under reduced
 * motion a torn sheet just goes.
 *
 * Attributes: `items` (sheets as text, split at `|`, when there are no children), `label` (the tear button; Tear off),
 * `again-label` (the button on an empty pad; Start again), `empty-label` (the empty pad; All done), `disabled`, `feel`,
 * `haptics`.
 * Size: `--usa-pad-width`, `--usa-pad-height`; colours `--usa-pad-paper`, `--usa-pad-binding`.
 * Events: `usa:tear` ({ index, left }) as a sheet comes off, `usa:restack` ({ count }).
 * Properties: `index` (sheets torn off), `left`. Methods: `tear(dir?)`, `restack()`.
 */
interface UsaTearPadElement extends UsaElement {
    readonly index: number;
    readonly left: number;
    tear(dir?: number): void;
    restack(): void;
}
declare function defineTearPad(tag?: string): CustomElementConstructor | undefined;

/**
 * A rotary telephone dial. Put a finger in a hole and wind the wheel round to the finger stop; let go and it runs back
 * at its own steady pace, a lamp blinking once for every pulse it sends, and the digit joins the number shown
 * underneath. A tap on a hole dials it for you. Each hole is a `button` named by its digit (arrow keys move between
 * them, Enter or Space dials, the number keys dial straight away, Backspace takes the last digit back). Under reduced
 * motion the digit is added at once.
 *
 * Attributes: `value` (the number it starts with), `max` (digits kept; 12), `label` (the group's name; Rotary dial),
 * `clear-label` (Clear), `disabled`, `haptics`.
 * Size: `--usa-rotary-size`; colours `--usa-gadget-body`, `--usa-rotary-card`.
 * Events: `usa:dial` ({ digit, value }) once a digit has run back, `usa:erase` ({ value }), `usa:clear` ({ value }).
 * Properties: `value`, `dialing`. Methods: `dial(digit)`, `clear()`.
 */
interface UsaRotaryDialElement extends UsaElement {
    readonly value: string;
    readonly dialing: boolean;
    dial(digit: number): void;
    clear(): void;
}
declare function defineRotaryDial(tag?: string): CustomElementConstructor | undefined;

/**
 * A cassette with its two reels showing through the window. Press play and the reels turn, the tape winding from the
 * left reel onto the right one: the full reel turns slowly and the bare one fast, and they change sizes as the tape
 * runs. Rewind spins it all back. With `for` it drives an `<audio>` or `<video>` on the page and follows its time;
 * otherwise it keeps its own time over `duration` seconds. The keys are `button`s (play is a toggle). Under reduced
 * motion the reels don't turn, but the tape still moves across.
 *
 * Attributes: `duration` (seconds; 90), `for` (the id of a media element), `text` (the label on the cassette), `side`
 * (A), `label` (the group's name; Cassette player), `play-label` (Play), `rewind-label` (Rewind), `disabled`, `haptics`.
 * Size: `--usa-tape-width`; colours `--usa-tape-shell`, `--usa-tape-label`.
 * Events: `usa:play` ({ time }), `usa:pause` ({ time }), `usa:rewind`, `usa:end` ({ time }); times in seconds.
 * Properties: `playing`, `time` (seconds). Methods: `play()`, `pause()`, `rewind()`.
 */
interface UsaCassetteTapeElement extends UsaElement {
    readonly playing: boolean;
    readonly time: number;
    play(): void;
    pause(): void;
    rewind(): void;
}
declare function defineCassetteTape(tag?: string): CustomElementConstructor | undefined;

/**
 * An instant camera. Press it and it flashes, then pushes a print out of its slot in small motor steps; the print starts
 * as a flat grey-green and the picture comes up slowly, dark and cool first, the colour last. Wave the print side to
 * side and it develops a little faster. The element's own children are the picture (an image, an emoji, anything); with
 * none it shows a sunset. The camera is a `button`; the caption is read out once the print is ready. Under reduced
 * motion there is no flash and the print is out and developed at once.
 *
 * Attributes: `develop` (seconds; 6), `caption` (written on the print's margin), `label` (the button's name; Take a
 * photo), `disabled`, `haptics`.
 * Size: `--usa-polaroid-width`; colours `--usa-polaroid-body`, `--usa-polaroid-paper`.
 * Events: `usa:snap`, `usa:developed` ({ caption }).
 * Properties: `developed` (0–1). Methods: `snap()`, `reset()`.
 */
interface UsaPolaroidPrintElement extends UsaElement {
    readonly developed: number;
    snap(): void;
    reset(): void;
}
declare function definePolaroidPrint(tag?: string): CustomElementConstructor | undefined;

/**
 * An old radio's tuning dial. Drag the needle along the glass (or click anywhere on it) and the hiss thins out as you
 * near a station, the signal bars fill and its name lights up; let go close to one and the needle eases onto it. The
 * dial is a `slider`: arrow keys tune in small steps (Shift for whole units), Page Up and Page Down jump to the next or
 * the previous station, Home and End go to the ends. The value text says the frequency and the station. Under reduced
 * motion the needle jumps and the hiss stands still.
 *
 * Attributes: `stations` (`88.1 Jazz|96.5 News|…`, a frequency then a name), `min` (87.5), `max` (108), `step` (0.1),
 * `value`, `unit` (MHz), `label` (the slider's name; Tuning), `disabled`, `feel`, `haptics`.
 * Size: `--usa-radio-height`; colours `--usa-radio-body`, `--usa-radio-glass`.
 * Events: `usa:input` ({ value }) as it moves, `usa:change` ({ value, station }) when it settles (`station` is the name
 * or null), `usa:tune` ({ value, station }) on landing on a station.
 * Properties: `value` (read and write), `station`. Method: `seek(dir?)`.
 */
interface UsaRadioTunerElement extends UsaElement {
    value: number;
    readonly station: string | null;
    seek(dir?: number): void;
}
declare function defineRadioTuner(tag?: string): CustomElementConstructor | undefined;

/**
 * A row of nixie tubes: each glass holds all ten digits stacked behind one another and lights one in warm neon. When the
 * number changes, every tube that changes flicks through the digits in between for a moment before it settles, a
 * little after the tube to its left. Give it a `value` (digits, with `:` and `.` as small neon dots), or `clock` to
 * show the time. It is an image whose name is the number (or the label and the number); the tubes themselves are
 * hidden from screen readers. Under reduced motion the digits change at once.
 *
 * Attributes: `value`, `clock` (shows the time, ticking every second), `hide-seconds`, `hour12`, `label` (said before
 * the number), `roll` (ms a change flicks for; 320).
 * Size: `--usa-nixie-size`, `--usa-nixie-gap`; colours `--usa-nixie-glow`, `--usa-nixie-core`.
 * Events: `usa:change` ({ value }) when the shown value changes.
 * Property: `value` (read and write; setting it rolls the digits rather than rebuilding the tubes).
 */
interface UsaNixieTubeElement extends UsaElement {
    value: string;
}
declare function defineNixieTube(tag?: string): CustomElementConstructor | undefined;

/**
 * A wind-up metronome. Start it and the pendulum swings from side to side, reaching an end on every beat; a row of
 * lights counts the beats of the bar, the first one accented, and with `sound` it clicks (a higher click on the
 * accent). Slide the weight up the rod to slow it down and down to speed it up; the tempo and its Italian name are
 * shown below. The weight is a `slider` (arrow keys change the tempo by 1, Page Up and Page Down by 10); start is a
 * toggle `button`. The beat keeps time on a timer, so it stays steady off screen. Under reduced motion the pendulum
 * stays still and only the lights count.
 *
 * Attributes: `bpm` (100), `beats` (beats in a bar, 0–12; 4; 0 for no accent), `min` (40), `max` (208), `sound`,
 * `label` (the slider's name; Tempo), `start-label` (Start), `stop-label` (Stop), `disabled`, `haptics`.
 * Size: `--usa-metro-width`; colours `--usa-metro-wood`, `--usa-metro-face`.
 * Events: `usa:beat` ({ beat, accent, count }), `usa:start` ({ bpm }), `usa:stop` ({ count }), `usa:change` ({ bpm }).
 * Properties: `bpm` (read and write), `running`. Methods: `start()`, `stop()`, `toggle()`.
 */
interface UsaMetronomeElement extends UsaElement {
    bpm: number;
    readonly running: boolean;
    start(): void;
    stop(): void;
    toggle(): void;
}
declare function defineMetronome(tag?: string): CustomElementConstructor | undefined;

/**
 * An embossing label maker. Type a word and press Print (or Enter): the plastic strip feeds out of the gun one letter at
 * a time, each letter squeezed up in raised white with a little chunk, and when the last one is out the strip is
 * snipped and drops away with a slight curl. The text box is a real input; the finished label is an image named by its
 * text and is read out. Under reduced motion the whole label appears at once.
 *
 * Attributes: `text` (what it starts with; also printed at once), `max` (letters, 1–40; 24), `label` (the input's
 * name; Label text), `print-label` (Print), `placeholder`, `disabled`, `haptics`.
 * Colours: `--usa-labeler-tape`, `--usa-labeler-body`.
 * Events: `usa:print` ({ text }) when it starts, `usa:cut` ({ text }) when the label is done.
 * Properties: `text`, `printing`. Method: `print(text?)`.
 */
interface UsaLabelMakerElement extends UsaElement {
    readonly text: string;
    readonly printing: boolean;
    print(text?: string): void;
}
declare function defineLabelMaker(tag?: string): CustomElementConstructor | undefined;

/**
 * A pocket tape measure. Pull the hook (or anywhere on the blade) and the steel tape slides out of its case, the
 * reading in the case's window following it; let go and it winds back in, slow for a moment and then fast, and the case
 * jolts as the hook hits it, unless the lock is on. The hook is a `slider` (arrow keys pull it out or push it in by a
 * step, Shift by ten, Home and End); moving it by keyboard puts the lock on so the blade stays where you put it, and
 * Escape or the lock lets it go. Under reduced motion the blade goes back in at once.
 *
 * Attributes: `max` (units; 40), `step` (0.5), `scale` (px a unit; 6), `unit` (cm), `value` (pulled out at the start,
 * locked), `label` (the slider's name; Tape length), `lock-label` (Lock), `disabled`, `haptics`.
 * Size: `--usa-measure-case`; colours `--usa-measure-body`, `--usa-measure-blade`.
 * Events: `usa:input` ({ length }) as it moves, `usa:change` ({ length }) when it is let go or set, `usa:lock`
 * ({ locked, length }), `usa:retract` ({ from }) once it is back in.
 * Properties: `length` (read and write), `locked`. Methods: `lock(on?)`, `retract()`.
 */
interface UsaTapeMeasureElement extends UsaElement {
    length: number;
    readonly locked: boolean;
    lock(on?: boolean): void;
    retract(): void;
}
declare function defineTapeMeasure(tag?: string): CustomElementConstructor | undefined;

/**
 * A multi-select made of magnetic chips. Every chip floats on a small field; picked chips are pulled into the core and
 * huddle together, the others drift out to the rim. Chips push each other apart when they touch and bounce off the
 * walls, so the cluster settles on its own. Tap a chip (or press Enter / Space on it) to pick it; grab one and fling
 * it, and it flies, collides and is pulled back. Arrow keys move between chips. Under reduced motion the cluster is
 * worked out at once and shown at rest.
 *
 * Attributes: `items` (comma-separated labels), `value` (the picked labels, comma-separated), `max` (most picks; 0 for
 * any), `label` (the group's name; Options), `disabled`, `haptics`.
 * Size: `--usa-cluster-height` (260px); colours from the look tokens.
 * Events: `usa:change` ({ value, item, selected }), `usa:limit` ({ item, max }) when a pick is refused.
 * Properties: `value` (string[]; read and write). Methods: `select(item, on?)`, `clear()`, `scatter()`.
 */
interface UsaMagneticClusterElement extends UsaElement {
    value: string[];
    select(item: string, on?: boolean): void;
    clear(): void;
    scatter(): void;
}
declare function defineMagneticCluster(tag?: string): CustomElementConstructor | undefined;

/**
 * 17.27 helpers shared by the spatial & material parts (magnetic-cluster, pinch-stage, softbody-panel, product-stage,
 * fluid-orb, liquid-lens, iridescent-surface, ai-stream, generation-queue, node-canvas, clip-trimmer,
 * contextual-toolbar, turntable). Pure functions with no DOM access, so they are easy to test. Original Motionary
 * designs; nothing is taken from another library or site. Docs: docs/spatial-material-17-27.md, demo
 * showcase/spatial-material.html.
 */
interface Pt {
    x: number;
    y: number;
}
/** A 2D view: translate (`x`, `y`, px), uniform `scale` and `rotate` (degrees), applied about the stage's top-left. */
interface View {
    x: number;
    y: number;
    scale: number;
    rotate: number;
}
/**
 * Two pointers moved from `a0`, `b0` to `a1`, `b1`: how much they scaled, turned (degrees) and how far their midpoint
 * travelled. A pinch whose fingers start on the same spot scales by 1 rather than dividing by zero.
 */
declare function pinchDelta(a0: Pt, b0: Pt, a1: Pt, b1: Pt): {
    scale: number;
    rotate: number;
    dx: number;
    dy: number;
    cx: number;
    cy: number;
};
/** The point of the content (in its own, untransformed px) that sits under the stage point (`px`, `py`). */
declare function viewToContent(v: View, px: number, py: number): Pt;
/**
 * The view after scaling by `factor` and turning by `turn`° about the stage point (`px`, `py`), so that whatever is
 * under that point stays there (zooming towards the cursor or the pinch). The scale is held to [`min`, `max`].
 */
declare function zoomAbout(v: View, factor: number, px: number, py: number, min?: number, max?: number, turn?: number): View;
/**
 * How far (`dx`, `dy`, px) a view must move so the content (`cw` × `ch`, scaled) covers the stage (`w` × `h`) — or,
 * when it is smaller than the stage, sits inside it. Rotation is ignored (bounds use the scaled box). 0 when in bounds.
 */
declare function viewOverflow(v: View, w: number, h: number, cw: number, ch: number): {
    dx: number;
    dy: number;
};
/** Exponential decay of a fling: the velocity after `dt` seconds with time constant `tau` (s). */
declare const coast: (v: number, dt: number, tau?: number) => number;
/** A pointer press counts as a tap (not a drag) while it has moved less than `slop` px and lasted under `ms`. */
declare const isTap: (dx: number, dy: number, dt: number, slop?: number, ms?: number) => boolean;
interface Body$1 {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    /** Selected bodies are pulled to the core; the rest drift to the rim. */
    on: boolean;
    /** Held by a pointer: it is not moved by the simulation. */
    held?: boolean;
}
/**
 * One step (`dt` seconds) of the magnetic cluster on a `w` × `h` field: selected bodies are pulled towards the centre,
 * unselected ones towards a ring at `rim` of the half-size, bodies that overlap push apart (and trade momentum), and
 * the walls bounce with `bounce`. Velocities lose `drag` per second (non-linear: faster bodies lose more). Returns
 * new bodies; the input is not changed.
 */
declare function clusterStep(bodies: readonly Body$1[], dt: number, w: number, h: number, opts?: {
    pull?: number;
    rim?: number;
    drag?: number;
    bounce?: number;
}): Body$1[];
/** True when no free body is moving faster than `eps` px/s (the cluster can stop its frame loop). */
declare const clusterAtRest: (bodies: readonly Body$1[], eps?: number) => boolean;
/** Starting places for `n` bodies on a `w` × `h` field: a sunflower spiral round the centre, so none overlap much. */
declare function clusterSeed(n: number, w: number, h: number): Pt[];
/** `n` rest points round a `w` × `h` rounded rectangle of corner radius `r`, clockwise from the top-left corner's end. */
declare function outlinePoints(w: number, h: number, r: number, n: number): Pt[];
/** A smooth closed SVG path through the points (Catmull-Rom turned into cubic Béziers). */
declare function smoothPath(pts: readonly Pt[], tension?: number): string;
/**
 * One step (`dt` s) of a ring of point masses tied to their rest places by springs (`k`) and to their neighbours
 * (`couple`), with `damp` per second. `pos` / `vel` are flat [x0, y0, x1, y1, …] arrays and are updated in place;
 * points listed in `pinned` follow `pinnedAt` instead. Returns the largest speed left (px/s).
 */
declare function ringStep(pos: number[], vel: number[], rest: readonly Pt[], dt: number, k?: number, couple?: number, damp?: number, pinned?: number[], pinnedAt?: Pt[]): number;
/** The outline point nearest (`x`, `y`) and a weight for each other point, falling off with distance along the ring. */
declare function grabWeights(rest: readonly Pt[], x: number, y: number, spread?: number): {
    index: number;
    weights: number[];
};
/** The look of one material: colours plus the reflectance terms the 3D renderer and the CSS fallback both use. */
interface Material$1 {
    id: string;
    name: string;
    color: string;
    metalness: number;
    roughness: number;
    clearcoat: number;
    /** 0–1 brushed-metal streaks along the surface. */
    anisotropy: number;
    /** 0–1 thin-film colour shift with the viewing angle. */
    iridescence: number;
    /** 0–1 soft fabric / silicone rim light. */
    sheen: number;
    /** 0–1 light passing through (glass). */
    transmission: number;
}
/** The built-in materials, in their Store order. */
declare const MATERIALS: readonly Material$1[];
/** A material by id; an unknown id falls back to the first. */
declare const materialOf: (id: string | null | undefined) => Material$1;
/** A CSS colour (#rgb or #rrggbb) as [r, g, b] 0–255, or `fallback` when it is not one. */
declare function hexRgb(hex: string, fallback?: [number, number, number]): [number, number, number];
/** Blend `a` towards `b` by `t` (0–1), each channel rounded. */
declare const mixRgb: (a: readonly number[], b: readonly number[], t: number) => [number, number, number];
/** Blends two materials' numbers (colour included) by `t`, so a material change can be animated with one spring. */
declare function mixMaterial(a: Material$1, b: Material$1, t: number): Material$1;
/** Schlick's Fresnel: how much a surface reflects at `cos` (cosine of the view angle) with base reflectance `f0`. */
declare const fresnel: (cos: number, f0?: number) => number;
/**
 * The colour a thin film (soap bubble, oil, pearl) reflects: a film `nm` nanometres thick with refractive index `n`,
 * seen at `cos` (cosine of the angle from the normal), as [r, g, b] 0–255 sampled at 650 / 532 / 460 nm. Thicker
 * films and grazing angles shift the hue, which is the whole effect.
 */
declare function thinFilm(nm: number, cos?: number, n?: number): [number, number, number];
/**
 * CSS gradient stops for an iridescent sheet `nm` thick seen tilted by (`tx`, `ty`) (each −1…1): `steps` colours from
 * the film formula across the sheet, mixed `strength` (0–1) over `base`.
 */
declare function filmStops(nm: number, tx: number, ty: number, strength?: number, base?: string, steps?: number): string[];
type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error';
declare const ORB_STATES: readonly OrbState[];
/** How the orb moves in each state: wobble amplitude (share of the radius), speed, swirl and hue. */
declare function orbMotion(state: string, level?: number): {
    amp: number;
    speed: number;
    swirl: number;
    hue: number;
};
/** A smooth value noise of three sines, −1…1, for the orb's surface at direction (`x`, `y`, `z`) and time `t` (s). */
declare function orbNoise(x: number, y: number, z: number, t: number, swirl?: number): number;
/** Follows a jumpy input `level` smoothly: rises in about `rise` s, falls in about `fall` s (like a VU meter). */
declare function levelFollow(prev: number, level: number, dt: number, rise?: number, fall?: number): number;
/**
 * How far the lens bends the picture at distance `r` (0 = centre, 1 = rim): a convex lens magnifies the middle and
 * squeezes the rim. Returns the radius (0–1) of the source point shown at `r` for magnification `zoom`.
 */
declare function lensSample$1(r: number, zoom?: number, edge?: number): number;
/** The squash and stretch of a moving drop: with velocity (`vx`, `vy`) px/s it stretches along the motion. */
declare function dropStretch(vx: number, vy: number, k?: number, max?: number): {
    angle: number;
    sx: number;
    sy: number;
};
type Inline = {
    kind: 'text' | 'code' | 'strong' | 'em' | 'break';
    text: string;
};
/**
 * Splits model output into safe inline pieces: `code`, **strong**, *em* and line breaks; everything else is text.
 * Nothing is ever treated as HTML, so the pieces can go straight into `textContent`. An unclosed marker stays text.
 */
declare function inlineParts(src: string): Inline[];
/** Splits text into words with their trailing spaces kept, so revealing them one by one never reflows the line. CJK runs split per character. */
declare function streamWords(text: string): string[];
/** The part of `text` up to and including its last finished sentence (for the live region), or '' when none ends yet. */
declare function settledText(text: string): string;
type JobState = 'queued' | 'running' | 'done' | 'failed' | 'cancelled';
declare const JOB_STATES: readonly JobState[];
/** A copy of `list` with the item at `from` moved to `to` (both clamped). */
declare function moveItem$1<T>(list: readonly T[], from: number, to: number): T[];
/** Where a dragged row of height `rowH` that started at `index` lands after moving `dy` px, in a list of `n`. */
declare const dropIndex: (index: number, dy: number, rowH: number, n: number) => number;
/** Counts per state and the overall progress (0–1) of the jobs that are not cancelled. */
declare function queueSummary(jobs: readonly {
    state: string;
    progress?: number;
}[]): {
    total: number;
    progress: number;
} & Record<JobState, number>;
interface GraphNode {
    id: string;
    title: string;
    x: number;
    y: number;
    inputs: string[];
    outputs: string[];
}
interface GraphEdge {
    from: string;
    out: string;
    to: string;
    in: string;
}
/**
 * Reads a graph from JSON (`{ nodes: [{ id, title, x, y, inputs, outputs }], edges: [{ from, out, to, in }] }`).
 * Bad JSON gives an empty graph; ids are cleaned (letters, digits, `_` and `-`), duplicate nodes dropped, numbers
 * held to ±100000, and edges that point at a missing node or port, or connect a node to itself, are dropped.
 */
declare function parseGraph(json: string | null | undefined, limit?: number): {
    nodes: GraphNode[];
    edges: GraphEdge[];
};
/** A stable key for an edge: `from.out>to.in`. */
declare const edgeKey: (e: GraphEdge) => string;
/** True when adding `from → to` would close a loop (there is already a path from `to` back to `from`). */
declare function makesCycle(edges: readonly GraphEdge[], from: string, to: string): boolean;
/** An SVG path for a wire from an output at (`x1`, `y1`) to an input at (`x2`, `y2`): an S-curve that leaves rightwards. */
declare function wire(x1: number, y1: number, x2: number, y2: number): string;
/** Snaps to a `grid` px grid (no snapping when `grid` is 0 or less). */
declare const snapGrid: (v: number, grid: number) => number;
/** `m:ss.t` (or `h:mm:ss.t`) for a time in seconds; negative or bad times read as 0. */
declare function clipTime(sec: number, tenths?: boolean): string;
/**
 * Holds a trim range to the clip: `start` ≥ 0, `end` ≤ `duration`, at least `min` seconds long. Moving one handle
 * (`moving`) never shifts the other unless it has to.
 */
declare function trimRange(start: number, end: number, duration: number, min?: number, moving?: 'start' | 'end' | 'both'): {
    start: number;
    end: number;
};
/** `count` waveform peaks (0–1) from a list (`0.2,0.8,…`) or, when none is given, a steady pseudo-random wave from `seed`. */
declare function clipPeaks(list: string | null | undefined, count?: number, seed?: number): number[];
/** The visible window [from, to] (seconds) of a clip `duration` long zoomed `zoom`× and scrolled to `offset` (0–1). */
declare function clipWindow(duration: number, zoom: number, offset: number): {
    from: number;
    to: number;
};
/**
 * Where a `bw` × `bh` toolbar goes for a selection box (`x`, `y`, `w`, `h`) inside a `vw` × `vh` area: centred above
 * the selection with a `gap`, moved below it when there is no room above, and kept `pad` px inside the edges.
 */
declare function toolbarSpot(sel: {
    x: number;
    y: number;
    w: number;
    h: number;
}, bw: number, bh: number, vw: number, vh: number, gap?: number, pad?: number): {
    x: number;
    y: number;
    below: boolean;
    arrow: number;
};
/** The tone arm's rest angle and its angles over the lead-in groove and the run-out groove (degrees). */
declare const ARM_REST = 0;
declare const ARM_START = 18;
declare const ARM_END = 38;
/** The arm angle while playing a share `p` (0–1) of the side. */
declare const armAngle: (p: number) => number;
/** The share (0–1) of the side under the needle at arm angle `deg`, or −1 when the arm is off the record. */
declare const armProgress: (deg: number) => number;
/** Degrees per second of a platter at `rpm`. */
declare const platterSpeed: (rpm: number) => number;
/**
 * The platter's speed after `dt` seconds of a motor pulling it to `target`°/s: it spins up over about `spinUp` s and,
 * with the motor off (target 0), coasts down over about `spinDown` s.
 */
declare function platterStep(speed: number, target: number, dt: number, spinUp?: number, spinDown?: number): number;
/** The playback rate a hand on the record makes: its turning speed (°/s) over the motor's, held to ±`max` (backwards when negative). */
declare const scratchRate: (degPerSec: number, rpm: number, max?: number) => number;
/**
 * A URL that is safe to load as an image or a media file: http(s), blob:, a relative path, or a `data:image/` /
 * `data:audio/` URI. Anything else (javascript:, other data: types, protocol-relative tricks) gives ''.
 */
declare function safeMediaUrl(src: string | null | undefined): string;
/**
 * Fills `{name}` slots in a phrase from `vars` (unknown slots stay as written), so a widget's spoken and shown phrases
 * can be translated whole through a `*-label` attribute: `fillText('Moved {title} to {n}', { title: 'A', n: 2 })`.
 * The result is plain text for `textContent` or an ARIA attribute, never HTML.
 */
declare const fillText: (phrase: string, vars: Record<string, string | number>) => string;

/**
 * A pan-and-zoom stage for a picture, a map or a diagram. Drag to pan (a flick keeps it gliding and it rubber-bands at
 * the edges), pinch with two fingers to zoom about the fingers (and turn it, with `rotate`), double-tap or double-click
 * to zoom in on a spot and again to zoom back out, and hold Ctrl (or pinch on a trackpad) while scrolling to zoom at the
 * cursor. Plain scrolling still scrolls the page. The stage is focusable: `+` / `-` zoom, arrow keys pan, `[` / `]`
 * turn (with `rotate`), `0` resets. Links and buttons inside still take a tap. Under reduced motion every move is
 * immediate.
 *
 * Attributes: `min` (smallest scale; 1), `max` (largest; 4), `rotate` (allow turning), `label` (accessible name; Zoomable
 * view), `disabled`, `haptics`. Size: `--usa-pinch-height` (320px).
 * Events: `usa:transform` ({ x, y, scale, rotate }) while it moves, `usa:change` (same) when it comes to rest.
 * Properties: `view` (read-only). Methods: `zoomTo(scale, x?, y?)`, `rotateBy(deg)`, `reset()`.
 */
interface UsaPinchStageElement extends UsaElement {
    readonly view: View;
    zoomTo(scale: number, x?: number, y?: number): void;
    rotateBy(deg: number): void;
    reset(): void;
}
declare function definePinchStage(tag?: string): CustomElementConstructor | undefined;

/**
 * A panel with a soft, jelly body. Its outline is a ring of point masses on springs: grab the panel near its edge and
 * pull, and the edge stretches out after your finger (the pull gets harder the further it goes), the content leans
 * after it, and on release the whole outline wobbles back into shape. A press in the middle squashes it a little. The
 * content stays ordinary, selectable and clickable; only a press within `grip` px of the edge pulls. `poke()` and
 * `wobble()` set it moving from script. Under reduced motion the outline stays still.
 *
 * Attributes: `stretch` (furthest pull, px; 56), `grip` (edge band that pulls, px; 26), `radius` (corner radius, px;
 * 24), `stiffness` (spring, 80–600; 260), `damping` (2–30; 9), `label` (names the panel as a region), `haptics`.
 * Colours: `--usa-soft-fill`, `--usa-soft-edge`.
 * Events: `usa:stretch` ({ distance }) while pulled, `usa:release` ({ distance }), `usa:rest` when still again.
 * Methods: `poke(strength?)`, `wobble()`.
 */
interface UsaSoftbodyPanelElement extends UsaElement {
    poke(strength?: number): void;
    wobble(): void;
}
declare function defineSoftbodyPanel(tag?: string): CustomElementConstructor | undefined;

/**
 * A drop of liquid glass that magnifies whatever it sits over. The content is shown through a convex lens: the middle
 * is enlarged, the rim bends the picture back to normal, and the colours split a little at the edge like real glass.
 * Drag the drop (it trails the pointer on a spring and stretches along its path like a moving droplet), move it with
 * the arrow keys, or let it follow a mouse with `follow`. The content underneath stays fully usable; the lens shows a
 * copy that is hidden from screen readers. Without SVG filters it still magnifies. Under reduced motion it moves at
 * once and does not stretch.
 *
 * Attributes: `zoom` (1–4; 1.8), `size` (px, 60–360; 150), `x`, `y` (where it starts, px from the top-left; the
 * middle), `follow` (trail the mouse while it hovers), `aberration` (colour split, px 0–6; 1.5), `label` (Magnifier),
 * `haptics`.
 * Colours: `--usa-lens-rim`, `--usa-lens-tint`.
 * Events: `usa:move` ({ x, y }) when it comes to rest.
 * Properties: `x`, `y` (read). Methods: `moveTo(x, y)`.
 */
interface UsaLiquidLensElement extends UsaElement {
    readonly x: number;
    readonly y: number;
    moveTo(x: number, y: number): void;
}
declare function defineLiquidLens(tag?: string): CustomElementConstructor | undefined;

/**
 * A pearlescent surface whose colour comes from thin-film optics rather than a fixed rainbow. The sheet is coloured by
 * the same formula as a soap bubble or a pearl: the film's thickness and the angle you look from decide which colours
 * reflect. Tilt it (move a pointer over it, drag it with a finger, or focus it and use the arrow keys) and the hues
 * slide across, with a soft specular glint and a brighter rim where the surface turns away (Fresnel). When nobody is
 * touching it the film drifts slowly while it is on screen. The content inside stays plain and readable on a solid
 * backing; the film itself is decoration and hidden from assistive tech. Under reduced motion it does not drift or tilt.
 *
 * Attributes: `thickness` (film thickness in nm, 200–1200; 420), `strength` (how much colour, 0–1; 0.7), `tilt`
 * (largest tilt in degrees, 0–20; 8), `still` (no idle drift), `label` (an accessible name when it is focusable).
 * Colours: `--usa-iris-base` (the sheet under the film), `--usa-iris-ink`.
 * Events: `usa:tilt` ({ x, y }, each −1…1) when a tilt comes to rest.
 * Properties: `tiltX`, `tiltY` (read). Methods: `tiltTo(x, y)`.
 */
interface UsaIridescentSurfaceElement extends UsaElement {
    readonly tiltX: number;
    readonly tiltY: number;
    tiltTo(x: number, y: number): void;
}
declare function defineIridescentSurface(tag?: string): CustomElementConstructor | undefined;

/**
 * A product viewer with real materials. One object (a vessel, a puck or a knob) stands on a studio turntable; drag to
 * turn it (it keeps spinning from a fling and eases to a stop), pinch or Ctrl + scroll to zoom, double-tap to reset.
 * The swatches below swap the material, and the change is animated: colour, metalness, roughness, clearcoat, brushed
 * anisotropy, thin-film iridescence, sheen and glass transmission all blend from one to the next.
 *
 * With the `spatial-instruments` runtime module registered it renders in WebGL through Three.js (physically based
 * materials under a room environment, a soft contact shadow, the pixel ratio lowered while a slow device drags,
 * nothing drawn off screen, and recovery after a lost GPU context). Without it, or without WebGL, it draws a shaded
 * CSS version of the same object and material, so the control always works.
 *
 * Keys on the viewer: ← → turn, ↑ ↓ tilt, + − zoom, 0 reset. The swatches are a radio group (arrow keys).
 * Attributes: `model` (vessel, puck, knob), `material` (brushed, anodized, ceramic, silicone, pearl, glass),
 * `materials` (which swatches to offer, comma-separated ids or `id:Name` pairs to rename them; all), `spin` (turn
 * slowly while idle), `label` (Product), `haptics`. Words, for another language: `material-label` (Material),
 * `viewer-label` (3D viewer), `hint-label` ({material}. Turned {deg} degrees, zoom {zoom} times. Arrow keys turn and
 * tilt, plus and minus zoom, 0 resets.).
 * Events: `usa:material` ({ material, name }), `usa:rotate` ({ yaw, pitch } in degrees, at rest), `usa:zoom` ({ zoom }).
 * Properties: `material` (read and write), `yaw` (read, degrees). Methods: `turnTo(deg)`, `zoomTo(z)`, `reset()`.
 */
interface UsaProductStageElement extends UsaElement {
    material: string;
    readonly yaw: number;
    turnTo(deg: number): void;
    zoomTo(zoom: number): void;
    reset(): void;
}
declare function defineProductStage(tag?: string): CustomElementConstructor | undefined;

/**
 * A liquid orb for a voice or AI assistant. Its surface swells and churns differently in each state: calm when idle,
 * rising with the voice while listening, swirling while thinking, pulsing with the reply while speaking, and settling
 * to a still warm red on an error. Feed it a live `level` (0–1, for example from an audio meter) and it follows it like
 * a VU meter, quick up and slow down. Every change between states is blended, never cut.
 *
 * It is a real button: press it (or Enter / Space) to start or stop; with `toggle` it reports pressed / not pressed.
 * The state is also written out as text in a status line, so it never depends on colour or motion alone.
 *
 * With the `spatial-instruments` runtime module it renders a shaded 3D orb in WebGL (Fresnel rim, thin-film sheen,
 * paused off screen, recovers from a lost context); without it, an SVG orb with the same motion. Under reduced motion
 * the orb holds still and only its colour and the text change.
 *
 * Attributes: `state` (idle, listening, thinking, speaking, error), `level` (0–1), `toggle`, `pressed`, `label`
 * (Assistant), `size` (px, 80–360; 160), `states` (the words for the five states, comma-separated, for another
 * language; Ready,Listening,Thinking,Speaking,Something went wrong), `haptics`.
 * Events: `usa:press` ({ pressed, state }).
 * Properties: `state`, `level`, `pressed` (read and write, no re-render).
 */
interface UsaFluidOrbElement extends UsaElement {
    state: OrbState;
    level: number;
    pressed: boolean;
}
declare function defineFluidOrb(tag?: string): CustomElementConstructor | undefined;

type AiStreamState = 'idle' | 'thinking' | 'streaming' | 'done' | 'error' | 'stopped';
/**
 * The answer panel of an AI assistant, built for text that arrives in bursts. Feed it chunks with `push()` as they
 * come off the network; it reveals them as a steady flow of words (catching up quickly when it falls behind, never
 * waiting on a slow chunk), each word easing in. While nothing has arrived it shows a thinking state with the time
 * spent; while streaming, a caret and a Stop button; afterwards, Copy and Retry. `code`, **bold**, *italic* and line
 * breaks are formatted; nothing in the text is ever treated as HTML.
 *
 * Screen readers hear finished sentences as they complete (not every word), then "Response complete". Under reduced
 * motion words appear without easing.
 *
 * Text already inside the element is shown as a finished answer.
 * Attributes: `speed` (words per second at a steady pace, 5–200; 40), `label` (Assistant response), and the words it
 * shows or speaks: `thinking-label` (Thinking), `stop-label` (Stop), `copy-label` (Copy), `copied-label` (Copied),
 * `retry-label` (Retry), `stopped-label` (Stopped), `done-label` (Response complete), `error-label` (The response could
 * not be completed.).
 * Events: `usa:state` ({ state }), `usa:done` ({ text }), `usa:stop` ({ text }), `usa:copy` ({ text }), `usa:retry`.
 * Properties: `state`, `text` (read). Methods: `start()`, `push(chunk)`, `finish()`, `fail(message?)`, `stop()`,
 * `reset()`.
 */
interface UsaAiStreamElement extends UsaElement {
    readonly state: AiStreamState;
    readonly text: string;
    start(): void;
    push(chunk: string): void;
    finish(): void;
    fail(message?: string): void;
    stop(): void;
    reset(): void;
}
declare function defineAiStream(tag?: string): CustomElementConstructor | undefined;

interface QueueJob {
    id: string;
    title: string;
    state: JobState;
    /** 0–1, for a running job. */
    progress?: number;
    /** A short line under the title (size, model, time left). */
    detail?: string;
}
/**
 * A queue of generation jobs (images, renders, exports) that people can manage while it runs. Each row shows the job,
 * its state in words and a progress bar; queued and running jobs can be cancelled, failed or cancelled ones retried,
 * finished ones removed. Drag a row by its handle to change the order (the others make room as it passes), or focus
 * the handle and use ↑ ↓ (Home / End for the ends). Rows glide to their new places when the order changes or a job is
 * added or removed. The header sums up the queue. Changes are announced politely; titles are only ever text.
 *
 * Attributes: `jobs` (JSON: [{ id, title, state, progress, detail }]; state is queued, running, done, failed or
 * cancelled), `label` (Generation queue), `haptics`. Words, for another language: `states` (the five state names,
 * comma-separated; Queued,Running,Done,Failed,Cancelled), `cancel-label`, `retry-label`, `remove-label`, `empty-label`
 * (Nothing in the queue), `progress-label` (Overall progress), and the spoken phrases `move-label` (Move {title},
 * position {n} of {total}), `moved-label` (Moved {title} to position {n} of {total}), `removed-label` ({title} removed).
 * Events: `usa:cancel`, `usa:retry`, `usa:remove` ({ id }), `usa:reorder` ({ order, id, from, to }),
 * `usa:change` ({ jobs }).
 * Properties: `jobs` (read and write). Methods: `addJob(job)`, `updateJob(id, patch)`, `removeJob(id)`.
 */
interface UsaGenerationQueueElement extends UsaElement {
    jobs: QueueJob[];
    addJob(job: Partial<QueueJob>): void;
    updateJob(id: string, patch: Partial<QueueJob>): void;
    removeJob(id: string): void;
}
declare function defineGenerationQueue(tag?: string): CustomElementConstructor | undefined;

type Graph = {
    nodes: GraphNode[];
    edges: GraphEdge[];
};
/**
 * A node editor for pipelines and flows (an AI workflow, an audio chain, a data job). Nodes sit on an infinite
 * canvas; drag one by its title to move it (it snaps to the grid when dropped), drag from an output port to an input
 * port to connect them, and the wire follows the pointer as you go. A connection that would create a loop, or join a
 * node to itself, is refused with a short shake and a spoken reason; an input takes one wire, so a new one replaces
 * the old. Drag the empty canvas to pan, Ctrl + scroll or pinch to zoom.
 *
 * Fully keyboard operable: Tab reaches each node, its ports and each wire. On a node title the arrow keys move it by
 * one grid step. On an output port Enter starts a connection; on an input port Enter finishes it; Escape cancels.
 * On a wire, Delete removes it. On the canvas the arrow keys pan, + and − zoom and 0 resets the view.
 * The graph is read from JSON and every value is cleaned; titles are only ever text.
 *
 * Attributes: `graph` (JSON: { nodes: [{ id, title, x, y, inputs, outputs }], edges: [{ from, out, to, in }] }),
 * `grid` (px, 0 for none; 16), `label` (Node editor), `haptics`.
 * Words, for another language (`{name}` slots are filled in): `fit-label` (Fit), `input-label` (Input {port} of
 * {node}), `output-label` (Output {port} of {node}), `wire-label` (Connection from {from} {out} to {to} {in}. Press
 * Delete to remove.), `invalid-label` (Those ports cannot be connected), `self-label` (A node cannot connect to
 * itself), `duplicate-label` (Already connected), `loop-label` (That connection would make a loop), `connected-label`
 * (Connected {from} {out} to {to} {in}), `removed-label` (Removed the connection from {from} to {to}),
 * `cancelled-label` (Connection cancelled), `connecting-label` (Connecting from {node} {port}. Choose an input, or press
 * Escape.), `pick-label` (Choose an output first, then this input).
 * Events: `usa:connect` ({ edge, replaced }), `usa:disconnect` ({ edge }), `usa:move` ({ id, x, y }),
 * `usa:reject` ({ reason, from, to }), `usa:change` ({ graph }).
 * Properties: `graph` (read and write). Methods: `connect(edge)`, `disconnect(edge)`, `fit()`.
 */
interface UsaNodeCanvasElement extends UsaElement {
    graph: Graph;
    connect(edge: GraphEdge): boolean;
    disconnect(edge: GraphEdge): void;
    fit(): void;
}
declare function defineNodeCanvas(tag?: string): CustomElementConstructor | undefined;

/**
 * A clip trimmer like the one in a video or voice-memo editor: a waveform with a selected range, a handle at each
 * end, a playhead and a play button. Drag a handle to trim (the range never gets shorter than `min`), drag the middle
 * of the selection to slide the whole range, tap anywhere on the wave to move the playhead. Zoom in with the buttons,
 * Ctrl + scroll or a pinch for fine cuts; the view follows a handle dragged past its edge. Playback plays the selected
 * range only, through a linked `<video>` or `<audio>` (`for`) or, without one, as a preview of the playhead.
 *
 * The two handles and the playhead are sliders with their times spoken (← → 0.1 s, Shift 1 s, Page Up / Down 5 s,
 * Home / End). Space on the trimmer plays and pauses.
 *
 * Attributes: `duration` (seconds; read from the media when linked; 30), `start`, `end` (seconds), `min` (shortest
 * range; 0.5), `peaks` (waveform heights 0–1, comma-separated; a generated wave otherwise), `for` (id of a media
 * element), `loop`, `label` (Clip), `haptics`. Words, for another language: `start-label` (Start), `end-label` (End),
 * `playhead-label` (Playhead), `play-label` (Play the selection), `pause-label` (Pause), `zoom-in-label` (Zoom in),
 * `zoom-out-label` (Zoom out).
 * Events: `usa:input` ({ start, end }) while trimming, `usa:trim` ({ start, end }) when a trim is let go,
 * `usa:seek` ({ time }), `usa:play`, `usa:pause`.
 * Properties: `start`, `end` (read and write), `duration`, `currentTime` (read). Methods: `play()`, `pause()`,
 * `setRange(start, end)`.
 */
interface UsaClipTrimmerElement extends UsaElement {
    start: number;
    end: number;
    readonly duration: number;
    readonly currentTime: number;
    play(): void;
    pause(): void;
    setRange(start: number, end: number): void;
}
declare function defineClipTrimmer(tag?: string): CustomElementConstructor | undefined;

/**
 * A toolbar that floats up beside selected text, as in a document editor or a reader. Select some text inside the
 * element (with a mouse, a finger or Shift + arrows) and a small bar springs up centred over the selection, flipping
 * below it when there is no room above and staying inside the element's edges; it follows the selection as it grows
 * and goes away when the selection does. Copy is built in; every other action is announced as an event with the
 * selected text, so the page decides what it does.
 *
 * Keyboard: with text selected, Alt + F10 (or Shift + F10) moves into the toolbar; ← → move between its buttons,
 * Escape closes it and returns to the text. Pressing a button never loses the selection.
 *
 * Attributes: `actions` (`id:Label` pairs, comma-separated; copy:Copy,quote:Quote,ask:Ask), `label` (Text actions),
 * `copied-label` (Copied), `failed-label` (Copy failed).
 * Events: `usa:open` ({ text }), `usa:close`, `usa:action` ({ action, text }; cancel it to skip the built-in copy).
 */
interface UsaContextualToolbarElement extends UsaElement {
    readonly selectedText: string;
    close(): void;
}
declare function defineContextualToolbar(tag?: string): CustomElementConstructor | undefined;

/**
 * A record player that behaves like one. Start spins the platter up (it takes a moment to reach speed) and swings the
 * tone arm onto the record; the music begins as the needle lands and the pitch only settles once the platter is up to
 * speed. Stop lifts the arm and the platter coasts down. Lift the arm and set it down anywhere to jump in the side.
 * Put a finger (or the mouse) on the record to slow it, stop it or scratch it backwards and forwards; let go and the
 * motor pulls it back up to speed. 33 / 45 switches the speed.
 *
 * With `src` it plays that audio file (its pitch follows the platter); without one it runs as a silent player of
 * `duration` seconds. The tone arm is a slider (← → 5 s, Shift 30 s, Home / End) and every control is a real button.
 * Under reduced motion the platter does not visibly spin and the arm moves at once.
 *
 * Attributes: `src` (audio URL: http(s), blob:, relative or data:audio), `track` (the track's name; not `title`, which
 * would give the whole player a browser tooltip), `artist`, `cover` (image URL for the record's label), `rpm` (33 or 45;
 * 33), `duration` (seconds without `src`; 180), `label` (Record player), `haptics`. Words, for another language:
 * `start-label` (Start), `stop-label` (Stop), `speed-label` (Speed), `arm-label` (Tone arm: position in the side).
 * Colours: `--usa-deck-body`, `--usa-deck-label`.
 * Events: `usa:play`, `usa:pause`, `usa:seek` ({ time }), `usa:scratch` ({ rate }), `usa:end`.
 * Properties: `playing`, `currentTime` (read). Methods: `start()`, `stop()`, `seek(seconds)`.
 */
interface UsaTurntableElement extends UsaElement {
    readonly playing: boolean;
    readonly currentTime: number;
    start(): void;
    stop(): void;
    seek(seconds: number): void;
}
declare function defineTurntable(tag?: string): CustomElementConstructor | undefined;

/**
 * A surface with continuous-curvature corners (a "squircle"): the corners blend into the straight edges instead of
 * meeting them at the visible seam of a circular arc, the way hardware and app icons are drawn. The outline is a real
 * path, so the fill, the hairline border, the drop shadow and the clipping of the content (pictures, video) all follow
 * the same geometry.
 *
 * The radius can be fixed, per corner, or `auto`: a share of the shorter side, so a chip and a panel built with the
 * same element get corners that suit their size. Inside another squircle, `nested` takes the outer radius minus the
 * distance to the outer edge, so the band between the two stays even all the way round. Hover, focus and press can
 * change the radius; the change runs on a spring and can be interrupted and reversed at any point.
 *
 * Attributes: `radius` (`auto`, one length or four, clockwise from the top left; auto), `smoothing` (0 is a plain
 * circular corner, 1 the smoothest; 0.6), `ratio` (share of the shorter side for `auto`, 0–0.5; 0.16), `min` / `max`
 * (limits for `auto`; 4 / 44), `nested` (derive the radius from the nearest squircle around it), `border` (hairline
 * width in px, 0 for none; 1), `hover-radius`, `press-radius` (radius while hovered or focused, and while pressed),
 * `press` (shrink slightly while pressed), `label` (an accessible name; the element is then a focusable group).
 * Colours: `--usa-sq-fill`, `--usa-sq-edge`, `--usa-sq-shadow` (a CSS `drop-shadow()` list, or `none`); inner
 * space: `--usa-sq-padding` (a nested squircle fills what is left, so the band between the two stays even).
 * Events: `usa:shape` ({ radius, smoothing, width, height }) when the size or the radius settles.
 * Properties: `radius` (read: the radius in use), `path` (read: the outline as an SVG path). Methods: `morph(radius?, smoothing?)`.
 */
interface UsaSquircleElement extends UsaElement {
    readonly radius: number;
    readonly path: string;
    morph(radius?: number, smoothing?: number): void;
}
declare function defineSquircle(tag?: string): CustomElementConstructor | undefined;

/**
 * A small piano keyboard. Each key is a `button` named by its note: press it (pointer, touch or Enter / Space) and it
 * goes down, with a soft tone when `sound` is set; slide a finger across the keys to play them in turn (a glissando).
 * From the keyboard, the row A W S E D F T G Y H U J K… plays the keys like a piano, and the arrow keys move between
 * them. Several keys can be held at once. Under reduced motion the keys show pressed without the travel.
 *
 * Attributes: `from` (lowest note; C4), `keys` (how many semitones; 13, at most 61), `sound`, `label` (the group's
 * name; Piano), `disabled`, `haptics`. Size: `--usa-piano-key` (white key width), `--usa-piano-height`.
 * Events: `usa:note` ({ note, midi, freq }) when a key goes down, `usa:release` ({ note, midi }) when it comes up.
 * Properties: `held` (the notes down). Methods: `play(note, ms?)` (a name like `E4` or a MIDI number).
 */
interface UsaPianoKeysElement extends UsaElement {
    readonly held: string[];
    play(note: string | number, ms?: number): void;
}
declare function definePianoKeys(tag?: string): CustomElementConstructor | undefined;

/**
 * A counting frame in the soroban style: on each rod one bead above the bar is worth five and four below it are worth
 * one each; a bead counts when it is pushed against the bar. Tap a bead and it moves with the beads it pushes, the
 * way a finger moves a run of them at once, and the number below follows. Each rod is a `slider` from 0 to 9 (Up and
 * Down count, a digit key sets it, Left and Right move between rods), and Clear sweeps every bead away. Under reduced
 * motion the beads jump without sliding.
 *
 * Attributes: `rods` (1–13; 5), `value`, `label` (Abacus), `clear-label` (Clear), `disabled`, `haptics`.
 * Size: `--usa-abacus-bead`; colours `--usa-abacus-frame`, `--usa-abacus-bead-color`.
 * Events: `usa:change` ({ value, digits }), `usa:clear`.
 * Properties: `value` (read and write). Methods: `clear()`.
 */
interface UsaAbacusElement extends UsaElement {
    value: number;
    clear(): void;
}
declare function defineAbacus(tag?: string): CustomElementConstructor | undefined;

/**
 * A luggage lock with number wheels. Roll a wheel by dragging it up or down, with the mouse wheel, or with the arrow keys
 * (a digit key sets it); it clicks from number to number and settles on the nearest. When the wheels show `code` the
 * shackle springs up and `usa:unlock` fires; turn any wheel away, or press the shackle, and it locks again. Without
 * `code` it is simply a code entry. Each wheel is a `spinbutton`; Left and Right move between wheels. Under reduced
 * motion the wheels and the shackle move without travel.
 *
 * Attributes: `wheels` (3–8; 4), `value` (the starting digits), `code` (opens at these digits), `label` (Lock),
 * `disabled`, `haptics`. Size: `--usa-lock-cell`; colours `--usa-lock-body`, `--usa-lock-wheel`.
 * Events: `usa:change` ({ value }), `usa:unlock` ({ value }), `usa:lock` ({ value }).
 * Properties: `value` (read and write), `open`. Methods: `lock()`.
 */
interface UsaCombinationLockElement extends UsaElement {
    value: string;
    readonly open: boolean;
    lock(): void;
}
declare function defineCombinationLock(tag?: string): CustomElementConstructor | undefined;

/**
 * A pan balance with a tray of weights. Drag a weight onto a pan, or tap it to move it tray → left → right → tray; the
 * beam tips toward the heavier side, overshooting a little before it settles, and the pans hang straight below it. With
 * `mystery` a box of unknown weight sits on the left pan: balance it to find what it weighs, and it shows its number.
 * Each weight is a `button`; with the keyboard Left and Right put it on a pan and Down sends it back to the tray. The
 * reading is announced. Under reduced motion the beam turns without the swing.
 *
 * Attributes: `weights` (`1|2|2|5|10`; at most 12), `unit` (g), `mystery` (a hidden weight on the left pan), `max-tilt`
 * (degrees; 16), `label` (Balance), `disabled`, `haptics`. Colours `--usa-balance-metal`, `--usa-balance-weight`.
 * Events: `usa:change` ({ left, right, tilt, balanced }), `usa:balance` ({ left, right }) when the pans come level with
 * something on them.
 * Properties: `left`, `right`, `balanced`. Methods: `place(index, side)` (side `left`, `right` or `tray`), `reset()`.
 */
interface UsaBalanceScaleElement extends UsaElement {
    readonly left: number;
    readonly right: number;
    readonly balanced: boolean;
    place(index: number, side: 'left' | 'right' | 'tray'): void;
    reset(): void;
}
declare function defineBalanceScale(tag?: string): CustomElementConstructor | undefined;

/**
 * A row of meshing gears. Grab the first gear (the driver, marked with a crank) and turn it round its centre; every other
 * gear turns with it at the speed its teeth give, neighbours the opposite way, and a flick keeps it spinning until the
 * friction stops it. The readout shows how many turns the last gear makes for one of the driver. With `rpm` a motor turns
 * the driver on its own. The driver is a `slider` (its angle): arrows turn it 15°, Page Up and Page Down a quarter turn.
 * Under reduced motion there is no flick spin and no motor.
 *
 * Attributes: `teeth` (tooth counts, two to five, `24 12 36`), `rpm` (motor speed of the driver; 0), `label` (Gears),
 * `disabled`, `haptics`. Size: `--usa-gear-height`; colours `--usa-gear-metal`, `--usa-gear-driver`.
 * Events: `usa:turn` ({ angle, turns }) as the driver moves, `usa:change` ({ angle, turns }) when it comes to rest.
 * Properties: `angle` (driver, degrees), `ratios`. Methods: `turn(degrees)`.
 */
interface UsaGearTrainElement extends UsaElement {
    readonly angle: number;
    readonly ratios: number[];
    turn(degrees: number): void;
}
declare function defineGearTrain(tag?: string): CustomElementConstructor | undefined;

/**
 * A bank of DIP switches on a red block, the kind set with a pen tip on a circuit board. Each rocker is a `switch`
 * (switch 1 is the lowest bit); flick one with a tap or Space, or run a finger along the bank to set several at once,
 * and the value below is shown in binary, hexadecimal and decimal. Left and Right move between switches, Home and End
 * jump to the ends. Under reduced motion the rockers flip without travel.
 *
 * Attributes: `bits` (1–16; 8), `value`, `label` (DIP switch), `on-label` (ON), `disabled`, `haptics`.
 * Size: `--usa-dip-size`; colours `--usa-dip-body`, `--usa-dip-rocker`.
 * Events: `usa:change` ({ value, bits }) where `bits` is an array of booleans, switch 1 first.
 * Properties: `value` (read and write), `bits`. Methods: `flip(index)`.
 */
interface UsaDipSwitchElement extends UsaElement {
    value: number;
    readonly bits: boolean[];
    flip(index: number): void;
}
declare function defineDipSwitch(tag?: string): CustomElementConstructor | undefined;

/**
 * A sliding tile puzzle: numbered tiles in a frame with one gap. Tap a tile next to the gap, or swipe it, and it slides
 * across; the arrow keys push a tile into the gap from the opposite side. Put them back in order to solve it. Shuffle
 * only ever makes random legal moves from the solved board, so every board can be solved; the first board comes from
 * `seed`, so a page shows the same puzzle on every load (and on the server). A tile in its home place is
 * marked, and the moves are counted. The tiles are `button`s in a `group`, each named by its number, row and column; under reduced motion they jump.
 *
 * Attributes: `size` (2–6; 4), `label` (Puzzle), `shuffle-label` (Shuffle), `moves` (shuffle length; 120), `seed` (1),
 * `solved` (start solved instead of shuffled), `disabled`, `haptics`. Size: `--usa-puzzle-tile`; colours `--usa-puzzle-frame`,
 * `--usa-puzzle-tile-color`.
 * Events: `usa:move` ({ tile, moves, home }), `usa:solve` ({ moves }), `usa:shuffle`.
 * Properties: `board` (row by row, 0 for the gap), `moves`, `solved`. Methods: `shuffle()`, `move(tile)`.
 */
interface UsaSlidingPuzzleElement extends UsaElement {
    readonly board: number[];
    readonly moves: number;
    readonly solved: boolean;
    shuffle(): void;
    move(tile: number): void;
}
declare function defineSlidingPuzzle(tag?: string): CustomElementConstructor | undefined;

/**
 * A clear plastic protractor with a swinging arm. Drag the arm (or anywhere on the half disc) and it follows round the
 * centre; the swept angle fills in, the arc shows it, and the reading names the kind of angle (acute, right, obtuse,
 * straight). It snaps to `step` degrees and gives a tick on every ten. The arm is a `slider` from 0 to 180: arrows move
 * it by `step` (Shift by 10), Page Up and Page Down by 15, Home and End to the ends. Under reduced motion it moves
 * without easing.
 *
 * Attributes: `value` (degrees; 45), `step` (1), `label` (Angle), `disabled`, `haptics`.
 * Size: `--usa-protractor-width`; colours `--usa-protractor-plastic`, `--usa-protractor-arm`.
 * Events: `usa:input` ({ angle, kind }) while it moves, `usa:change` ({ angle, kind }) when it comes to rest.
 * Properties: `value` (read and write).
 */
interface UsaProtractorElement extends UsaElement {
    value: number;
}
declare function defineProtractor(tag?: string): CustomElementConstructor | undefined;

/**
 * A zip that opens onto its content. Pull the tab down and the teeth part above it in a V, the two flaps of fabric
 * spreading to show what is inside; let go past `commit` and it runs to the bottom and the flaps fall open, otherwise it
 * slides back up and closes. The element's own children are the content, and they stay hidden from screen readers until
 * it is open. The pull is a vertical `slider` (0–100%): Down opens, Up closes, Enter or Space opens or closes it fully.
 * Under reduced motion the flaps open and close at once.
 *
 * Attributes: `teeth` (tooth pairs, 8–40; 18), `commit` (0.5–1; 0.85), `open`, `label` (Zip), `disabled`, `haptics`.
 * Size: `--usa-zip-height`; colours `--usa-zip-fabric`, `--usa-zip-teeth`.
 * Events: `usa:input` ({ progress }), `usa:open`, `usa:close`.
 * Properties: `progress` (0–1), `opened`. Methods: `open()`, `close()`.
 */
interface UsaZipperElement extends UsaElement {
    readonly progress: number;
    readonly opened: boolean;
    open(): void;
    close(): void;
}
declare function defineZipper(tag?: string): CustomElementConstructor | undefined;

/**
 * A shelf of books, one for each child element. Every book gets a spine of its own from its title (height, thickness and
 * colour come from the title, so they stay the same on every load); tap one and it slides up off the shelf and tips out
 * while its neighbours lean into the gap, and its content (the child) opens below the shelf. Tap it again, or another
 * book, to put it back. The spines are `button`s with `aria-expanded`; Left and Right move between them, Home and End
 * jump to the ends, Escape puts the open book back. Under reduced motion the books move without the slide.
 *
 * Children: any elements, each with a `title` or `data-title` (the text on its spine). Attributes: `open` (index of the
 * book that starts open), `label` (Bookshelf), `haptics`. Size: `--usa-shelf-height`; colour `--usa-shelf-wood`.
 * Events: `usa:open` ({ index, title }), `usa:close` ({ index, title }).
 * Properties: `index` (the open book, −1 for none). Methods: `show(index)`, `close()`.
 */
interface UsaBookshelfElement extends UsaElement {
    readonly index: number;
    show(index: number): void;
    close(): void;
}
declare function defineBookshelf(tag?: string): CustomElementConstructor | undefined;

/**
 * A two-sided game clock. Each player has a face and a plunger: press yours when your move is done, your time stops
 * (gaining the increment, if there is one) and the other side starts counting down. The first press starts the game
 * with the other side running. A side whose time runs out shows its flag and the clock stops. Under ten seconds the face
 * shows tenths. Pause stops both; reset sets both back. Each plunger is a `button`, and its face's time is read out when
 * it changes hands. The time keeps on a timer, so it stays right off screen; under reduced motion the plungers move
 * without travel.
 *
 * Attributes: `time` (`5+3` = five minutes plus three seconds a move; `90s` for seconds; 5), `left-label` (White),
 * `right-label` (Black), `pause-label` (Pause), `reset-label` (Reset), `label` (Game clock), `disabled`, `haptics`.
 * Colours `--usa-clock-body`, `--usa-clock-face`.
 * Events: `usa:switch` ({ running, left, right }) with `running` `left` or `right` and times in ms, `usa:flag`
 * ({ side }), `usa:pause` ({ left, right }), `usa:reset`.
 * Properties: `running` (`left`, `right` or empty), `left`, `right` (ms left). Methods: `press(side)`, `pause()`,
 * `reset()`.
 */
interface UsaChessClockElement extends UsaElement {
    readonly running: '' | 'left' | 'right';
    readonly left: number;
    readonly right: number;
    press(side: 'left' | 'right'): void;
    pause(): void;
    reset(): void;
}
declare function defineChessClock(tag?: string): CustomElementConstructor | undefined;

/**
 * A spirit level. Tilt it by dragging either end up or down (or with the arrow keys) and the bubble runs to the high
 * end of the vial, lagging a little as liquid does; when it sits between the two lines the vial lights up and the
 * reading says Level. With `sensor` it can follow the tilt of a phone or tablet instead: a button asks for the motion
 * sensor where the browser needs permission, and the reading falls back to dragging when there is none. The level is a
 * `slider` of its tilt in degrees (−45…45): arrows move it by `step`, Page Up and Page Down by 5, Home levels it.
 * Under reduced motion the bubble moves without the lag.
 *
 * Attributes: `value` (tilt, degrees; 3), `step` (0.5), `range` (degrees that send the bubble to the end; 10),
 * `tolerance` (degrees that still count as level; 0.5), `sensor`, `sensor-label` (Use motion sensor), `label`
 * (Spirit level), `disabled`, `haptics`. Size: `--usa-level-width`; colours `--usa-level-body`, `--usa-level-liquid`.
 * Events: `usa:input` ({ angle, level }), `usa:level` ({ angle }) when it comes level, `usa:sensor` ({ on }).
 * Properties: `value` (read and write), `level`.
 */
interface UsaSpiritLevelElement extends UsaElement {
    value: number;
    readonly level: boolean;
}
declare function defineSpiritLevel(tag?: string): CustomElementConstructor | undefined;

/**
 * A pocket calculator. Keys work by press, touch and the computer keyboard (digits, `+ - * /`, Enter or `=`, Escape to
 * clear, Backspace to delete a digit, `%`). It works like the one in a drawer: operations run left to right, `=` again
 * repeats the last step, ÷ 0 shows Error. The display is a live `output`, so a screen reader hears each result; the
 * keys are real `button`s, with the operator held down showing `aria-pressed`. A key press dips the key; under reduced
 * motion it only darkens.
 *
 * Attributes: `value` (the number shown at the start), `label` (Calculator), `sound` (a soft click per key), `disabled`,
 * `haptics`. Colours `--usa-calculator-body`, `--usa-calculator-screen`.
 * Events: `usa:input` ({ key, display }) on every key, `usa:result` ({ value, display, expression }) when `=` gives a
 * result.
 * Properties: `value` (the number shown), `display` (its text). Methods: `press(key)`, `clear()`.
 */
interface UsaCalculatorElement extends UsaElement {
    readonly value: number;
    readonly display: string;
    press(key: string): void;
    clear(): void;
}
declare function defineCalculator(tag?: string): CustomElementConstructor | undefined;

/**
 * A take-a-number machine with its "now serving" sign. Take a number tears a paper ticket off the roll (it slides out of
 * the slot and stays in your hand until the next one); Call next moves the sign on and chimes. The sign and the ticket
 * are live regions: taking a number says your number and how many are ahead of you, calling says the number served.
 * Both are real `button`s; the ticket slides out with travel only when motion is allowed.
 *
 * Attributes: `prefix` (A), `digits` (3), `next` (the next number to give out, 1), `serving` (the number being
 * served, 0), `per` (minutes for each person ahead, 2), `take-label` (Take a number), `call-label` (Call next),
 * `label` (Queue), `sound`, `disabled`, `haptics`. Colours `--usa-ticket-body`, `--usa-ticket-paper`, `--usa-ticket-sign`.
 * Events: `usa:take` ({ number, label, ahead, minutes }), `usa:call` ({ number, label, waiting }).
 * Properties: `serving`, `issued` (the last number given out), `waiting`. Methods: `take()`, `call()`.
 */
interface UsaTicketDispenserElement extends UsaElement {
    readonly serving: number;
    readonly issued: number;
    readonly waiting: number;
    take(): void;
    call(): void;
}
declare function defineTicketDispenser(tag?: string): CustomElementConstructor | undefined;

type Side$1 = 'home' | 'away';
/**
 * A two-team scoreboard with flip-card digits. Each team has a button for every point value (`+1 +2 +3` for
 * basketball, `+1` for most games) and a minus to take a point back; the digit that changes flips down to its new
 * number. A period counter steps on with its own button. Each team's score is a live region, so the new score is read
 * out; the leading side is marked. Under reduced motion the cards change without the flip.
 *
 * Attributes: `home-label` (Home), `away-label` (Away), `home-score`, `away-score` (0), `points` (`1 2 3`; the buttons per team),
 * `period` (1), `periods` (4; 0 hides the counter), `width` (digits per score, 2), `label` (Scoreboard), `disabled`,
 * `haptics`. Colours `--usa-scoreboard-body`, `--usa-scoreboard-card`, `--usa-scoreboard-digit`.
 * Events: `usa:score` ({ side, by, home, away, lead }), `usa:period` ({ period }).
 * Properties: `home`, `away` (scores), `period`. Methods: `add(side, points)`, `setScore(home, away)`,
 * `nextPeriod()`, `reset()`.
 */
interface UsaScoreboardElement extends UsaElement {
    readonly home: number;
    readonly away: number;
    readonly period: number;
    add(side: Side$1, points: number): void;
    setScore(home: number, away: number): void;
    nextPeriod(): void;
    reset(): void;
}
declare function defineScoreboard(tag?: string): CustomElementConstructor | undefined;

/**
 * A stopwatch with laps. Start runs it, Stop holds it; while running the second button takes a lap, while stopped it
 * resets. Laps list newest first, with the fastest and slowest marked once there are two. A sweep hand goes round once a
 * minute (only when motion is allowed). The face is a `timer` that keeps quiet while it counts and reads out when it
 * stops; each lap is announced. The time keeps on the clock, not on frames, so it stays right off screen.
 *
 * Attributes: `label` (Stopwatch), `start-label` (Start), `stop-label` (Stop), `lap-label` (Lap), `reset-label`
 * (Reset), `disabled`, `haptics`. Colours `--usa-stopwatch-face`, `--usa-stopwatch-hand`.
 * Events: `usa:start` ({ elapsed }), `usa:stop` ({ elapsed }), `usa:lap` ({ lap, time, split }), `usa:reset`.
 * Properties: `running`, `elapsed` (ms), `laps` (lap times in ms, oldest first). Methods: `start()`, `stop()`,
 * `lap()`, `reset()`.
 */
interface UsaStopwatchElement extends UsaElement {
    readonly running: boolean;
    readonly elapsed: number;
    readonly laps: number[];
    start(): void;
    stop(): void;
    lap(): void;
    reset(): void;
}
declare function defineStopwatch(tag?: string): CustomElementConstructor | undefined;

/**
 * An elevator: the button panel inside the car beside a shaft that shows where the car is. Press floors in any order;
 * each lights up (`aria-pressed`) until the car stops there. The car keeps going the way it is going while there are
 * calls ahead, then turns round, as real lifts do, and opens its doors at every stop. Open holds the doors, Close shuts
 * them early. The floor display is a live region ("3, going up", "3, doors open"). Under reduced motion the car moves
 * floor to floor without gliding and the doors open without sliding; the timing stays the same.
 *
 * Attributes: `floors` (`B1 1 2 3 4 5`, lowest first), `floor` (where the car starts, the second floor label or the
 * first), `travel-ms` (time between floors, 900), `door-ms` (how long the doors stay open, 1600), `label` (Elevator),
 * `sound` (a chime at each stop), `disabled`, `haptics`. Colours `--usa-elevator-panel`, `--usa-elevator-lit`.
 * Events: `usa:call` ({ floor, index }), `usa:arrive` ({ floor, index }), `usa:door` ({ open, floor }).
 * Properties: `floor` (label where the car is), `index`, `direction` (`up`, `down` or empty), `doorOpen`, `calls`
 * (requested labels). Methods: `call(floor)`, `openDoor()`, `closeDoor()`.
 */
interface UsaElevatorPanelElement extends UsaElement {
    readonly floor: string;
    readonly index: number;
    readonly direction: '' | 'up' | 'down';
    readonly doorOpen: boolean;
    readonly calls: string[];
    call(floor: string | number): void;
    openDoor(): void;
    closeDoor(): void;
}
declare function defineElevatorPanel(tag?: string): CustomElementConstructor | undefined;

/**
 * 17.32 helpers shared by the everyday-machine widgets (calculator, ticket-dispenser, scoreboard, stopwatch,
 * elevator-panel, vending-machine, traffic-light, thermostat, tic-tac-toe, peg-board, drum-pad, music-box). Pure
 * functions with no DOM access, so they are easy to test. Original Motionary designs after machines met every day;
 * nothing is taken from another library or site. Docs: docs/everyday-machines-17-32.md, demo
 * showcase/everyday-machines.html.
 */
/** A pocket calculator's state: what the display shows, the stored left operand and operator, and whether the next
 *  digit starts a new number. `last` lets `=` repeat the last operation, as pocket calculators do. */
interface CalcState {
    display: string;
    acc: number | null;
    op: string | null;
    fresh: boolean;
    error: boolean;
    last: {
        op: string;
        b: number;
    } | null;
}
/** A fresh calculator showing 0. */
declare const calcInit: () => CalcState;
/** A number as a calculator shows it: at most 12 significant digits, no float noise (0.1 + 0.2 → `0.3`), exponent
 *  form for very large or very small numbers, `Error` for anything that is not finite. */
declare function calcFormat(n: number): string;
/** The key a keyboard key stands for on the calculator (`*` → `×`, `/` → `÷`, `Enter` → `=`, `Escape` → `C`,
 *  `Backspace` → `⌫`), or `null`. */
declare function calcKey(key: string): string | null;
/** Presses one key on the calculator and returns the new state (the old one is not changed). Keys: `0`–`9`, `.`,
 *  `+ - × ÷`, `=`, `C` (clear), `⌫` (delete a digit), `±` (sign) and `%` (a hundredth). Operations run left to right,
 *  like a pocket calculator: 2 + 3 × 4 = 20. Division by zero shows Error until C or a digit. */
declare function calcStep(s: CalcState, key: string): CalcState;
/** Presses a run of keys from a fresh calculator (`'12+7='` → `19`), for scripts and tests. */
declare const calcRun: (keys: string) => CalcState;
/** A ticket number as printed: the prefix and the number padded to `digits` (`ticketLabel(7, 'A', 3)` → `A007`).
 *  Numbers wrap after the largest that fits, as the paper roll does (999 → 1). */
declare function ticketLabel(n: number, prefix?: string, digits?: number): string;
/** How many people are ahead of ticket `mine` while `serving` is being served, and the wait in whole minutes at
 *  `perMinutes` minutes each. */
declare function queueAhead(mine: number, serving: number, perMinutes?: number): {
    ahead: number;
    minutes: number;
};
/** The digits of a score for flip cards, padded to `width` (`scoreDigits(7, 2)` → `['0', '7']`); scores below 0
 *  read 0 and very large ones keep all their digits. */
declare const scoreDigits: (n: number, width?: number) => string[];
/** The point buttons of a scoreboard from text such as `1 2 3`: whole numbers 1–99, in order, at most 4. */
declare function parseScorePoints(text: unknown): number[];
/** Which side leads: `home`, `away` or `tie`. */
declare const scoreLead: (home: number, away: number) => "home" | "away" | "tie";
/** Elapsed time as a stopwatch face: `m:ss.cc` under an hour, `h:mm:ss.cc` after (centiseconds, rounded down). */
declare function stopwatchFace(ms: number): string;
/** The fastest and slowest of a list of lap times (indexes), or -1 for both with fewer than two laps. */
declare function lapMarks(laps: number[]): {
    best: number;
    worst: number;
};
/** The floors of an elevator from text such as `B1 1 2 3 4` (lowest first; 2–16 labels of at most 3 characters). */
declare function parseFloors(text: unknown): string[];
/** Where an elevator at floor index `at`, moving in `dir` (1 up, -1 down, 0 idle), goes next among the requested
 *  floors: it keeps its direction while there are calls ahead, then turns round (the common "look" rule). An idle car
 *  goes to the nearest call, upward on a tie. `null` when nothing is requested. */
declare function nextStop(at: number, dir: number, requests: Iterable<number>): {
    floor: number;
    dir: number;
} | null;
/** One slot of a vending machine. */
interface VendItem {
    code: string;
    name: string;
    price: number;
    stock: number;
}
/** The slots of a vending machine from text such as `Water:1.5|Cola:2:0` (name, price and an optional stock, 3 if
 *  left out), coded row by row as A1, A2, A3, B1… with `cols` slots to a row. At most 12 slots. */
declare function parseItems(text: unknown, cols?: number): VendItem[];
/** Whether a slot can be sold with `credit` in the machine: `ok`, `short` (not enough money), `empty` (sold out). */
declare const vendCheck: (credit: number, item: Pick<VendItem, "price" | "stock">) => "ok" | "short" | "empty";
/** The coins to give `amount` back with, largest first, from the coin values the machine takes; counted in cents so
 *  that 0.1 + 0.2 never goes wrong. What cannot be made from them is left out. */
declare function changeCoins(amount: number, coins: number[]): number[];
/** A price or credit with two decimals and an optional currency sign before it (`money(2.5, '¥')` → `¥2.50`). */
declare const money: (n: number, sign?: string) => string;
/** The seconds of the green, yellow and red (walk) phases from text such as `8 2 6` (each 1–120). */
declare function parseTimes(text: unknown): [number, number, number];
/** Where a light cycling green → yellow → red is `ms` after green came on, with the seconds left in that phase
 *  (rounded up), for a light that keeps cycling. */
declare function lightPhase(ms: number, times: [number, number, number]): {
    phase: 'green' | 'yellow' | 'red';
    left: number;
};
/** The angle on a thermostat dial, in degrees clockwise from straight down, of `value` between `min` and `max` on a
 *  dial that sweeps 270°: `min` at 45°, `max` at 315°. */
declare const thermoAngle: (value: number, min: number, max: number) => number;
/** The dial value under a pointer at (`dx`, `dy`) from the dial's centre (screen coordinates, y down), snapped to
 *  `step`; the dead zone at the bottom goes to the nearer end. */
declare function thermoValue(dx: number, dy: number, min: number, max: number, step?: number): number;
/** The room temperature `ms` later, moving toward `target` at `perMinute` degrees a minute and stopping on it. */
declare function thermoDrift(current: number, target: number, ms: number, perMinute?: number): number;
/** What the thermostat is doing: `heat` below the target by more than `band`, `cool` above it, otherwise `idle`. */
declare const thermoMode: (current: number, target: number, band?: number) => "heat" | "cool" | "idle";
/** Celsius to the unit shown: `C` as is, `F` converted, one decimal. */
declare const tempIn: (c: number, unit: string) => number;
/** The winner of a tic-tac-toe board (nine cells of `x`, `o` or ``), with the winning line; `draw` when the board is
 *  full with no line, `null` while play goes on. */
declare function tttWinner(board: string[]): {
    winner: 'x' | 'o' | 'draw';
    line: number[];
} | null;
/** Whose turn it is on a board where `x` moves first. */
declare const tttTurn: (board: string[]) => "x" | "o";
/** The best cell for `player` by full minimax (it never loses), preferring the quickest win and the slowest loss;
 *  among equal cells the centre, then corners, then edges. -1 when the game is over. */
declare function tttBest(board: string[], player: 'x' | 'o'): number;
/** A peg board as text: one line a row, `.` for an empty hole and `1`–`9` for a colour. */
declare const pegEncode: (grid: number[], cols: number) => string;
/** Reads a peg board written by `pegEncode` (also with `/` between rows) into `cols × rows` colour numbers, 0 for
 *  empty; colours above `colours` are dropped. */
declare function pegDecode(text: unknown, cols: number, rows: number, colours?: number): number[];
/** The holes on a straight line between two holes (both included), so a fast stroke leaves no gaps. */
declare function pegLine(a: number, b: number, cols: number): number[];
/** The computer keys that play a 4 × 4 pad, row by row: 1 2 3 4 / Q W E R / A S D F / Z X C V. */
declare const PAD_KEYS: string[];
/** The pad a computer key plays, or -1. */
declare const padKey: (key: string) => number;
/** How a drum sound is made: a tone that falls from `freq` to `to` Hz, noise through a filter at `freq` Hz, or both,
 *  fading over `decay` seconds. Unknown names get a short tone pitched from the name. */
declare function drumVoice(name: string): {
    tone: boolean;
    noise: boolean;
    freq: number;
    to: number;
    decay: number;
};
/** The pad names from text such as `kick|snare|hat` (1–16 pads; the default kit when empty). */
declare function parsePads(text: unknown): string[];
/** The pins of a music box drum as text: one line per note from the highest down, `x` for a pin and `.` for none. */
declare const pinsEncode: (pins: boolean[][]) => string;
/** Reads pins written by `pinsEncode` (also with `/` between rows) for `notes` rows and `steps` columns. */
declare function pinsDecode(text: unknown, notes: number, steps: number): boolean[][];
/** The milliseconds per step of a music box at `tempo` beats a minute, two steps to the beat (eighth notes). */
declare const stepMs: (tempo: number) => number;
/** The notes whose pins sit at `step` (row indexes). */
declare const pinsAt: (pins: boolean[][], step: number) => number[];

/**
 * A vending machine. Put coins in, then choose a slot, either by pressing it behind the glass or by typing its code on
 * the keypad (a letter, then a number). With enough money the spiral turns, the item drops into the tray and the change
 * falls into the coin cup; with too little the display says how much more; an empty slot says Sold out. Coin return
 * gives the money back. Take empties the tray. Every part is a real `button`; the display is a live region. Under
 * reduced motion the item lands in the tray without falling.
 *
 * Attributes: `items` (`Water:1.5|Cola:2|Juice:2.5:0`, name:price[:stock], stock 3 when left out), `cols` (slots to a
 * row, 3), `coins` (the coins it takes, `0.5 1 2`), `currency` (a sign before prices, none), `label` (Vending machine),
 * `disabled`, `haptics`. Colours `--usa-vending-body`, `--usa-vending-glass`, `--usa-vending-display`.
 * Events: `usa:credit` ({ coin, credit }), `usa:vend` ({ code, name, price, change, coins }), `usa:refuse`
 * ({ code, reason, need }) with `reason` `short` or `empty`, `usa:refund` ({ amount, coins }), `usa:take` ({ items }).
 * Properties: `credit`, `items` (the slots with their stock), `tray` (names waiting in the tray). Methods:
 * `insert(coin)`, `choose(code)`, `refund()`, `take()`.
 */
interface UsaVendingMachineElement extends UsaElement {
    readonly credit: number;
    readonly items: VendItem[];
    readonly tray: string[];
    insert(coin: number): void;
    choose(code: string): void;
    refund(): void;
    take(): void;
}
declare function defineVendingMachine(tag?: string): CustomElementConstructor | undefined;

type Phase = 'green' | 'yellow' | 'red';
/**
 * A crossing: a traffic light for cars beside a walk signal with its push button. The cars' light rests on green; Push
 * to cross lights Wait, and after a short while the light goes yellow, then red, and the walk signal shows the walking
 * figure with a countdown of the seconds left; then the cars get green again. With `auto` the light keeps cycling, and a
 * push only cuts the green short. The button is a real `button` (`aria-pressed` while waiting); every change of light
 * is read out. Lamps fade between states, without fading under reduced motion.
 *
 * Attributes: `times` (green, yellow and walk seconds, `8 2 6`), `wait` (seconds between the push and yellow, 1.5),
 * `auto`, `label` (Crossing), `push-label` (Push to cross), `disabled`, `haptics`. Colours `--usa-traffic-body`,
 * `--usa-traffic-green`, `--usa-traffic-yellow`, `--usa-traffic-red`.
 * Events: `usa:request` (), `usa:change` ({ phase, walk }), `usa:count` ({ left }) each second of the walk.
 * Properties: `phase` (`green`, `yellow` or `red`), `walk`, `waiting`. Methods: `request()`.
 */
interface UsaTrafficLightElement extends UsaElement {
    readonly phase: Phase;
    readonly walk: boolean;
    readonly waiting: boolean;
    request(): void;
}
declare function defineTrafficLight(tag?: string): CustomElementConstructor | undefined;

type Mode = 'heat' | 'cool' | 'idle';
/**
 * A round wall thermostat. Turn the ring to set the target (drag round it, or use the arrow keys: one step per press,
 * Page Up and Page Down a whole degree, Home and End the ends). The room temperature drifts toward the target, and the
 * ring glows warm while heating and cool while cooling, then rests when the room gets there. A button switches between
 * °C and °F. The ring is a `slider` whose value text says the target and what it is doing; the room reading is a live
 * region that speaks when the mode changes. Under reduced motion the glow changes without fading.
 *
 * Attributes: `value` (target in °C, 21), `room` (room temperature at the start in °C, 18), `min` (10), `max` (30),
 * `step` (0.5), `rate` (how fast the room moves, degrees a minute, 3), `unit` (`C` or `F`), `label` (Thermostat),
 * `disabled`, `haptics`. Colours `--usa-thermostat-face`, `--usa-thermostat-heat`, `--usa-thermostat-cool`.
 * Events: `usa:input` ({ value }) while turning, `usa:change` ({ value }) when it settles, `usa:mode` ({ mode, room }).
 * Properties: `value` (target °C, settable), `room` (°C), `mode`, `unit`. Methods: `setUnit(unit)`.
 */
interface UsaThermostatElement extends UsaElement {
    value: number;
    readonly room: number;
    readonly mode: Mode;
    readonly unit: 'C' | 'F';
    setUnit(unit: 'C' | 'F'): void;
}
declare function defineThermostat(tag?: string): CustomElementConstructor | undefined;

type Mark = 'x' | 'o';
/**
 * Noughts and crosses on a chalk grid, for two people or against the computer, which plays perfectly (it never loses;
 * the best you can do is draw). Tap a square, or move round the board with the arrow keys and press Enter or Space.
 * A mark is drawn in with a short stroke; three in a row light up and a tally keeps the wins and draws. Every square is a
 * `button` named by its row, column and what is in it; whose turn it is and how a game ended are read out. Under
 * reduced motion marks appear without the stroke.
 *
 * Attributes: `computer` (`o` or `x` for the computer's side; none for two people), `think-ms` (how long the computer
 * waits before its move, 350), `label` (Noughts and crosses), `restart-label` (New game), `disabled`, `haptics`. Colours
 * `--usa-ttt-board`, `--usa-ttt-x`, `--usa-ttt-o`.
 * Events: `usa:move` ({ cell, row, column, player, by }) with `by` `person` or `computer`, `usa:end` ({ winner, line })
 * with `winner` `x`, `o` or `draw`.
 * Properties: `board` (nine cells of `x`, `o` or empty), `turn`, `winner` (empty while playing), `tally`
 * ({ x, o, draw }). Methods: `play(cell)`, `restart()`.
 */
interface UsaTicTacToeElement extends UsaElement {
    readonly board: string[];
    readonly turn: Mark;
    readonly winner: '' | Mark | 'draw';
    readonly tally: {
        x: number;
        o: number;
        draw: number;
    };
    play(cell: number): void;
    restart(): void;
}
declare function defineTicTacToe(tag?: string): CustomElementConstructor | undefined;

/**
 * A peg board for making little pictures. Pick a colour from the tray, then tap holes or draw across them; a quick
 * stroke still fills every hole it crosses. Starting a stroke on a peg of the same colour pulls pegs out instead. From
 * the keyboard, the arrow keys move round the holes, Space or Enter puts in a peg (or takes out a matching one), Delete
 * takes one out and the digit keys pick a colour. Each hole is a `button` named by its row, column and peg; the
 * colours are a radio group. Pegs pop in with a small bounce, which reduced motion leaves out.
 *
 * Attributes: `cols` (12), `rows` (8), `colors` (up to 9 colours, `#e4572e #f3a712 #29bf12 #2f6fde #9b5de5 #1f2125`),
 * `value` (a picture, one line a row of `.` and colour numbers, rows split by `/` or new lines), `label` (Peg board),
 * `clear-label` (Clear), `disabled`, `haptics`. Colours `--usa-peg-board`, `--usa-peg-hole`.
 * Events: `usa:change` ({ value, filled }) after each stroke or key.
 * Properties: `value` (settable picture text), `filled`, `color` (the colour number picked, 1 up). Methods:
 * `pick(color)`, `clear()`.
 */
interface UsaPegBoardElement extends UsaElement {
    value: string;
    readonly filled: number;
    readonly color: number;
    pick(color: number): void;
    clear(): void;
}
declare function definePegBoard(tag?: string): CustomElementConstructor | undefined;

/**
 * A grid of rubber drum pads. Hit a pad with a finger or the mouse (it sounds on the press, not the release, so it keeps
 * time), or play from the computer keyboard while the pads have focus: 1 2 3 4 / Q W E R / A S D F / Z X C V, row by
 * row. With `sound` each pad plays a drum made on the spot (kick, snare, hats, toms, clap and so on); without it the
 * pads only light. Each pad is a `button` named after its drum, with its key shown and given as `aria-keyshortcuts`.
 * A hit flashes the pad; under reduced motion it lights without the squash.
 *
 * Attributes: `pads` (`kick|snare|hat|open hat|…`, up to 16 names), `cols` (4), `label` (Drum pad), `sound`,
 * `disabled`, `haptics`. Colours `--usa-drum-body`, `--usa-drum-pad`, `--usa-drum-hit`.
 * Events: `usa:hit` ({ pad, index, key }) with `key` the computer key when played from the keyboard, `''` otherwise.
 * Properties: `pads` (names), `hits` (count since mount). Methods: `hit(index or name)`.
 */
interface UsaDrumPadElement extends UsaElement {
    readonly pads: string[];
    readonly hits: number;
    hit(pad: number | string): void;
}
declare function defineDrumPad(tag?: string): CustomElementConstructor | undefined;

/**
 * A hand-cranked music box you can write tunes for. The drum is a grid of pins, one row per note (highest at the top)
 * and one column per step: tap a hole to set or pull a pin, or move round with the arrow keys and press Space or Enter.
 * Turn the crank (drag it round, or use the arrow keys on it: one step per press) and every pin under the comb rings;
 * Play turns it for you at the tempo and loops. Pins are `button`s with `aria-pressed`; the crank is a `slider` whose
 * value is the step; the notes that ring are read out. With `sound` each pin rings a bell tone. The comb's teeth
 * shiver when they ring, which reduced motion leaves out.
 *
 * Attributes: `notes` (`C5 D5 E5 G5 A5 C6`, low to high), `steps` (16), `pins` (the tune, one line per note from the
 * highest, `x` for a pin, rows split by `/`), `tempo` (beats a minute, two steps a beat, 100), `label` (Music box),
 * `sound`, `disabled`, `haptics`. Colours `--usa-music-box-body`, `--usa-music-box-drum`, `--usa-music-box-pin`.
 * Events: `usa:step` ({ step, notes }) when the crank reaches a step, `usa:change` ({ pins }) when a pin is set or
 * pulled, `usa:play` (), `usa:stop` ().
 * Properties: `step`, `playing`, `pins` (settable tune text). Methods: `play()`, `stop()`, `turn(steps)`, `toggle(row,
 * step)`.
 */
interface UsaMusicBoxElement extends UsaElement {
    readonly step: number;
    readonly playing: boolean;
    pins: string;
    play(): void;
    stop(): void;
    turn(steps: number): void;
    toggle(row: number, step: number): void;
}
declare function defineMusicBox(tag?: string): CustomElementConstructor | undefined;

/**
 * A celebrate button with an intensity row. The row is a line of grey dots; every step you fill turns its dot into a
 * piece of confetti (a strip, a square, a dot) that pops in with a little spring, and the word at the right names the
 * level (Subtle … Maximum). The newest piece breathes slowly on the shared 5.5 s rhythm of the 18 design direction.
 * Celebrate throws confetti up from the button: a few pieces at the low end, a big burst further up, and the last steps
 * also rain confetti over the whole screen. The pieces flip, flutter and settle like paper and are drawn on one canvas
 * laid over the page (pointer events pass through). The row is a real `slider`: drag or tap it, arrow keys step, Page
 * keys move a quarter, Home and End go to the ends. Under reduced motion nothing flies: a short sprinkle shows round
 * the card and fades where it is.
 *
 * Attributes: `value` (3), `steps` (20, 5–30), `label` (Intensity), `button-label` (Celebrate), `levels` (words from
 * low to high, `|`-separated; Subtle|Cheerful|Party|Wild|Maximum), `colors` (confetti colours, space-separated),
 * `disabled`, `haptics`. Colours `--usa-celebrate-ink`, `--usa-celebrate-paper`, `--usa-celebrate-tray`,
 * `--usa-celebrate-button`.
 * Events: `usa:input` ({ value, level }) while the row moves, `usa:change` ({ value, level }) when it settles,
 * `usa:celebrate` ({ value, level, pieces }) on every throw.
 * Properties: `value`, `level` (the word). Method: `celebrate()` (throws for the current value; returns the pieces).
 */
interface UsaCelebrateElement extends UsaElement {
    value: number;
    readonly level: string;
    celebrate(): number;
}
declare function defineCelebrate(tag?: string): CustomElementConstructor | undefined;

/**
 * A candle in a dish. Press it (or the candle itself as a button with the keyboard) to blow it out, and a curl of smoke
 * rises from the wick; press again to light it. While lit the wax burns down over `burn` minutes and the candle goes
 * out by itself when it is gone. A quick pointer move past the flame is a draft: the flame leans away from the air and
 * settles back. The flame's flicker and glow follow the page breath (`motionary/runtime/breath`) on an 18 page and
 * their own lap otherwise; the burn keeps real time. Under reduced motion the flame stands still and nothing smokes.
 *
 * Attributes: `out` (start blown out), `burn` (minutes for a whole candle, 60), `height` (wax at the start, 0–1, 1),
 * `breath` (`auto`, `page` or `own`), `label` (Candle), `disabled`, `haptics`. Colours `--usa-candle-wax`,
 * `--usa-candle-flame`, `--usa-candle-dish`.
 * Events: `usa:light`, `usa:out` ({ reason: 'blown' | 'burnt' }). Properties: `lit`, `wax` (0–1). Methods: `light()`,
 * `blowOut()`.
 */
interface UsaCandleElement extends UsaElement {
    readonly lit: boolean;
    readonly wax: number;
    light(): void;
    blowOut(): void;
}
declare function defineCandle(tag?: string): CustomElementConstructor | undefined;

/**
 * A lava lamp. Switch it on and the bulb warms the wax pooled at the bottom: once warm it swells, breaks off and rises,
 * cools at the top and sinks back, slowly, the way real lamps take a while to get going. Switch it off and the wax
 * settles. The blobs merge and split through an SVG goo filter. The lamp's halo follows the page breath on an 18 page;
 * the wax moves by its own heat. It pauses off screen; under reduced motion the wax sits still where it is.
 *
 * Attributes: `off` (start switched off), `blobs` (1–8, 5), `seed` (7), `speed` (1; 4 makes it warm four times as
 * fast), `breath` (`auto`, `page` or `own`), `label` (Lava lamp), `disabled`, `haptics`. Colours
 * `--usa-lava-lamp-wax`, `--usa-lava-lamp-water`, `--usa-lava-lamp-metal`.
 * Events: `usa:power` ({ on }), `usa:warm` (the first blob reached the top after switching on).
 * Properties: `on`. Methods: `toggle(on?)`.
 */
interface UsaLavaLampElement extends UsaElement {
    readonly on: boolean;
    toggle(on?: boolean): void;
}
declare function defineLavaLamp(tag?: string): CustomElementConstructor | undefined;

/**
 * A guided breath. Pick a pattern and press Start: the disc fills while you breathe in, stays full while you hold,
 * empties while you breathe out and waits while you rest, with the seconds counted down in the middle and a ring
 * showing how far through each step you are, for a number of rounds. Each step is announced once, so it also works
 * with the screen off and a screen reader on. While idle the disc follows the page breath on an 18 page (5.5 s, the
 * same as the Calm pattern) and its own slow lap otherwise. The pattern keeps its own seconds. Under reduced motion
 * the disc does not grow; the words and the count still guide you.
 *
 * Attributes: `pattern` (`box`, `478`, `calm`, `sigh` or up to four numbers of seconds: in, hold, out, rest; `box`),
 * `rounds` (1–20, 4), `breath` (`auto`, `page` or `own`), `label` (Breathing guide), `disabled`, `haptics`. Colour
 * `--usa-breath-guide-color`.
 * Events: `usa:phase` ({ phase, round, seconds }), `usa:done` ({ rounds }). Properties: `running`, `pattern` (seconds).
 * Methods: `start()`, `stop()`.
 */
interface UsaBreathGuideElement extends UsaElement {
    readonly running: boolean;
    readonly pattern: number[];
    start(): void;
    stop(): void;
}
declare function defineBreathGuide(tag?: string): CustomElementConstructor | undefined;

/**
 * A bedside heart monitor. A green trace sweeps across the screen at the set rate, writing over the last pass with a
 * small gap ahead of it, and the heart beside the number beats with it. The rate is a spin button (arrow keys, Page
 * Up/Down by ten, or the − and + buttons); outside the alarm limits the number turns red and LOW or HIGH blinks. With
 * `sound`, every beat beeps (after your first press, as browsers ask). The heartbeat keeps its own time; only the
 * baseline's slow wander follows the page breath, the way breathing moves a real trace. It pauses off screen; under
 * reduced motion it shows a still strip of beats.
 *
 * Attributes: `bpm` (20–250, 72), `low` (50), `high` (120), `sound`, `breath` (`auto`, `page` or `own`), `label`
 * (Heart rate), `disabled`, `haptics`. Colours `--usa-heart-monitor-screen`, `--usa-heart-monitor-trace`,
 * `--usa-heart-monitor-alarm`.
 * Events: `usa:change` ({ bpm }), `usa:alarm` ({ state: 'low' | 'high' | null, bpm }), `usa:beat` ({ bpm }).
 * Properties: `bpm` (settable), `alarm`.
 */
interface UsaHeartMonitorElement extends UsaElement {
    bpm: number;
    readonly alarm: 'low' | 'high' | null;
}
declare function defineHeartMonitor(tag?: string): CustomElementConstructor | undefined;

/**
 * A potted plant that needs you now and then. The soil dries out over `dry-hours` (sped up by `speed`, so a demo can
 * dry in a minute); below 0.35 the leaves start to hang and turn dull, and when it is dry they go limp. Water it
 * and drops fall, the soil darkens and the leaves lift back; too much and the pot says it is soggy and drains slowly.
 * The leaves sway gently on the page breath on an 18 page and their own lap otherwise. A meter under the pot shows the
 * moisture to everyone, and a change of state (thirsty, dry, watered) is announced once. Under reduced motion nothing
 * sways or falls; the leaves still show how the plant is.
 *
 * Attributes: `moisture` (0–1.4 at the start, 0.7), `dry-hours` (hours for a wet pot to dry, 72), `speed` (1),
 * `leaves` (3–9, 7), `name` (what the plant is called, Plant), `breath` (`auto`, `page` or `own`), `disabled`,
 * `haptics`. Colours `--usa-houseplant-leaf`, `--usa-houseplant-pot`.
 * Events: `usa:water` ({ moisture }), `usa:thirsty` ({ moisture }) when it first drops below 0.35.
 * Properties: `moisture`, `state` (dry, thirsty, moist, wet or soggy). Methods: `water(amount?)`.
 */
interface UsaHouseplantElement extends UsaElement {
    readonly moisture: number;
    readonly state: string;
    water(amount?: number): void;
}
declare function defineHouseplant(tag?: string): CustomElementConstructor | undefined;

/**
 * A wind chime: metal tubes hung from a wooden bar, longest for the lowest note. Sweep the pointer across them and
 * every tube the stroke passes rings and swings, however fast you go; tap one, or move along them with the arrow keys
 * and press Enter or Space, to strike it alone. Each tube swings as a damped pendulum. With `wind`, a breeze rises and
 * falls on the page breath (18) or its own slow lap and now and then knocks a tube into ringing. With `sound` each
 * strike plays a soft bell at the tube's note (after your first press, as browsers ask). Under reduced motion the
 * tubes do not swing; they still ring and light.
 *
 * Attributes: `notes` (3–8 notes, `C5 D5 E5 G5 A5`), `wind` (0–1, 0), `sound`, `breath` (`auto`, `page` or `own`),
 * `label` (Wind chime), `disabled`, `haptics`. Colours `--usa-wind-chime-tube`, `--usa-wind-chime-wood`,
 * `--usa-wind-chime-sail`.
 * Events: `usa:ring` ({ note, index, by: 'pointer' | 'key' | 'wind' }). Methods: `ring(index)`.
 */
interface UsaWindChimeElement extends UsaElement {
    ring(index: number): void;
}
declare function defineWindChime(tag?: string): CustomElementConstructor | undefined;

/**
 * A lighthouse at dusk that shows a real light characteristic, the code printed on sea charts: `Fl(2) W 10s` is two
 * white flashes every ten seconds. It understands fixed (F), flashing (Fl, with a group), long-flashing (LFl),
 * occulting (Oc, mostly light with short eclipses), isophase (Iso, equal light and dark), quick (Q) and very quick
 * (VQ) lights in white, red, green or yellow. Pick one of the presets or set `light`; the characteristic is spelled out
 * in words underneath. The light keeps its own rhythm, as it must to be recognised; only the sea under it moves on the
 * page breath (18) or its own lap. It pauses off screen; under reduced motion the sea is still and the lamp switches
 * without a fade.
 *
 * Attributes: `light` (`Fl(2) W 10s`), `presets` (codes separated by `|`, or `none` to hide the list), `breath`
 * (`auto`, `page` or `own`), `label` (Lighthouse), `disabled`. Colours `--usa-lighthouse-sky`, `--usa-lighthouse-sea`,
 * `--usa-lighthouse-beam`.
 * Events: `usa:change` ({ code, words }) when another light is picked. Properties: `light` (the code, settable), `on`.
 */
interface UsaLighthouseElement extends UsaElement {
    light: string;
    readonly on: boolean;
}
declare function defineLighthouse(tag?: string): CustomElementConstructor | undefined;

/**
 * A cup of tea, made properly. Pick the tea and pour: the water goes in at that tea's temperature (80 °C for green,
 * 95 °C for black, from common brewing guides), the cup colours as it steeps and it tells you when the steeping
 * time is up. Then it cools the way a real cup does (Newton's cooling toward the room), the steam thins as it goes, and
 * the read-out says whether it is scalding, hot, just right, warm or cold. Sip takes a fifth of the cup. `speed` runs
 * the clock faster for a demo. The steam drifts on the page breath (18) or its own lap; the tea keeps real time.
 * Under reduced motion the steam is still and fades with the heat.
 *
 * Attributes: `tea` (green, white, oolong, black or herbal; black), `room` (°C, 21), `speed` (1), `breath` (`auto`,
 * `page` or `own`), `label` (Tea), `disabled`, `haptics`. Colours `--usa-tea-cup-china`.
 * Events: `usa:pour` ({ tea, temp }), `usa:steeped` ({ tea, seconds }), `usa:sip` ({ temp, word, level }),
 * `usa:cool` ({ temp }) when it drops below 35 °C. Properties: `temp`, `level` (0–1), `tea`. Methods: `pour()`,
 * `sip()`.
 */
interface UsaTeaCupElement extends UsaElement {
    readonly temp: number;
    readonly level: number;
    readonly tea: string;
    pour(): void;
    sip(): void;
}
declare function defineTeaCup(tag?: string): CustomElementConstructor | undefined;

/**
 * A wall clock with a seconds pendulum, the kind that has to be wound. It shows your time (or starts at `time`), the
 * pendulum swings once a second in step with the seconds hand, and it strikes the hours and once at the half hour:
 * with `sound` you hear a bell (after your first press, as browsers ask), and the count is announced either way. The
 * spring runs down over `run` minutes; the swing gets smaller as it does, and when it is spent the pendulum and the
 * hands stop, and the clock is slow from then on until you set it, like a real one. Wind turns the key a quarter of a
 * full winding. The pendulum keeps its own time; only the warm light on the wall behind follows the page breath (18)
 * or its own lap. Under reduced motion the pendulum hangs still and the clock still keeps time.
 *
 * Attributes: `time` (`HH:MM` or `HH:MM:SS` to start at, else now), `run` (minutes a full winding lasts, 1–10080, 60),
 * `wound` (0–1 at the start, 1), `sound`, `breath` (`auto`, `page` or `own`), `label` (Clock), `disabled`, `haptics`.
 * Colours `--usa-pendulum-clock-case`, `--usa-pendulum-clock-brass`, `--usa-pendulum-clock-face`.
 * Events: `usa:wind` ({ wound }), `usa:strike` ({ count, hour, minute }), `usa:stop`. Properties: `time` (`HH:MM:SS`
 * shown), `wound` (0–1), `running`. Methods: `wind()`, `set(time)` to set the hands.
 */
interface UsaPendulumClockElement extends UsaElement {
    readonly time: string;
    readonly wound: number;
    readonly running: boolean;
    wind(): void;
    set(time: string): void;
}
declare function definePendulumClock(tag?: string): CustomElementConstructor | undefined;

/**
 * A small aquarium. The fish wander on their own, keeping off the glass; Feed scatters flakes that sink slowly, and
 * every fish turns for the nearest one and eats it when it gets there. Tap the glass (or press Tap the glass) and the
 * fish near it dart away, then calm down. Bubbles rise from the sand; the weed and the light through the water move on
 * the page breath (18) or their own lap. It pauses off screen; under reduced motion the fish stay where they are and
 * feeding just says the fish have eaten.
 *
 * Attributes: `fish` (1–10, 5), `seed` (3), `colors` (fish colours separated by spaces or commas), `breath` (`auto`,
 * `page` or `own`), `label` (Aquarium), `disabled`, `haptics`. Colours `--usa-aquarium-water`, `--usa-aquarium-sand`,
 * `--usa-aquarium-weed`.
 * Events: `usa:feed` ({ flakes }), `usa:eat` ({ fish, left }), `usa:tap` ({ x, y }). Properties: `flakes` (left).
 * Methods: `feed(count?)`, `tap(x?, y?)` (0–1 across and down the tank).
 */
interface UsaAquariumElement extends UsaElement {
    readonly flakes: number;
    feed(count?: number): void;
    tap(x?: number, y?: number): void;
}
declare function defineAquarium(tag?: string): CustomElementConstructor | undefined;

/**
 * The moon tonight, or on any night you like. It works out the moon's age from the length of the lunar month and a
 * known new moon, draws the lit part with the terminator where it falls, and says the phase, how much is lit and when
 * the next full and new moons are (good to a day or so; it is an average month, not an almanac). Drag across the moon,
 * or use the arrow keys (a day), Page Up and Page Down (a week) and Home (back to today), to move through the days.
 * The soft glow around it follows the page breath (18) or its own lap. Under reduced motion the glow is still.
 *
 * Attributes: `date` (an ISO date or date-time to show, else now), `locale` (for the dates, the page's language),
 * `breath` (`auto`, `page` or `own`), `label` (Moon), `disabled`. Colours `--usa-moon-phase-light`,
 * `--usa-moon-phase-dark`.
 * Events: `usa:change` ({ date, age, lit, phase }) when the day moves. Properties: `date` (a Date, settable), `age`,
 * `lit`, `phase`.
 */
interface UsaMoonPhaseElement extends UsaElement {
    date: Date;
    readonly age: number;
    readonly lit: number;
    readonly phase: string;
}
declare function defineMoonPhase(tag?: string): CustomElementConstructor | undefined;

/**
 * A paper pinwheel on a stick. Drag it round and let go, or flick it, and it keeps the spin you gave it and coasts to
 * a stop on air drag; hold Blow (or press and hold Space or Enter on the wheel) and it speeds up as long as you blow.
 * The turns a minute are shown, and announced when it comes to rest. When nobody is spinning it, a light breeze rocks
 * it on the page breath (18) or its own lap. Under reduced motion it turns without animating: the read-out still says
 * how fast.
 *
 * Attributes: `blades` (3–8, 4), `friction` (how fast it slows, per second, 0.9), `colors` (blade colours separated
 * by spaces or commas), `breath` (`auto`, `page` or `own`), `label` (Pinwheel), `disabled`, `haptics`. Colour
 * `--usa-pinwheel-stick`.
 * Events: `usa:spin` ({ rpm }) when you set it going, `usa:stop` when it comes to rest. Properties: `rpm`, `angle`.
 * Methods: `spin(degPerSec)`.
 */
interface UsaPinwheelElement extends UsaElement {
    readonly rpm: number;
    readonly angle: number;
    spin(degPerSec: number): void;
}
declare function definePinwheel(tag?: string): CustomElementConstructor | undefined;

/**
 * A letter scale with a postage table. Put something on the pan (arrow keys 5 g a step, Shift 50 g, Page Up / Down
 * 100 g, Home empties it, or `weigh(g)` from script) and the needle swings over on `spring.alive` and settles; the read
 * out gives the band and the postage. Heavier than the last band, the price turns red and the scale says so.
 *
 * Attributes: `value` (grams, 0), `max` (2000), `rates` (`"20:0.85, 100:1.35, …"`, top weight : price), `currency` (€),
 * `label` (Letter scale), `disabled`, `haptics`. Events: `usa:input` and `usa:change` ({ value, band, price }), where
 * `band` is the band name or `null` when it is over. Properties: `value`, `band`, `price`.
 */
interface UsaPostageScaleElement extends UsaElement {
    value: number;
    readonly band: string | null;
    readonly price: number | null;
    weigh(g: number): void;
}
declare function definePostageScale(tag?: string): CustomElementConstructor | undefined;

/**
 * Sealing an envelope with wax. Hold Press seal (pointer, Space or Enter) and the wax spreads under the seal; after
 * `hold` ms in all it sets and the mark shows. Let go early and it waits where it is: hold again to finish. Break seal
 * cracks a set seal; the next press starts a fresh one. The candle flame breathes in light on the page breath while the
 * seal is on screen. Under reduced motion the wax appears in steps, with no spread.
 *
 * Attributes: `sealed` (start sealed), `hold` (ms, 1200), `label` (Wax seal), `disabled`, `haptics`. Events:
 * `usa:input` ({ progress }) while it is pressed, `usa:seal` when it sets, `usa:break` when it is broken. Properties:
 * `sealed`, `progress`; methods `seal()`, `break()`.
 */
interface UsaWaxSealElement extends UsaElement {
    readonly sealed: boolean;
    readonly progress: number;
    seal(): void;
    break(): void;
}
declare function defineWaxSeal(tag?: string): CustomElementConstructor | undefined;

/**
 * A postmark canceller. Set the date on the daily wheel (arrow keys a day, Page Up / Down a week, or `value`), then press
 * Cancel and the ring with the town and the date inks onto the stamp; the count goes up. The ink comes up on
 * `spring.alive` and then stands still. Under reduced motion it is simply there.
 *
 * Attributes: `value` (`YYYY-MM-DD`, 2026-12-22), `town` (MOTIONARY), `label` (Postmark), `disabled`, `haptics`. Events:
 * `usa:change` ({ value }) when the date changes, `usa:stamp` ({ value, text, count }) for each cancel. Properties:
 * `value`, `count`; method `stamp()`.
 */
interface UsaPostmarkElement extends UsaElement {
    value: string;
    readonly count: number;
    stamp(): void;
}
declare function definePostmark(tag?: string): CustomElementConstructor | undefined;

/**
 * A sorting frame of nine pigeonholes, A to J. The next letter waits in the tray with its code; pick the hole whose
 * letter starts the code (arrow keys move between holes, Enter or Space drops; or click). The right hole takes it and the
 * stack in that hole grows; the wrong one hands it back. The stack grows on `spring.alive` and then stands still.
 *
 * Attributes: `letters` (codes, `"A12, F3, C7, J1, B4"`), `label` (Sorting frame), `disabled`, `haptics`. Events:
 * `usa:sort` ({ code, hole, correct }) for each drop, `usa:done` ({ sorted }) when the tray is empty. Properties:
 * `left` (codes still to sort), `counts` (letters per hole); method `drop(hole)`.
 */
interface UsaPigeonholesElement extends UsaElement {
    readonly left: string[];
    readonly counts: number[];
    drop(hole: number): boolean;
}
declare function definePigeonholes(tag?: string): CustomElementConstructor | undefined;

/**
 * A post office box door with a 40-number combination dial. Turn the dial (arrow keys one number, Shift five, or drag
 * round it) and press Enter or Set to take the number under the mark; three right numbers open the box, a wrong one
 * clears what was dialled. The dial turns on `spring.alive` and then stands still; under reduced motion it jumps.
 *
 * Attributes: `code` (three numbers 0–39, `"12-30-7"`), `value` (the number under the mark, 0), `label` (PO box),
 * `disabled`, `haptics`. Events: `usa:input` ({ value }) as the dial turns, `usa:open` when the code is right,
 * `usa:fail` ({ got }) when a number is wrong. Properties: `value`, `open`; methods `enter()` (take the number),
 * `close()`.
 */
interface UsaPoBoxElement extends UsaElement {
    value: number;
    readonly open: boolean;
    enter(): void;
    close(): void;
}
declare function definePoBox(tag?: string): CustomElementConstructor | undefined;

/**
 * A sheet of stamps on perforated paper. Tear one off and it goes from the bottom right corner, the way a sheet is used;
 * the next stamp to go is outlined. A new sheet puts them all back. Nothing on the sheet moves at rest.
 *
 * Attributes: `rows` (3, 1–6), `cols` (4, 1–8), `face` (the value printed on each stamp, `0.85`), `label` (Stamps),
 * `disabled`, `haptics`. Events: `usa:tear` ({ left }) for each stamp, `usa:empty` when the last one goes, `usa:refill`.
 * Properties: `left`; methods `tear()`, `refill()`.
 */
interface UsaStampSheetElement extends UsaElement {
    readonly left: number;
    tear(): boolean;
    refill(): void;
}
declare function defineStampSheet(tag?: string): CustomElementConstructor | undefined;

/**
 * A franking meter: four number wheels set the postage (up and down arrows turn the focused wheel, left and right move
 * between wheels), and Print runs a strip with the amount out of the slot; the count of strips goes up. The strip slides
 * out on `spring.alive` and stays. The meter's display breathes in light on the page breath while it is on screen.
 *
 * Attributes: `value` (the postage, `1.35`; up to 99.99), `currency` (€), `label` (Franking meter), `disabled`,
 * `haptics`. Events: `usa:change` ({ value, cents }) when a wheel turns, `usa:print` ({ value, cents, count }).
 * Properties: `value` (a number), `count`; method `print()`.
 */
interface UsaFrankingMeterElement extends UsaElement {
    value: number;
    readonly count: number;
    print(): void;
}
declare function defineFrankingMeter(tag?: string): CustomElementConstructor | undefined;

/**
 * A pneumatic tube between counters. Pick where the capsule should go (arrow keys move between the stations, or click),
 * press Send and the capsule runs along the tube on `spring.alive`; it arrives after 600 ms plus 350 ms a stop, the lamp
 * at that station lights and the capsule stands still there. The lit lamp breathes in light on the page breath while it
 * is on screen. Under reduced motion the capsule is simply there.
 *
 * Attributes: `stations` (2–6 names, `"Counter, Sorting, Office, Vault"`), `at` (index of the station holding the
 * capsule, 0), `label` (Tube), `disabled`, `haptics`. Events: `usa:send` ({ from, to }), `usa:arrive` ({ at, station }).
 * Properties: `at`, `busy`; method `send(to)`.
 */
interface UsaPneumaticTubeElement extends UsaElement {
    readonly at: number;
    readonly busy: boolean;
    send(to: number): boolean;
}
declare function definePneumaticTube(tag?: string): CustomElementConstructor | undefined;

/**
 * Tying up a parcel. Wrap takes the twine round the box (twice along, twice across); once it has gone round four times
 * Tie makes the knot, which pulls up on `spring.alive` and stands still. Untie takes it all off again.
 *
 * Attributes: `wraps` (0–4 to start with), `tied`, `label` (Parcel), `disabled`, `haptics`. Events: `usa:wrap`
 * ({ wraps }), `usa:tie`, `usa:untie`. Properties: `wraps`, `tied`; methods `wrap()`, `tie()`, `untie()`.
 */
interface UsaParcelTwineElement extends UsaElement {
    readonly wraps: number;
    readonly tied: boolean;
    wrap(): boolean;
    tie(): boolean;
    untie(): void;
}
declare function defineParcelTwine(tag?: string): CustomElementConstructor | undefined;

/**
 * A letter opener. Run the blade along the top of the envelope (drag it, or the arrow keys 5 % a step, Page Up / Down
 * 25 %, End all the way); once the slit reaches the far end the letter rises out on `spring.alive` and stands still. New
 * letter puts a fresh envelope down. Under reduced motion the letter is simply out.
 *
 * Attributes: `value` (how far the blade is, 0–100), `label` (Letter opener), `disabled`, `haptics`. Events:
 * `usa:input` ({ value }) as the blade moves, `usa:open` when the envelope is slit, `usa:reset`. Properties: `value`,
 * `open`; method `reset()`.
 */
interface UsaLetterOpenerElement extends UsaElement {
    value: number;
    readonly open: boolean;
    reset(): void;
}
declare function defineLetterOpener(tag?: string): CustomElementConstructor | undefined;

/**
 * A mail bag on the sorting floor. Add letter drops one in (hold it to keep adding), the contents rise on
 * `spring.alive` and stand still, and the weight shows underneath; when the bag reaches its limit it says Full and takes
 * no more. Empty tips it out.
 *
 * Attributes: `value` (letters in it, 0), `weight` (grams per letter, 50), `max` (kilograms the bag takes, 5), `label`
 * (Mail bag), `disabled`, `haptics`. Events: `usa:change` ({ value, kg }), `usa:full`, `usa:empty` ({ was }).
 * Properties: `value`, `full`; methods `add(n)`, `empty()`.
 */
interface UsaMailBagElement extends UsaElement {
    value: number;
    readonly full: boolean;
    add(n?: number): number;
    empty(): void;
}
declare function defineMailBag(tag?: string): CustomElementConstructor | undefined;

/**
 * A letterbox in a front door. Post a letter (the flap button, Space or Enter, or `post()`): the flap swings in on
 * `spring.alive`, overshoots a little, falls back shut and stands still, and the count of letters behind the door goes
 * up. Under reduced motion the flap does not swing; the count still changes.
 *
 * Attributes: `value` (letters already through, 0), `label` (Letterbox), `disabled`, `haptics`. Events: `usa:post`
 * ({ value }). Properties: `value`; method `post()`.
 */
interface UsaMailSlotElement extends UsaElement {
    value: number;
    post(): void;
}
declare function defineMailSlot(tag?: string): CustomElementConstructor | undefined;

/**
 * An enlarger timer that counts in f-stops. The time is set in thirds of a stop from a base time (each stop doubles the
 * light): the arrow keys on the display go a third of a stop, Page Up / Down a whole stop, Home back to the base. Expose
 * turns the enlarger lamp on and counts down to zero; press it again (Stop) to cut the exposure short. The display gives
 * off light and breathes in light on the page breath while it is on screen; the count is the same under reduced motion.
 *
 * Attributes: `value` (the base time in seconds, 12), `label` (Enlarger timer), `disabled`, `haptics`. Events:
 * `usa:change` ({ value, thirds }), `usa:start` ({ seconds }), `usa:done` ({ seconds, count }), `usa:cancel`
 * ({ left }). Properties: `value` (seconds), `thirds`, `running`, `left`, `count`; methods `expose()`, `stop()`.
 */
interface UsaEnlargerTimerElement extends UsaElement {
    value: number;
    thirds: number;
    readonly running: boolean;
    readonly left: number;
    readonly count: number;
    expose(): boolean;
    stop(): void;
}
declare function defineEnlargerTimer(tag?: string): CustomElementConstructor | undefined;

/**
 * A darkroom safelight. A switch turns it on and off and a pair of filters (amber or red) sets its colour; the read out
 * says whether that filter is safe with the material you are handling (`paper`: variable-contrast paper, graded paper or
 * ortho film), from a simple guide: amber for paper, red for graded paper and ortho film. Check your own paper's data
 * sheet. While it is on, the lamp gives off light and breathes in light on the page breath; off, it is dark and still.
 *
 * Attributes: `on`, `filter` (amber | red), `paper` (vc | graded | ortho), `label` (Safelight), `disabled`, `haptics`.
 * Event: `usa:change` ({ on, filter, safe }). Properties: `on`, `filter`, `safe`; method `toggle()`.
 */
interface UsaSafelightElement extends UsaElement {
    on: boolean;
    filter: string;
    readonly safe: boolean;
    toggle(): void;
}
declare function defineSafelight(tag?: string): CustomElementConstructor | undefined;

/**
 * A line of processing trays (developer, stop bath, fixer by default). Put the print in starts the clock in the first
 * tray; Move on takes it to the next tray once its time is up, and not before. The picture comes up in the developer on
 * `spring.alive`, quick at first and then slower, and stays. The clock runs at `speed` times real time (10 by default,
 * so a minute of developer takes six seconds). It is a clock, so it keeps running off screen. Reset takes the print
 * out.
 *
 * Attributes: `trays` (`"Developer:60, Stop:15, Fixer:120"`, 2 to 5 baths with their seconds), `speed` (10), `label`
 * (Processing trays), `disabled`, `haptics`. Events: `usa:move` ({ tray, name }), `usa:ready` ({ tray, name }) when a
 * tray's time is up, `usa:finish`, `usa:reset`. Properties: `at` (the tray the print is in, −1 before), `elapsed`
 * (seconds in this tray), `finished`; methods `move()`, `reset()`.
 */
interface UsaProcessTraysElement extends UsaElement {
    readonly at: number;
    readonly elapsed: number;
    readonly finished: boolean;
    move(): boolean;
    reset(): void;
}
declare function defineProcessTrays(tag?: string): CustomElementConstructor | undefined;

/**
 * The film advance lever and frame counter on a camera top. Press the lever (click, Space or Enter) and it swings out
 * on `spring.alive` and falls back, and the counter wheel turns to the next frame: S before the first, then 1 to
 * `frames`, then E once the roll is used, when the lever stops. Rewind takes the roll back to S. Under reduced motion
 * the lever does not swing; the counter is the same.
 *
 * Attributes: `value` (frames shot, 0), `frames` (36), `label` (Film advance), `disabled`, `haptics`. Events:
 * `usa:advance` ({ frame }), `usa:end` when the roll is used, `usa:rewind` ({ was }). Properties: `value`, `frames`;
 * methods `advance()`, `rewind()`.
 */
interface UsaFilmAdvanceElement extends UsaElement {
    readonly value: number;
    readonly frames: number;
    advance(): boolean;
    rewind(): void;
}
declare function defineFilmAdvance(tag?: string): CustomElementConstructor | undefined;

/**
 * A step wedge on a light box with a densitometer probe. Move the probe along the wedge (drag it, or the arrow keys a
 * step, Page Up / Down five steps, Home and End) and it reads the density of the step under it and the share of light
 * that step lets through (density is log10 of one over the transmission). The probe follows on `spring.alive` and
 * stands still; the light box gives off light and breathes in light on the page breath while it is on screen.
 *
 * Attributes: `value` (the step, 0), `steps` (21), `increment` (density between steps, 0.15), `label` (Step wedge),
 * `disabled`, `haptics`. Event: `usa:change` ({ step, density, transmission }). Properties: `value`, `density`,
 * `transmission`.
 */
interface UsaStepWedgeElement extends UsaElement {
    value: number;
    readonly density: number;
    readonly transmission: number;
}
declare function defineStepWedge(tag?: string): CustomElementConstructor | undefined;

/**
 * A negative carrier: the frame that holds the negative in the enlarger. Turn it a quarter left or right and flip it
 * over (emulsion up or down) to get the picture the right way round on the easel. The negative turns the shortest way
 * on `spring.alive` and flips through edge-on on the same spring, then stands still. The keys R and L turn it and F
 * flips it while the carrier has focus. Under reduced motion it is simply turned.
 *
 * Attributes: `rotate` (0, 90, 180 or 270), `flip`, `label` (Negative carrier), `disabled`, `haptics`. Event:
 * `usa:change` ({ rotate, flip }). Properties: `rotate`, `flip`; methods `turn(dir)` (+1 right, −1 left), `flipOver()`.
 */
interface UsaNegativeCarrierElement extends UsaElement {
    readonly rotate: number;
    readonly flip: boolean;
    turn(dir: number): void;
    flipOver(): void;
}
declare function defineNegativeCarrier(tag?: string): CustomElementConstructor | undefined;

/**
 * A test strip: one strip of paper given a run of exposures, each band longer than the one before, so you can pick the
 * time that prints best. The bands go half a stop apart (`mode="stops"`, each 1.41 × the last) or by the same step each
 * time (`mode="linear"`), and each prints darker by the light it got. Pick a band (click, or the arrow keys: it is a
 * radio group) and it tells you that band's time. Nothing moves; the press sinks and lands on the spring.
 *
 * Attributes: `base` (seconds for the first band, 2), `count` (bands, 6), `mode` (stops | linear), `value` (the picked
 * band, none), `label` (Test strip), `disabled`, `haptics`. Event: `usa:change` ({ index, seconds }). Properties:
 * `value` (−1 before a pick), `seconds` (null before a pick), `times`.
 */
interface UsaTestStripElement extends UsaElement {
    value: number;
    readonly seconds: number | null;
    readonly times: number[];
}
declare function defineTestStrip(tag?: string): CustomElementConstructor | undefined;

/**
 * The aperture ring of an enlarging lens. Turn it a whole stop at a time (the arrow keys on the ring, Home and End for
 * the ends, or Open up and Stop down) and the iris opens or closes on `spring.alive` while the ring turns to the mark,
 * then both stand still. It also keeps your exposure: give it a time at one stop (`time` at `value`) and it tells you
 * the time that gives the same print at the stop you turn to (each stop halves or doubles it).
 *
 * Attributes: `value` (the f-number, 8), `time` (seconds at that stop, 12), `label` (Lens aperture), `disabled`,
 * `haptics`. Event: `usa:change` ({ f, stops, seconds }), where `stops` is how far it is from where it started.
 * Properties: `value` (the f-number), `seconds`.
 */
interface UsaLensApertureElement extends UsaElement {
    value: number;
    readonly seconds: number;
}
declare function defineLensAperture(tag?: string): CustomElementConstructor | undefined;

/**
 * A darkroom thermometer that works out the developing time. Set the temperature of the developer (drag up and down
 * the tube, or the arrow keys half a degree, Page Up / Down two degrees) and the column rises or falls on
 * `spring.alive` and stands still; the read out gives the time for that temperature from the time at 20 °C (`time`),
 * about 8 % shorter a degree warmer, the usual rule of thumb. Outside 18 to 24 °C it warns you.
 *
 * Attributes: `value` (°C, 20), `time` (seconds at 20 °C, 540), `label` (Developer thermometer), `disabled`, `haptics`.
 * Event: `usa:change` ({ temp, seconds, range }), `range` being `in range`, `too cold` or `too warm`. Properties:
 * `value`, `seconds`.
 */
interface UsaChemThermometerElement extends UsaElement {
    value: number;
    readonly seconds: number;
}
declare function defineChemThermometer(tag?: string): CustomElementConstructor | undefined;

/**
 * An enlarging easel. Two blades set the size of the picture on the paper and the borders round it: the side blade sets
 * the width and the bottom blade the height (each is a slider: the arrow keys a millimetre, Page Up / Down a
 * centimetre), and the corner where they meet drags both at once. The picture stays centred, the read out gives its
 * size and the border each side, and the blades follow on `spring.alive` and stand still. A blade cannot leave less
 * than `min-border` mm of border.
 *
 * Attributes: `paper` (5x7, 8x10, 11x14, a4, or `203x254` in mm; 8x10), `width` and `height` (mm of picture; the paper
 * less 15 mm each side), `min-border` (mm, 5), `label` (Easel), `disabled`, `haptics`. Event: `usa:change` ({ width,
 * height, border }), `border` being [side, top] in mm. Properties: `width`, `height`, `border`.
 */
interface UsaEnlargingEaselElement extends UsaElement {
    readonly width: number;
    readonly height: number;
    readonly border: [number, number];
}
declare function defineEnlargingEasel(tag?: string): CustomElementConstructor | undefined;

/**
 * A paper trimmer for cutting test strips from a sheet. Set the guide on the ruler (drag it, or the arrow keys a
 * millimetre, Page Up / Down a centimetre) to the width of strip you want, then Cut: the arm comes down on
 * `spring.alive` and goes back up, a strip of that width comes off and the sheet gets shorter. It will not cut a strip
 * narrower than 10 mm or wider than what is left. New sheet puts a whole one down.
 *
 * Attributes: `length` (mm of sheet, 254), `value` (mm of strip, 40), `label` (Paper trimmer), `disabled`, `haptics`.
 * Events: `usa:change` ({ value }) as the guide moves, `usa:cut` ({ width, left, count }), `usa:reset`. Properties:
 * `value`, `left` (mm of sheet), `count` (strips cut); methods `cut()`, `reset()`.
 */
interface UsaPaperTrimmerElement extends UsaElement {
    value: number;
    readonly left: number;
    readonly count: number;
    cut(): boolean;
    reset(): void;
}
declare function definePaperTrimmer(tag?: string): CustomElementConstructor | undefined;

/**
 * A paper safe: the light-tight box photographic paper is kept in. Open the drawer (a disclosure button) and it slides
 * out on `spring.alive`; Take a sheet only works while it is open, and the count goes down until the box is empty.
 * Close it again before the light goes on. The drawer stands still once it is out or in; under reduced motion it is
 * simply open or shut.
 *
 * Attributes: `value` (sheets, 25), `open`, `label` (Paper safe), `disabled`, `haptics`. Events: `usa:open`,
 * `usa:close`, `usa:take` ({ left }), `usa:empty`. Properties: `value`, `open`; methods `toggle()`, `take()`.
 */
interface UsaPaperSafeElement extends UsaElement {
    readonly value: number;
    readonly open: boolean;
    toggle(): void;
    take(): boolean;
}
declare function definePaperSafe(tag?: string): CustomElementConstructor | undefined;

/**
 * A sewing machine. Two dials set the stitch length (0.5 to 5 mm) and the zigzag width (0 for a straight stitch, up
 * to 7 mm): the arrow keys on a dial go half a millimetre. Hold Sew (pointer, Space or Enter) and it sews a stitch every
 * tenth of a second; the read out gives the stitches, the seam sewn and the stitches per inch, and the cloth shows the
 * last stitches in the pattern you set. The needle only moves while it sews. The machine's lamp gives off light and
 * breathes in light on the page breath while it is on screen. Cut thread starts a new seam.
 *
 * Attributes: `length` (mm, 2.5), `width` (mm, 0), `label` (Sewing machine), `disabled`, `haptics`. Events:
 * `usa:change` ({ length, width, kind }), `usa:sew` ({ stitches, seam }), `usa:cut` ({ stitches, seam }). Properties:
 * `length`, `width`, `stitches`, `seam` (mm); methods `sew(n)`, `cut()`.
 */
interface UsaSewingMachineElement extends UsaElement {
    length: number;
    width: number;
    readonly stitches: number;
    readonly seam: number;
    sew(n?: number): number;
    cut(): void;
}
declare function defineSewingMachine(tag?: string): CustomElementConstructor | undefined;

/**
 * The upper-thread tension dial of a sewing machine, with a cut through the seam under it. Turn the dial from 0 to 9
 * (drag round it, or the arrow keys half a step, Page Up / Down two) and the place where the two threads lock moves on
 * `spring.alive`: in the middle of the cloth when the tension suits the fabric, pulled to the top when it is too tight,
 * hanging below when it is too loose. The right setting depends on the fabric (`fabric`: light, medium or heavy).
 *
 * Attributes: `value` (0–9, 4.5), `fabric` (light | medium | heavy), `label` (Thread tension), `disabled`, `haptics`.
 * Event: `usa:change` ({ value, lock, word }), `lock` from −1 (loops under) to 1 (pulled to the top). Properties:
 * `value`, `lock`, `word`.
 */
interface UsaThreadTensionElement extends UsaElement {
    value: number;
    readonly lock: number;
    readonly word: string;
}
declare function defineThreadTension(tag?: string): CustomElementConstructor | undefined;

/**
 * A steam iron. Set the temperature (the arrow keys 10 °C, Page Up / Down 50 °C, Home off) and the read out gives the
 * care-label dots it matches (one up to 110 °C, two up to 150 °C, three above); turn the steam on with the switch, which
 * only works from two dots up. It says when the setting is too hot for the fabric you are pressing (`fabric`). The
 * soleplate warms on `spring.alive` and, while it is hot, gives off light and breathes in light on the page breath.
 *
 * Attributes: `value` (°C, 0 = off), `fabric` (silk | synthetic | wool | cotton | linen), `steam`, `label` (Steam
 * iron), `disabled`, `haptics`. Event: `usa:change` ({ temp, dots, steam, safe }). Properties: `value`, `dots`,
 * `steam`, `safe`.
 */
interface UsaSteamIronElement extends UsaElement {
    value: number;
    steam: boolean;
    readonly dots: number;
    readonly safe: boolean;
}
declare function defineSteamIron(tag?: string): CustomElementConstructor | undefined;

/**
 * A bobbin winder. Hold Wind (pointer, Space or Enter) and thread winds onto the bobbin at `rate` metres a second; the
 * thread on it grows on `spring.alive` and stands still when you let go. It stops by itself when the bobbin is full,
 * the way a winder's stop does: how much a bobbin holds depends on the thread (`weight`: the higher the number, the finer
 * the thread and the more of it fits). Empty takes the thread off.
 *
 * Attributes: `value` (metres on it, 0), `weight` (thread weight, 50), `rate` (metres a second, 8), `label` (Bobbin
 * winder), `disabled`, `haptics`. Events: `usa:input` ({ metres }) while it winds, `usa:full` ({ metres }),
 * `usa:empty`. Properties: `value` (metres), `capacity`, `full`; methods `wind(ms)`, `empty()`.
 */
interface UsaBobbinWinderElement extends UsaElement {
    readonly value: number;
    readonly capacity: number;
    readonly full: boolean;
    wind(ms?: number): number;
    empty(): void;
}
declare function defineBobbinWinder(tag?: string): CustomElementConstructor | undefined;

/**
 * A seam gauge: a short metal rule with a sliding marker. Slide the marker (drag it, or the arrow keys a millimetre,
 * Page Up / Down five) to the seam allowance you want; it snaps to the usual allowances within a millimetre of them
 * (6 mm for quilting, 10 for facings, 15 for dressmaking, 25 for hems) and gives the size in inches to the nearest
 * eighth too. The marker follows on `spring.alive` and stands still.
 *
 * Attributes: `value` (mm, 15), `max` (mm, 50), `label` (Seam gauge), `disabled`, `haptics`. Event: `usa:change`
 * ({ mm, inches, use }), `use` being what the allowance is usually for, or null. Properties: `value`, `inches`, `use`.
 */
interface UsaSeamGaugeElement extends UsaElement {
    value: number;
    readonly inches: string;
    readonly use: string | null;
}
declare function defineSeamGauge(tag?: string): CustomElementConstructor | undefined;

/**
 * A pattern size chart. Enter the bust, waist and hip (three spinbuttons in centimetres: the arrow keys one, Page Up /
 * Down five) and it picks the size to cut: the smallest that fits all three, which is the largest any one of them
 * needs, and it says which measurement decided it. The chart is a made-up table; bring your own with `sizes`.
 *
 * Attributes: `bust`, `waist`, `hip` (cm; 88, 70, 94), `sizes` (`"S:84/66/90, M:88/70/94"`, name:bust/waist/hip),
 * `label` (Size chart), `disabled`, `haptics`. Event: `usa:change` ({ bust, waist, hip, size, by }). Properties:
 * `bust`, `waist`, `hip`, `size` (the size's name), `by`.
 */
interface UsaSizeChartElement extends UsaElement {
    readonly bust: number;
    readonly waist: number;
    readonly hip: number;
    readonly size: string;
    readonly by: 'bust' | 'waist' | 'hip';
    measure(part: 'bust' | 'waist' | 'hip', cm: number): void;
}
declare function defineSizeChart(tag?: string): CustomElementConstructor | undefined;

/**
 * A bolt of fabric on the cutting table. Unroll as much as you want (drag the end, or the arrow keys 10 cm, Page Up /
 * Down a metre); the roll gets thinner and the cloth runs out on `spring.alive`, then both stand still. The read out
 * quotes it the way a shop does: the length rounded up to the next 10 cm, its price at `price` a metre and the area for
 * the bolt's `width`. It cannot unroll more than the bolt holds.
 *
 * Attributes: `value` (metres, 1), `bolt` (metres on the bolt, 10), `width` (cm, 140), `price` (a metre, 12),
 * `currency` (€), `label` (Fabric bolt), `disabled`, `haptics`. Event: `usa:change` ({ metres, cost, area }).
 * Properties: `value`, `cost`, `area`.
 */
interface UsaFabricBoltElement extends UsaElement {
    value: number;
    readonly cost: number;
    readonly area: number;
}
declare function defineFabricBolt(tag?: string): CustomElementConstructor | undefined;

/**
 * Cross-stitch in an embroidery hoop. The cloth is an 8 × 8 grid with the pattern marked in faint dots (a heart by
 * default); stitch a cross on a square by clicking it, or move with the arrow keys and press Space or Enter (it is one
 * tab stop). The read out counts the pattern stitched and the stitches off the pattern; once every pattern square has
 * its cross and nothing is off it, the piece is done. Unpick with the same press.
 *
 * Attributes: `pattern` (64 characters of 0 and 1, row by row; a heart), `label` (Embroidery hoop), `disabled`,
 * `haptics`. Events: `usa:change` ({ done, total, mistakes }), `usa:complete`. Properties: `done`, `total`,
 * `mistakes`, `complete`; method `stitch(i)` (toggles square i).
 */
interface UsaEmbroideryHoopElement extends UsaElement {
    readonly done: number;
    readonly total: number;
    readonly mistakes: number;
    readonly complete: boolean;
    stitch(i: number): boolean;
}
declare function defineEmbroideryHoop(tag?: string): CustomElementConstructor | undefined;

/**
 * A knitting row counter that knows the pattern repeat. Press Row (click, Space or Enter) at the end of each row and it
 * counts the rows, and also the row you are on within the repeat (`repeat` rows long) and the repeats finished; the dots
 * show where you are in the repeat. Undo takes a row back. The count lands on `spring.alive` and stands still.
 *
 * Attributes: `value` (rows, 0), `repeat` (rows in the pattern repeat, 8), `label` (Row counter), `disabled`,
 * `haptics`. Events: `usa:change` ({ rows, row, repeats }), `usa:repeat` ({ repeats }) when a repeat is finished.
 * Properties: `value`, `row`, `repeats`; methods `add()`, `undo()`.
 */
interface UsaKnittingCounterElement extends UsaElement {
    readonly value: number;
    readonly row: number;
    readonly repeats: number;
    add(): void;
    undo(): void;
}
declare function defineKnittingCounter(tag?: string): CustomElementConstructor | undefined;

/**
 * A button gauge card: holes for the usual button sizes in lignes, the trade measure (one ligne is 0.635 mm). Pick the
 * hole your button fits (click, or the arrow keys: it is a radio group) and it gives the button's diameter in
 * millimetres and the buttonhole to sew for it, which is the diameter plus the button's thickness (`thickness`). The
 * holes are drawn at their true size against one another.
 *
 * Attributes: `value` (lignes, 24), `thickness` (mm, 3), `label` (Button gauge), `disabled`, `haptics`. Event:
 * `usa:change` ({ lignes, mm, hole }). Properties: `value` (lignes), `mm`, `hole`.
 */
interface UsaButtonGaugeElement extends UsaElement {
    value: number;
    readonly mm: number;
    readonly hole: number;
}
declare function defineButtonGauge(tag?: string): CustomElementConstructor | undefined;

/**
 * A time picker you set the way you set a mechanical watch. Take hold of the crown and it comes out (it first gives a
 * little, then springs out); roll it up or down and the hands sweep through the gear train: the minute hand, the hour hand
 * at a twelfth of its speed and the day-and-night disc at 6 o'clock at a twenty-fourth, so AM and PM read off the dial.
 * You can also turn the hands round the dial with a finger, or use the wheel or the keys. Let go and the time runs on a
 * little with the flick, settles on the minute, and the crown seats with a click and a glint across the crystal.
 *
 * Each hand has two facets lit from the top left, and the light moves between them as the hand turns. At rest only the
 * light on the crystal breathes (the 18 rest, ±3 %); nothing moves. Reduced motion sets every part at once.
 *
 * Attributes: `value` ("HH:MM", 24 h, "10:10"), `step` (minutes, 1), `clock` (12 or 24, 12), `label` (Time),
 * `disabled`, `haptics`. Events: `usa:input` ({ value, minutes }) while it is being set, `usa:change` ({ value, minutes })
 * when the crown is pushed home on a new time. Properties: `value` ("HH:MM"), `minutes` (0–1439).
 * CSS: `--size` (dial, 220px), `--usa-watch-accent`, `--usa-watch-dial`, `--usa-watch-ink`, `--usa-watch-steel`.
 */
interface UsaWatchCrownElement extends UsaElement {
    value: string;
    minutes: number;
}
declare function defineWatchCrown(tag?: string): CustomElementConstructor | undefined;

/**
 * A length you measure the way an engineer does: slide the jaw open, roll the thumbwheel for the last hair, and read the
 * millimetres off the beam and the hundredths off the vernier, where one line of the vernier stands exactly on a line of
 * the beam. That line is lit in the accent colour, and as the jaw moves the light runs along the vernier from line to line.
 *
 * Drag the jaw (it stays under your finger and runs on a little with a push); roll the thumbwheel up or down for 0.05 mm
 * at a time; the wheel and the keys work too. Closing it, the jaws meet with a small knock. The lock screw on the slider
 * holds the jaw where it is. At rest nothing moves; only the polish on the beam breathes (the 18 rest, ±3 %).
 *
 * Attributes: `value` (mm, 0–100, 25), `label` (Width), `locked`, `disabled`, `haptics`. Events: `usa:input` ({ value })
 * while it moves, `usa:change` ({ value }) once it comes to rest on a new reading, `usa:lock` ({ locked }).
 * Properties: `value` (mm), `locked`. CSS: `--size` (the tool's width, 440px), `--usa-caliper-accent`,
 * `--usa-caliper-steel`, `--usa-caliper-ink`.
 */
interface UsaVernierCaliperElement extends UsaElement {
    value: number;
    locked: boolean;
}
declare function defineVernierCaliper(tag?: string): CustomElementConstructor | undefined;

/**
 * A size you set the way a draughtsman sets a compass: open the legs to the radius, then swing the pencil round and the
 * circle you draw is the size. Seen from above, on a sheet of drafting paper with a 5 mm grid: the needle stays in its
 * prick at the centre, the pencil leg follows your finger, and the hinge stands higher the closer the legs are, so its
 * shadow falls further. Swing a whole turn and the circle closes; the lead lifts and the radius settles on the step.
 *
 * Opening the legs lifts the pencil, so a new radius starts a new line; the last circle you drew stays on the sheet as a
 * faint construction line. The keys and the wheel open the legs too and swing the circle for you. At rest nothing moves;
 * only the light on the hinge breathes (the 18 rest, ±3 %). Reduced motion draws the circle at once.
 *
 * Attributes: `value` (radius in mm, 5–60, 24), `step` (mm, 1), `label` (Radius), `disabled`, `haptics`. Events:
 * `usa:input` ({ radius, diameter }) while the legs move, `usa:change` ({ radius, diameter }) when the pencil lifts on a
 * new radius, `usa:circle` ({ radius }) each time a whole circle is drawn. Properties: `value` (radius, mm).
 * CSS: `--size` (the sheet, 300px), `--usa-compass-accent`, `--usa-compass-paper`, `--usa-compass-ink`.
 */
interface UsaDraftingCompassElement extends UsaElement {
    value: number;
}
declare function defineDraftingCompass(tag?: string): CustomElementConstructor | undefined;

/**
 * Multiplication the way it was done before calculators: by adding lengths. Slide the C scale so its index stands over
 * the first number on D, move the hairline to the second number on C, and read the product on D under the hairline.
 * When the answer would run off the end, the slide is set with its right index instead, as a slide rule is used.
 *
 * Drag the slide along its groove or the cursor along the rule (tap the rule and the hairline comes to your finger);
 * each settles on the nearest mark you could read there. The slide and the cursor are two sliders for the keys. At rest
 * nothing moves; only the reflection on the cursor glass breathes (the 18 rest, ±3 %). The only accent is the hairline.
 *
 * Attributes: `a` (2), `b` (3), `label` (Multiply), `disabled`, `haptics`. Events: `usa:input` ({ a, b, product }) while
 * it moves, `usa:change` ({ a, b, product }) once it settles on a new reading (b and product are null while the hairline
 * is off the slide). Properties: `a`, `b`, `product` (read only). CSS: `--size` (the rule's width, 480px),
 * `--usa-rule-accent`, `--usa-rule-face`, `--usa-rule-ink`.
 */
interface UsaSlideRuleElement extends UsaElement {
    a: number;
    b: number | null;
    readonly product: number | null;
}
declare function defineSlideRule(tag?: string): CustomElementConstructor | undefined;

/**
 * Laying a pattern piece on the grain. Turn the piece on the cloth from 0° to 90° (drag round it, or the arrow keys a
 * degree, Page Up / Down 15°); it snaps to the straight grain (0°), the true bias (45°) and the cross grain (90°) within
 * 3°, and the read out gives about how much a woven cloth stretches cut that way: least along the threads, most on the
 * bias. The piece turns on `spring.alive` and stands still.
 *
 * Attributes: `value` (degrees, 0), `label` (Grainline), `disabled`, `haptics`. Event: `usa:change` ({ angle, grain,
 * stretch }). Properties: `value`, `grain`, `stretch` (%).
 */
interface UsaGrainlineElement extends UsaElement {
    value: number;
    readonly grain: string;
    readonly stretch: number;
}
declare function defineGrainline(tag?: string): CustomElementConstructor | undefined;

/**
 * Sewing on a four-hole button. Pick a hole, then another, and the thread goes between them; each pair takes `passes`
 * passes to hold. Two different pairs make the pattern: a cross (the diagonals) or two parallel bars. Once both pairs
 * have their passes the button is on. A third pair, or a pair that would leave a hole unused, is refused. The holes are
 * buttons; Escape lets go of a picked hole. Start over takes the thread out.
 *
 * Attributes: `passes` (per pair, 3), `label` (Button), `disabled`, `haptics`. Events: `usa:stitch` ({ from, to, count,
 * pattern }), `usa:done` ({ pattern }), `usa:reset`. Properties: `pattern` (cross, parallel or null), `done`; methods
 * `stitch(a, b)`, `reset()`.
 */
interface UsaButtonSewingElement extends UsaElement {
    readonly pattern: 'cross' | 'parallel' | null;
    readonly done: boolean;
    stitch(a: number, b: number): boolean;
    reset(): void;
}
declare function defineButtonSewing(tag?: string): CustomElementConstructor | undefined;

/**
 * A compass rose for setting a bearing. Drag round the dial (or use the arrow keys: 1° a step, Shift 10°, Page Up /
 * Down to the next of the eight points, Home for north) and the needle swings over on `spring.alive`, overshoots a
 * little and settles; near one of the eight points it snaps on and ticks. The luminous tip of the needle breathes in
 * light on the page breath while the compass is on screen. Under reduced motion the needle moves straight there.
 *
 * Attributes: `value` (bearing 0–359, 0), `label` (Bearing), `disabled`, `haptics`. Colours `--usa-compass-needle`,
 * `--usa-compass-face`.
 * Events: `usa:input` and `usa:change` ({ value, point }). Property: `value`.
 */
interface UsaCompassElement extends UsaElement {
    value: number;
}
declare function defineCompass(tag?: string): CustomElementConstructor | undefined;

/**
 * An aneroid barometer. The black hand shows the pressure (950–1050 hPa) against the old words on the dial (Stormy,
 * Rain, Change, Fair, Very dry); turn it by dragging round the dial or with the arrow keys (1 hPa, Page Up / Down
 * 10 hPa). Press Set and the brass hand moves onto the black one, the way you tap and set a real barometer in the
 * morning; from then on it says whether the pressure is rising or falling since. Both hands swing on `spring.alive`.
 * The glass catches the light on the page breath while on screen; reduced motion keeps everything still.
 *
 * Attributes: `value` (hPa, 1013), `set` (the brass hand, hPa; none until Set), `label` (Barometer), `disabled`,
 * `haptics`. Colours `--usa-barometer-hand`, `--usa-barometer-brass`.
 * Events: `usa:input` and `usa:change` ({ value, word, trend }), `usa:set` ({ value }). Properties: `value`, `setPoint`.
 * Method: `setHand()`.
 */
interface UsaBarometerElement extends UsaElement {
    value: number;
    readonly setPoint: number | null;
    setHand(): void;
}
declare function defineBarometer(tag?: string): CustomElementConstructor | undefined;

/**
 * A rain gauge: a graduated glass tube that collects the day's rain. Hold Shower and it rains into the tube, a little
 * at first and faster the longer you hold (Space or Enter hold it too); the water rises on `spring.alive` with a small
 * slop and stands still once it is in. At the top it runs over and says so; Empty pours it out. The reading is a meter
 * with the amount and the words a forecaster would use.
 *
 * Attributes: `value` (mm, 0), `max` (mm the tube holds, 50), `shower` (mm a step, 0.5), `label` (Rain gauge),
 * `disabled`, `haptics`. Colours `--usa-rain-gauge-water`, `--usa-rain-gauge-glass`.
 * Events: `usa:change` ({ value, word }), `usa:full` ({ value, over }), `usa:empty` ({ was }). Property: `value`.
 * Methods: `rain(mm)`, `empty()`.
 */
interface UsaRainGaugeElement extends UsaElement {
    value: number;
    rain(mm?: number): void;
    empty(): void;
}
declare function defineRainGauge(tag?: string): CustomElementConstructor | undefined;

/**
 * A cup anemometer. Set the wind with the slider (0–35 m/s) and the three cups spin up to it with real inertia: they
 * take about a second to get going and coast down when the wind drops. Gust sends a gust through that dies away over
 * three seconds. The reading gives the speed, the turns a minute and the Beaufort force by name. With no wind the cups
 * stand still; off screen the spin is parked; under reduced motion the cups do not turn and the numbers still change.
 *
 * Attributes: `value` (m/s, 0), `max` (35), `label` (Wind), `disabled`, `haptics`. Colours `--usa-anemometer-cup`.
 * Events: `usa:input` and `usa:change` ({ value, force, name }), `usa:gust` ({ peak }). Property: `value`.
 * Method: `gust(peak?)`.
 */
interface UsaAnemometerElement extends UsaElement {
    value: number;
    gust(peak?: number): void;
}
declare function defineAnemometer(tag?: string): CustomElementConstructor | undefined;

/**
 * A garden sundial worked out for its latitude. The gnomon's shadow falls on the true hour lines of a horizontal dial
 * (tan θ = sin φ · tan 15°·(h − 12)), long in the morning, short at noon, long again towards evening. Drag the tip of
 * the shadow round the plate, or use the arrow keys (15 minutes, Page Up / Down an hour), to read any time from 6:00 to
 * 18:00 solar time; with `now` it follows the clock. The shadow swings on `spring.alive` and then stands still.
 *
 * Attributes: `value` (minutes after midnight, solar time, 720), `lat` (latitude, 50), `now` (follow the clock),
 * `label` (Sundial), `disabled`, `haptics`. Colours `--usa-sundial-plate`, `--usa-sundial-shadow`.
 * Events: `usa:input` and `usa:change` ({ value, time }). Property: `value`.
 */
interface UsaSundialElement extends UsaElement {
    value: number;
}
declare function defineSundial(tag?: string): CustomElementConstructor | undefined;

/**
 * A campfire to keep going. Light it, then feed it: each log adds about a third of a full fire and the flames grow
 * with the heat; left alone it burns down over `burn` minutes, gets low and goes out by itself. Put it out and the
 * embers glow on and cool over a minute. While it burns the flames lick (they grow and shrink, they never wander); the
 * embers breathe in light on the page breath. Reduced motion keeps the flames still at their height.
 *
 * Attributes: `lit`, `heat` (0–1, 0.5), `burn` (minutes for a full fire, 10), `label` (Campfire), `disabled`,
 * `haptics`. Colours `--usa-campfire-flame`, `--usa-campfire-log`.
 * Events: `usa:light`, `usa:log` ({ heat }), `usa:out` ({ reason: 'put out' | 'burnt down' }). Properties: `lit`,
 * `heat`. Methods: `light()`, `addLog()`, `putOut()`.
 */
interface UsaCampfireElement extends UsaElement {
    readonly lit: boolean;
    readonly heat: number;
    light(): void;
    addLog(): void;
    putOut(): void;
}
declare function defineCampfire(tag?: string): CustomElementConstructor | undefined;

/**
 * A planisphere: the paper star wheel you turn to the date and hour to see which constellations are up. Turn the wheel
 * by dragging it round (or with the arrow keys: 15 minutes, Page Up / Down an hour) and pick the month with the arrows
 * beside it; the twelve bright constellations that stand above 15° for that night and latitude light up and are named
 * below, highest first. It works out local sidereal time the way the printed rim does, close to a few minutes. The
 * wheel turns on `spring.alive`; the stars breathe in light on the page breath while on screen.
 *
 * Attributes: `value` (local time in minutes after midnight, 1320), `month` (1–12, this month), `day` (15), `lat`
 * (latitude, 50), `label` (Star finder), `disabled`, `haptics`. Colours `--usa-star-finder-sky`, `--usa-star-finder-star`.
 * Events: `usa:input` and `usa:change` ({ value, time, month, up }). Properties: `value`, `month`.
 */
interface UsaStarFinderElement extends UsaElement {
    value: number;
    month: number;
}
declare function defineStarFinder(tag?: string): CustomElementConstructor | undefined;

/**
 * A trail map that works as a stepper: the stops of a walk sit along a dotted path, and a walker moves from one to the
 * next along the path itself (by length, not in a straight line) on `spring.alive`, then stands still. Next and Back
 * step through them, any stop can be picked directly, and the arrow keys move between the stops. The walked part of the
 * path is drawn solid. Reaching the last stop says so.
 *
 * Attributes: `stops` (comma-separated names, 2–9: "Start, Bridge, Lake, Summit"), `value` (index of the current stop,
 * 0), `label` (Trail), `disabled`, `haptics`. Colours `--usa-trail-map-path`, `--usa-trail-map-walker`.
 * Events: `usa:change` ({ index, stop }), `usa:arrive` ({ stop }). Property: `value`. Methods: `next()`, `back()`.
 */
interface UsaTrailMapElement extends UsaElement {
    value: number;
    next(): void;
    back(): void;
}
declare function defineTrailMap(tag?: string): CustomElementConstructor | undefined;

/**
 * A hurricane lantern used as a dimmer. Turn the wick up or down by dragging the lantern up and down, or with the arrow
 * keys (5 %), Page Up / Down (20 %), Home and End; Enter or Space turns it off and back on to where it was. The flame
 * grows and the pool of light around it widens with the square root of the level, as light falls off with distance,
 * and both follow the wick on `spring.alive`. While lit the flame breathes in light on the page breath (on screen
 * only); reduced motion sets the light at once.
 *
 * Attributes: `value` (0–100, 60), `label` (Lantern), `disabled`, `haptics`. Colours `--usa-lantern-light`,
 * `--usa-lantern-frame`.
 * Events: `usa:input` and `usa:change` ({ value, on }). Property: `value`. Method: `toggle()`.
 */
interface UsaLanternElement extends UsaElement {
    value: number;
    toggle(): void;
}
declare function defineLantern(tag?: string): CustomElementConstructor | undefined;

/**
 * A kite on a reel: a number you set by holding a button. Hold Let out (or Reel in) and the line pays out a metre at a
 * time, faster the longer you hold, up to five metres a step; the arrow keys on the reading step by one, Page Up /
 * Down by ten. How high the kite flies comes from the line and the wind (no lift below 2 m/s, up to 60° in a good
 * wind), and the kite climbs or sinks to it on `spring.alive`, its tail trailing, then hangs still.
 *
 * Attributes: `value` (metres of line, 30), `max` (100), `wind` (m/s, 6), `label` (Kite line), `disabled`, `haptics`.
 * Colours `--usa-kite-sail`, `--usa-kite-line`.
 * Events: `usa:change` ({ value, height }). Property: `value`.
 */
interface UsaKiteElement extends UsaElement {
    value: number;
}
declare function defineKite(tag?: string): CustomElementConstructor | undefined;

/**
 * A pair of binoculars with a focus ring. Turn the ring by dragging it sideways (or with the arrow keys; Page Up / Down
 * for big turns) from 2 m to infinity; the view is out of focus by how far the focus stands from the subject in
 * dioptres, the way a lens is, so the last metres matter more than the first. When the subject comes sharp it ticks
 * once and says so. The blur follows the ring on `spring.alive`; under reduced motion it is set at once.
 *
 * Attributes: `value` (focus distance in m, 8), `target` (distance to the subject in m, 40), `label` (Focus),
 * `disabled`, `haptics`. Colours `--usa-binoculars-body`, `--usa-binoculars-sky`.
 * Events: `usa:input` and `usa:change` ({ value, blur, sharp }), `usa:sharp` ({ value }). Property: `value`.
 */
interface UsaBinocularsElement extends UsaElement {
    value: number;
}
declare function defineBinoculars(tag?: string): CustomElementConstructor | undefined;

/**
 * A jar of fireflies used as a counter. Press the jar to catch one more (up to `max`); Let them go opens the lid and
 * they all fly off. Each firefly has its own place in the jar and keeps it: they do not crawl about at rest, they only
 * glow, each at its own point of the same page breath, so the jar flickers softly and never all at once. The glow
 * runs while the jar is on screen and stops under reduced motion; the count is always in words.
 *
 * Attributes: `value` (fireflies in the jar, 3), `max` (12), `label` (Firefly jar), `disabled`, `haptics`. Colours
 * `--usa-firefly-jar-light`, `--usa-firefly-jar-glass`.
 * Events: `usa:change` ({ value }), `usa:release` ({ count }). Property: `value`. Methods: `catchOne()`, `release()`.
 */
interface UsaFireflyJarElement extends UsaElement {
    value: number;
    catchOne(): void;
    release(): void;
}
declare function defineFireflyJar(tag?: string): CustomElementConstructor | undefined;

/**
 * A glass folder (18.7, after a scene in Dario's @dariosolenne clip, 2026-12-19): a pocket of frosted glass with a few
 * papers tucked in behind it. Point at it (or focus it) and the papers lift and fan out like a hand of cards; press it
 * to keep them open. `tone="frost"` blurs the papers, `tone="dark"` is a night folder, `locked` keeps the papers hidden
 * and gives a small shake instead. The round button on the front adds (or, when locked, unlocks).
 *
 * Attributes: `label` (Field notes), `count` (items, 4), `tone` (light | frost | dark), `papers` (1–5, 3), `open`, `locked`.
 * Events: `usa:toggle` ({ open }), `usa:action` ({ action: 'add' | 'unlock' }), `usa:locked` ({}) when a locked folder is pressed.
 * Property: `open`.
 */
interface UsaGlassFolderElement extends UsaElement {
    open: boolean;
}
declare function defineGlassFolder(tag?: string): CustomElementConstructor | undefined;

/**
 * A glass player over a raked sand garden (18.7, after a scene in Dario's @dariosolenne clip, 2026-12-19). Two dark
 * stones sit in sand raked into rings; a pane of glass floats over the garden with the time, play / skip, a volume
 * slider and what comes next. While it plays, a slow swell runs out through the rings around each stone, like a
 * note landing in the sand. It plays no sound itself: it is the interface and reports what the listener does.
 * Under reduced motion the garden holds still.
 *
 * Attributes: `track` (Slow Rake), `artist` (Stillwater), `duration` (seconds, 228), `time` (0), `volume` (0–100, 60),
 * `queue` ("Title|3:42;Other|4:10"), `playing`.
 * Events: `usa:play` / `usa:pause` ({ time }), `usa:seek` ({ time }), `usa:volume` ({ volume }), `usa:skip`
 * ({ direction }), `usa:ended` ({}). Properties: `playing`, `time`.
 */
interface UsaSandPlayerElement extends UsaElement {
    playing: boolean;
    time: number;
}
declare function defineSandPlayer(tag?: string): CustomElementConstructor | undefined;

/**
 * A weather card with frost on its glass (18.7, after a scene in Dario's @dariosolenne clip, 2026-12-19). Ice ferns grow
 * in from the edges of the pane when it comes on screen; a pointer resting on the glass warms a clear spot that slowly
 * frosts over again. Under the reading, a small chart of the road surface for the next hours: drag along it (or use the
 * arrow keys) to read any hour, and the note under it says whether that hour is icy.
 *
 * Attributes: `temp` (°C, -4), `feels` (-9), `label` (Hard frost), `place` (Valley road), `series` (road surface °C,
 * one value an hour), `start` (hour of the first value, 6), `at` (index to read first, 0), `scene` (meadow | none).
 * Events: `usa:scrub` ({ index, hour, temp, ice }). Colours `--usa-frost-ink`, `--usa-frost-accent`.
 */
type UsaFrostCardElement = UsaElement;
declare function defineFrostCard(tag?: string): CustomElementConstructor | undefined;

/**
 * An app sidebar with a slim rail (18.7, after a scene in Dario's @dariosolenne clip, 2026-12-19). A dark glass panel
 * lists the sections; the one you pick turns into a white tab that reaches out into the slim white rail beside it, as
 * if pulled from it, and slides to the next pick on a spring. Below: projects with their counts, storage with a ring
 * and the person signed in. The collapse button folds the panel down to icons. Arrow keys move between sections.
 *
 * Attributes: `name` (Northlight), `role` (Photo studio), `items` ("overview:Overview|invoices:Invoices:2", a third part
 * is a badge), `value` (selected id), `projects` ("Name:count:color|…", colours amber, green, pink, blue, violet),
 * `storage` (percent used, 64), `user` (Ada Moreno), `user-role` (Studio lead), `collapsed`, `backdrop` (bokeh | none).
 * Events: `usa:select` ({ id }), `usa:collapse` ({ collapsed }), `usa:action` ({ action: 'expand-storage' }).
 * Property: `value`.
 */
interface UsaStudioRailElement extends UsaElement {
    value: string;
}
declare function defineStudioRail(tag?: string): CustomElementConstructor | undefined;

/**
 * Reeded glass (18.7, after a scene in Dario's @dariosolenne clip, 2026-12-19): a picture seen through a pane of
 * vertical flutes. Each flute is a small half-cylinder lens that pulls its strip of the picture toward its middle and
 * catches a highlight on one edge, so the image breaks into soft bent slices. The lenses lean after the pointer on a
 * damped follow and settle back; at rest they breathe very slightly. Under reduced motion the pane holds still.
 *
 * Attributes: `src` (an image URL; without it a built-in dusk scene is drawn), `alt`, `flutes` (8–60, 22), `bend`
 * (0–1, 0.6), `caption`. Colour `--usa-fluted-tint`.
 */
type UsaFlutedGlassElement = UsaElement;
declare function defineFlutedGlass(tag?: string): CustomElementConstructor | undefined;

interface FanCard {
    x: number;
    y: number;
    r: number;
}
/**
 * Where the papers inside a folder sit. Closed they stand in a tidy stack just above the rim; open they lift and fan
 * out like a hand of cards (the middle one highest). `n` cards, `open` 0–1.
 */
declare function folderFan(n: number, open: number): FanCard[];
/** Soft "photo" gradients for the papers, by tone. Original colours. */
declare const FOLDER_PHOTOS: Readonly<{
    readonly light: readonly ["linear-gradient(160deg,#f6c99a 0%,#e48a6a 45%,#7b4a5c 100%)", "linear-gradient(170deg,#cfe3f4 0%,#9bb8d6 50%,#55688a 100%)", "linear-gradient(150deg,#f3e6c9 0%,#d8b98a 55%,#9a7650 100%)", "linear-gradient(165deg,#d9ecd9 0%,#9cc6a4 50%,#4f7a62 100%)"];
    readonly frost: readonly ["linear-gradient(160deg,#eef2f6 0%,#cfd8e2 100%)", "linear-gradient(160deg,#e9edf2 0%,#c6cfda 100%)", "linear-gradient(160deg,#f2f4f7 0%,#d5dbe3 100%)"];
    readonly dark: readonly ["linear-gradient(160deg,#ff9a62 0%,#9b2f5f 50%,#2a1730 100%)", "linear-gradient(170deg,#6e7cff 0%,#3a2a6e 55%,#120f22 100%)", "linear-gradient(150deg,#ffcf6b 0%,#c2503a 50%,#2b1410 100%)"];
}>;
type FolderTone = keyof typeof FOLDER_PHOTOS;
declare const folderTone: (v: unknown) => FolderTone;
/** "m:ss". */
declare function clock(s: number): string;
/** "3:42" → 222 (seconds); anything else → 0. */
declare function parseClock(s: string): number;
interface QueueItem {
    title: string;
    length: number;
}
/** "Title|3:42;Other|4:10" → [{ title, length }]. Empty titles are dropped. */
declare function parseQueue(s: string): QueueItem[];
/**
 * The rings raked round a stone: radii from just outside the stone outwards, `gap` apart. While music plays a swell
 * runs outwards (`phase` 0–1) and lifts the ring it passes: `lift` 0–1 per ring.
 */
declare function sandRings(stone: number, count: number, gap: number, phase?: number): {
    r: number;
    lift: number;
}[];
/** "−3, -5 ,-7" → [-3, -5, -7] (the typographic minus works too). Non-numbers are dropped. */
declare function parseSeries(s: string): number[];
/** The value at `k` (0–1) along a series, straight between points. */
declare function seriesAt(values: number[], k: number): number;
/** A smooth SVG path through the series in a `w` × `h` box (top = `hi`, bottom = `lo`); `close` adds the area under it. */
declare function seriesPath(values: number[], w: number, h: number, lo: number, hi: number, close?: boolean): string;
/** What the road does at a surface temperature (°C). */
declare function iceWord(t: number): 'ice' | 'risk' | 'clear';
/** "9:20" for an hour offset from a start hour (wraps at 24). */
declare function hourLabel(start: number, offsetHours: number): string;
/** A frost branch: a seeded random walk from (x, y) heading `a`, with side shoots. Returns line segments. */
declare function frostBranch(seed: number, x: number, y: number, a: number, len: number, depth?: number): [number, number, number, number][];
interface RailItem {
    id: string;
    label: string;
    badge: number;
}
/** "overview:Overview|invoices:Invoices:2" → items (id, label, optional badge). */
declare function parseRail(s: string): RailItem[];
interface RailProject {
    name: string;
    count: number;
    color: string;
}
/** "Lisbon lookbook:34:amber|Studio Vela:9:green" → projects. Unknown colours fall back to grey. */
declare function parseProjects(s: string): RailProject[];
/** The next index for a roving focus: arrows step and wrap, Home / End jump. -1 for other keys. */
declare function railKey(key: string, i: number, n: number): number;
/**
 * How far the picture behind one slice of a flute is shifted sideways. A flute is a half-cylinder lens: the middle
 * shows the picture nearly true, the edges pull it toward the centre and squash it. `u` is the position across the
 * flute (0–1), `width` the flute width in px, `bend` 0–1, `lean` -1–1 tilts the whole lens (follows the pointer).
 */
declare function fluteShift(u: number, width: number, bend: number, lean?: number): number;
/** Brightness of a slice: a highlight on the leading edge and a soft shade on the trailing one (−1 … 1). */
declare function fluteShade(u: number, lean?: number): number;
declare const ORB_STAGES: readonly ["reading", "searching", "weighing", "shaping", "writing", "listening"];
type OrbStage = (typeof ORB_STAGES)[number];
declare const ORB_WORDS: Readonly<Record<OrbStage, string>>;
declare function orbStage(v: unknown, fallback?: OrbStage): OrbStage;
type P3 = [number, number, number];
/** A golden-angle point `i` of `n` on the unit sphere. */
declare function fibSphere(i: number, n: number): P3;
/**
 * Where particle `i` of `n` sits for a stage, in a unit box. reading: three tilted rings (a gyroscope); searching: a
 * loose cloud; weighing: a sphere; shaping: a tight core with a thin halo; writing: a ribbon (a twisted band);
 * listening: a sphere whose radius the element swells with the voice.
 */
declare function orbPoint(stage: OrbStage, i: number, n: number): P3;
/** The stage a run is at after `ms`, `period` ms per stage, looping. */
declare const stageAfter: (ms: number, period?: number) => number;

/**
 * An AI working orb made of points (18.7, after a scene in Dario's @dariosolenne clip, 2026-12-19). A few hundred
 * points turn slowly in space and flow from one shape to the next as the work moves on: three tilted rings while it
 * reads, a loose cloud while it searches, a sphere while it weighs, a tight core while it shapes, a twisted ribbon while
 * it writes, a sphere that swells with the voice while it listens. Status chips around it light up for the current
 * stage, the stage word sits underneath, and a row of dots lets you jump to any stage.
 *
 * Attributes: `stage` (reading | searching | weighing | shaping | writing | listening), `autoplay` (cycle the stages),
 * `period` (ms per stage, 3200), `points` (120–900, 480), `chips` ("Reading your notes|Looking through files|…", one per
 * stage, empty to hide). Colour `--usa-orb-ink`.
 * Events: `usa:stage` ({ stage, index }). Property: `stage`.
 */
interface UsaParticleOrbElement extends UsaElement {
    stage: OrbStage;
}
declare function defineParticleOrb(tag?: string): CustomElementConstructor | undefined;

/**
 * One Drop (18.0, after 观默 @guanmo_ai, 2026-12-09): a round glass with water in it. Press it and one drop falls from
 * the top, lands with a splash and a ring, and the water rises one step; the surface keeps a slow wave on the page's
 * 5.5 s breath. Full, the next press drains it back to empty. A real button with its count in its name.
 * Under reduced motion the level changes with no drop or splash.
 *
 * Attributes: `value` (0), `max` (8), `label` (Water), `unit` (glasses), `sound`, `haptics`.
 * Events: `usa:change` ({ value, max }) after each press.
 * Properties: `value`.
 */
interface UsaDropControlElement extends UsaElement {
    value: number;
}
declare function defineDropControl(tag?: string): CustomElementConstructor | undefined;

/**
 * Plug it in (18.0, after 观默 @guanmo_ai, 2026-12-09): a plug on a soft cable that hangs with real sag. Drag the plug
 * to the socket and it snaps in with a click, the socket lights and the status reads Connected; let go anywhere else and
 * it swings back on the cable. Pull it out the same way. The plug is a button: Enter or Space plugs it in or out.
 * Under reduced motion the plug moves without the swing.
 *
 * Attributes: `connected`, `label` (Connected), `idle-label` (Drag to connect), `sound`, `haptics`.
 * Events: `usa:change` ({ connected }) when it is plugged in or pulled out.
 * Properties: `connected`.
 */
interface UsaCableConnectElement extends UsaElement {
    connected: boolean;
}
declare function cablePath(a: {
    x: number;
    y: number;
}, p: {
    x: number;
    y: number;
}, slack?: number): string;
declare function defineCableConnect(tag?: string): CustomElementConstructor | undefined;

/**
 * Warm light (18.0, after 观默 @guanmo_ai, 2026-12-09): eight small cells, each a thing that gives off warm light — a
 * desk lamp, a candle, a sunrise, a kettle, a window at night, fireflies, a bulb, a fire. Each glows and breathes on the
 * page's 5.5 s clock; press one and its light goes out with a soft fade (press again to light it). A real toggle button.
 * Under reduced motion the glow holds still.
 *
 * Attributes: `name` (one of `WARM_MOMENTS`, lamp), `off`, `label`, `size` (px, 150), `haptics`.
 * Events: `usa:change` ({ name, on }) when it is pressed.
 * Properties: `on`.
 */
interface UsaWarmMomentElement extends UsaElement {
    on: boolean;
}
declare const WARM_MOMENTS: readonly string[];
declare function warmName(v: unknown): string;
declare function defineWarmMoment(tag?: string): CustomElementConstructor | undefined;

/**
 * A fluffy coral mascot (18.0, after 观默 @guanmo_ai, 2026-12-08): a round puff of fur with two dot eyes that breathes on
 * the page's 5.5 s clock, its fur stirring, and blinks now and then. Give it a mood and it shows it: it bounces and
 * squints happily for a right answer, sinks and droops for a wrong one, tilts and looks up while it thinks, and throws
 * its arms up to cheer. `react(mood)` shows a mood for a moment and goes back to idle; made for quiz cards and
 * onboarding. Under reduced motion it changes face without moving.
 *
 * Attributes: `mood` (`idle`, `happy`, `sad`, `think`, `cheer`; idle), `size` (px, 180), `label` (accessible name, Mascot).
 * Events: `usa:mood` ({ mood }) whenever the mood shown changes.
 * Methods: `react(mood, ms = 1600)`.
 */
interface UsaFluffMascotElement extends UsaElement {
    react(mood: string, ms?: number): void;
}
declare const FLUFF_MOODS: readonly ["idle", "happy", "sad", "think", "cheer"];
type FluffMood = (typeof FLUFF_MOODS)[number];
declare function fluffMood(v: unknown): FluffMood;
/** The fur: `n` short strokes around a circle, each a little longer or shorter (seeded, so it is the same every time). */
declare function furStrokes(n?: number, r?: number, cx?: number, cy?: number): string;
declare function defineFluffMascot(tag?: string): CustomElementConstructor | undefined;

/**
 * A jelly switch (18.0, after 观默 @guanmo_ai, 2026-12-08): the knob is a soft, glossy blob. When it travels it
 * stretches along the track, lands with a squash and settles in a few wobbles; the track fills with colour behind it.
 * At rest the knob breathes on the page's 5.5 s clock. A real switch: Enter and Space flip it, it reports `aria-checked`.
 * Under reduced motion it jumps with no stretch or wobble.
 *
 * Attributes: `checked`, `disabled`, `label` (accessible name, also shown beside it), `haptics`.
 * Events: `usa:change` ({ checked }) when the user flips it.
 * Properties: `checked`.
 */
interface UsaJellySwitchElement extends UsaElement {
    checked: boolean;
}
declare function defineJellySwitch(tag?: string): CustomElementConstructor | undefined;

/**
 * A stats gauge (18.0, after 观默 @guanmo_ai, 2026-12-08): 48 ticks on a 240° arc light up one by one while the number
 * counts up to its value (432 by default), then a row of capsule bars (a week, by default) rises under it. With `sound`
 * each lit tick clicks softly and the last one rings. It plays when it scrolls into view and again when `value` changes.
 * Under reduced motion it shows the end state at once.
 *
 * Attributes: `value` (432), `max` (600), `label` (Today), `unit` (kcal), `bars` (`|`-separated numbers),
 * `days` (`|`-separated short labels for the bars), `sound`, `duration` (seconds, 1.6).
 * Events: `usa:settle` ({ value }) when the count lands.
 */
type UsaTickGaugeElement = UsaElement;
declare function defineTickGauge(tag?: string): CustomElementConstructor | undefined;

/**
 * A button still in its protective film (18.0, after 观默 @guanmo_ai, 2026-12-08). The film has a lifted corner; drag
 * it, or just press the button, and the film curls back off the face from that corner and falls away, leaving a fresh
 * button that then works as a normal one (press it and it says Saved). `reset()` puts a new film on.
 * Under reduced motion the film fades out instead of curling.
 *
 * Attributes: `label` (Save), `done-label` (Saved), `peeled` (start without the film), `haptics`.
 * Events: `usa:peel` ({}) when the film comes off, `usa:press` ({ label }) on each press after that.
 * Methods: `reset()`.
 */
interface UsaPeelButtonElement extends UsaElement {
    reset(): void;
}
declare function definePeelButton(tag?: string): CustomElementConstructor | undefined;

/**
 * A floating glass tab bar (18.0, after 观默 @guanmo_ai, 2026-12-07): a frosted pill that bends what is behind it, with a
 * violet droplet under the current tab. Pick another tab and the droplet stretches toward it like a drop of liquid,
 * then pulls its tail in and settles with a small bounce; the icon it lands on lifts and turns white. Tabs are real tabs:
 * arrow keys, Home and End move between them.
 * Under reduced motion the droplet moves without stretching.
 *
 * Attributes: `tabs` (`Label:icon|…`; icons: home, search, heart, bell, user, plus, chat, grid; default Home, Search,
 * Saved, Profile), `value` (selected index, 0), `haptics`.
 * Events: `usa:change` ({ index, label }) when the user picks a tab.
 * Properties: `value`.
 */
interface UsaRefractBarElement extends UsaElement {
    value: number;
}
declare function parseTabs(v: unknown): {
    label: string;
    icon: string;
}[];
declare function defineRefractBar(tag?: string): CustomElementConstructor | undefined;

/**
 * Watch glance cards (18.0, after 观默 @guanmo_ai, 2026-12-07): 20 small rounded-square cards in black and orange, each
 * one glance of a watch: a label, one big number and one small moving figure (a filling ring, a heartbeat line, bars, a
 * dial, a wave or a pulsing dot), all on the page's 5.5 s breath. Set `value` (and `label`, `unit`) to show your own.
 * Under reduced motion the figures hold still.
 *
 * Attributes: `name` (one of `GLANCE_CARDS`, heart), `value`, `label`, `unit`, `progress` (0…1, for ring / bars / dial),
 * `size` (px, 168).
 */
type UsaGlanceCardElement = UsaElement;
type Kind = 'ring' | 'line' | 'bars' | 'dial' | 'wave' | 'dot';
interface Glance {
    label: string;
    value: string;
    unit: string;
    kind: Kind;
    p: number;
}
declare const GLANCE_CARDS: readonly string[];
declare function glanceName(v: unknown): string;
declare function glanceInfo(name: string): Glance;
declare function defineGlanceCard(tag?: string): CustomElementConstructor | undefined;

/**
 * Iridescent edge light (18.0, after 观默 @guanmo_ai's "First Cut" editor, 2026-12-06): wrap any panel and a thin
 * band of colour — violet, blue, mint, peach — runs around its edge with a soft bloom outside it, the way an app shows
 * that something is working on this panel. The band travels once around every 5.5 s and swells with the page's breath;
 * turn it off with `idle` and it fades out. Your content stays as it is, inside.
 * Under reduced motion the band stands still and only the glow shows.
 *
 * Attributes: `idle` (no light), `radius` (px, 22), `width` (band width in px, 2), `glow` (0…1, .6),
 * `colors` (`|`-separated CSS colours).
 */
type UsaFlowEdgeElement = UsaElement;
declare function defineFlowEdge(tag?: string): CustomElementConstructor | undefined;

/**
 * A glass music player (18.0, after 观默 @guanmo_ai's "Glass Hours", 2026-12-05): a frosted card floating over a slow
 * ribbon of colour that keeps flowing behind it. Title and artist, a scrubber, play / pause and skip. It plays no sound:
 * it is the interface, and it reports what the listener does so you can drive real audio with it. While playing, the
 * time runs and the ribbon flows faster. Under reduced motion the ribbon holds still.
 *
 * Attributes: `track` (Glass Hours), `artist` (Lumen), `duration` (seconds, 214), `time` (seconds, 0), `playing`.
 * Events: `usa:play` ({ time }), `usa:pause` ({ time }), `usa:seek` ({ time }), `usa:skip` ({ direction }) with
 * direction 1 or -1, `usa:ended` ({}) when the time reaches the end.
 * Properties: `playing`, `time`.
 */
interface UsaRibbonPlayerElement extends UsaElement {
    playing: boolean;
    time: number;
}
declare function formatClock(s: number): string;
declare function defineRibbonPlayer(tag?: string): CustomElementConstructor | undefined;

/**
 * A dark glass download card (18.0, after 观默 @guanmo_ai, 2026-12-05): the file's name and size, a big counter from 0%
 * and a thin track a comet runs along, a bright head with a fading tail, while the card's rim catches its light. At 100%
 * the comet spends itself in a flash and the button turns to Open. Press Download to start (or call `start()`).
 * Under reduced motion the counter steps up with no comet.
 *
 * Attributes: `file` (Glass Hours.mp4), `size` (248 MB), `duration` (seconds, 4), `autoplay`, `label` (Download),
 * `done-label` (Open), `haptics`.
 * Events: `usa:progress` ({ percent }) every 10 %, `usa:done` ({ file }) at 100 %, `usa:open` ({ file }) when Open is pressed.
 * Methods: `start()`, `reset()`.
 */
interface UsaDownloadGlowElement extends UsaElement {
    start(): void;
    reset(): void;
}
/** Download pace: quick start, a slower middle, a burst at the end (0…1 → 0…1). */
declare function downloadEase(k: number): number;
declare function defineDownloadGlow(tag?: string): CustomElementConstructor | undefined;

/**
 * A small grey line-art bunny for the in-between states of an app (18.0, after 观默 @guanmo_ai, 2026-12-04): it hops in
 * place with its ears flopping while something loads, its ears droop and a small grey cloud rains on it when something
 * failed, it sits and looks around on an empty list, and it jumps once with a sparkle when it worked. The line work
 * breathes on the page's 5.5 s clock. Under reduced motion it holds the pose of each state without moving.
 *
 * Attributes: `state` (`loading`, `failed`, `empty`, `success`; loading), `label` (the line under it; each state has
 * one), `size` (px, 160).
 * Events: `usa:change` ({ state }) when `state` changes after the first render.
 * Properties: `state`.
 */
interface UsaBunnyStateElement extends UsaElement {
    state: string;
}
declare const BUNNY_STATES: readonly ["loading", "failed", "empty", "success"];
type BunnyState = (typeof BUNNY_STATES)[number];
declare function bunnyState(v: unknown): BunnyState;
declare function defineBunnyState(tag?: string): CustomElementConstructor | undefined;

/**
 * Pull to refresh with a cat's paw (18.0, after 观默 @guanmo_ai, 2026-12-01): wrap a list and pull it down from the top;
 * a soft pink 3D paw reaches down from above, its toe beans spreading as you pull. Let go past the line and the paw pats
 * the list twice while it refreshes, then pulls back up; let go early and it slips away. `done()` ends a refresh you
 * handle yourself; otherwise it ends after `duration`. A Refresh button appears when it has keyboard focus.
 * Under reduced motion the paw appears and leaves without stretching or patting.
 *
 * Attributes: `threshold` (px, 80), `duration` (seconds, 1.6; 0 waits for `done()`), `label` (Refresh), `haptics`.
 * Events: `usa:refresh` ({}) when a refresh starts (cancel it to stop the default end), `usa:done` ({}) when it ends.
 * Methods: `refresh()`, `done()`.
 */
interface UsaPawRefreshElement extends UsaElement {
    refresh(): void;
    done(): void;
}
declare function definePawRefresh(tag?: string): CustomElementConstructor | undefined;

/**
 * A liquid glass button: Liquid Glass UI's GlassButton (MIT, github.com/bilalgursen/liquid-glass), drawn by its WebGL2
 * engine. It swells under the pointer and grows when pressed; hold it and drag away and it comes after the pointer a
 * little way, stretched like gel, then swings back. Clear glass bends the page behind it; tinted glass takes its colour
 * from the button's own background (`color`, or a class of yours). A label or an icon that changes comes in out of a
 * blur, letter by letter for plain text. Without WebGL2 it keeps a frosted CSS look.
 *
 * Attributes: `label` (else the element's text), `material` (clear | tinted), `size` (sm 32 · md 40 · lg 48 · xl 64 px),
 * `icon` (a name: play, arrow, arrow-left, plus, check, search, more … or a child `<svg slot="icon">`), `icon-position`
 * (start | end; end), `tint` (clear glass cover, 0–1; 0.6), `color` (tinted glass colour, any CSS colour), `ink` (text
 * colour), `pull` (`false` keeps it in place), `tempo` (default | quick), `href` (a link), `type`, `disabled`.
 * Classes on the element go on the glass host, as `className` does in the original.
 * Events: `usa:press` ({ label }). Property `action` (a function; a returned Promise keeps it pending). Methods:
 * `press()`, `setLabel(text)`.
 */
interface UsaGlassButtonElement extends UsaElement {
    action: (() => unknown) | null;
    readonly busy: boolean;
    press(): void;
    setLabel(text: string): void;
}
declare function defineGlassButton(tag?: string): CustomElementConstructor | undefined;

/**
 * A glass button for one async action: Liquid Glass UI's GlassActionButton (MIT, github.com/bilalgursen/liquid-glass).
 * Its arrow is a separate glass droplet. Press it and the droplet melts into the body and stays merged while the action
 * runs (a spinner) and after it succeeds (a check draws itself in and the glass swells). If the action fails the
 * droplet splits off again and `error-label` shows until the next press. With `sweep` a colour wave turns the whole
 * page on a success.
 *
 * Attributes: `label` (else the text), `pending-label`, `success-label`, `error-label`, `reset-after` (ms; 0 keeps the
 * result), `icon` (a name or a child `<svg slot="icon">`; the arrow), `material` (clear | tinted; clear), `size`
 * (sm | md | lg), `tint` (0–1), `sweep`, `from` (top | bottom | left | right | center), `colors` (four hex colours,
 * comma separated), `duration` (the demo work in ms when there is no `action`; 1400), `fail` (the demo work fails),
 * `disabled`. Classes on the element go on the glass host.
 * Events: `usa:action` (the work starts), `usa:success`, `usa:error` ({ error }), `usa:reset`.
 * Property `action` (returns a Promise). Methods `run()`, `reset()`. Property `state` (idle | pending | success | error).
 */
interface UsaGlassActionButtonElement extends UsaElement {
    action: (() => unknown) | null;
    readonly state: 'idle' | 'pending' | 'success' | 'error';
    run(): Promise<boolean>;
    reset(): void;
}
declare function defineGlassActionButton(tag?: string): CustomElementConstructor | undefined;

type WaveType = 'vertical' | 'horizontal' | 'center';
type RGB = [number, number, number];
interface Palette {
    colors: RGB[];
    /** The fringe riding ahead of the front. */
    ahead: RGB;
    /** The fringe trailing behind it. */
    behind: RGB;
}
interface WaveStyle {
    type: WaveType;
    anticipation: number;
    travel: number;
    launchGap: number;
    linger: number;
    rimFade: number;
    returnSpeed: number;
    /** The front's travel curve, as CSS cubic-bezier(easeX1, easeY1, easeX2,
        easeY2). Left out, it is (0.22, 1, 0.36, 1). */
    easeX1?: number;
    easeY1?: number;
    easeX2?: number;
    easeY2?: number;
    pull: number;
    inhale: number;
    gatherGlow: number;
    gatherDots: number;
    amplitude: number;
    lensWidth: number;
    aberration: number;
    swell: number;
    blur: number;
    blurAhead: number;
    blurBehind: number;
    lead: number;
    tail: number;
    strength: number;
    rimWidth: number;
    rimUnevenness: number;
    rimStrength: number;
    rimSoftness: number;
    cornerRadius: number;
    rimPulse: number;
    hairlineWidth: number;
    hairlineOpacity: number;
    hairlineWhite: number;
    hairlineLinger: number;
    hairlineFade: number;
    orientation: number;
    particleCount: number;
    particleSize: number;
    particleReach: number;
    particleFlight: number;
    particleGap: number;
    particleLife: number;
    particleSpread: number;
    palette: Palette;
}

/**
 * The turn. Times in ms: `gather` is how long the page takes to lean in while the work runs (and
 * the least the work is given), `snap` how long the rest of the way takes once it is done (the
 * whole way: less from where the lean already is), `release` how long the page takes to let go
 * (the old page, that is: what is left of the lean goes with it once the band has crossed),
 * `run` how long the band travels, `ramp` how long it takes to come up to strength. `hold` is how
 * far in the page leans while it waits and `strike` how far in the blow takes it once the work is
 * done (1 is as far as a slide pulls the page at most; up to 2 is further in), `sink` how far what
 * was pressed goes in with the page once its sweep has begun (0: it is left as it is, the page
 * leaning in around it; 1: it shrinks towards the point as the page beside it does; a slide's pull
 * before the sweep is never touched), `beat` how long the blow waits once the work is done (ms; 0:
 * it lands at once): what was pressed shows its success in that time, its swell and its light, and
 * the blow lands as the light fades (the page takes that much longer to lean in, so it never stands
 * still), and `peek` how far
 * along its travel the band waits. The blow lands as the band leaves: a crest runs out of the
 * slide through the old page, `ripple` strong (0: none; 1: a toast's own) and `rippleRun` ms to
 * the end of the lean's field. The band: `tight` is how narrow it is (higher is narrower), `curve` how far its ends
 * trail its middle (a share of the screen's height), `alpha` its strength at the crest,
 * `brightness` its colour on a light page and `dim` on a dark one, `swell` the highlights on the
 * crest. `palette` is a + b × cos(2π(c × t + d)), a triplet each. `from` is where the band comes
 * from: a side of the screen, or `center`, a ring that opens from the place that was pressed.
 * `colors` is four colours of your own (hex) in place of the palette; `null` keeps the palette. A
 * band given colours is a front with a wake (`wake`), and reads them from the back of the wake to
 * its front: deep, vivid, light, pale. `edge` is how far in from the edges of the screen the band leaves its colour
 * where it has passed (CSS px; 0: it leaves none). `tones` is how far the colours run across the
 * band's own width and along it (round a ring), so that it shows several of them at once
 * (0: the band is the colour of where it is on the screen, as glimm's is). `soft` is how wide the
 * old page runs into the new one under a band from a side, in half-widths of the band either side
 * of its crest (0: the old page is cut along the crest; glimm's own dissolve is 1.2), and `dusk`
 * how much the rest of the page darkens while it leans in, least at the point (0 to 1; glimm's is
 * 0.09). `wake` turns a band with `colors`
 * into a front with a wake, and is how long the wake is (CSS px; 0: that band is a crest too, as
 * above, its four colours run into one another); the palette's band is a crest whatever it is.
 * `line` is how thick the pale line at the front is (CSS px) and `dots` how many specks of
 * light the wake carries (0 to 1). With a wake, `tones` is how uneven its length is, and `linger`
 * how long the colour stays on an edge: until the front is that many screens past it.
 * While the slide is pulled (`pullPage`): `drag` is how far in the page has leaned by the end of
 * the track (0 to 1; 0: it waits for the slide to end), `dragCurve` how the lean follows the thumb
 * (1: with it, higher: late, lower: early) and `dragHaze` how soft the ring around the point is
 * by then (0 to 1). `warm` is how long after `pullPage` is called what the lean and the sweep make
 * the first time is made ahead (ms; 0: as they are first needed, in the middle of the first pull).
 * `look` is what crosses the screen once the page has been struck: `wave`. (`band` is the band
 * that plays where there is no WebGL2, which all of the numbers above about a band belong to; it
 * is not offered as a look, and is kept only for a turn that is drawn as glimm's own, such as a
 * theme switch.) `wave` is the wave's own numbers, over the defaults of
 * its type (a ring for `center`, a front for a side; see glass-wave-model.ts), and `letGo` how long
 * the page takes to let go of its lean as the wave leaves (ms).
 */
type SweepFrom$1 = 'top' | 'bottom' | 'left' | 'right' | 'center';
/** What crosses the screen once the page has been struck: the wave. `band` is the band that plays where there is no WebGL2, not a look to choose. */
type SweepLook = 'wave' | 'band';
/** Any of the wave's own numbers (`glass-wave-model.ts`), over the defaults of its type. Lengths are in points: they grow with the screen. */
type SweepWave = Partial<Omit<WaveStyle, 'type' | 'palette' | 'cornerRadius'>>;
declare const SWEEP: {
    look: SweepLook;
    wave: SweepWave;
    letGo: number;
    from: SweepFrom$1;
    colors: readonly string[] | null;
    edge: number;
    tones: number;
    soft: number;
    dusk: number;
    wake: number;
    line: number;
    dots: number;
    linger: number;
    drag: number;
    dragCurve: number;
    dragHaze: number;
    warm: number;
    gather: number;
    hold: number;
    strike: number;
    sink: number;
    beat: number;
    snap: number;
    ripple: number;
    rippleRun: number;
    release: number;
    run: number;
    ramp: number;
    peek: number;
    tight: number;
    curve: number;
    alpha: number;
    brightness: number;
    dim: number;
    swell: number;
    palette: {
        a: number[];
        b: number[];
        c: number[];
        d: number[];
    };
};
type SweepOptions = {
    /** What the page leans in towards: a point of the viewport, CSS px. */
    at: {
        x: number;
        y: number;
    };
    /** The element that was pressed: it is left as it is while the page leans in around it. */
    keep?: Element;
    /**
     * What a ring (`from: 'center'`) comes out from under: the band is drawn around it, not over
     * it, and it stays in front until the ring has left it behind. Default: `keep`. `null`: nothing
     * is kept clear of the ring, and it crosses what was pressed as it crosses the page. That is for
     * glass the page shows through: kept clear, it would be a hole of the page's colour in the band.
     */
    under?: Element | null;
    /** How far the lean reaches, as `leanPage` takes it (CSS px; default: the shorter side of the screen). */
    span?: number;
    /** A line of the viewport the lean does not reach above (CSS px from its top), as `leanPage` takes it: what runs by itself up there is left alone. */
    above?: number;
    /** Where the band comes from: a side of the screen, or `center`, a ring that opens from `at`. Default: `SWEEP.from`. */
    from?: SweepFrom$1;
    /**
     * Four colours of your own (hex), from the back of the band's wake to its front (deep, vivid,
     * light, pale); `null` is the kit's palette. Default: `SWEEP.colors`.
     */
    colors?: readonly string[] | null;
    /**
   * Numbers of `SWEEP` for this turn alone: a turn that is not the app's usual one (a quick one,
   * a palette of its own) without touching `SWEEP`. `from` and `colors` above win over it.
   */
    tune?: Partial<typeof SWEEP>;
    /**
     * What the page waits on. It leans in for as long as this takes (`SWEEP.gather` ms at the
     * least, so that the lean is seen however soon the work is done), and the band leaves when it settles.
     */
    work: Promise<unknown>;
    /** Turns the page. It runs inside the view transition, so what it returns is waited for (200 ms at most). */
    change: () => unknown;
};
/**
 * Turns the page behind a band. `false` when nothing plays (reduced motion, no WebGL, no view
 * transitions, a hidden page, or a sweep already on the screen): `change` is not called then.
 */
declare function sweepPage({ at: point, keep, under, span, above, tune, work, change, ...own }: SweepOptions): boolean;
/**
 * What a sweep from a control is given: the point the page leans in towards, what is left as it
 * is, and how far the lean reaches. The page leans in towards where the band comes from, so that
 * the bend and the light are one thing: for a band from a side, the place on that side of the
 * screen in line with the control (the band's middle, the first of it to come, is in line with it
 * too); for a ring, the control's middle, or the far end of a slide's track, where the slide
 * ended. A ring comes out from under the control itself, or from under a slide's thumb: its track
 * has drawn in around the thumb by then, and a band kept clear of where the track was would show
 * its shape. What is left as it is, is the control, or the box around it marked
 * `data-sweep-keep`: glass reaches past its host (a held thumb's shadow falls under the track),
 * and the picture of the page, which lies over everything, would cut it off at the host's edge.
 * The lean stays under anything above the control that is marked `data-sweep-above` (a band from
 * the top is leaned towards from under it, and a ring's reach stops short of it): what runs by
 * itself up there (a marquee) would stand still in a picture, and have it taken again and again.
 * `from` is where the band will come from, when it is not `SWEEP.from`.
 */
declare function sweepFrom(control: Element, from?: SweepFrom$1): Pick<SweepOptions, 'at' | 'keep' | 'under' | 'span' | 'above' | 'from'>;

/**
 * Liquid Glass UI's page sweep (MIT, github.com/bilalgursen/liquid-glass): a band of colour that turns the whole page.
 * While the work runs the page leans in towards the button; when it is done the new page is uncovered behind the band,
 * which bends and blurs the page as it passes and leaves its colour on the edges. It comes from a side of the screen, or
 * opens as a ring from under the button (`from="center"`). Where nothing can play (reduced motion, no WebGL, no view
 * transitions) the page just turns.
 *
 * With no label it shows the docs' first demo: a payment (`Pay now`, a GlassActionButton with `sweep`) that turns green
 * and opens a green ring over the screen. `demo="options"` is the docs' second: choose where the band comes from and
 * its four colours, then play it, with the call as it stands written under it.
 *
 * Attributes: `label` (a plain glass button that plays the sweep), `from` (top | bottom | left | right | center),
 * `palette` (kit | green | ocean | sunset | candy | mono), `colors` (four hex colours, back to front, comma separated),
 * `duration` (the work in ms when there is no `work`; 300), `icon` (a Hugeicons name), `size` (sm | md | lg | xl),
 * `material` (clear | tinted), `disabled`, `demo` (pay | options). Events: `usa:sweep` ({ waved }) when it starts,
 * `usa:change` ({ waved }) when the page should change. Property `work` (a function returning the Promise to wait on).
 * Method `sweep()`.
 */
interface UsaGlassSweepElement extends UsaElement {
    work: (() => Promise<unknown>) | null;
    sweep(): boolean;
}
declare function defineGlassSweep(tag?: string): CustomElementConstructor | undefined;

/**
 * A segmented control whose selection slides as a liquid glass lens: Liquid Glass UI's GlassTabs (MIT,
 * github.com/bilalgursen/liquid-glass). When the selection changes the lens leaves the old pill, swells into clear glass
 * that bends and magnifies the options it passes, then settles into the flat pill again. Press and hold opens the glass
 * where the press lands; drag it and let go to select. It is a radio group: one tab stop, arrows move the selection.
 *
 * Attributes: `options` (`value:Label|…`; or `<option value="…" data-icon="…">Label</option>` children), `icons`
 * (icon names, `|`-separated, in option order), `value`, `size` (sm | md | lg), `orientation` (horizontal | vertical),
 * `label` (the group's accessible name), `name` (submits with a form), `highlight` (classes of the selected pill, its
 * colour is the lens colour; `bg-white dark:bg-neutral-700`), `disabled`. Classes on the element go on the group.
 * Events: `usa:change` ({ value, index }). Property `value`.
 */
interface UsaGlassTabsElement extends UsaElement {
    value: string;
}
declare function defineGlassTabs(tag?: string): CustomElementConstructor | undefined;

/**
 * A small tinted glass drop with its word flowing through it: Liquid Glass UI's GlassBadge (MIT,
 * github.com/bilalgursen/liquid-glass). The text is drawn beneath the glass, so the rim bends each letter as it passes,
 * and what sits behind the badge shows through, softly blurred. Hovering the badge's positioned parent (a card it sits
 * on) speeds the flow up. Reduced motion: still, centred text. Without WebGL2 a CSS marquee runs instead.
 *
 * Attributes: `text` (else the element's text; one short word reads best), `dot-color` (the dot between repeats;
 * the text colour), `speed` (loops per second; 0.4), `tint` (0–1; 0.82), `color` (the badge's colour; #3291FF), `ink`
 * (text colour). Classes on the element go on the badge, as `className` does in the original (`absolute -top-2
 * -right-2`, `w-20`, `bg-emerald-500` …).
 */
type UsaGlassBadgeElement = UsaElement;
declare function defineGlassBadge(tag?: string): CustomElementConstructor | undefined;

/**
 * Liquid Glass UI's GlassSlideToConfirm (MIT, github.com/bilalgursen/liquid-glass): a slide-to-confirm track whose
 * thumb is a liquid glass lens. Drag the thumb to the end to run one deliberate action; let go early and it springs
 * back. While held the glass clears, bends the fill and the label it passes, stretches with its speed, and the track
 * swells around it like a membrane; the fill trails it on a bridge that thins as they pull apart. At the end the track
 * draws in to a ring around the thumb with a spinner, then the glass takes the fill's colour and the chevron bends into
 * a check. It is a slider: arrows move a tenth, Home returns, End confirms, holding Space or Enter glides it there.
 *
 * Attributes: `label` (else the text), `pending-label`, `success-label`, `error-label`, `threshold` (0.5–1; 0.9),
 * `reset-after` (ms; 0 stays confirmed), `hint` (`false`: no nudge), `shimmer` (`false`: plain label), `icon` (a
 * Hugeicons name, or a child with `slot="icon"`), `size` (sm | md | lg | xl), `fill` (`false`: a bare track), `color`
 * (the fill's colour), `mirror` (the held thumb's rim mirrors the page around it), `duration` (demo work in ms when
 * there is no `action`; 1400), `fail`, `disabled`, `demo` (compact | alarm: the docs demos; with no label the compact
 * one). Events: `usa:confirm` (the work starts), `usa:success`, `usa:error` ({ error }), `usa:reset`. Property
 * `action`; method `reset()`.
 */
interface UsaGlassSlideConfirmElement extends UsaElement {
    action: (() => unknown) | null;
    reset(): void;
}
declare function defineGlassSlideConfirm(tag?: string): CustomElementConstructor | undefined;

/**
 * A card made of liquid glass: Liquid Glass UI's GlassCard (MIT, github.com/bilalgursen/liquid-glass). Your content
 * sits on it; its face frosts and tints whatever lies behind the card, so the text stays readable, and its rim pulls the
 * backdrop towards the centre. It stays still under the pointer: a card holds content, it is not a button.
 *
 * Attributes: `material` (clear | tinted; clear), `tint` (clear glass cover 0–1; 0.85 light, 0.62 dark), `blur` (frost
 * in px; 3), `live` (repaint the backdrop every frame, for something that moves behind the card), `color` (tinted
 * glass colour), `radius` (px; 28), `padding` (px). Classes on the element go on the card, as `className` does in the
 * original (`w-64 p-5`, `rounded-3xl` …).
 */
type UsaGlassCardElement = UsaElement;
declare function defineGlassCard(tag?: string): CustomElementConstructor | undefined;

/**
 * A glass slider: Liquid Glass UI's RangeSlider (MIT, github.com/bilalgursen/liquid-glass), drawn by its WebGL renderer.
 * At rest the thumb is a flat white pill; held, it turns into a clear glass lens that swells, bends and magnifies the
 * track beneath it, and stretches with the speed it is dragged at. Click the track to jump; arrow keys, Page Up / Down.
 *
 * Attributes: `label` (Volume), `value` (50), `min` (0), `max` (100), `step` (1), `size` (sm 8 · md 12 · lg 18 · xl 26
 * px track), `color` (fill: hex, rgb() or a name; the kit's blue), `start-icon` / `end-icon` (sun, moon, plus, minus,
 * check, close, search, arrow-right, chevron-down, settings, bell, volume, sparkle), `show-value` (`false` hides it),
 * `theme` (light | dark), `name` (submits the value), `rest-frost` (1 = white pill, 0 = clear glass at rest),
 * `lens-scale` (0.57–1), `refraction` (37), `dispersion` (0.12), `magnification` (0). Classes go on the slider's box.
 * Events: `usa:input` ({ value }) while moving, `usa:change` ({ value }). Property `value`.
 */
interface UsaGlassSliderElement extends UsaElement {
    value: number;
}
declare function defineGlassSlider(tag?: string): CustomElementConstructor | undefined;

/**
 * A glass switch: Liquid Glass UI's Switch (MIT, github.com/bilalgursen/liquid-glass), drawn by its WebGL renderer.
 * The knob is a white pill on an iOS-proportioned track; as it crosses the track (and while it is held) it swells into
 * a clear glass lens that bends the fill beneath it, then settles with a small overshoot. Drag it, flick it, or tap.
 *
 * Attributes: `checked`, `label` (else the text; `Notifications`), `description`, `size` (sm 22 · md 28 · lg 36 px),
 * `color` (on colour: hex, rgb() or a name; the kit's blue), `label-side` (left | right), `theme` (light | dark; else the
 * page), `name` (submits while on), `lens-scale` (1.55), `refraction` (26), `knob-bounce` (0.3), `disabled`.
 * Event `usa:change` ({ checked }). Property `checked`.
 */
interface UsaGlassSwitchElement extends UsaElement {
    checked: boolean;
}
declare function defineGlassSwitch(tag?: string): CustomElementConstructor | undefined;

/**
 * A glass checkbox: Liquid Glass UI's Checkbox (MIT, github.com/bilalgursen/liquid-glass), drawn by its WebGL renderer.
 * A glass cap sits over a recessed box; ticked, the box fills with colour and the check draws itself in beneath the
 * glass, which bends it. The cap swells while pressed. `shape="circle"` makes a round one.
 *
 * Attributes: `checked`, `label` (else the text; `Remember this device`), `description`, `shape` (rounded | circle),
 * `size` (sm 18 · md 22 · lg 28 px), `color` (hex, rgb() or a name; the kit's blue), `theme` (light | dark), `name`
 * (submits while checked), `swell` (1.18), `disabled`. Event `usa:change` ({ checked }). Property `checked`.
 */
interface UsaGlassCheckboxElement extends UsaElement {
    checked: boolean;
}
declare function defineGlassCheckbox(tag?: string): CustomElementConstructor | undefined;

interface GlassOption {
    value: string;
    label: string;
    disabled?: boolean;
    icon?: string;
}
/** `"day|week:Week|month"` → options. A `value:Label` pair keeps both, a lone word is used for both; `!` before a word disables it. */
declare function parseOptions(text: string | null | undefined): GlassOption[];
/**
 * Displacement of one point of a rounded-rectangle lens of size `w`×`h`, corner radius `r` and bezel `bezel` (px).
 * Inside the bezel the glass is a convex squircle rim: the backdrop is pulled inward along the rim's normal, most
 * strongly at the edge, eased to nothing where the flat face starts. Returns `{ dx, dy }` in -1…1.
 */
declare function lensSample(x: number, y: number, w: number, h: number, r: number, bezel: number): {
    dx: number;
    dy: number;
};
type Side = 'top' | 'bottom' | 'left' | 'right';
type Align = 'start' | 'center' | 'end';
interface Rect {
    left: number;
    top: number;
    width: number;
    height: number;
}
/**
 * Where a panel of `w`×`h` goes beside `anchor` inside the viewport `vw`×`vh`: on `side` (flipped when the other side
 * has more room), aligned `align`, `gap` px away, then nudged inside an 8 px margin.
 */
declare function placePanel(anchor: Rect, w: number, h: number, vw: number, vh: number, side: Side, align: Align, gap: number, flip?: boolean): {
    x: number;
    y: number;
    side: Side;
};
interface SearchItem {
    value: string;
    label: string;
    description?: string;
    keywords?: string;
    icon?: string;
    disabled?: boolean;
}
/** How well `query` matches an item: 3 a prefix of the label, 2 a word of it, 1 anywhere (label, keywords, description), 0 none. */
declare function matchScore(query: string, item: SearchItem): number;
/** Ranked matches across layers (best score first, then layer order, then label), at most `limit`. */
declare function searchLayers<L extends {
    name: string;
    items: SearchItem[];
}>(layers: L[], query: string, only: string | null, limit?: number): {
    layer: string;
    item: SearchItem;
    score: number;
}[];
/** Look of the toast `depth` places behind the newest (0 = front): each one 10 px further back and a little smaller. */
declare function stackLook(depth: number, maxVisible: number, expanded: boolean, gap?: number): {
    y: number;
    scale: number;
    opacity: number;
};
/** Did a swipe dismiss the toast? Far enough (40 % of its size) or fast enough (0.5 px/ms) toward its edge. */
declare function swipeDismiss(distance: number, velocity: number, size: number): boolean;
interface ReelParts {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
}
/** A local ISO-like string → parts (`2026-12-10T09:30`, `2026-12-10`, `09:30`); null when it does not parse. */
declare function parseReel(v: string | null | undefined, now?: Date): ReelParts | null;
/** Parts → `2026-12-10T09:30` (`date` mode drops the time, `time` mode the date). */
declare function formatReel(p: ReelParts, mode: 'datetime' | 'date' | 'time'): string;
type SweepFrom = 'top' | 'bottom' | 'left' | 'right' | 'center';
/** The sweep palettes, back to front: deep, vivid, light, pale. `kit` is Motionary's own ice-to-cobalt. */
declare const SWEEP_PALETTES: Record<string, [string, string, string, string]>;
declare function sweepColors(palette: string | null | undefined, colors: string | null | undefined): [string, string, string, string];
/**
 * The wave front at progress `t` (0–1, eased by the caller) as a CSS `polygon()` that covers what the wave has passed
 * (the new page). The front is a gentle travelling sine; `center` opens a ring around (`cx`, `cy`).
 */
declare function sweepPolygon(from: SweepFrom, t: number, w: number, h: number, cx?: number, cy?: number, points?: number): string;

/**
 * A select whose list is one body of liquid glass with its field: Liquid Glass UI's GlassSelect (MIT,
 * github.com/bilalgursen/liquid-glass). Opening it, the list swells out of the whole field, holds on by a neck that thins
 * and snaps, and closing plays the same motion backwards. Arrows move, typing jumps, Enter picks, Escape closes.
 *
 * Options: `<option value="express">Express</option>` children (`disabled` greys one out), or
 * `options="standard:Standard|express:Express|!pickup:Pickup"`. Attributes: `label`, `placeholder`, `value`, `name`
 * (submits with a form), `width` (CSS length; 16rem), `tempo` (default | quick), `disabled`. Classes on the element go
 * on its root. Event `usa:change` ({ value, label }); `usa:open`, `usa:close`. Property `value`; `open()`, `close()`.
 */
interface UsaGlassSelectElement extends UsaElement {
    value: string;
    open(): void;
    close(): void;
}
declare function defineGlassSelect(tag?: string): CustomElementConstructor | undefined;

/**
 * Liquid Glass UI's GlassButtonGroup (MIT, github.com/bilalgursen/liquid-glass): related actions in one body of liquid
 * glass. The buttons share a single lens: point at any of them and the whole body swells, press one and it grows.
 * Groups in a group keep some actions together and some apart. An icon with `data-reveal` shows its word beside it under
 * the pointer or the keyboard's focus, and the body grows with it. One tab stop for the whole toolbar; the arrow keys,
 * Home and End move between its items.
 *
 * With no children it shows the docs' first demo (a message's actions over the fine grid, with a menu under the three
 * dots); `demo="split"` and `demo="vertical"` show the other two (a split button, text and the three sizes; a map's zoom
 * control).
 *
 * Children: `<button>` items (`data-icon` a Hugeicons name, `data-reveal` the word that comes in beside the icon,
 * `aria-label`, `disabled`, `value`, `data-menu="#id"` opens that glass menu), `<hr>` separators, `<span>` text that is
 * not a button, and `<div>` inner groups (`data-material`, `class` for their colour, e.g. `bg-blue-600 text-white`). A
 * `<menu>` in an inner group makes it a GlassMenu: its button with `data-menu` (no value) opens it and the list swells
 * out of the group's body; the menu's children are written as in `<usa-glass-menu>`.
 *
 * Attributes: `label`, `orientation` (horizontal | vertical), `size` (sm | md | lg), `material` (tinted | clear),
 * `color` (a CSS colour for tinted glass), `disabled`, `loop` (`false`: the arrow keys stop at the ends), `demo`
 * (basic | split | vertical). Event `usa:select` ({ value, label }); the original buttons' own click handlers still run.
 */
type UsaGlassButtonGroupElement = UsaElement;
declare function defineGlassButtonGroup(tag?: string): CustomElementConstructor | undefined;

/**
 * A glass dropdown menu: Liquid Glass UI's GlassDropdownMenu (MIT, github.com/bilalgursen/liquid-glass). Without `over`
 * the list swells out of the whole button, a neck stretches between them and snaps, and the actions arrive one by one;
 * with `over` the button itself unfolds into the list, over its centre (`over="center"`) or from its edge (`"edge"`),
 * and its label comes back letter by letter when it folds up again. Rows are the same plain markup as the glass menu
 * (see `fillMenu`).
 *
 * Attributes: `label` (Options), `icon` (before the label), `chevron` (a chevron after it), `over` (center | edge),
 * `from` (top | bottom: the way the unfolding list comes in), `align` (start | center | end; center), `offset`,
 * `tempo` (default | quick). Classes on the element go on the button. Event `usa:select` ({ value, label, checked?,
 * group? }); `usa:open`, `usa:close`. Method `close()`.
 */
interface UsaGlassDropdownElement extends UsaElement {
    close(): void;
}
declare function defineGlassDropdown(tag?: string): CustomElementConstructor | undefined;

/**
 * A glass popover: Liquid Glass UI's GlassPopover (MIT, github.com/bilalgursen/liquid-glass). The button lets go of
 * its label and its glass grows, right where it is, into a small card (around the button, or from its edge with
 * `over="edge"`), thrown a little way by its own weight and coming up into place (`from="top"`: down from above). Closing,
 * the content fades first, the card slides back into the button and the label comes back letter by letter. Escape, a
 * press outside or focus leaving close it too.
 *
 * Content: `heading` (an `h2`), `description`, then the element's own children, then `options`
 * (`1h:In an hour|tomorrow:Tomorrow morning`, icons from `icons`, `|`-separated) as buttons that close it. Anything
 * inside with `data-close` closes it too (its `value` comes with the event). Attributes: `label` (the button's text),
 * `icon`, `from` (bottom | top), `over` (center | edge), `variant` (quiet | solid: the option buttons), `show-choice`
 * (the button then reads the option picked), `width` (CSS length; 18rem), `tempo` (default | quick). Classes on the
 * element go on the button. Events `usa:open`, `usa:close` ({ reason, value }). Methods `show()`, `hide()`.
 */
interface UsaGlassPopoverElement extends UsaElement {
    show(): void;
    hide(): void;
}
declare function defineGlassPopover(tag?: string): CustomElementConstructor | undefined;

type MenuNode = {
    kind: 'item';
    label: (Node | string)[];
    value?: string;
    destructive?: boolean;
    disabled?: boolean;
    shortcut?: string;
    shortcutText?: string;
    href?: string;
} | {
    kind: 'checkbox';
    label: (Node | string)[];
    value?: string;
    checked?: boolean;
    disabled?: boolean;
} | {
    kind: 'radio';
    name: string;
    value?: string;
    items: {
        label: (Node | string)[];
        value: string;
        disabled?: boolean;
    }[];
} | {
    kind: 'group';
    label?: string;
    children: MenuNode[];
} | {
    kind: 'label';
    text: string;
} | {
    kind: 'separator';
} | {
    kind: 'sub';
    label: (Node | string)[];
    children: MenuNode[];
};

/**
 * Menu rows from plain markup: `<button>` (or `<a href>`) items with `value`, `data-icon`, `data-shortcut="Mod+S"`,
 * `data-destructive`, `disabled`; `<button data-check data-checked>` check items; a `<div data-radio="name">` of
 * buttons for one choice (`data-checked` marks it); `<p>` or `[data-label]` headings; `<hr>` lines;
 * `<details><summary>Move to</summary>…</details>` for a submenu; and `<div data-group="Label">…</div>` for a labelled
 * group.
 */
declare function fillMenu(sources: Element[]): MenuNode[];
/**
 * A glass menu: Liquid Glass UI's GlassMenu (MIT, github.com/bilalgursen/liquid-glass). The button's own glass grows
 * into the menu wherever it lies (below, above or beside the button) and shrinks back into it when it closes; a row
 * with a submenu opens a card of the same glass beside it. Rows are plain markup (see `fillMenu`): actions, check rows,
 * one-of-many groups, headings, lines, shortcuts and submenus. Keyboard: arrows, Home / End, type-ahead, → into a
 * submenu, ← back, Escape closes.
 *
 * Attributes: `label` (the button's text; More), `icon` (more), `icon-only` (a round button with the icon alone),
 * `side` (bottom | top | left | right), `align` (start | center | end; start), `offset` (8), `trigger="none"` (no
 * button of its own; open it with `openFrom(el)` — a glass button group does this), `tempo` (default | quick).
 * Classes on the element go on the button. Event `usa:select` ({ value, label, checked?, group? }); `usa:open`,
 * `usa:close`. Methods `openFrom(el)`, `close()`.
 */
interface UsaGlassMenuElement extends UsaElement {
    openFrom(trigger: HTMLElement, anchor?: HTMLElement): void;
    close(): void;
}
declare function defineGlassMenu(tag?: string): CustomElementConstructor | undefined;

/**
 * Glass search: Liquid Glass UI's GlassSearch (MIT, github.com/bilalgursen/liquid-glass), drawn by its WebGL renderer.
 * A field that looks in several layers at once and opens into its results, one body of liquid glass throughout. Left
 * empty under focus or the pointer for `layers-after` ms, its layers bud off its end as droplets (up to four, as many as
 * leave room to type); typing melts them back in, the best match completes the text (Tab or → takes it) and the field
 * grows down into the results on a heavy spring, the layers that answered lined up as chips. Press a droplet or a chip
 * to look in that layer alone (Backspace in the empty field lets it go); Enter runs the highlighted result and the
 * field empties. A placeholder too long for the field flows through it.
 *
 * Content: `<optgroup label="Apps" data-icon="grid"><option value="notes" data-description="…">Notes</option></optgroup>`
 * children (or bare `<option>`s); none gives the kit's demo layers. Attributes: `placeholder` (Search), `label`,
 * `layers-after` (ms; 2000), `limit` (50), `width` (CSS length; 20rem), `name`, `arrive`, `tempo` (default | quick),
 * `empty` (No results). Events `usa:input` ({ query }), `usa:select` ({ value, label, layer }), `usa:layer`
 * ({ layer }). Property `value` (the text).
 */
interface UsaGlassSearchElement extends UsaElement {
    value: string;
}
declare function defineGlassSearch(tag?: string): CustomElementConstructor | undefined;

/**
 * A glass text field: Liquid Glass UI's GlassInput and GlassInputError (MIT, github.com/bilalgursen/liquid-glass),
 * drawn by its WebGL renderer. Clear glass with a frosted face; once there is text, a droplet of the same glass pulls
 * off its end to clear it (`clearable="false"` leaves it out). Submitting a value that fails its check shakes the field
 * (the label and message with it) and a red pill rises in under it, then goes up and out after `hide-after` ms. With
 * `button`, a tinted glass button in Apple's system blue sits beside it (under it on a phone, moving down out of the
 * pill's way), as in the kit's demo.
 *
 * Attributes: `label`, `placeholder`, `type` (text | email | url | tel | search | password | number), `value`, `name`,
 * `required`, `pattern`, `minlength`, `maxlength`, `autocomplete`, `start-icon`, `clearable`, `button`, `done-label`
 * (the button's text after a submit; Subscribed), `missing-message` (Fill this in.), `invalid-message` (Check this.),
 * `hide-after` (2000; 0 keeps it), `size` (sm | md | lg), `disabled`. Classes on the element go on the glass.
 * Events `usa:input` ({ value }), `usa:submit` ({ value }), `usa:invalid` ({ value, message }). Property `value`;
 * method `check()` (validates and shows the pill; returns true when valid).
 */
interface UsaGlassInputElement extends UsaElement {
    value: string;
    check(): boolean;
}
declare function defineGlassInput(tag?: string): CustomElementConstructor | undefined;

/**
 * A glass dialog: Liquid Glass UI's GlassDialog (MIT, github.com/bilalgursen/liquid-glass), drawn by its WebGL renderer.
 * A pane of glass rises in the middle of the screen, a little past its size, then settles, while the page dims and
 * waits behind it; closing lets it sink back, faster than it came. Laid out as Apple's alerts are: the title and the
 * message lead, the answers are capsules side by side (three stack, the main one on top, Cancel at the bottom).
 * `variant="alert"` makes it an alert dialog: a press outside does not close it and focus starts on Cancel.
 * `variant="inline"` keeps it and its dim inside the positioned box around the element (an app preview).
 *
 * Content: the element's children go in the pane between the message and the answers (a child with `data-close`
 * closes it, reporting its `value`). Attributes: `label` (the button's text; Spring launch), `icon` (the button's;
 * pencil), `heading` (Rename Board), `text` (the message), `dialog-icon` (an icon over the title), `field` (a field
 * in the pane, named so; its text becomes the button's on Save), `actions` (`cancel:Cancel|save:Save`, Cancel first),
 * `primary` (the value of the main answer; the last), `destructive` (the value of an answer in red words), `stack`,
 * `variant` (default | alert | inline), `trigger` (none: no button), `shortcut` (`Mod+K` opens it from anywhere),
 * `dim` (0.3), `width`. Events `usa:open`, `usa:close` ({ value }). Methods `show()`, `hide(value?)`; `ask()` resolves
 * with the value it closed with.
 */
interface UsaGlassDialogElement extends UsaElement {
    show(): void;
    hide(value?: string): void;
    ask(): Promise<string | undefined>;
}
declare function defineGlassDialog(tag?: string): CustomElementConstructor | undefined;

/**
 * Liquid Glass UI's GlassAccordion (MIT, github.com/bilalgursen/liquid-glass), from plain `<details>` children: the
 * `<summary>` is the label, the rest the content, `open` starts it open, `data-value` names it.
 *
 * Two looks. `pills` (the default): a column of glass pills, each as wide as its label; pressing one grows it into a
 * card with its text while the others make room, the arrows beside the list step from card to card and the cross, or
 * Escape, hands the card back to its pill. `tiles`: one block of tiles; the open tile steps away from the block, its
 * corners round and its height springs open a little past its size while the answer clears from a blur.
 *
 * Attributes: `variant` (pills | tiles; `list` reads as tiles), `multiple`, `collapsible` ("false" keeps one open),
 * `bounce` ("false" settles without going past), `tempo` (quick), `label` (the pills list's accessible name),
 * `controls` ("false" leaves out the up, down and close buttons), `backdrop` (grid | none: the docs demo's grid
 * behind it; grid by default). With no `<details>`, it shows the docs demo. Classes on the element go on the
 * accordion. Event `usa:toggle` ({ index, open, value }).
 */
type UsaGlassAccordionElement = UsaElement;
declare function defineGlassAccordion(tag?: string): CustomElementConstructor | undefined;

type ToastType = 'default' | 'success' | 'info' | 'warning' | 'error' | 'loading';
type ToastContent = string | Node;
type ToastDetails = {
    reason: string;
    event?: Event;
    canceled: boolean;
    cancel(): void;
};
type ToastOptions = {
    /** Give the same id again to update a toast in place. */
    id?: string;
    type?: ToastType;
    title?: ToastContent;
    description?: ToastContent;
    /** ms before it leaves by itself (5000 by default; a loading toast stays). `Infinity` keeps it. */
    duration?: number;
    /** How a screen reader hears it: an error interrupts (assertive), the rest wait for a pause. */
    priority?: 'polite' | 'assertive';
    /** A button on the toast (Undo). A Promise from `onAction` keeps the toast and the button pending until it settles. */
    action?: {
        label: ToastContent;
        onAction?: (event: Event) => unknown;
        href?: string;
        dismiss?: boolean;
    };
    /** A plain button that closes the toast (Dismiss); its `onCancel` runs first. */
    cancel?: {
        label: ToastContent;
        onCancel?: (event: Event) => unknown;
    };
    /** `false`: no swipe, no Escape. */
    dismissible?: boolean;
    /** Anything of yours, for a toast you render yourself. */
    data?: unknown;
    onDismiss?: (details: ToastDetails) => void;
};
type ToastData = ToastOptions & {
    id: string;
    type: ToastType;
    duration: number;
    priority: 'polite' | 'assertive';
    version: number;
    order: number;
};
type Message = ToastContent | ToastOptions;
type Promised<T> = Message | ((value: T) => Message);
interface Toaster {
    (message: Message, options?: ToastOptions): string;
    success(message: Message, options?: ToastOptions): string;
    error(message: Message, options?: ToastOptions): string;
    info(message: Message, options?: ToastOptions): string;
    warning(message: Message, options?: ToastOptions): string;
    loading(message: Message, options?: ToastOptions): string;
    promise<T>(promise: Promise<T> | (() => Promise<T>), messages: {
        loading: Message;
        success?: Promised<T>;
        error?: Promised<unknown>;
    }, options?: ToastOptions): string;
    update(id: string, options: Message): boolean;
    dismiss(id?: string): void;
    toasts(): readonly ToastData[];
    subscribe(listener: () => void): () => void;
}

type GlassToastType = 'default' | 'success' | 'info' | 'warning' | 'error' | 'loading';
type GlassToastOptions = ToastOptions;
type GlassToastFn = Toaster;
/**
 * Show a glass toast in the page's glass toaster (one is added to the page when there is none):
 * `glassToast('Saved')`, `glassToast.success('Sent', { description })`, `glassToast.promise(save(), { loading, success,
 * error })`, `glassToast.update(id, {...})`, `glassToast.dismiss(id)`.
 */
declare const glassToast: GlassToastFn;
/**
 * Liquid Glass UI's GlassToaster (MIT, github.com/bilalgursen/liquid-glass): news that arrives on the page. The page
 * leans in towards the place the toast is about to stand, the toast comes up out of it, and a ripple runs out as the
 * page lets go. Toasts pile up behind the newest one; press the pile and it opens into a list under a header of two
 * glass buttons (Show less, and a cross that opens into Clear). Each toast is swiped away, closed from its corner, or
 * leaves by itself. F6 moves focus to the toasts.
 *
 * It shows the page's own queue (`glassToast()`), unless it has a `demo`: `basic` (a Notify button), `types` (a
 * button for each type and a promise) or `custom` (messages from people, with their initials) bring the docs demo
 * and a queue of their own.
 *
 * Attributes: `side` (top | bottom), `align` (start | center | end), `position` (`top-right` and the like, read
 * as `side` and `align`), `max-visible` (3), `title` (the open list's name), `label` (the region's name), `expanded`,
 * `gather` ("false" leaves the page still), `offset` (16), `less-label`, `clear-label`, `demo`. Property `toast` (its
 * queue). Events `usa:show` ({ id }) and `usa:dismiss` ({ id }).
 */
interface UsaGlassToasterElement extends UsaElement {
    readonly toast: Toaster;
}
declare function defineGlassToaster(tag?: string): CustomElementConstructor | undefined;

/**
 * Liquid Glass UI's GlassDateReel (MIT, github.com/bilalgursen/liquid-glass): a date and time picker of wheels that
 * turn through one band across them. Flick a reel and it glides on and lands on an entry; drag the year past its end
 * and it stretches back; a tap above or below the band turns that entry in; the wheel turns it too. The month, the
 * day, the hour and the minute go round; the year and AM/PM end. Each reel is a spinbutton: the arrow keys step it,
 * typed digits fill it. The reels turn in, one after another, the first time the picker is seen.
 *
 * As in the docs demo, three glass buttons under the reels ("In an hour", "Tomorrow, 9:00", "Monday, 9:00") set the
 * value and the reels turn to it, and a line under them reads the value out once a reel has come to rest.
 *
 * Attributes: `label` (Send at), `value` (`2026-12-10T09:30`; tomorrow at 9:00), `mode` (datetime | date | time),
 * `min`, `max`, `minute-step` (1 | 5 | 10 | 15 | 30; 5), `hour-cycle` (12 | 24; from the locale), `locale`, `quick`
 * (`none` leaves out the buttons and the line), `name` (submits the ISO value), `intro` (`false`: no turning in),
 * `disabled`, `readonly`. Event `usa:change` ({ value }). Property `value`.
 */
interface UsaGlassDateReelElement extends UsaElement {
    value: string;
}
declare function defineGlassDateReel(tag?: string): CustomElementConstructor | undefined;

/**
 * One of 42 small looping line icons on a frosted tile, with its word underneath (Brewing, Orbiting, In flight…). Thin
 * strokes in the ink colour and one coral accent dot; the loops run on half a page breath (2.75 s) by default and every
 * tile on the page shares one clock, so a wall of them moves together. Pure CSS motion, nothing runs in script. Under
 * reduced motion the icon stands still.
 *
 * Attributes: `name` (one of `LINE_LOOPS`, default `orbiting`), `label` (the caption; defaults to the loop's word, `""`
 * hides it), `size` (tile size in px, 112), `speed` (1; 2 is twice as fast), `bare` (no tile, just the icon), `paused`.
 * Colours `--usa-line-loop-ink`, `--usa-line-loop-accent`, `--usa-line-loop-glass`.
 * Properties: `name` (the normalised loop name).
 */
interface UsaLineLoopElement extends UsaElement {
    name: string;
}
declare function defineLineLoop(tag?: string): CustomElementConstructor | undefined;

/**
 * A wireframe solid turning slowly on a dark tile, lit by a warm light that drifts round it: the segments the light
 * passes glow and the rest stay faint, and the tile's rim catches the light as it goes by. 36 shapes (cube, torus, double
 * helix, Möbius strip…). One turn takes two page breaths (11 s) and the light goes round once a breath. Drawn on a small
 * canvas, paused while off screen; under reduced motion one lit frame is drawn and nothing moves.
 *
 * Attributes: `name` (one of `LIGHT_LOADERS`, default `cube`), `tint` (`amber` · `violet` · `ice` · `rose`), `label`
 * (caption; defaults to the shape's name, `""` hides it), `size` (tile px, 140), `speed` (1), `bare` (no tile).
 * Properties: `name`.
 */
interface UsaLightLoaderElement extends UsaElement {
    name: string;
}
declare function defineLightLoader(tag?: string): CustomElementConstructor | undefined;

/**
 * An agent status label: a 7 × 7 pixel glyph that animates for the state (a spinning ring for Thinking, a lens going
 * round for Searching, bars for Analyzing, a check drawing itself for Done…), the word with a light running across it,
 * and three blinking dots. 12 states. Change `state` and the glyph swaps in place. Under reduced motion the glyph and the
 * word hold still.
 *
 * Attributes: `state` (one of `PIXEL_STATES`, default `thinking`), `label` (the word; defaults to the state's),
 * `pixel` (pixel size in px, 3), `bare` (no pill).
 * Colours `--usa-pixel-status-ink`, `--usa-pixel-status-accent`, `--usa-pixel-status-done`, `--usa-pixel-status-bg`.
 * Events: `usa:change` ({ state }) when `state` changes after the first render.
 * Properties: `state`.
 */
interface UsaPixelStatusElement extends UsaElement {
    state: string;
}
declare function definePixelStatus(tag?: string): CustomElementConstructor | undefined;

/**
 * An AI agent's run as a short timeline: the prompt in a chip at the top, then each stage on its own row with a looping
 * line icon, its name and a running time. The active stage's icon moves and glows and its name has a light running
 * across it; finished stages get a green check and their time, and a line fills down between them. When the last one
 * finishes a Done pill with the total (Done · 7.8s) springs in. Plays when it scrolls into view (`autoplay`), or call
 * `start()`. Under reduced motion it jumps straight to each stage with no motion.
 *
 * Attributes: `prompt`, `stages` (`Name:seconds[:loop]` joined by `|`; seven stages by default, 7.8 s), `autoplay`,
 * `loop` (start again 2.75 s after Done), `speed` (1), `done-label` (Done).
 * Colours `--usa-agent-run-ink`, `--usa-agent-run-accent`, `--usa-agent-run-ok`, `--usa-agent-run-bg`.
 * Events: `usa:stage` ({ index, name }) as each stage starts, `usa:done` ({ seconds }) at the end.
 * Methods: `start()` (plays from the top), `reset()`.
 */
interface UsaAgentRunElement extends UsaElement {
    start(): void;
    reset(): void;
}
declare function defineAgentRun(tag?: string): CustomElementConstructor | undefined;

/**
 * An image-generation pill: a round 8 × 8 LED matrix, the stage word with a light running across it (Imagining,
 * Sketching, Denoising, Refining, Upscaling), a thin progress bar and the time. The LEDs flicker as noise, drift toward
 * a picture and settle into it at the end (a heart by default), when the word becomes Done. Press the pill (or call
 * `generate()`) to run it again. The run takes 12 s by default. Under reduced motion the LEDs step once per stage
 * instead of flickering.
 *
 * Attributes: `scene` (`heart` · `star` · `smile` · `sun` · `flower` · `bolt`), `stages` (`Name:seconds` joined by `|`),
 * `duration` (seconds; scales the stages, 12), `autoplay`, `loop`, `done-label` (Done), `idle-label` (Generate, shown before
 * the first run), `dot` (LED px, 4).
 * Colours `--usa-dot-matrix-gen-ink`, `--usa-dot-matrix-gen-led`, `--usa-dot-matrix-gen-bg`.
 * Events: `usa:stage` ({ index, name }), `usa:done` ({ seconds, scene }).
 * Method: `generate()`.
 */
interface UsaDotMatrixGenElement extends UsaElement {
    generate(): void;
}
declare function defineDotMatrixGen(tag?: string): CustomElementConstructor | undefined;

type AgentDeskTask = {
    title: string;
    stages: string;
    calls: string[];
};
/**
 * A small agents app in three panes that runs by itself: the task list on the left (the one being worked breathes on the
 * shared 5.5 s rhythm), the stages of that task in the middle with their looping line icons and times, and the tool
 * calls on the right, sliding in one by one and turning ok as each stage finishes. When a task finishes it gets a green
 * dot and the next one starts; after the last it starts over. With `sound`, each tool call and each finished task makes
 * a soft tick (only after the page has been pressed once, as browsers ask). Paused off screen; under reduced motion it
 * steps without moving.
 *
 * Attributes: `tasks` (JSON `[{ "title", "stages", "calls": [] }]`; three tasks by default), `speed` (1), `sound`,
 * `paused`. Colours `--usa-agent-desk-ink`, `--usa-agent-desk-accent`, `--usa-agent-desk-ok`, `--usa-agent-desk-bg`.
 * Events: `usa:stage` ({ task, index, name }), `usa:done` ({ task, seconds }).
 */
interface UsaAgentDeskElement extends UsaElement {
}
declare function parseDeskTasks(v: unknown): AgentDeskTask[];
declare function defineAgentDesk(tag?: string): CustomElementConstructor | undefined;

/**
 * One tile of the "36 interactions" walls: a small icon on a card with its name underneath, 72 in all. The light set is
 * thin dark lines on paper (Arc Pair, Radio, Wire Globe … Hex Trace), the dark set glows softly on black (Orbit Pair,
 * Switch, Like 129 … Square Trace). Some tiles move all the time (orbits, spirographs, a wire cube) and a press gives
 * them a kick; some flip between two looks (a switch, a heart that fills and counts, a bell that rings); some play a
 * one-shot (upload, delete, send). Every tile is a real button: Enter and Space work, toggles report `aria-pressed`.
 * Drawn on a canvas, paused off screen; under reduced motion the loops stand still and toggles snap.
 *
 * Attributes: `name` (one of `MOMENT_TILES`, default `arc-pair`), `theme` (`light` · `dark`; defaults to the tile's
 * wall), `pressed` (a toggle's state), `label` (the caption; `""` hides it), `size` (px, 120), `bare`, `haptics`.
 * Colours `--usa-moment-accent`, `--usa-moment-light-bg`, `--usa-moment-dark-bg`.
 * Events: `usa:change` ({ name, pressed, count }) when a toggle flips, `usa:press` ({ name }) on every press.
 * Properties: `pressed`, `count`.
 */
interface UsaMomentTileElement extends UsaElement {
    pressed: boolean;
    readonly count: number;
}
/**
 * A wall of moment tiles with a soft light that drifts after the pointer (or wanders by itself). Empty, it fills itself
 * with the 36 tiles of its `set`; put your own `<mo-moment-tile>`s inside to choose.
 *
 * Attributes: `set` (`light` · `dark`; 36 tiles each), `columns` (6), `haptics` (passed to the tiles it makes).
 */
interface UsaMomentGridElement extends UsaElement {
}
declare function defineMomentTile(tag?: string): CustomElementConstructor | undefined;
declare function defineMomentGrid(tag?: string): CustomElementConstructor | undefined;

declare const LIGHT_STUDIES: readonly ["capsules", "toolbar", "route", "scan-type", "waveform"];
type LightStudyName = (typeof LIGHT_STUDIES)[number];
/**
 * Five small studies of light moving on black, one per `name`: `capsules` (three neon pills with a light running
 * round each rim), `toolbar` (a dark toolbar whose edge catches a light that circles it; its buttons are real toggles),
 * `route` (a path between stops with a light travelling along it), `scan-type` (a word that a scanning line lights as
 * it passes) and `waveform` (bars that brighten as a light sweeps across). Everything moves on the page breath (5.5 s)
 * and shares the page clock. Under reduced motion the lights hold still.
 *
 * Attributes: `name` (one of `LIGHT_STUDIES`, default `capsules`), `text` (the pill words, `|`-separated, or the
 * scanned word), `caption` (the small label; defaults to the study's name, `""` hides it).
 * Colours `--usa-light-study-hot`, `--usa-light-study-ink`, `--usa-light-study-bg`.
 * Events: `usa:change` ({ tool }) when a toolbar button is chosen.
 */
interface UsaLightStudyElement extends UsaElement {
}
declare function defineLightStudy(tag?: string): CustomElementConstructor | undefined;

/**
 * 17.28 shape & studio: pure helpers (no DOM) shared by `squircle`, `gradient-editor`, `tone-curve`, `audio-mixer`,
 * `contact-sheet` and `storyboard`, and exported for anyone who wants the maths without the elements.
 *
 * - Shape: continuous-curvature corners (a rounded rectangle whose corners blend into the edges without the visible
 *   "kink" of a circular arc), radii that adapt to the size of the box, and radii for boxes nested inside each other.
 * - Colour: hex parsing, OKLab mixing (so a stop inserted between two colours is the perceptual middle, not a muddy
 *   sRGB average) and CSS gradient strings.
 * - Curves: a monotone cubic spline (Fritsch–Carlson), so a tone curve never overshoots between its points, and lookup
 *   tables for SVG `feComponentTransfer`.
 * - Audio: fader taper (unity at three quarters of the travel), meter ballistics (fast attack, slow release, peak hold)
 *   and a constant-power pan law.
 * - Film and story: frame edge numbers, loupe placement, shot timing and timecode.
 */
/** A corner radius for each corner, clockwise from the top left. */
type Corners = [number, number, number, number];
/** The drawing parameters of one continuous corner. */
interface CornerParams {
    /** Radius of the circular part of the corner. */
    radius: number;
    /** How far along each edge the corner reaches (radius × (1 + smoothing), at most half the shorter side). */
    extent: number;
    a: number;
    b: number;
    c: number;
    d: number;
    /** Length of the chord of the circular part. */
    arc: number;
}
/**
 * The parameters of one continuous ("squircle") corner. `smoothing` 0 is a plain circular corner; 1 spreads the
 * curvature over the whole extent, as on iOS app icons. The construction is the one described by Figma's engineers
 * ("Desperately seeking squircles"): two cubic Bézier transitions around a shortened circular arc. When the extent
 * would pass half the shorter side the smoothing is reduced first, then the radius, so corners never overlap.
 */
declare function cornerParams(radius: number, smoothing: number, shortSide: number): CornerParams;
/**
 * An SVG path (also valid in CSS `clip-path: path()`) for a `w` × `h` rectangle with continuous corners, offset by
 * `x`, `y`. `radius` is one number or four (clockwise from the top left).
 */
declare function squirclePath(w: number, h: number, radius: number | number[], smoothing?: number, x?: number, y?: number): string;
/**
 * A radius that suits the size of the box: a share (`ratio`) of the shorter side, kept between `min` and `max`. Small
 * chips get small corners and large panels larger ones, without one number for everything.
 */
declare function adaptiveRadius(w: number, h: number, ratio?: number, min?: number, max?: number): number;
/**
 * The radius of a box inset by `gap` inside a box with radius `outer`, so both corners share a centre and the band
 * between them keeps the same width all the way round. `min` keeps very tight insets from turning square.
 */
declare const nestedRadius: (outer: number, gap: number, min?: number) => number;
/** Parse a radius attribute: `auto`, one length or four (`12 12 4 4`). Returns null for `auto` or nothing valid. */
declare function parseCorners(value: string | null | undefined): Corners | null;
interface Rgb {
    r: number;
    g: number;
    b: number;
}
/** `#rgb` / `#rrggbb` (case-insensitive) → 0–255 channels, or null. */
declare function parseHex(hex: string): Rgb | null;
declare const toHex: ({ r, g, b }: Rgb) => string;
/** sRGB → OKLab. */
declare function toOklab({ r, g, b }: Rgb): [number, number, number];
/** OKLab → sRGB (clipped to the gamut). */
declare function fromOklab([L, A, B]: [number, number, number]): Rgb;
/** The colour `t` of the way from `a` to `b`, mixed in OKLab. Non-hex input falls back to the nearer end. */
declare function mixColor(a: string, b: string, t: number): string;
/** Relative luminance (WCAG) of a hex colour, 0–1; NaN for anything else. */
declare function luminance$1(hex: string): number;
interface Stop {
    color: string;
    /** 0–100 */
    pos: number;
}
type GradientKind = 'linear' | 'radial' | 'conic';
declare const GRADIENT_KINDS: readonly GradientKind[];
/** `"#ff5f6d 0, #ffc371 100"` → stops sorted by position. Only hex colours are accepted; bad entries are dropped. */
declare function parseStops(value: string | null | undefined): Stop[];
declare const sortStops: (stops: Stop[]) => Stop[];
/** Stops back to the attribute form. */
declare const stopsText: (stops: Stop[]) => string;
/** The CSS gradient for `kind` at `angle` degrees. */
declare function gradientCss(kind: GradientKind, angle: number, stops: Stop[]): string;
/** The colour of the gradient at `pos` (0–100), mixed in OKLab between the two stops around it. */
declare function colorAt(stops: Stop[], pos: number): string;
/** How far below the track a stop must be pulled before it tears off, and the resistance before that. */
declare const TEAR_DISTANCE = 44;
/** Rubber band: the visible offset for a pull of `d` px against a limit `limit` (grows ever more slowly). */
declare function rubberBand(d: number, limit: number, k?: number): number;
interface CurvePoint {
    x: number;
    y: number;
}
/** `"0,0 0.25,0.2 1,1"` → points in 0–1, sorted by x, duplicates on x dropped; always includes x = 0 and x = 1. */
declare function parsePoints(value: string | null | undefined): CurvePoint[];
/** Sort, drop points closer than `gap` on x (keeping the later one), and make sure both ends exist. */
declare function normalizePoints(points: CurvePoint[], gap?: number): CurvePoint[];
declare const pointsText: (points: CurvePoint[]) => string;
/**
 * A monotone cubic Hermite spline through `points` (Fritsch–Carlson tangents): between two points it never rises above
 * or dips below them, so dragging one point of a tone curve cannot invert tones elsewhere. Returns x → y, clamped 0–1.
 */
declare function monotoneCurve(points: CurvePoint[]): (x: number) => number;
/** `size` samples of a curve, 0–1 (for `feComponentTransfer` `tableValues`, a canvas LUT or a preview path). */
declare function curveTable(points: CurvePoint[], size?: number): number[];
/** Compose two tables: `outer(inner(x))`, both sampled at the same evenly spaced inputs. */
declare function composeTables(inner: number[], outer: number[]): number[];
/** An SVG path for a sampled curve inside a `w` × `h` box (y up). */
declare function curvePath(samples: number[], w: number, h: number): string;
/** Mix two sampled curves of the same length. */
declare const mixTables: (a: number[], b: number[], t: number) => number[];
/** Named tone curves for the preset buttons. */
declare const TONE_PRESETS: Record<string, CurvePoint[]>;
/** Fader travel 0–1 → dB. Unity (0 dB) sits at 0.75; the top is +6 dB; the bottom 2% is −∞. */
declare function faderToDb(p: number): number;
/** dB → fader travel (inverse of `faderToDb`). */
declare function dbToFader(db: number): number;
declare const dbToGain: (db: number) => number;
declare const gainToDb: (g: number) => number;
/** dB as text: `+2.5`, `0.0`, `−12.0`, `−∞`. */
declare const dbText: (db: number) => string;
/**
 * One step of a meter's ballistics: the needle climbs toward a louder input with time constant `attack` and falls
 * toward a quieter one with `release` (seconds), so it reads like a meter and not like a flicker.
 */
declare function meterStep(current: number, input: number, dt: number, attack?: number, release?: number): number;
/** A peak marker that holds for `hold` seconds, then falls at `fall` per second. Returns [peak, heldFor]. */
declare function peakStep(peak: number, held: number, input: number, dt: number, hold?: number, fall?: number): [number, number];
/** Constant-power pan: −1 (left) … 1 (right) → [left gain, right gain]; both 0.707 in the middle. */
declare function panGains(pan: number): [number, number];
declare const panText: (pan: number, left?: string, right?: string, centre?: string) => string;
interface MixChannel {
    name: string;
    /** fader in dB */
    db: number;
    pan: number;
    mute: boolean;
    solo: boolean;
    color?: string;
}
/** Which channels can be heard: with any solo only the soloed ones, and never a muted one. */
declare function audible(channels: Pick<MixChannel, 'mute' | 'solo'>[]): boolean[];
/** `channels` JSON → validated channels (at most 24). */
declare function parseChannels(json: string | null | undefined): MixChannel[];
/**
 * Pointer-speed-sensitive control: slow movement is scaled down so a fader or knob can be placed precisely, fast
 * movement passes through. `speed` in px / ms.
 */
declare function precisionGain(speed: number, fine?: number, fast?: number): number;
type FrameMark = 'pick' | 'reject';
interface Frame {
    src: string;
    alt: string;
}
/** Edge print for frame `i` on a roll starting at `start`: `14`, then `14A` for the half-frame mark between. */
declare const edgeNumber: (i: number, start?: number) => string;
/** Clamp a loupe of diameter `size` centred at (x, y) inside a `w` × `h` box; returns its top-left. */
declare function loupeSpot(x: number, y: number, w: number, h: number, size: number): {
    left: number;
    top: number;
};
/** Index of the next cell in a grid of `count` cells, `cols` wide, after an arrow / Home / End key; −1 to ignore. */
declare function gridMove(index: number, key: string, count: number, cols: number): number;
/**
 * A hand-drawn loop around a `w` × `h` frame, like a grease-pencil circle on a contact sheet: an ellipse that starts a
 * little past where it ends, with a seeded wobble so every mark is slightly different.
 */
declare function pencilLoop(w: number, h: number, seed?: number, steps?: number): string;
type ShotMove = 'in' | 'out' | 'left' | 'right' | 'none';
declare const SHOT_MOVES: readonly ShotMove[];
interface Shot {
    title: string;
    /** seconds */
    duration: number;
    src: string;
    note: string;
    /** shot size, e.g. WS, MS, CU */
    size: string;
    move: ShotMove;
}
/** `shots` JSON → validated shots (at most 200); durations 0.5–600 s. `safe` filters picture URLs. */
declare function parseShots(json: string | null | undefined, safe: (u: string) => string): Shot[];
declare const totalDuration: (shots: Pick<Shot, "duration">[]) => number;
/** The shot playing at time `t` (seconds) and the time into it. */
declare function shotAt(shots: Pick<Shot, 'duration'>[], t: number): {
    index: number;
    local: number;
    start: number;
};
/** Start time of shot `i`. */
declare const shotStart: (shots: Pick<Shot, "duration">[], i: number) => number;
/** `HH:MM:SS:FF` at `fps`. */
declare function timecode(t: number, fps?: number): string;
/**
 * The slow camera move over a still panel (a "Ken Burns" move) at progress `p` 0–1: scale and offset in percent.
 * Eased in and out so a cut never lands on a moving frame.
 */
declare function shotMove(move: ShotMove, p: number, amount?: number): {
    scale: number;
    x: number;
    y: number;
};

/**
 * A gradient editor in the spirit of a design tool's fill panel. A large preview shows the gradient; under it a track
 * carries the colour stops. Drag a stop along the track to move it, click the track to add a stop (its colour is the
 * gradient's own colour at that point, mixed in OKLab so it does not go muddy), pull a stop down off the track to tear
 * it off: it resists like a rubber band first, then lets go. Pick linear, radial or conic; for linear and conic, turn
 * the angle dial. The CSS is shown and can be copied.
 *
 * Every stop is a slider for assistive tech: arrow keys move it by 1 (Shift: 10), Delete / Backspace removes it, Enter
 * moves to its colour field. The colour field is the browser's own colour input.
 *
 * Attributes: `stops` (`"#ff5f6d 0, #ffc371 100"`, hex colours, positions in percent), `kind` (linear | radial | conic;
 * linear), `angle` (degrees; 90), `min-stops` (2), `max-stops` (8), `label`; words: `kinds`
 * (`linear:Linear,radial:Radial,conic:Conic`), `stop-label` (`Stop {n}, {color} at {pos}%`), `color-label`,
 * `position-label`, `angle-label`, `add-label`, `remove-label`, `copy-label`, `copied-label`, `removed-label`
 * (`Removed stop {n}`), `added-label` (`Added a stop at {pos}%`).
 * Events: `usa:input` while dragging and `usa:change` when an edit is done, both with { css, stops, kind, angle }.
 * Properties: `value` (read: the CSS), `stopList` (read). Methods: `setStops(stops)`, `addStop(pos, color?)`, `removeStop(index)`.
 */
interface UsaGradientEditorElement extends UsaElement {
    readonly value: string;
    readonly stopList: Stop[];
    setStops(stops: Stop[] | string): void;
    addStop(pos: number, color?: string): void;
    removeStop(index: number): void;
}
declare function defineGradientEditor(tag?: string): CustomElementConstructor | undefined;

/**
 * A tone curve like the one in a photo editor. The graph maps input brightness (across) to output brightness (up).
 * Drag a point to bend the curve, click the graph to add a point, drag a point well off the graph to remove it. The
 * curve is a monotone spline, so it never overshoots between points and cannot invert tones by accident. There is a
 * master curve and one per colour channel; the presets morph from the current curve on a spring.
 *
 * The curve is applied as a real SVG `feComponentTransfer` filter (a lookup table per channel, no approximation) to
 * the picture placed inside the element, and to the element named by `for`. When the picture is from the same site,
 * its brightness histogram is drawn behind the curve.
 *
 * Keyboard: every point is a slider. Up / Down move the output, Left / Right the input (Shift: ×10), Delete removes
 * the point (the two end points stay), Home / End jump between points.
 *
 * Attributes: `points` (master curve, `"0,0 0.25,0.2 1,1"`, 0–1), `points-r`, `points-g`, `points-b`, `channel`
 * (rgb | r | g | b), `for` (id of an element to filter), `histogram` (`off` to hide it), `max-points` (12), `label`;
 * words: `channels` (`rgb:RGB,r:Red,g:Green,b:Blue`), `presets` (`linear:Linear,contrast:Contrast,fade:Fade,invert:Invert`),
 * `point-label` (`Point {n}: in {x}, out {y}`), `added-label`, `removed-label`, `preset-label` (`{name} curve`).
 * Events: `usa:input` while dragging and `usa:change` after an edit, with { channel, points: { rgb, r, g, b }, tables: { r, g, b } }.
 * Properties: `filter` (read: the CSS filter value, `url(#…)`), `tables` (read). Methods: `setPoints(points, channel?)`, `preset(name)`, `reset()`.
 */
interface UsaToneCurveElement extends UsaElement {
    readonly filter: string;
    readonly tables: {
        r: number[];
        g: number[];
        b: number[];
    };
    setPoints(points: string | CurvePoint[], channel?: Channel): void;
    preset(name: string): void;
    reset(): void;
}
type Channel = 'rgb' | 'r' | 'g' | 'b';
declare function defineToneCurve(tag?: string): CustomElementConstructor | undefined;

/**
 * A mixing desk: one channel strip per source, each with a level meter, a pan knob, a fader, mute and solo, and a
 * master strip. The fader scale is the usual one, with unity (0 dB) three quarters of the way up and −∞ at the bottom.
 *
 * The faders feel like hardware. A slow drag moves the fader less than the pointer, so it can be set to a tenth of a dB;
 * a fast drag goes straight through; Shift makes it fine all the time. Double-click (or Home) returns it to unity on a
 * spring. `recall(scene)` moves every fader to a stored scene the way motorised faders do, all together, settling without
 * overshoot. The meters have proper ballistics: a quick rise, a slow fall, and a peak marker that holds.
 *
 * What the meters show: levels you pass to `setLevels()`, the sound of the `<audio>` / `<video>` named by `for` (after the
 * first click on the desk, because browsers start sound only after a gesture; the master fader then controls its volume),
 * or, with `demo`, a made-up signal, marked as such on the desk.
 *
 * Keyboard: faders and pan knobs are sliders. Up / Down ±0.5 dB (Shift ±0.1), Page Up / Down ±3 dB, Home unity,
 * End −∞; on a pan knob Left / Right move 5 steps, Home centres it. M and S toggle mute and solo of the focused strip.
 *
 * Attributes: `channels` (JSON: `[{ "name": "Kick", "db": -3, "pan": 0, "mute": false, "solo": false, "color": "#e4572e" }]`,
 * at most 24), `master` (dB; 0), `for` (id of a media element), `demo`, `label`; words: `master-label` (`Master`),
 * `mute-label` (`M`), `solo-label` (`S`), `fader-label` (`{name} level`), `pan-label` (`{name} pan`), `demo-label`
 * (`Demo signal`), `mute-name` (`Mute {name}`), `solo-name` (`Solo {name}`), `pan-words` (`L,R,C`).
 * Events: `usa:input` while a control moves and `usa:change` when it is let go, both with { channels, master }.
 * Properties: `channelList` (read). Methods: `recall(scene)` (an array of dB values or of { name, db, pan }), `setLevels(levels, master?)`.
 */
interface UsaAudioMixerElement extends UsaElement {
    readonly channelList: MixChannel[];
    recall(scene: Array<number | Partial<MixChannel>>): void;
    setLevels(levels: number[], master?: number): void;
}
declare function defineAudioMixer(tag?: string): CustomElementConstructor | undefined;

/**
 * A photographer's contact sheet: the pictures laid out as strips of film, with sprocket holes and frame numbers along
 * the edge. Click a frame to pick it, and a grease-pencil loop is drawn round it; Shift-click (or X) crosses it out.
 * A loupe follows the pointer on a spring and magnifies the frame under it; on a touch screen, press and hold to bring
 * it up, then slide. Double-click (or Enter) opens a frame.
 *
 * Keyboard: the sheet is a list box. Arrow keys move between frames (Up / Down by a whole strip), Home / End, Space
 * picks, X rejects, L shows the loupe on the focused frame, Enter opens it.
 *
 * Pictures come from `frames` (JSON: `[{ "src": "a.jpg", "alt": "Pier at dusk" }]`) or from the `<img>` elements inside.
 * Attributes: `frames`, `per-strip` (frames per strip; 6), `start` (first frame number; 1), `loupe-size` (px; 160),
 * `zoom` (2.5), `label`; words: `frame-label` (`Frame {n}`), `picked-label` (`picked`), `rejected-label` (`rejected`).
 * Events: `usa:change` ({ picks, rejects }: frame indexes) and `usa:open` ({ index, src, alt }).
 * Properties: `picks`, `rejects` (read). Methods: `mark(index, mark)` (`pick`, `reject` or null), `clear()`.
 */
interface UsaContactSheetElement extends UsaElement {
    readonly picks: number[];
    readonly rejects: number[];
    mark(index: number, mark: FrameMark | null): void;
    clear(): void;
}
declare function defineContactSheet(tag?: string): CustomElementConstructor | undefined;

/**
 * A storyboard that plays as an animatic. The panels sit in a strip under a letterboxed viewer; press play and the
 * viewer runs through them for each shot's length, with the slow camera move written for the shot (push in, pull out,
 * pan) and a short dissolve between shots. Under the viewer, a timeline shows each shot as a block as long as the shot
 * and a playhead that can be dragged; the timecode is shown in hours, minutes, seconds and frames.
 *
 * Keyboard: Space plays and pauses; on the timeline, Left / Right step one second (Shift: one frame), Page Up / Down
 * jump to the previous or next shot, Home / End to the start or the end. The panels are buttons that jump to their shot.
 * Playback pauses while the storyboard is off screen or the tab is hidden. With reduced motion there is no camera move
 * and shots cut instead of dissolving.
 *
 * Attributes: `shots` (JSON: `[{ "title": "Harbour, dawn", "duration": 4, "src": "1.jpg", "size": "WS", "move": "in",
 * "note": "Gulls" }]`; `move` is in | out | left | right | none), `fps` (24), `aspect` (picture shape inside the 16:9
 * viewer, e.g. 2.39 for scope; 2.39), `move` (strength of the camera move, 0–0.3; 0.08), `fade` (dissolve in seconds;
 * 0.4), `autoplay`, `loop`, `label`; words: `play-label`, `pause-label`, `timeline-label`, `shot-label`
 * (`Shot {n} of {total}: {title}`), `empty-label`.
 * Events: `usa:shot` ({ index, title, start }) when a new shot comes up, `usa:play`, `usa:pause`, `usa:end`.
 * Properties: `currentTime`, `duration`, `playing` (read). Methods: `play()`, `pause()`, `seek(seconds)`, `go(index)`.
 */
interface UsaStoryboardElement extends UsaElement {
    readonly currentTime: number;
    readonly duration: number;
    readonly playing: boolean;
    play(): void;
    pause(): void;
    seek(seconds: number): void;
    go(index: number): void;
}
declare function defineStoryboard(tag?: string): CustomElementConstructor | undefined;

/**
 * A field of items (icons, emoji, images) laid out in a grid that a pointer pushes away as it passes, like iron
 * filings fleeing a magnet, and a tap scatters outward from where it lands; every item is pulled back home by its own
 * damped spring, so the field settles with a soft overshoot. Enter or Space on the focused field scatters from its
 * centre. Under reduced motion the items stay in place (`usa:scatter` still fires).
 *
 * Content: each child element is one item (its clone is laid out; the item keeps its links and buttons). Attributes:
 * `columns` (default: a near-square grid), `radius` (px the pointer reaches; 96), `strength` (0–3; 1), `plain` (no
 * tile behind each item), `label` (the field's name; Scatter field), `haptics`. Size: `--usa-scatter-size`, gap:
 * `--usa-scatter-gap`. Events: `usa:scatter` ({ x, y }: px from the field's top-left). Methods: `scatter(x, y)`
 * sends a shock wave from a point of the field (default: its centre).
 */
interface UsaScatterFieldElement extends UsaElement {
    scatter(x?: number, y?: number): void;
}
declare function defineScatterField(tag?: string): CustomElementConstructor | undefined;

/**
 * A pair of squishy − / + keys around a number that rolls as it changes. Hold a key to repeat. Both keys are native
 * buttons; ArrowUp / ArrowDown on either key step too, and the value is announced through a polite live region.
 *
 * Attributes: `value` (0), `min` (0), `max` (10), `step` (1), `label` (Quantity), `disabled`.
 * Events `usa:input` ({ value }) on every step and `usa:change` ({ value }) when a press or hold ends.
 */
interface UsaSquishStepperElement extends UsaElement {
    value: number;
    stepUp(): void;
    stepDown(): void;
}
declare function defineSquishStepper(tag?: string): CustomElementConstructor | undefined;

/**
 * A thumb stick in a soft well: drag the cap and it follows with a rubbery pull past the rim, then springs back to
 * centre when let go. The cap is a native button, so arrow keys push it (Shift halves the push) and releasing the key
 * lets it spring home. Readings are normalised to -1…1 on each axis, with a dead zone around the centre.
 *
 * Attributes: `label` (Joystick), `dead-zone` (0–0.9, 0.12), `disabled`. Read-only properties `x`, `y`.
 * Events `usa:move` ({ x, y }) while it moves and `usa:release` ({ x, y }, the last reading) when let go.
 */
interface UsaAnalogStickElement extends UsaElement {
    readonly x: number;
    readonly y: number;
}
/** Apply a radial dead zone and rescale the rest so the reading still reaches 1 at the rim. */
declare function deadZone(x: number, y: number, zone: number): [number, number];
declare function defineAnalogStick(tag?: string): CustomElementConstructor | undefined;

/**
 * A squishy download / upload key. Pressing it hops the arrow toward the tray and asks the page to start the transfer;
 * the page then reports progress through the `progress` attribute, which fills a ring around the key. At 100 the arrow
 * turns into a tick and `usa:complete` fires once. A native button handles pointer and keyboard; progress is
 * announced through a polite live region.
 *
 * Attributes: `direction` (download | upload, download), `label` (Download / Upload), `progress` (0–100, absent when
 * idle), `disabled`. Events `usa:transfer` ({ direction }) on press and `usa:complete` ({ direction }).
 */
interface UsaTransferButtonElement extends UsaElement {
    progress: number | null;
}
declare function defineTransferButton(tag?: string): CustomElementConstructor | undefined;

/** Separate seven coaxial lens sections with a horizontal drag. The value ranges from 0 to 100. */
interface UsaLensStackElement extends UsaElement {
    value: number;
}
declare function defineLensStack(tag?: string): CustomElementConstructor | undefined;

/** Pivot nine overlapping blades to vary the opening. The value ranges from 0 to 100. */
interface UsaIrisDiaphragmElement extends UsaElement {
    value: number;
}
declare function defineIrisDiaphragm(tag?: string): CustomElementConstructor | undefined;

/** Lift thirteen contour plates to study the relief in perspective. The value ranges from 0 to 100. */
interface UsaContourReliefElement extends UsaElement {
    value: number;
}
declare function defineContourRelief(tag?: string): CustomElementConstructor | undefined;

/** Bounded native number entry with decimal-safe buttons, form submission and reset. */
interface UsaNumberStepperElement extends UsaElement {
    value: number;
    stepUp(amount?: number): void;
    stepDown(amount?: number): void;
    reset(): void;
}
declare function defineNumberStepper(tag?: string): CustomElementConstructor | undefined;

/** Password entry with a reversible reveal button; values are never included in emitted event details. */
interface UsaPasswordElement extends UsaElement {
    value: string;
    revealed: boolean;
    readonly input: HTMLInputElement | null;
    reset(): void;
}
declare function definePassword(tag?: string): CustomElementConstructor | undefined;

/** Two native range controls with a non-crossing interval and named form values. */
interface UsaRangeSliderElement extends UsaElement {
    low: number;
    high: number;
    reset(): void;
}
declare function defineRangeSlider(tag?: string): CustomElementConstructor | undefined;

interface UsaConsentElement extends UsaElement {
    preferences: {
        analytics: boolean;
        marketing: boolean;
    };
    reset(): void;
}
/** Explicit preference controls. Emits a decision; does not read/write cookies or storage, or activate services. */
declare function defineConsent(tag?: string): CustomElementConstructor | undefined;

interface UsaCtaPopupElement extends UsaElement {
    open: boolean;
    show(): void;
    hide(reason?: string): void;
}
/** Explicit native modal dialog. No exit-intent tracking, timers, navigation or subscription requests. */
declare function defineCtaPopup(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-carousel>` (6.2) — swipeable carousel / slider. Each child is a slide.
 * 18.4: with more than one slide the carousel breathes in volume (0.6 %) with the page while it is on screen.
 * Attributes: `effect` (`slide` · `fade` · `scale` · `cards` — 3D coverflow),
 * `autoplay` (ms; pauses on hover, focus, when off screen and under reduced
 * motion), `loop`, `index`, `label` ("Carousel"), `no-controls`, `no-dots`.
 * Drag / swipe with a pointer, arrow keys when focused. API: `next()`,
 * `prev()`, `goTo(i)`, `index`, `length`. Events: `usa:change` (`{ index, from }`).
 * Reduced motion: slides switch without movement.
 */
interface UsaCarouselElement extends UsaElement {
    index: number;
    readonly length: number;
    next(): void;
    prev(): void;
    goTo(i: number): void;
}
declare const CAROUSEL_EFFECTS: readonly ["slide", "fade", "scale", "cards"];
declare function defineCarousel(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-tab-bar>` (6.2) — tabs with an animated indicator that stretches
 * from the old tab to the new one (leading edge first, then the trailing edge
 * catches up). Children: `<button>` tabs, and optional panels marked
 * `data-panel` (in the same order). Attributes: `indicator` (`pill` ·
 * `underline` · `glow` · `gooey`), `selected` (index), `label`. Arrow keys,
 * Home/End. API: `select(i)`, `selected`. Events: `usa:change` (`{ index, from }`).
 * Panels slide in from the side of travel. Reduced motion: no stretch / slide.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): each edge of the indicator rides its own spring, the edge in front
 * on a stiffer one, so the stretch (front edge first, back edge catching up) comes out of the physics rather than a
 * fixed keyframe, and a new pick mid-flight carries on from where both edges are. Lit from the top left, cobalt by
 * default, and the glow indicator is a soft halo instead of a neon ring. Tags, attributes, events and CSS variables are
 * unchanged.
 */
interface UsaTabBarElement extends UsaElement {
    selected: number;
    select(i: number): void;
}
declare const TAB_INDICATORS: readonly ["pill", "underline", "glow", "gooey"];
declare function defineTabBar(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-disclosure>` (6.2) — accordion 2.0 on native `<details>`: the
 * content springs open / closed (height + fade), the chevron flips with an
 * overshoot. Children: `<details><summary>…</summary>…</details>`.
 * Attributes: `multiple` (allow several open; default: one at a time),
 * `spring` (preset, default `gentle`), `variant="cards"`. API: `openAll()`,
 * `closeAll()`, `toggle(i, force?)`. Events: `usa:toggle` (`{ index, open }`).
 * Native semantics (keyboard, find-in-page) kept. Reduced motion: instant.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, a drawer that opens with weight and closes cleanly. The
 * height still rides the spring; opening, the content follows a beat behind and settles into place; closing, the
 * content lets go first and the height follows, so text never squeezes. The chevron turns in a small round well that
 * lights on hover and when open. Cobalt by default. Tags, attributes, events and CSS variables are unchanged.
 */
interface UsaDisclosureElement extends UsaElement {
    toggle(i: number, force?: boolean): void;
    openAll(): void;
    closeAll(): void;
}
declare function defineDisclosure(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-stories>` (6.2) — story viewer: segmented progress bars at the top,
 * auto-advance, tap the left / right third to go back / forward, press and
 * hold to pause, a pause button (WCAG 2.2.2). Each child is one story.
 * Attributes: `duration` (ms per story, 5000), `loop`, `paused`.
 * API: `next()`, `prev()`, `goTo(i)`, `pause()`, `play()`, `index`.
 * Events: `usa:change` (`{ index }`), `usa:end`. Reduced motion: no
 * auto-advance (paused until the user navigates), cross-fade only.
 */
interface UsaStoriesElement extends UsaElement {
    readonly index: number;
    next(): void;
    prev(): void;
    goTo(i: number): void;
    pause(): void;
    play(): void;
}
declare function defineStories(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-toast-stack>` (6.3) — notifications that pile up into a collapsed
 * stack (newest in front, older ones peeking behind), fan out on hover or
 * focus, auto-dismiss (paused while hovered), and can be swiped away.
 *
 * Attributes: `position` (`bottom-right` · `bottom-left` · `bottom-center` ·
 * `top-right` · `top-left` · `top-center`), `duration` (ms, `0` = sticky),
 * `max` (visible in the stack), `contained` (positioned inside its parent
 * instead of the viewport). API: `show(message | options)` → id,
 * `dismiss(id)`, `clear()`; module helper `stackToast()` uses the first stack on
 * the page (creating one). Any `[data-usa-toast="message"]` element shows a
 * toast on click (`data-usa-toast-type`, `data-usa-target`). Events:
 * `usa:show`, `usa:dismiss` (`{ id, reason }`). Toasts live in a polite live
 * region. Reduced motion: no slide or swipe animation.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, cards that pile up on a desk and leave the way you throw
 * them. A toast arrives on a sampled spring, the ones behind step back and hide their text so only their edges show,
 * a hairline at the foot runs down the time left (and stops while you hover), a swipe follows the finger, a flick
 * sends it off at the speed you threw it, and a short drag springs back. Frosted dark card lit from the top, drawn
 * icons in tinted rings. Tags, attributes, events and CSS variables are unchanged.
 */
interface StackToastOptions {
    message?: string;
    title?: string;
    type?: 'info' | 'success' | 'warning' | 'error';
    /** ms; 0 = stays until dismissed. Defaults to the stack's `duration`. */
    duration?: number;
    /** An action button. */
    action?: {
        label: string;
        onClick?: () => void;
    };
}
interface UsaToastStackElement extends UsaElement {
    show(input: string | StackToastOptions): string;
    dismiss(id: string, reason?: string): void;
    clear(): void;
    readonly count: number;
}
declare const TOAST_POSITIONS: readonly ["bottom-right", "bottom-left", "bottom-center", "top-right", "top-left", "top-center"];
declare function defineToastStack(tag?: string): CustomElementConstructor | undefined;
/** Show a toast on the first `<usa-toast-stack>` of the page (one is created when missing). */
declare function stackToast(input: string | StackToastOptions, stack?: UsaToastStackElement | null): string;

/**
 * `<usa-modal>` and `<usa-sheet>` (6.3) — modal overlays on the native
 * `<dialog>` (top layer, focus trap, Esc, inert page), with animated open
 * and close and a fading, blurred backdrop.
 *
 * - `<usa-modal effect="scale | slide-up | flip | origin">` — `origin`
 *   grows the dialog out of the button that opened it.
 * - `<usa-sheet side="right | left | bottom | top">` — a side sheet; a
 *   bottom sheet can be dragged down to dismiss (`<div data-handle>` or the
 *   built-in grab handle).
 *
 * Attributes: `open` (initial), `label`, `persistent` (backdrop click / Esc
 * don't close). `label`, `persistent`, `effect` and `side` can change at any
 * time, also while the overlay is open (13.0.1: updated in place). Any element with `data-usa-open="<id>"` opens the overlay
 * with that id; `[data-usa-close]` inside closes it. API: `show(trigger?)`,
 * `close(value?)`, `toggle()`, `opened`. Events: `usa:open`, `usa:close`
 * (`{ value }`). Focus returns to the opener. Reduced motion: no movement,
 * a short fade.
 */
interface UsaOverlayElement extends UsaElement {
    readonly opened: boolean;
    readonly returnValue: string;
    show(trigger?: Element | null): void;
    close(value?: string): Promise<void>;
    toggle(): void;
}
type UsaModalElement = UsaOverlayElement;
type UsaSheetElement = UsaOverlayElement;
declare const MODAL_EFFECTS: readonly ["scale", "slide-up", "flip", "origin"];
declare const SHEET_SIDES: readonly ["right", "left", "bottom", "top"];
declare const defineModal: (tag?: string) => CustomElementConstructor | undefined;
declare const defineSheet: (tag?: string) => CustomElementConstructor | undefined;

/**
 * `<usa-menu>` (6.3) — a dropdown menu that unfolds from its button: the
 * list scales out of the trigger corner and the items cascade in. The first
 * child is the trigger (or `[data-trigger]`); the other children (`<button>`,
 * `<a>`, `<hr>` separators) become menu items.
 *
 * Attributes: `placement` (`bottom-start` · `bottom-end` · `top-start` ·
 * `top-end`), `effect` (`scale` · `fold` · `slide`). Keyboard: Enter / Space /
 * ArrowDown open, arrows and Home / End move, Esc closes, Tab leaves; outside
 * clicks close. API: `open()`, `close()`, `toggle()`, `opened`. Events:
 * `usa:select` (`{ index, value, item }`), `usa:open`, `usa:close`. Reduced
 * motion: a short fade.
 */
interface UsaMenuElement extends UsaElement {
    readonly opened: boolean;
    open(focus?: 'first' | 'last'): void;
    close(focusTrigger?: boolean): void;
    toggle(): void;
}
declare const MENU_EFFECTS: readonly ["scale", "fold", "slide"];
declare function defineMenu(tag?: string): CustomElementConstructor | undefined;

/**
 * 6.4 meters: `<usa-progress-ring>` and `<usa-odometer>`.
 *
 * `<usa-progress-ring value="64" max="100">` — a ring, `bar` or `semi`
 * (semicircle gauge) `variant`; the arc eases (with a little overshoot) to
 * each new value while the centre label counts; `gradient="#a,#b"`;
 * no `value` = indeterminate (spinning arc). `role="progressbar"`.
 * Event `usa:complete` when it reaches max.
 *
 * `<usa-odometer value="1234">` — rolling digit wheels: every digit column
 * spins to its new digit (lower digits travel further), columns slide in /
 * out when the length changes; `locale` grouping via Intl.NumberFormat,
 * `decimals`, `prefix` / `suffix`, `duration`. The accessible name is the
 * formatted number.
 *
 * Reduced motion: values switch without animation.
 *
 * 18.11 redo of `<usa-progress-ring>` (to "The bar" in docs/design-spec.md): the arc moves on a spring (about 4 %
 * overshoot) instead of an ease-out-back curve, and a new value caught mid-flight carries on from where the arc is and
 * how fast it is going, so it never jumps. The number counts on the same spring, so it stays with the arc (it never
 * reads past the target), set in tabular figures with a smaller per-cent sign. The default colour is the Motionary
 * cobalt; tags, attributes, events and CSS variables are unchanged.
 */
interface UsaProgressRingElement extends UsaElement {
    value: number | null;
    max: number;
}
interface UsaOdometerElement extends UsaElement {
    value: number;
    readonly text: string;
}
declare const PROGRESS_VARIANTS: readonly ["ring", "bar", "semi"];
declare function defineProgressRing(tag?: string): CustomElementConstructor | undefined;
declare function defineOdometer(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-skeleton-reveal loading>` (6.4) — a skeleton generated from the
 * real content: while `loading`, every text line, image and marked block
 * (`[data-skeleton]`) of the children is measured and covered by a
 * placeholder with one synchronized shimmer (`variant="wave | pulse |
 * glow"`). Remove `loading` (or call `reveal()`) and the placeholders
 * dissolve top-to-bottom while the content fades in from a blur.
 *
 * `aria-busy` follows `loading`. Event `usa:reveal`. Reduced motion: no
 * shimmer, a plain crossfade.
 */
interface UsaSkeletonRevealElement extends UsaElement {
    loading: boolean;
    reveal(): Promise<void>;
}
declare const SKELETON_VARIANTS: readonly ["wave", "pulse", "glow"];
declare function defineSkeletonReveal(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-star-rating value="3.5">` (6.4) — rating stars 2.0: the fill
 * follows the pointer (hover preview, `step="0.5"` half stars), a click
 * pops the chosen star and throws a small sparkle burst, the other stars
 * ripple in sequence. `max`, `step` (`1` · `0.5`), `readonly`, `label`,
 * `icon` (`star` · `heart`). Keyboard: it is a `role="slider"` — arrows,
 * Home / End. Events `change`, `usa:change` (`{ value }`). Form-associated
 * (7.9): with `name` the value is submitted like `<usa-rating>`'s, which it
 * replaces in 8.0. Reduced motion: no pop,
 * burst or ripple.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, a choice that lands with weight. The star under the
 * finger sinks a little on press; on release it gives way, rises past its size and settles, the stars before it lift
 * in a short wave, and six fine rays of light glint off it instead of a burst of dots. Warmer gold, a soft shadow in
 * place of the glow, a lighter preview while hovering. Tags, attributes, events and CSS variables are unchanged.
 */
interface UsaStarRatingElement extends UsaElement {
    value: number;
}
declare function defineStarRating(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-milestones>` (6.5) — a scroll-drawn timeline: a progress line grows
 * down the rail as you scroll, and each milestone (a child element, with an
 * optional `data-date`) pops its dot and slides its card in when the line
 * reaches it. Cards alternate sides on wide screens (`layout="alternate"`,
 * default) or sit on one side (`layout="left"`); below 640 px they always
 * stack. Events `usa:reach` (`{ index }`). Reduced motion: everything is
 * shown, the line is full.
 */
interface UsaMilestonesElement extends UsaElement {
    readonly reached: number;
}
declare function defineMilestones(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-masonry-flow>` (6.5) — a masonry grid whose items glide to their
 * new places (FLIP) whenever the layout changes: resize, items added or
 * removed, `filter()`, `shuffle()`, `sort()`. Columns come from `min`
 * (minimum column width, px) and `gap`. Hidden items scale out, shown ones
 * scale in. Event `usa:layout` (`{ columns }`). Reduced motion: items jump.
 */
interface UsaMasonryFlowElement extends UsaElement {
    readonly columns: number;
    layout(animate?: boolean): void;
    filter(fn: ((el: HTMLElement) => boolean) | string | null): void;
    shuffle(): void;
    sort(compare: (a: HTMLElement, b: HTMLElement) => number): void;
}
declare function defineMasonryFlow(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-compare>` (6.5) — before / after image compare slider. The first
 * child is "before", the second "after" (images, videos or any element).
 * Drag the handle (or anywhere with `hover`), click to jump, or use the
 * keyboard (it is a `role="slider"`: arrows, Page Up / Down, Home / End).
 * `position` (0–100, default 50), `orientation="horizontal | vertical"`,
 * `intro` plays a short sweep when it scrolls into view, `labels="Before,
 * After"`. Event `usa:change` (`{ position }`). Reduced motion: no intro
 * sweep or eased jumps.
 */
interface UsaCompareElement extends UsaElement {
    position: number;
}
declare function defineCompare(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-cube-gallery>` (6.5) — a gallery on a turning 3D cube: the current
 * slide and the next one sit on adjacent faces and the cube rotates between
 * them. Swipe / drag, arrow keys, prev / next buttons, `autoplay` (ms;
 * pauses on hover, focus and off screen), `axis="y | x"`. API `next()`,
 * `prev()`, `goTo(i)`, `index`; event `usa:change`. Reduced motion: slides
 * switch with a fade.
 */
interface UsaCubeGalleryElement extends UsaElement {
    readonly index: number;
    next(): void;
    prev(): void;
    goTo(i: number): void;
}
declare function defineCubeGallery(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-dock>` (6.6) — a macOS-style dock: items magnify with a smooth
 * cosine falloff as the pointer moves along it, neighbours make room, and a
 * click bounces the item (`bounce`). Children are the items (`<a>` /
 * `<button>`, each with an accessible name); `data-label` shows a tooltip
 * label above the hovered item. Attributes: `magnify` (max scale, 1.9),
 * `range` (px of influence, 140), `orientation="horizontal | vertical"`.
 * Keyboard focus magnifies the focused item. Reduced motion: no
 * magnification or bounce (labels still show).
 */
interface UsaDockElement extends UsaElement {
    readonly items: HTMLElement[];
}
declare function defineDock(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-nav-morph>` (6.6) — navigation links with an indicator that morphs
 * between them: it follows the hovered / focused link (stretching from the
 * old one, leading edge first) and settles back on the current page
 * (`aria-current="page"`, `active` index, or a click). `indicator="underline |
 * pill | blob | dot"`. Arrow keys move focus across links. Event
 * `usa:change` (`{ index }`). Reduced motion: the indicator jumps.
 */
interface UsaNavMorphElement extends UsaElement {
    active: number;
}
declare const NAV_INDICATORS: readonly ["underline", "pill", "blob", "dot"];
declare function defineNavMorph(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-menu-toggle>` (6.6) — the hamburger button that morphs into its
 * "open" icon: `variant="cross"` (✕, default), `arrow` (←), `minus` (—) or
 * `plus-x` (+ turning into ✕). It is a real `<button>`-like control
 * (`role="button"`, Space / Enter, `aria-expanded`); `for="<id>"` sets
 * `aria-controls` and toggles the `hidden` attribute (or `.open()` /
 * `.close()` / `.show()`) of that element. `pressed` reflects the state.
 * Event `usa:toggle` (`{ open }`). Reduced motion: the icon switches without
 * the morph.
 */
interface UsaMenuToggleElement extends UsaElement {
    open: boolean;
    toggle(force?: boolean): void;
}
declare const TOGGLE_VARIANTS: readonly ["cross", "arrow", "minus", "plus-x"];
declare function defineMenuToggle(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-tip>` (6.6) — tooltip / popover 2.0. Wrap the trigger; the tip
 * content is the `text` attribute or a child with `[slot="tip"]` / `[data-tip]`
 * (rich content). It springs out of the trigger with its arrow,
 * auto-flips to stay inside the viewport and shifts along the edge.
 * `placement="top | bottom | left | right"`, `trigger="hover | click"`
 * (`click` = popover: toggles, Esc / outside click close), `delay` (ms).
 * Hover tips also open on keyboard focus and close on Esc (WCAG 1.4.13).
 * Events `usa:open`, `usa:close`. Reduced motion: a short fade.
 */
interface UsaTipElement extends UsaElement {
    readonly opened: boolean;
    show(): void;
    hide(): void;
}
declare const TIP_PLACEMENTS: readonly ["top", "bottom", "left", "right"];
declare function defineTip(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-stepper>` (6.7) — a step indicator / wizard. Each child is a step
 * (its text is the label). `value` is the current step (0-based); finished
 * steps pop a check mark, the connecting rail fills toward the current step
 * and the current step pulses once. `orientation="vertical"` stacks the
 * steps. `next()` / `prev()` / `value`; event `usa:change` (`{ value }`).
 * The list is an ordered list with `aria-current="step"`. Reduced motion: no
 * pop or pulse, the rail jumps.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, ink that runs along the rail and into the next step.
 * The rail fills on a sampled spring (a slight overshoot, then it settles) and the step it reaches lights only when the
 * ink gets there; the finished step's check draws itself as the ink leaves it. Lit dots from the top left, cobalt by
 * default, tabular step numbers. Tags, attributes, events and CSS variables are unchanged.
 */
interface UsaStepperElement extends UsaElement {
    value: number;
    readonly steps: HTMLElement[];
    next(): void;
    prev(): void;
}
declare function defineStepper(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-pagination>` (6.7) — page buttons with a sliding "ink" that springs
 * to the current page (squashing as it travels) and numbers that slide in
 * from the direction of travel when the window of pages shifts. Attributes
 * `total`, `page` (1-based), `siblings` (pages each side, 1). Prev / next
 * buttons, ellipses, `aria-current="page"`; event `usa:change` (`{ page }`).
 * Reduced motion: the ink jumps and numbers do not slide.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): the ink's two edges travel on their own springs, the edge in
 * front stiffer, so it reaches toward the new page and the back edge catches up (sampled into one animation, no more
 * squash of the whole pill), and numbers that enter the window slide in on the same feel. Lit cobalt pill, tabular
 * numbers. Tags, attributes, events and CSS variables are unchanged.
 */
interface UsaPaginationElement extends UsaElement {
    page: number;
    readonly total: number;
}
/** The visible page list: numbers and `'…'` gaps (1-based). */
declare function pageWindow(page: number, total: number, siblings?: number): (number | '…')[];
declare function definePagination(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-segmented>` (6.7) — a segmented control (iOS style): a thumb slides
 * under the chosen segment with a spring and stretches while it travels;
 * the chosen label scales up slightly. Children are the segments (buttons
 * or any element). It is a radio group (`role="radiogroup"`, arrow keys,
 * Home / End, roving tabindex). `value` is the selected index; `usa:change`
 * (`{ value, label }`). `variant="ios | pill | outline"`. Reduced motion:
 * the thumb jumps.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): the thumb's position and width ride springs, so a second pick catches
 * it mid-flight; it stretches in proportion to its speed and settles back as it slows, rather than playing a fixed
 * keyframe stretch. You can drag the thumb along the track and it stays under your finger, then lands on the nearest
 * segment. Lit from the top left: a recessed track and a raised thumb with a contact and an ambient shadow. The default
 * accent is the Motionary cobalt; tags, attributes, events and CSS variables are unchanged.
 */
interface UsaSegmentedElement extends UsaElement {
    value: number;
    readonly segments: HTMLElement[];
}
declare const SEGMENTED_VARIANTS: readonly ["ios", "pill", "outline"];
declare function defineSegmented(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-switch>` (6.7) — toggle switch variants: `ios` (the thumb stretches
 * while pressed and slides), `daynight` (sun → moon with stars and
 * clouds), `bounce` (the thumb squashes and bounces at the end) and
 * `liquid` (a gooey fill pours behind the thumb). A real switch:
 * `role="switch"`, `aria-checked`, Space / Enter, `disabled`; `checked`
 * property / attribute; inside a `<form>` with `name` it submits `value`
 * ("on") when checked. Event `usa:change` (`{ checked }`). Reduced motion:
 * no squash, bounce or pour — it just switches.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): the thumb rides a spring instead of a CSS curve, so a second tap
 * catches it mid-flight and turns it round; you can drag the thumb and it stays under your finger, and a flick decides
 * which side it lands on. The fill follows the thumb on a slower spring (it trails, then catches up), the bounce squash
 * is shaped by the speed the thumb arrives with, and the thumb and track are lit from one lamp at the top left. The
 * default colour is the Motionary cobalt; tags, attributes, events and CSS variables are unchanged.
 */
interface UsaSwitchElement extends UsaElement {
    checked: boolean;
    toggle(force?: boolean): void;
}
declare const SWITCH_VARIANTS: readonly ["ios", "daynight", "bounce", "liquid"];
declare function defineSwitch(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-kanban>` (6.8) — a kanban board with drag-sort. Children are the
 * columns (any element; a `[data-title]` attribute or its first heading is
 * the title); the column's `[data-card]` children (or `<li>`s) are cards.
 * Drag a card (pointer or touch): it lifts and tilts toward the drag
 * direction, a placeholder opens where it will land, and the other cards
 * glide out of the way (FLIP). Keyboard: Space / Enter picks a card up,
 * arrows move it (← → between columns, ↑ ↓ within), Space drops, Esc cancels;
 * moves are announced politely. Event `usa:move` (`{ card, from, to, index }`).
 * Reduced motion: no tilt or glide.
 */
interface UsaKanbanElement extends UsaElement {
    readonly columns: HTMLElement[];
    cardsOf(col: HTMLElement): HTMLElement[];
    move(card: HTMLElement, to: HTMLElement, index: number): void;
}
declare function defineKanban(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-swipe-deck>` (6.8) — a stack of swipe cards (Tinder style). Drag the
 * top card: it follows the pointer and rotates, "LIKE" / "NOPE" stamps fade
 * in, and past `threshold` px (or a fast fling) it flies off; otherwise it
 * springs back. The next card scales up from behind. Buttons / keys:
 * `like()`, `nope()`, ← / →, and `undo()` brings the last card back.
 * Event `usa:swipe` (`{ card, dir: 'left' | 'right', index }`) and
 * `usa:empty`. Reduced motion: cards fade instead of flying.
 */
interface UsaSwipeDeckElement extends UsaElement {
    readonly cards: HTMLElement[];
    readonly top: HTMLElement | null;
    like(): void;
    nope(): void;
    undo(): void;
}
declare function defineSwipeDeck(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-weather-card>` (6.8) — an animated weather widget. `condition`
 * (`clear | cloudy | rain | snow | storm | fog | night`) picks an animated
 * icon and sky (sun rays turn, clouds drift, rain and snow fall, a gentle —
 * flash-safe — bolt, fog bands, twinkling stars); `temp` counts up to the
 * value, `unit` (°), `place` and `label` fill the text. Changing `condition`
 * cross-fades the scene. Reduced motion: static icon, no count-up. The scene
 * is decorative; the text is the accessible summary (`role="group"` with an
 * `aria-label` like "Rain, 12°, Lisbon").
 */
interface UsaWeatherCardElement extends UsaElement {
    condition: string;
}
declare const WEATHER_CONDITIONS: readonly ["clear", "cloudy", "rain", "snow", "storm", "fog", "night"];
declare function defineWeatherCard(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-pull-cord>` (6.8) — a lamp pull-cord switch. Drag the handle down
 * (or click / Space / Enter): the cord stretches, and when released past
 * `threshold` px it toggles `on` with a click-bounce; the cord swings back on
 * a damped spring (simulated, drawn as an SVG curve). The lamp shade above
 * glows when on (CSS custom property `--usa-pc-glow`). A real switch:
 * `role="switch"`, `aria-checked`; event `usa:change` (`{ on }`). Reduced
 * motion: no swing — it just toggles.
 */
interface UsaPullCordElement extends UsaElement {
    on: boolean;
    toggle(force?: boolean): void;
}
declare function definePullCord(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-date-picker>` (6.9) — an inline calendar. Changing month slides the
 * grid in from the direction of travel, the selected day pops inside a
 * spring circle and today has a ring. A real date grid: `role="grid"`,
 * arrows (day / week), PageUp / PageDown (month), Home / End (week start /
 * end), Enter / Space selects; `min` / `max` (ISO `YYYY-MM-DD`) disable days
 * outside the range. `value` (ISO), `first-day` (0 = Sunday, 1 = Monday,
 * default 1), `locale`. Event `usa:change` (`{ value, date }`). Reduced
 * motion: no slide or pop.
 */
interface UsaDatePickerElement extends UsaElement {
    value: string;
    month: string;
    showMonth(delta: number): void;
}
/** Parse `YYYY-MM-DD` as a local date (or null). */
declare function parseISODate(s: string | null | undefined): Date | null;
/** The 6×7 day grid of a month (first row starts on `firstDay`). */
declare function monthGrid(year: number, month: number, firstDay?: number): Date[];
declare function defineDatePicker(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-color-picker>` (6.9) — a colour picker: a saturation / brightness
 * square and a hue strip (both `role="slider"`, arrow keys, Shift = ×10),
 * spring-follow thumbs, a preview chip that morphs to the new colour, and
 * optional `swatches` (comma-separated hex) that pop on pick. `value` is
 * `#rrggbb`. Events `usa:input` while dragging and `usa:change` on release
 * (`{ value }`). Reduced motion: thumbs jump, no pop.
 */
interface UsaColorPickerElement extends UsaElement {
    value: string;
}
/** HSV (h 0–360, s / v 0–1) → `#rrggbb`. */
declare function hsvToHex(h: number, s: number, v: number): string;
/** `#rrggbb` → HSV (or null). */
declare function hexToHsv(hex: string): [number, number, number] | null;
declare function defineColorPicker(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-file-drop>` (6.9) — a file drop zone. Dragging files over it lights
 * the zone with marching-ants borders and lifts the icon; dropping (or
 * choosing via the built-in file input — click / Enter / Space) flies each
 * file into a list with a progress bar. Progress is yours to report with
 * `setProgress(index, 0–1)`, or `simulate` fakes it for demos; a finished
 * file draws a check. Attributes `accept`, `multiple`, `label`. Event
 * `usa:files` (`{ files }`). Reduced motion: no ants, lift or fly-in.
 */
interface UsaFileDropElement extends UsaElement {
    readonly files: File[];
    setProgress(index: number, value: number): void;
    addFiles(files: ArrayLike<File>): void;
    clear(): void;
}
declare function defineFileDrop(tag?: string): CustomElementConstructor | undefined;

interface AnimationTrack {
    /** Selector inside the player (`:scope` = the player). */
    target?: string;
    /** Start time in ms. */
    start?: number;
    duration?: number;
    /** A timeline preset (`fade-up`, `scale`, `blur`…). */
    preset?: string;
    keyframes?: Keyframe[];
    easing?: string;
    /** A registered effect fired at `start` (instead of keyframes). */
    effect?: string;
    options?: Record<string, unknown>;
    label?: string;
}
interface AnimationJSON {
    format?: string;
    version?: number;
    name?: string;
    loop?: boolean;
    /** Total length; defaults to the end of the last track. */
    duration?: number;
    tracks: AnimationTrack[];
}

/**
 * `<usa-keyframe-editor>` (6.9) — animation editor 2.0: a compact timeline
 * for `<usa-player>` JSON. Each track is a row with a draggable bar (drag to
 * move, drag the right edge to resize; ← / → move by 50 ms, Shift + ← / →
 * resize); a playhead scrubs the preview, ▶ plays it. The preview target is
 * the element with id `for` (its children are the tracks' targets). Set
 * `animation` (object or JSON string, or a `<script type="application/json">`
 * child); read `animation` / `toJSON()` for the edited JSON (format
 * `use-scroll-animate/animation` v1 — playable by `<usa-player>`). Event
 * `usa:change` (`{ animation }`). Reduced motion: the preview jumps to the
 * end state.
 */
interface UsaKeyframeEditorElement extends UsaElement {
    animation: AnimationJSON;
    toJSON(): AnimationJSON;
    play(): void;
    seek(ms: number): void;
}
declare function defineKeyframeEditor(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-music-player>` (7.1) — a music player card: the cover turns like a
 * record while playing, the play button morphs ▶ ↔ ❚❚, mini equalizer bars
 * dance, and the progress bar is a scrubbable slider (arrows ±5 s). Plays a
 * child `<audio>` (or `src`), or simulates a track of `duration` seconds for
 * demos. Attributes `title`, `artist`, `cover` (image URL), `src`,
 * `duration`. Methods `play()`, `pause()`, `toggle()`, `seek(s)`; events
 * `usa:play`, `usa:pause`, `usa:seek`, `usa:prev`, `usa:next`. Reduced
 * motion: no spin or dancing bars.
 */
interface UsaMusicPlayerElement extends UsaElement {
    readonly playing: boolean;
    currentTime: number;
    readonly duration: number;
    play(): void;
    pause(): void;
    toggle(): void;
    seek(s: number): void;
}
declare function defineMusicPlayer(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-volume-knob>` (7.1) — a rotary knob: drag up / down (or around),
 * scroll, or use the keyboard (arrows ±1, PageUp / PageDown ±10, Home / End)
 * to turn it; the value arc fills, a ring of LED ticks lights up and the
 * pointer springs to the new angle. `role="slider"`; attributes `value`,
 * `min` (0), `max` (100), `label`, `size`. Events `usa:input` while turning,
 * `usa:change` when done (`{ value }`). Reduced motion: no spring.
 */
interface UsaVolumeKnobElement extends UsaElement {
    value: number;
}
declare function defineVolumeKnob(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-equalizer>` (7.1) — a graphic equalizer: one vertical slider per
 * band (`bands`, comma-separated labels — default 60 Hz … 16 kHz), each with
 * a springy cap; a smooth response curve is drawn through them. Presets
 * (`preset="flat | bass | vocal | rock | electronic"` or `applyPreset()`)
 * glide every band to its gain. Gains are −12…+12 dB; `values` (array),
 * keyboard per band (↑ / ↓ ±1, PageUp / PageDown ±3). Event `usa:change`
 * (`{ values }`). Reduced motion: bands jump.
 */
interface UsaEqualizerElement extends UsaElement {
    values: number[];
    applyPreset(name: string): void;
}
declare const EQ_PRESETS: Record<string, number[]>;
declare function defineEqualizer(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-lyrics>` (7.1) — synced karaoke lyrics. Lines come from `[data-t]`
 * children (start time in seconds) or LRC text (`[mm:ss.xx] line`) in a
 * `<script type="text/plain">` child. Set `time` (s) — or `for` the id of an
 * `<audio>` / `<video>` / `<usa-music-player>` to follow — and the active
 * line glows and scrolls to the centre while a highlight sweeps across it
 * word by word; past lines dim. Click a line to emit `usa:seek` (`{ time }`).
 * Reduced motion: no sweep or smooth scroll — the active line just switches.
 */
interface UsaLyricsElement extends UsaElement {
    time: number;
    readonly lines: {
        t: number;
        text: string;
    }[];
}
/** Parse LRC text into sorted `{ t, text }` lines. */
declare function parseLRC(src: string): {
    t: number;
    text: string;
}[];
declare function defineLyrics(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-bar-chart>` (7.2) — an animated bar chart from data: bars grow in a
 * stagger on first view, value labels count with them, and new data glides
 * every bar to its new height (bars that appear grow, bars that leave
 * shrink). 18.3: with `live`, the newest (last) bar breathes in light with the page. Data from `data` (`[{ label, value }]`), a `values` +
 * `labels` attribute pair, or `<data value="…">label</data>` children.
 * `max`, `unit`, `horizontal`. Accessible as a list of "label: value"
 * items. Reduced motion: no growth or glide.
 */
interface UsaBarChartElement extends UsaElement {
    data: {
        label: string;
        value: number;
    }[];
}
declare function defineBarChart(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-gauge>` (7.2) — a semicircular gauge: the needle swings to `value`
 * on a damped spring (overshoot, settle), the arc fills with a colour that
 * follows `zones` ("60:#22c55e,85:#f59e0b,100:#ef4444" — upper bound:color)
 * and the number counts. `min` / `max` / `unit` / `label`; `role="meter"`.
 * Reduced motion: no swing or count.
 */
interface UsaGaugeElement extends UsaElement {
    value: number;
}
declare function defineGauge(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-sparkline>` (7.2) — a tiny inline trend line. `values`
 * ("3,5,4,8,6,9") or the `data` property; it draws itself on first view, a
 * soft area fades in under it, the last point pulses, and setting new data
 * morphs the line (point-by-point tween). `variant="line | area | bars"`,
 * `color`. Hover / touch shows a dot + value tooltip. Decorative by default
 * with a text summary as `aria-label` ("Trend: 3 to 9, up 200%").
 * Reduced motion: no draw, morph or pulse.
 */
interface UsaSparklineElement extends UsaElement {
    data: number[];
}
declare const SPARK_VARIANTS: readonly ["line", "area", "bars"];
/** Map values to SVG points in a w×h box (with padding). */
declare function sparkPoints(vals: number[], w?: number, h?: number, pad?: number): [number, number][];
declare function defineSparkline(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-kpi>` (7.2) — a KPI card: the value counts up on first view (keeps
 * prefix / suffix / decimals: "$12.4k", "98.2%"), the delta chip slides in
 * with an arrow that points and colours by sign (`delta="+12.5%"`, or
 * `invert` when down is good), and an optional `trend` ("4,6,5,9") draws a
 * sparkline. `label`, `value`, `delta`, `caption`. Setting `value` later
 * rolls from the old number to the new one and flashes the card.
 * Reduced motion: no count, slide or flash.
 */
interface UsaKpiElement extends UsaElement {
    value: string;
}
declare function defineKpi(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-add-to-cart>` (7.3) — a buy button: on click a ghost of the product
 * (`from` selector, default the closest `[data-product]` image) flies into
 * the cart (`cart` selector, default `[data-cart]`, or a `<usa-cart-drawer>`
 * whose `add()` is called with `item` JSON), then the button morphs into a
 * ✓ "Added" state for `hold` ms. `usa:add` (`{ item }`). A real `<button>`
 * inside; `aria-live` announces "Added to cart". Reduced motion: no flight
 * or morph — the cart just bumps.
 */
interface UsaAddToCartElement extends UsaElement {
    add(): void;
}
declare function defineAddToCart(tag?: string): CustomElementConstructor | undefined;

interface CartItem {
    id?: string;
    name: string;
    price: number;
    qty?: number;
    img?: string;
}
/**
 * `<usa-cart-drawer>` (7.3) — a cart button with a count badge plus a drawer
 * that slides in from the side. `add(item)` slides the line in (or bumps its
 * quantity), the badge bumps and the total rolls; lines remove with a collapse.
 * `open` / `close()` / `toggle()`; Esc and the backdrop close it; focus moves
 * into the panel and back. `currency` (default "$"), `label`. Events
 * `usa:change` (`{ items, total }`), `usa:open`, `usa:close`. The panel is a
 * labelled `dialog`; the badge count is announced. Reduced motion: no slide,
 * bump or roll.
 */
interface UsaCartDrawerElement extends UsaElement {
    items: CartItem[];
    readonly total: number;
    readonly count: number;
    open: boolean;
    add(item: CartItem): void;
    removeItem(id: string): void;
    toggle(force?: boolean): void;
}
/** Cart total (7.3). */
declare const cartTotal: (items: CartItem[]) => number;
declare function defineCartDrawer(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-product-gallery>` (7.3) — a product image gallery from its `<img>`
 * children: a large stage plus a thumbnail strip. Picking a thumbnail (click,
 * ←/→, swipe on touch) cross-slides the stage in the direction of travel; the
 * active thumbnail's ring glides to it. Hovering the stage zooms the photo
 * under the pointer (`zoom`, default 2; `nozoom` turns it off). `index`
 * property / attribute; `usa:change` (`{ index }`). The stage is a labelled
 * `group` whose label says "Image 2 of 4: alt". Reduced motion: images swap
 * instantly and the hover zoom is off.
 */
interface UsaProductGalleryElement extends UsaElement {
    index: number;
    readonly count: number;
    go(i: number): void;
    next(): void;
    prev(): void;
}
/** Wrap an index into 0..n-1 (7.3). */
declare const wrapIndex: (i: number, n: number) => number;
declare function defineProductGallery(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-countdown>` (7.3) — a flip-card countdown to `to` (ISO date / time)
 * or for `seconds`: days · hours · minutes · seconds, each digit flips like a
 * split-flap card when it changes. `units` ("d,h,m,s"), `labels`. Fires
 * `usa:tick` (`{ left }`) and `usa:done`; adds `data-done`. A `timer` with an
 * `aria-label` that updates once a minute (not every second). Reduced motion:
 * digits change without the flip.
 */
interface UsaCountdownElement extends UsaElement {
    /** Seconds left. */
    readonly left: number;
    start(): void;
    stop(): void;
}
/** Split seconds into d/h/m/s (7.3). */
declare function splitTime(sec: number): {
    d: number;
    h: number;
    m: number;
    s: number;
};
declare function defineCountdown(tag?: string): CustomElementConstructor | undefined;

interface ChatMessage {
    text: string;
    from?: string;
    me?: boolean;
    time?: string;
}
/**
 * `<usa-message-list>` (7.4) — a chat thread. Messages come from `<p>`
 * children (`data-me`, `data-from`, `data-time`) or `push(msg)`: each new
 * bubble pops in from its side, consecutive bubbles from the same sender are
 * grouped, and the list sticks to the bottom (smooth scroll) unless the
 * reader scrolled up — then a “↓ New messages” pill appears. `typing(name)`
 * shows an animated “… is typing” bubble until the next message (or
 * `typing(false)`). A `log` with `aria-live="polite"`. Reduced motion: no pop
 * or smooth scroll, the typing dots are static.
 */
interface UsaMessageListElement extends UsaElement {
    readonly messages: ChatMessage[];
    push(msg: ChatMessage): void;
    typing(who: string | false): void;
}
declare function defineMessageList(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-reactions>` (7.4) — an emoji reaction bar (Slack / iMessage style).
 * `emojis` ("👍,❤️,😂,🎉") with optional `counts` ("3,1,0,0"). Clicking a pill
 * toggles your reaction: the count rolls up / down, the emoji pops and a few
 * copies float up. A ＋ button opens a small picker that springs open. Each
 * pill is a `button` with `aria-pressed` and a label ("❤️ 2 reactions").
 * `usa:react` (`{ emoji, on, count }`). Reduced motion: no pop, roll or float.
 */
interface UsaReactionsElement extends UsaElement {
    /** emoji → count */
    readonly counts: Record<string, number>;
    /** Your active reactions. */
    readonly mine: string[];
    toggle(emoji: string, on?: boolean): void;
}
/** Parse "👍,❤️" + "3,1" into ordered [emoji, count] pairs (7.4). */
declare function parseReactions(emojis: string, counts?: string): [string, number][];
declare function defineReactions(tag?: string): CustomElementConstructor | undefined;

interface BellNotice {
    id?: string;
    text: string;
    time?: string;
    read?: boolean;
}
/**
 * `<usa-notification-bell>` (7.4) — a bell button with an unread badge and a
 * dropdown list. `notify(n)` rings the bell (a pendulum swing), bumps the
 * badge and slides the notice in at the top of the list; opening the list and
 * “Mark all read” clears the badge (it shrinks away). Notices from `<li>`
 * children too. Esc / outside click close it. The bell is a `button` with
 * `aria-expanded` and a label including the unread count; the list is a
 * labelled region. `usa:notify`, `usa:read`. Reduced motion: no swing, bump
 * or slide.
 */
interface UsaNotificationBellElement extends UsaElement {
    readonly unread: number;
    readonly notices: BellNotice[];
    open: boolean;
    notify(n: BellNotice | string): void;
    markAllRead(): void;
    ring(): void;
}
declare function defineNotificationBell(tag?: string): CustomElementConstructor | undefined;

/** Presence states (7.4). */
declare const PRESENCE_STATES: readonly ["online", "away", "busy", "offline"];
type PresenceState = (typeof PRESENCE_STATES)[number];
/**
 * `<usa-presence>` (7.4) — an avatar with a live status dot: `status`
 * online | away | busy | offline. Going online sends a ripple from the dot;
 * every change cross-fades the dot colour; `speaking` adds a pulsing ring
 * (voice chat), `story` an animated gradient ring (unseen story). Initials from
 * `name` when there is no `src`. Labelled `img` ("Ada Lovelace, online").
 * Reduced motion: no ripple, pulse or ring spin.
 */
interface UsaPresenceElement extends UsaElement {
    status: PresenceState;
}
/** Initials for a display name (7.4). */
declare const initials: (name: string) => string;
declare function definePresence(tag?: string): CustomElementConstructor | undefined;

interface LeaderRow {
    name: string;
    score: number;
    avatar?: string;
}
/**
 * `<usa-leaderboard>` (7.5) — a ranked list from `<li data-score>` children or
 * the `rows` property. When scores change, rows glide to their new rank
 * (FLIP), climbers flash green with ▲n, fallers red with ▼n, and scores roll.
 * Top three get 🥇🥈🥉. `limit`, `me` (name to highlight). An ordered list
 * whose items read "1. Ada, 980 points"; rank changes are announced politely.
 * `usa:rank` (`{ name, from, to }`). Reduced motion: rows jump, no flash or roll.
 */
interface UsaLeaderboardElement extends UsaElement {
    rows: LeaderRow[];
    setScore(name: string, score: number): void;
}
/** Sort rows by score desc, then name (7.5). */
declare const rankRows: (rows: LeaderRow[]) => LeaderRow[];
declare function defineLeaderboard(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-xp-bar>` (7.5) — an experience bar: `level`, `xp`, `per` (XP per
 * level, default 100). `add(n)` fills the bar smoothly; when it overflows the
 * bar fills to the end, the level badge pops (“Level up!”) and the bar restarts
 * with the remainder — several levels in a row if needed. A `progressbar`
 * labelled "Level 3, 40 of 100 XP"; level-ups are announced politely.
 * `usa:xp` (`{ level, xp, gained }`), `usa:levelup` (`{ level }`).
 * Reduced motion: the bar and level change at once, no pop.
 */
interface UsaXpBarElement extends UsaElement {
    level: number;
    xp: number;
    add(n: number): void;
}
/** Apply `gain` XP to (level, xp) with `per` XP per level (7.5). */
declare function levelFor$1(level: number, xp: number, gain: number, per?: number): {
    level: number;
    xp: number;
    ups: number;
};
declare function defineXpBar(tag?: string): CustomElementConstructor | undefined;

interface WallBadge {
    name: string;
    icon: string;
    locked: boolean;
}
/**
 * `<usa-badge-wall>` (7.5) — an achievement grid from `<li data-icon
 * data-locked>` children: locked badges are grey with a 🔒; `unlock(name)`
 * flips the badge over to its colour side with a shine, and the
 * “3 / 8 unlocked” counter rolls. Each badge is a labelled list item
 * ("First win, unlocked"); unlocks are announced politely. `badges`,
 * `usa:unlock` (`{ name }`). Reduced motion: the badge just changes, no flip.
 */
interface UsaBadgeWallElement extends UsaElement {
    readonly badges: WallBadge[];
    unlock(name: string): boolean;
}
/** Unlocked / total counts for a badge list (7.5). */
declare const badgeProgress: (b: WallBadge[]) => {
    unlocked: number;
    total: number;
};
declare function defineBadgeWall(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-prize-wheel>` (7.5) — a lottery wheel from `segments`
 * ("10%,Free ship,Try again,…"): the Spin button whirls the wheel and it eases
 * out on the result (random, or `spin(index)`), the pointer ticks and the
 * winning segment glows. `duration`, `turns`; `result`, `spinning`;
 * `usa:result` (`{ index, label }`). The button is disabled while spinning and
 * the result is announced politely. Reduced motion: the wheel jumps to the
 * result.
 */
interface UsaPrizeWheelElement extends UsaElement {
    readonly segments: string[];
    readonly result: number;
    readonly spinning: boolean;
    spin(index?: number): Promise<number>;
}
/** Final wheel rotation (deg) that puts segment `index` of `count` under the top pointer after `turns` full turns (7.5). */
declare function wheelAngle(index: number, count: number, turns?: number): number;
declare function definePrizeWheel(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-globe>` (7.6) — a spinning SVG globe (orthographic projection, no
 * WebGL, no map tiles): graticule, an optional `markers` list
 * ("Shanghai:31.2,121.5; London:51.5,-0.1") with pulsing dots, `speed`
 * (degrees per second, default 12; 0 = still), `tilt` (default 18°) and `lon`
 * (start longitude). Spins only while on screen; drag to turn it. `flyTo(name)`
 * rotates a marker to the front (`usa:focus`). The globe is `role="img"`
 * labelled with the marker names; reduced motion: no spin, flyTo jumps.
 */
interface GlobeMarker {
    name: string;
    lat: number;
    lon: number;
}
interface UsaGlobeElement extends UsaElement {
    readonly markers: GlobeMarker[];
    lon: number;
    flyTo(name: string): Promise<void>;
}
/** Orthographic projection on a unit sphere seen from longitude `lon0`, tilted by `tilt` degrees (7.6). */
declare function project$1(lat: number, lon: number, lon0?: number, tilt?: number): {
    x: number;
    y: number;
    visible: boolean;
};
/** Parse "Name:lat,lon; Name2:lat,lon" (7.6). */
declare function parseMarkers(s: string): GlobeMarker[];
declare function defineGlobe(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-location-card>` (7.6) — a place card with a stylised mini map (SVG
 * streets, no tiles, no network): `name`, `address`, `lat`/`lon`, an optional
 * origin `from-lat`/`from-lon` (the distance is computed with the haversine
 * formula, or set it with `distance`), `href` for a “Directions” link and
 * `unit` (`km` | `mi`). When it scrolls into view the pin drops in with a
 * bounce and a ring pulses under it; with an origin, the route from it draws
 * itself. `usa:arrive` fires when the pin lands. An `<article>` with a heading;
 * reduced motion: pin and route are shown at once.
 */
interface UsaLocationCardElement extends UsaElement {
    readonly km: number | null;
    replay(): void;
}
/** Great-circle distance in km between two lat/lon points (7.6). */
declare function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number;
/** "850 m", "4.2 km", "12 km" — or miles with `unit = 'mi'` (7.6). */
declare function formatDistance(km: number, unit?: 'km' | 'mi'): string;
declare function defineLocationCard(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-field>` (7.7) — an animated text input: the `label` floats up when
 * the field is focused or filled, the underline grows from the caret, and the
 * field validates on blur (native constraint validation: `type`, `required`,
 * `pattern`, `minlength`, `maxlength`). Invalid → the field shakes and the
 * message slides in (`usa:invalid`); valid → a check draws itself
 * (`usa:valid`). With `strength` (on `type="password"`) a 4-step strength
 * meter fills as you type (`passwordStrength()`). The `<input>` lives in the
 * light DOM, so a surrounding `<form>` submits it by its `name`. Reduced
 * motion: no shake, no slide — states switch at once.
 */
interface UsaFieldElement extends UsaElement {
    value: string;
    readonly input: HTMLInputElement | null;
    validate(): boolean;
}
/** 0–4 password strength score with a label (7.7). */
declare function passwordStrength(pw: string): {
    score: 0 | 1 | 2 | 3 | 4;
    label: string;
};
declare function defineField(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-otp>` (7.7) — a one-time-code input: `length` boxes (default 6; an initial `value` is typed in) that
 * auto-advance as you type, step back on Backspace, move with the arrow keys
 * and take a pasted code in one go (`autocomplete="one-time-code"` on the
 * first box for SMS autofill). Each digit pops in; when all boxes are filled
 * `usa:complete` fires with the code. `error()` shakes the row red and clears
 * it, `success()` turns it green with a wave; `fillCode(code)`, `clear()`. `mode="alnum"` allows
 * letters. A labelled `role="group"`; reduced motion: no pop, shake or wave.
 */
interface UsaOtpElement extends UsaElement {
    readonly value: string;
    fillCode(code: string): void;
    clear(): void;
    error(message?: string): void;
    success(): void;
}
/** Keep only the characters an OTP accepts (7.7). */
declare function sanitizeCode(s: string, mode?: 'numeric' | 'alnum'): string;
declare function defineOtp(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-upload-progress>` (7.7) — a file row with an animated progress bar:
 * `name`, `size` (bytes → "2.4 MB"), `value` 0–100 (the bar eases to it and a
 * shine runs over it while uploading), `status` (`uploading` | `done` |
 * `error`; reaching 100 sets `done`). Done → the bar turns into a check that
 * draws itself (`usa:done`); error → the row shakes and shows `message`
 * (`usa:error`) with a Retry button (`usa:retry`). A `role="progressbar"` with
 * value text; reduced motion: no shine, no easing, no shake.
 */
interface UsaUploadProgressElement extends UsaElement {
    value: number;
    status: 'uploading' | 'done' | 'error';
}
/** 1536 → "1.5 KB", 2_400_000 → "2.3 MB" (7.7). */
declare function formatBytes(n: number): string;
declare function defineUploadProgress(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-chat-composer>` (7.8) — an AI chat input: the textarea grows with its
 * text (up to `rows` lines, default 6), Enter sends (Shift+Enter = new line),
 * the send button pops when there is text and morphs into a Stop button while
 * `busy` — then a soft "thinking" glow runs round the composer. Sending emits
 * `usa:send` { text } (cancelable — call `preventDefault()` to keep the text)
 * and clears it; Stop emits `usa:stop`. `placeholder`, `label`, `send()`,
 * `clear()`, `value`. Reduced motion: no glow, no pop.
 */
interface UsaChatComposerElement extends UsaElement {
    value: string;
    busy: boolean;
    send(): boolean;
    clear(): void;
}
declare function defineChatComposer(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-suggestion-chips>` (7.8) — follow-up prompt chips for AI chats:
 * `items="Summarise|Translate|Explain like I'm 5"` (or child `<button>`s /
 * text lines). The chips slide in one after another when they appear (and
 * again after `setItems()`); picking one pulses it, emits `usa:pick`
 * { text, index } and, with `dismiss`, the others fade away. A labelled list
 * of real buttons, arrow keys move between them; reduced motion: no slide or
 * pulse.
 */
interface UsaSuggestionChipsElement extends UsaElement {
    items: string[];
    setItems(items: string[]): void;
}
/** "a | b|c" → ["a", "b", "c"] (7.8). */
declare function parseChips(s: string): string[];
declare function defineSuggestionChips(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-voice-button>` (7.8) — a push-to-talk mic button: click (or Space /
 * Enter) toggles `listening`; while listening a halo breathes round the
 * button and `bars` (default 5) wave beside it. Feed it the live input level
 * with `level` (0–1, e.g. from an `AnalyserNode` or a speech API) and the
 * bars and halo follow it; without levels they run an idle wave. `usa:start`
 * / `usa:stop`. A real `<button aria-pressed>`; `label`. Reduced motion: no
 * halo or wave — the pressed state shows by colour.
 */
interface UsaVoiceButtonElement extends UsaElement {
    listening: boolean;
    level: number;
    toggle(force?: boolean): void;
}
/** Bar heights (0–1) for a level and a phase, centre bars tallest (7.8). */
declare function waveBars(level: number, n?: number, phase?: number): number[];
declare function defineVoiceButton(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-command-palette>` (7.9) — a ⌘K command palette on the native
 * `<dialog>` (top layer, Esc, focus returns to the opener): it scales in,
 * the results filter as you type (fuzzy, matched letters highlighted) and
 * stagger in, a highlight glides to the active row (↑ / ↓, Enter runs it).
 * Commands come from child `<option value="id" data-group="Navigation"
 * data-keys="mod+n">Label</option>` elements or `setCommands([{ id, label,
 * group?, keys? }])`. `inline` renders it open in the page (no dialog,
 * e.g. for docs). `hotkey` (default `mod+k`; `none` to disable) opens it
 * from anywhere; `placeholder`, `label`. `show()`, `close()`, `toggle()`,
 * `opened`; `usa:run` { id, label }, `usa:open`, `usa:close`. A `combobox` +
 * `listbox`; reduced motion: no scale, stagger or glide.
 */
interface PaletteCommand {
    id: string;
    label: string;
    group?: string;
    keys?: string;
}
interface UsaCommandPaletteElement extends UsaElement {
    readonly opened: boolean;
    commands: PaletteCommand[];
    setCommands(list: PaletteCommand[]): void;
    show(): void;
    close(): void;
    toggle(): void;
}
/**
 * Fuzzy match: every query letter in order. Returns a score (higher is
 * better; -1 = no match) and the matched indexes (7.9).
 */
declare function fuzzyMatch(query: string, text: string): {
    score: number;
    hits: number[];
};
/** "mod+shift+k" → ["⌘", "⇧", "K"] on Apple platforms, ["Ctrl", "Shift", "K"] elsewhere (7.9). */
declare function keyLabels(keys: string, apple?: boolean): string[];
/** Does a KeyboardEvent match "mod+k"-style keys? (7.9) */
declare function matchesKeys(e: KeyboardEvent, keys: string, apple?: boolean): boolean;
declare function defineCommandPalette(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-shortcut keys="mod+k">` (7.9) — a keyboard-shortcut hint rendered
 * as keycaps (⌘ on Apple platforms, Ctrl elsewhere). When the user presses
 * the combination anywhere on the page the caps press down one after another
 * and `usa:trigger` fires (`listen="false"` to only display it; `for="id"`
 * clicks that element). Optional `label` text after the caps. The caps are
 * `<kbd>` with an accessible text like "Control K"; reduced motion: no
 * press animation.
 */
interface UsaShortcutElement extends UsaElement {
    readonly labels: string[];
    press(): void;
}
declare function defineShortcut(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-clock-control>` (8.0) — a small control bar for the unified motion
 * clock: play / pause every Motionary animation on the page and switch the
 * speed (`speeds="0.25,0.5,1,2"`). It reflects changes made elsewhere
 * (`motionClock.rate = …`). Handy for demos, debugging and as a user-facing
 * "pause animations" control. A labelled `group` with a toggle button
 * (`aria-pressed`) and a radio group of speeds; `usa:change` { rate, paused }.
 */
interface UsaClockControlElement extends UsaElement {
    readonly rate: number;
    readonly paused: boolean;
}
declare function defineClockControl(tag?: string): CustomElementConstructor | undefined;

/**
 * `motionary/engine` (= `motionary/components/engine`, 8.0) — the unified
 * timeline engine and SSR hydration animations.
 *
 * - **`motionClock`** — the one clock every component, effect and frame loop
 *   runs on: `rate` (slow-mo / fast-forward), `pause()` / `resume()` /
 *   `toggle()`, `time`, `onChange()`. Pausing it freezes every animation
 *   started by Motionary on the page.
 * - **`createTimeline()`** — sequence animations on that clock:
 *   `add(target, keyframes, options, position)` with positions `1200`
 *   (ms), `'+=200'` / `'-=100'` (after / overlapping the previous end) or
 *   `'<'` / `'<+=80'` (with the previous start); `play()`, `pause()`,
 *   `seek(ms)`, `progress` (0–1, settable), `duration`, `finished`.
 * - **`hydrateMotion()`** — animate server-rendered `[data-usa-hydrate]`
 *   markup in on hydration without a flash: `ssrHead()` gives the `<style>`
 *   + one-line `<script>` for the document head (content stays visible
 *   without JS, and a CSS fallback reveals it after 3 s if JS never runs).
 */

type TimelinePosition = number | string;
interface TimelineEntry {
    target: Element;
    keyframes: Keyframe[];
    options: KeyframeAnimationOptions;
    start: number;
    end: number;
}
interface MotionTimeline {
    readonly entries: readonly TimelineEntry[];
    readonly duration: number;
    readonly playing: boolean;
    progress: number;
    readonly finished: Promise<void>;
    add(target: Element | Element[] | NodeListOf<Element> | null, keyframes: Keyframe[], options?: number | KeyframeAnimationOptions, position?: TimelinePosition): MotionTimeline;
    play(): MotionTimeline;
    pause(): MotionTimeline;
    seek(ms: number): MotionTimeline;
    restart(): MotionTimeline;
    cancel(): void;
}

/**
 * `<usa-hydrate effect="fade-up" stagger="60">` (8.0) — SSR hydration
 * animation for its children: server-rendered content stays hidden only
 * while JS is on and the element has not upgraded yet (with `ssrHead()` in
 * the document head; a 3 s CSS fallback reveals it anyway), then the
 * children animate in one after another on the unified clock and the
 * element gets `data-usa-hydrated` (`usa:hydrated`). `effect`: fade ·
 * fade-up · fade-down · scale · blur · slide-left; `duration`; `replay()`;
 * `timeline`. Reduced motion: shown at once.
 */
interface UsaHydrateElement extends UsaElement {
    readonly timeline: MotionTimeline | null;
    replay(): void;
}
declare function defineHydrate(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-red-envelope amount="88.88" from="Grandma">` (8.1) — a Lunar New
 * Year red envelope (红包): tap / Enter / Space and the flap swings open, the
 * card slides out with the `amount` (counting up, `currency`, default ¥)
 * and gold coins pop out. `message` (default 恭喜发财), `from`, `opened`
 * (initial state); `open()`, `close()`; `usa:open` { amount }. A real
 * `<button aria-expanded>`; reduced motion: opens without the swing, slide,
 * count or coins.
 */
interface UsaRedEnvelopeElement extends UsaElement {
    readonly opened: boolean;
    open(): void;
    close(): void;
}
declare function defineRedEnvelope(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-festival-banner theme="lunar">` (8.1) — a festive announcement
 * banner with an ambient scene behind its text: `lunar` (swaying lanterns,
 * drifting gold sparkles), `xmas` (falling snow, twinkling lights),
 * `halloween` (bats, a glowing moon), `fireworks` (bursting rockets). Its
 * own content is the message; `dismissible` adds a close button
 * (`usa:dismiss`). The decorations are `aria-hidden`, the banner is a
 * labelled `region`; the scene only animates while on screen and is static
 * under reduced motion.
 */
interface UsaFestivalBannerElement extends UsaElement {
    theme: string;
    dismiss(): void;
}
declare const FESTIVAL_THEMES: readonly ["lunar", "xmas", "halloween", "fireworks"];
declare function defineFestivalBanner(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-terminal title="zsh">` (8.2) — a retro terminal window: child lines
 * `<p data-cmd>npm i motionary</p>` are typed after the `prompt` (default
 * `$`) character by character with a blinking block cursor, other children
 * print as output, one after another, when the window scrolls into view.
 * `speed` (ms per character), `theme` (`dark` · `green` · `amber`), `loop`;
 * `replay()`, `skip()`; `usa:done`. A labelled `log` region; reduced motion:
 * everything is shown at once.
 */
interface UsaTerminalElement extends UsaElement {
    replay(): void;
    skip(): void;
}
declare function defineTerminal(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-retro-button variant="pixel">Start</usa-retro-button>` (8.2) —
 * retro-styled buttons with era-true press motion: `pixel` (8-bit, hard
 * stepped press and a pixel shadow), `crt` (phosphor glow that flickers on
 * press), `y2k` (glossy chrome pill that bounces) and `win95` (bevelled
 * grey box that sinks). The content becomes the label of a real `<button>`
 * (`type`, `disabled`, `name`, `value` are passed on). Reduced motion: no
 * flicker or bounce — only the pressed colours.
 */
interface UsaRetroButtonElement extends UsaElement {
    readonly button: HTMLButtonElement | null;
    variant: string;
}
declare const RETRO_VARIANTS: readonly ["pixel", "crt", "y2k", "win95"];
declare function defineRetroButton(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-organic-card>` (8.3) — a card with a soft, living blob shape: its
 * outline slowly breathes while on screen, morphs towards the pointer on
 * hover and settles into a rounder shape on focus. A gradient `tint`
 * (`leaf` · `ocean` · `petal` · `sand`) sits behind the content. The content
 * is your own markup; `seed` picks the starting shape. Reduced motion: a
 * static blob.
 */
interface UsaOrganicCardElement extends UsaElement {
    morph(seed?: number): void;
}
declare function defineOrganicCard(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-liquid-nav>` (8.3) — a navigation bar whose active indicator is a
 * drop of liquid: moving to another item it stretches like a droplet
 * towards the target, then settles with a wobble (gooey SVG filter).
 * Children are links or buttons; `value` (index) / `aria-current`; arrow
 * keys move focus (RTL-aware); Home/End jump to the first/last enabled item.
 * `orientation="vertical"` places the drop beside a sidebar. Interrupted
 * transitions continue from the visible drop; layout changes realign it.
 * `usa:change` { index, item }. A labelled `nav`; reduced motion: the drop jumps.
 */
interface UsaLiquidNavElement extends UsaElement {
    value: number;
}
declare function defineLiquidNav(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-hud-panel title="SYSTEM">` (8.4) — a sci-fi HUD panel: angled
 * corners, a glowing frame that draws itself in when the panel scrolls into
 * view, a header with a blinking status light and `status` text, and its
 * own content below. Child `<meter>`-like rows `<p data-value="72">Shields</p>`
 * become animated bar readouts. `color`, `status`; `boot()` replays the
 * intro; `usa:boot`. A labelled `region`; reduced motion: shown at once.
 */
interface UsaHudPanelElement extends UsaElement {
    boot(): void;
}
declare function defineHudPanel(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-radar targets="A:40,0.6; B:200,0.3">` (8.4) — a sci-fi radar scope:
 * a conic sweep turns round (`speed` seconds per turn) and each target
 * (`name:bearing°,distance 0–1`) lights up and fades as the beam passes
 * over it. `rings` (default 4), `label`; `setTargets()`, `targets`;
 * `usa:ping` { name } as a target is swept. An `img` with a text summary of
 * the targets; the sweep runs only on screen, reduced motion shows a still
 * scope with all targets lit.
 */
interface RadarTarget {
    name: string;
    bearing: number;
    distance: number;
}
interface UsaRadarElement extends UsaElement {
    targets: RadarTarget[];
    setTargets(list: RadarTarget[]): void;
}
/** "A:40,0.6; B:200,0.3" → targets (bearing normalised to 0–360, distance clamped 0–1) (8.4). */
declare function parseTargets(s: string): RadarTarget[];
declare function defineRadar(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-sticky-wall>` (8.5) — a wall of sticky notes: each child becomes a
 * note with a paper colour (`data-color` yellow · pink · blue · green, or
 * cycling), a slight random tilt (`seed`) and a pin, and the notes drop onto
 * the wall one by one when it scrolls into view. Clicking / Enter on a note
 * lifts it to the front (`usa:pick` { index }). A `list` of `listitem`s;
 * reduced motion: notes are simply there.
 */
interface UsaStickyWallElement extends UsaElement {
    readonly notes: HTMLElement[];
    pick(index: number): void;
}
declare function defineStickyWall(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-sketch-chart values="3,7,5,9" labels="Q1,Q2,Q3,Q4">` (8.5) — a
 * hand-drawn chart: wobbly pencil axes, hatched bars (`type="bar"`, default)
 * or a sketchy line with dots (`type="line"`), sketched in stroke by stroke
 * when it scrolls into view. `color`, `label`; `values` property /
 * `setValues()`; `redraw()` (also on click) sketches it again; `usa:drawn`
 * when finished. An `img` whose label lists the data; reduced motion: drawn
 * at once.
 */
interface UsaSketchChartElement extends UsaElement {
    values: number[];
    setValues(v: number[]): void;
    redraw(): void;
}
declare function defineSketchChart(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-theme-switcher themes="light,dark,neon,glass,neu" target="#app">`
 * (8.6) — a segmented theme switcher for the 8.6 theme system: picking a
 * theme sets `data-usa-surface` on the `target` (default `<html>`), a pill
 * slides under the active option and the page change is revealed with a
 * circular wipe from the click point (View Transitions when supported).
 * `value`, `persist` (localStorage key); `usa:change` { theme }. A
 * `radiogroup` of `radio`s with arrow keys; reduced motion: instant.
 */
interface UsaThemeSwitcherElement extends UsaElement {
    value: string;
}
declare function defineThemeSwitcher(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-theme-surface>` (8.6) — a themeable card for the 8.6 theme system. It
 * follows the nearest `data-usa-surface` (set by `<usa-theme-switcher>` or
 * `applySurfaceTheme()`), or its own `theme` attribute: light, dark, neon (glowing
 * edge that pulses), glass (frosted backdrop with a moving sheen) and neu
 * (soft neumorphic relief that presses on click). When the theme changes
 * the surface cross-fades into the new look. `theme` property is the
 * resolved theme; `usa:theme` { theme } on change. Reduced motion: the look
 * changes without animation.
 */
interface UsaThemeSurfaceElement extends UsaElement {
    readonly theme: string;
}
declare function defineThemeSurface(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-gyro-card>` (8.7) — a 3D card that tilts with the phone's gyroscope
 * (`deviceorientation`) and with the pointer on desktop, with a moving glare
 * and `[data-depth]` children that float at different depths. On iOS the
 * motion permission is requested on the first tap. `max` (degrees, default
 * 15), `glare` (default on); `tilt(rx, ry)` sets it by hand; `usa:tilt`
 * { rx, ry, source }. Reduced motion: flat, no tilt.
 */
interface UsaGyroCardElement extends UsaElement {
    readonly source: 'gyro' | 'pointer' | 'none';
    tilt(rx: number, ry: number, source?: string): void;
    /** Play a short tilt wobble (a demo / attention cue); `null` under reduced motion. */
    wobble(): Animation | null;
}
declare function defineGyroCard(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-gesture-sticker>` (8.7) — a multi-touch sticker: drag it with one
 * finger, pinch with two to scale and twist to rotate (all at once), with a
 * springy settle and a lifted shadow while held. Mouse: drag, wheel scales,
 * Shift + wheel rotates. Keyboard: arrows move, + / − scale, [ / ] rotate,
 * 0 resets. `min` / `max` scale; `x`, `y`, `scale`, `angle`;
 * `transformTo({ x, y, scale, angle })`, `reset()`; `usa:transform`.
 * A focusable `img`-like `group`; reduced motion: no spring.
 */
interface StickerState {
    x: number;
    y: number;
    scale: number;
    angle: number;
}
interface UsaGestureStickerElement extends UsaElement, StickerState {
    transformTo(s: Partial<StickerState>): void;
    reset(): void;
}
declare function defineGestureSticker(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-panorama src="pano.jpg">` (8.8) — a 360° panorama viewer: drag
 * (or swipe) to look around, inertia after release, a slow auto-rotate
 * (`autorotate`, degrees per second, default 6, `0` off) and arrow keys.
 * Without `src` it shows a built-in procedural landscape. A compass shows
 * the heading. When the browser offers WebXR, a "View in XR" badge appears
 * (`usa:xr` { mode }). `yaw` property, `lookAt(deg)`; `usa:look` { yaw }.
 * A focusable `img` with `label`; reduced motion: no auto-rotate or inertia.
 */
interface UsaPanoramaElement extends UsaElement {
    yaw: number;
    lookAt(deg: number): void;
}
declare function definePanorama(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-spatial-card>` (8.8) — a spatial-computing style window: frosted
 * glass panel floating in depth, a soft "gaze" highlight that follows the
 * pointer, `[data-depth]` content layered towards the viewer, and an
 * ornament bar (`ornament` = child `[slot=ornament]`) that lifts out below
 * the window. It eases forward on hover / focus and sinks back on press,
 * like poking a visionOS window. `usa:focus-depth` { active }. Reduced
 * motion: static glass.
 */
interface UsaSpatialCardElement extends UsaElement {
    readonly active: boolean;
}
declare function defineSpatialCard(tag?: string): CustomElementConstructor | undefined;

/**
 * 8.9 — low-code component export.
 *
 * `exportComponent(el, format)` turns a live, configured element (any
 * `<usa-*>` with its attributes and light-DOM content) into copy-paste code:
 * `'html'` (a no-build page snippet with a CDN module import), `'react'`
 * (JSX + import), `'vue'` (SFC) or `'json'` (a portable description that the
 * 9.0 declarative DSL reads). Runtime parts Motionary added (`data-usa-*`,
 * `role`, `aria-*` it set, generated parts) are left out.
 *
 * `<usa-code-export for="#el" formats="html,react,vue">` shows that code in
 * tabs next to the live component, re-generates it when the element's
 * attributes change, and copies it with one click (`usa:copy` { format }).
 */
type ExportFormat = 'html' | 'react' | 'vue' | 'json';
interface ExportedNode {
    tag: string;
    attrs: Record<string, string>;
    children: (ExportedNode | string)[];
}
interface UsaCodeExportElement extends UsaElement {
    format: ExportFormat;
    readonly code: string;
    copy(): Promise<boolean>;
}
/** A clean, portable description of `el` (runtime parts stripped) (8.9). */
declare function describeComponent(el: Element): ExportedNode;
/** Copy-paste code for a live element in `format` (8.9). */
declare function exportComponent(el: Element, format?: ExportFormat): string;
declare function defineCodeExport(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-prop-panel for="#el" props="value:number:0:100, theme:select:leaf|ocean, readonly:boolean">`
 * (8.9) — a low-code property editor for a live component: each prop gets a
 * field (`text`, `number` with optional min:max, `range`, `color`,
 * `boolean` switch, `select` with options) bound to the element's
 * attribute (`for` is a selector, or `previous` for the element just
 * before the panel), so editing it re-renders the component on the spot. Without
 * `props` it lists the element's `observedAttributes` as text fields. A
 * labelled `form`; `usa:prop` { name, value }; `reset()` restores the
 * starting attributes. Pairs with `<usa-code-export>`.
 */
interface PropSpec {
    name: string;
    type: 'text' | 'number' | 'range' | 'color' | 'boolean' | 'select';
    options: string[];
}
interface UsaPropPanelElement extends UsaElement {
    readonly props: PropSpec[];
    reset(): void;
}
/** "value:number:0:100, theme:select:leaf|ocean, on:boolean" → prop specs (8.9). */
declare function parseProps(s: string): PropSpec[];
declare function definePropPanel(tag?: string): CustomElementConstructor | undefined;

/**
 * 5.0 — unified plugin-style effect registration. Every effect (built-in or
 * yours) is a plain object registered once and played the same way:
 * `playEffect(el, name)`, `bindEffect(el, name, { trigger })` or
 * `<usa-fx effect="name" trigger="click">`. Effects get a context that
 * already applies reduced motion, motion sensitivity, intensity and the
 * animation budget.
 */

declare const EFFECT_TRIGGERS: readonly ["click", "hover", "enter", "load", "loop", "manual"];
type EffectTrigger = (typeof EFFECT_TRIGGERS)[number];

/**
 * `motionary/dsl` (= `motionary/components/dsl`, 9.0) — the declarative
 * motion DSL. Describe motion as one readable string instead of code:
 *
 * ```html
 * <section data-motion="enter: fade-up 600ms ease-out stagger 80ms; hover: pop; click: confetti count=40">
 * ```
 *
 * Grammar — rules separated by `;`, each `trigger: effect [modifiers…]`:
 * - trigger: `enter` · `click` · `hover` · `load` · `loop` · `manual`
 * - effect: any registered effect name (timeline presets, packs, plugins)
 * - modifiers: a duration (`600ms` / `0.6s`), `delay 120ms`,
 *   `stagger 80ms` (children one after another), an easing (`ease-out`,
 *   `linear`, `spring`, `cubic-bezier(…)`, `steps(…)`), `once`, and
 *   `key=value` effect options (numbers / booleans parsed).
 *
 * `parseMotion()` → rules + errors, `serializeMotion()` back to a string,
 * `motion\`…\`` tagged template, `applyMotion(root)` binds every
 * `[data-motion]` under `root` (and watches for new ones with `observe`),
 * `bindMotion(el, rules)` for one element, and `createComponent(json)`
 * builds live markup from the 8.9 `describeComponent()` JSON.
 */

interface MotionRule {
    trigger: EffectTrigger;
    effect: string;
    duration?: number;
    delay?: number;
    stagger?: number;
    easing?: string;
    once?: boolean;
    options: Record<string, string | number | boolean>;
}

/**
 * `<usa-motion rules="enter: fade-up 600ms stagger 80ms; hover: pop">` (9.0)
 * — the declarative motion DSL as an element: its `rules` (the same string
 * as `data-motion`) are bound to it, `stagger` runs them over its children.
 * Changing `rules` re-binds. `rules` / `parsed` properties; `errors` lists
 * what was skipped (unknown trigger, modifier or effect) and `usa:motion-error`
 * fires for each. Layout-neutral (`display: contents` unless styled).
 */
interface UsaMotionElement extends UsaElement {
    readonly parsed: MotionRule[];
    readonly errors: string[];
}
declare function defineMotion(tag?: string): CustomElementConstructor | undefined;

interface CompatResult {
    ok: boolean;
    range: string;
    version: string;
    message: string;
}

interface PluginListing {
    name: string;
    title: string;
    description: string;
    entry: string;
    register: string;
    effects: string[];
    tags: string[];
    since: string;
    author?: string;
    official?: boolean;
}

/**
 * `<usa-plugin-store>` (9.0) — the plugin marketplace as a component: a
 * search box over the catalogue (first-party packs by default, or a
 * `plugins` list you set), result cards with their effects as chips, and
 * an Install button per plugin that imports and registers it (`loader`
 * property maps entries to imports for bundlers). Cards fly in staggered,
 * installs show a progress ring then a check. `usa:install` { name, effects }
 * / `usa:install-error` { name, message }. A labelled `search` region with
 * a live result count; reduced motion: no fly-in.
 */
interface UsaPluginStoreElement extends UsaElement {
    plugins: PluginListing[];
    loader: ((entry: string) => Promise<any>) | null;
    search(q: string): PluginListing[];
    install(name: string): Promise<string[]>;
}
declare function definePluginStore(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-chapter-nav for="#story">` (9.1) — chapter navigation for long-form
 * stories: one entry per `[data-chapter]` section (title from
 * `data-chapter`, else its first heading) inside the `for` container (or
 * the document), each with a progress bar that fills as you read that
 * chapter; the current chapter gets `aria-current="step"`, clicking one
 * scrolls smoothly to it. `orientation` horizontal (default) | vertical.
 * `current` index, `goTo(i)`; `usa:chapter` { index, title } on change.
 * A labelled `navigation`; reduced motion: instant jumps.
 */
interface UsaChapterNavElement extends UsaElement {
    readonly current: number;
    goTo(i: number): void;
}
declare function defineChapterNav(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-scene camera="dolly-in" strength="1">` (9.1) — a scroll-scrubbed
 * cinematic shot: while the scene crosses the viewport its media (first
 * `img` / `video` / `[data-shot]` child) follows a camera move —
 * `dolly-in` · `dolly-out` · `pan-left` · `pan-right` · `tilt-up` ·
 * `tilt-down` · `zoom-in` · `zoom-out` · `orbit` — and `[data-caption]`
 * children fade in at their `data-at` progress (0–1). `autoplay` plays the
 * move on its own (looping back and forth) instead of following the scroll.
 * `progress` (0–1);
 * `usa:shot` { progress } while it moves. Reduced motion: a still frame,
 * captions shown.
 */
interface UsaSceneElement extends UsaElement {
    readonly progress: number;
    setProgress(p: number): void;
}
declare function defineScene(tag?: string): CustomElementConstructor | undefined;

/**
 * 9.2 — Lottie import (`motionary/fx/lottie`, also `motionary/components/fx-lottie`).
 *
 * `lottieToKeyframes(json)` converts the layer transforms of a Lottie
 * (bodymovin) JSON — position `p`, scale `s`, rotation `r`, opacity `o`
 * (static or keyframed) — into WAAPI keyframes per layer plus the duration
 * (`op − ip` frames at `fr` fps), so a designer's After Effects motion runs
 * on Motionary's clock without lottie-web. `lottieToSvg(json)` renders the
 * simple vector shapes (ellipse `el`, rect `rc`, path `sh`, fill `fl`,
 * stroke `st`) as SVG groups, one per layer. `riveInputs(instance, el, map)`
 * wires Motionary-style triggers (hover / press / click / enter) to the
 * boolean / trigger inputs of a Rive state machine you created with the
 * Rive runtime.
 *
 * Effects: `lottie-play` (attention) plays the keyframes stored on an
 * element by `<usa-lottie>`; `icon-pop` (click) a sticker-like pop with a
 * ring burst for icons. Reduced motion: no motion.
 */

interface LottieLayerMotion {
    name: string;
    index: number;
    keyframes: Keyframe[];
    anchor: [number, number];
}
interface LottieMotion {
    width: number;
    height: number;
    duration: number;
    layers: LottieLayerMotion[];
}

/**
 * `<usa-lottie src="anim.json">` (9.2) — plays a Lottie (bodymovin) file
 * without lottie-web: simple vector layers are rendered as SVG and their
 * transform / opacity keyframes run as WAAPI animations on Motionary's
 * clock. `autoplay` (on screen), `loop`, `speed`, `label`; `json`
 * property (set data directly), `play()`, `pause()`, `stop()`, `parsed`;
 * `usa:load` { duration, layers } / `usa:complete`. An `img` with `label`;
 * reduced motion: first frame, no autoplay.
 */
interface UsaLottieElement extends UsaElement {
    json: unknown;
    readonly parsed: LottieMotion | null;
    play(): void;
    pause(): void;
    stop(): void;
}
declare function defineLottie(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-lottie-icon name="heart" trigger="click">` (9.2) — an animated icon
 * set shipped as tiny Lottie files and played by `<usa-lottie>`: `heart`
 * (beat), `bell` (swing), `check` (draw-in), `spinner` (spin), `star`
 * (twinkle), `bolt` (zap). `trigger` click (default) · hover · enter ·
 * loop; `size` (px, 32), `color`, `label` (otherwise decorative). The JSON
 * of each is exported as `LOTTIE_ICONS` — the same format designers export
 * from After Effects. Reduced motion: static icon.
 */
interface UsaLottieIconElement extends UsaElement {
    play(): void;
}
/** The built-in Lottie icon set (9.2). */
declare const LOTTIE_ICONS: Record<string, unknown>;
declare function defineLottieIcon(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-gen-art art="flow" seed="7" palette="ocean">` (9.3) — seeded
 * generative artwork on a canvas: `flow` (particles tracing a flow field),
 * `circles` (circle packing), `truchet` (quarter-arc tiles) or `waves`
 * (layered sine ridges). It draws itself in when it scrolls into view;
 * click / Enter re-seeds (`usa:generate` { seed }). `seed`, `palette`
 * (`PALETTES` name), `label`; `generate(seed?)`, `toDataURL()`. A focusable
 * `img`; reduced motion: drawn at once.
 */
interface UsaGenArtElement extends UsaElement {
    readonly seed: number;
    generate(seed?: number): void;
    toDataURL(type?: string): string;
}
declare function defineGenArt(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-bg-generator>` (9.3) — a background generator: pick a palette,
 * a style (`mesh` gradient, `grain` mesh, `stripes`, `dots`) and a seed
 * (shuffle button), see it live with a cross-fade, and copy the CSS
 * (`background: …`). `palette`, `style`, `seed`; `css` property,
 * `shuffle()`, `copy()`; `usa:change` { css, seed }. A labelled `group`
 * of real form controls; reduced motion: no cross-fade.
 */
interface UsaBgGeneratorElement extends UsaElement {
    readonly css: string;
    shuffle(): void;
    copy(): Promise<boolean>;
}
/** The CSS background for a generator state (9.3). */
declare function backgroundCss(style: string, seed: number, palette: string): string;
declare function defineBgGenerator(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-video-card>` (9.4) — a video thumbnail card: hover / focus plays a
 * muted preview of its `<video>` (paused and rewound on leave) with a
 * progress line, a play badge and a duration chip (`duration` attribute or
 * read from the video). Without a playable video the poster (`<img>` child
 * or `poster` gradient) gets a slow Ken Burns drift instead. Click / Enter →
 * `usa:open`. `previewing`; a focusable `link`-like button with your
 * `label`; reduced motion: no preview, no drift.
 */
interface UsaVideoCardElement extends UsaElement {
    readonly previewing: boolean;
}
declare function defineVideoCard(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-hero-video>` (9.4) — a full-bleed hero with a background video:
 * the poster (`poster` image URL, an `<img>` child, or a gradient) shows
 * first and cross-fades to the video once it can play; a scrim keeps your
 * content readable and a pause / play button is always there (WCAG 2.2.2).
 * `scrub` makes it scroll-driven (the video follows the scroll instead of
 * playing). Without a playable video the poster drifts slowly (Ken Burns).
 * `paused`, `toggle()`; `usa:play` / `usa:pause`. A `region` with `label`;
 * reduced motion: poster only, no autoplay.
 */
interface UsaHeroVideoElement extends UsaElement {
    readonly paused: boolean;
    toggle(): void;
}
declare function defineHeroVideo(tag?: string): CustomElementConstructor | undefined;

/**
 * 9.5 — Accessible motion 2.0 (`motionary/fx/safe`, also `motionary/components/fx-safe`):
 *
 * - `vestibularSafe(keyframes)` — strips movement (translate / scale /
 *   rotate / skew / perspective, clip and blur) from keyframes, keeping
 *   opacity and colour, so any animation can get a vestibular-safe twin.
 * - `flashCount(keyframes, duration)` / `isFlashSafe(...)` — counts large
 *   opacity / brightness swings and checks WCAG 2.3.1's three-flashes-per-
 *   second limit.
 * - `applyMotionPreferences(prefs)` / `loadMotionPreferences()` — the
 *   settings behind `<usa-motion-prefs>`: sensitivity level, speed (shared
 *   clock rate), pause autoplay, no parallax; persisted in localStorage and
 *   exposed as `data-usa-*` attributes on `<html>` for your CSS.
 *
 * Effects that never move anything: `safe-fade` (enter), `focus-glow`
 * (attention), `color-pulse` (attention), `underline-sweep` (hover).
 */

interface MotionPreferences {
    sensitivity: MotionSensitivity;
    speed: number;
    pauseAutoplay: boolean;
    noParallax: boolean;
}

/**
 * `<usa-motion-prefs>` (9.5) — a motion preference panel for your users:
 * motion level (Full · Gentle · Minimal · None — Motionary's sensitivity
 * levels), animation speed (the shared clock rate, 0.25–2×), "pause
 * autoplaying video" and "no parallax". Changes apply instantly to every
 * Motionary component on the page, persist in localStorage and are shown
 * as `data-usa-*` attributes on `<html>`; a live sample shows the result.
 * `prefs`, `reset()`; `usa:change` { prefs }. A labelled `form` of real
 * radio buttons, slider and checkboxes.
 */
interface UsaMotionPrefsElement extends UsaElement {
    readonly prefs: MotionPreferences;
    reset(): void;
}
declare function defineMotionPrefs(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-pause-all>` (9.5) — one button that pauses all motion on the page
 * (WCAG 2.2.2 "Pause, Stop, Hide"): it pauses Motionary's shared clock
 * (every component, effect and frame loop), every other CSS / WAAPI
 * animation in the document and autoplaying media; pressing again resumes
 * them. Stays in sync with `motionClock`. `scope` (a selector) limits it to
 * one subtree's animations and media and leaves the shared clock alone.
 * `paused`, `toggle()`;
 * `usa:pause-all` { paused }. A real `button` with `aria-pressed`.
 */
interface UsaPauseAllElement extends UsaElement {
    readonly paused: boolean;
    toggle(): void;
}
declare function definePauseAll(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-perf-monitor>` (9.6) — a live performance overlay for motion work:
 * FPS with a sparkline, active Motionary animations, frame-loop callbacks,
 * long tasks (PerformanceObserver) and the shared clock state. `corner`
 * (top-right default · top-left · bottom-right · bottom-left · `inline`),
 * `collapsed`; click the header to collapse. `stats` property;
 * `usa:jank` { fps } when FPS drops under `warn` (45). A labelled `status`
 * region updated about twice a second.
 */
interface PerfStats {
    fps: number;
    animations: number;
    loops: number;
    longTasks: number;
    clock: string;
}
interface UsaPerfMonitorElement extends UsaElement {
    readonly stats: PerfStats;
}
declare function definePerfMonitor(tag?: string): CustomElementConstructor | undefined;

/**
 * 9.6 — Performance 3.0 (`motionary/fx/perf`, also `motionary/components/fx-perf`):
 *
 * - `runInWorker(fn, ...args)` — run a pure function in a throw-away Web
 *   Worker (built from its source) and get a promise of its result; runs
 *   inline when Workers are unavailable.
 * - `offscreenRender(canvas, program, options)` — move a canvas animation
 *   off the main thread: `program` is the source of
 *   `function (ctx, t, w, h, state) {…}`; with OffscreenCanvas + Worker it
 *   runs in a worker (`backend: 'worker'`), otherwise on the main thread via
 *   the shared frame loop (`'main'`). Returns { backend, stop, resize }.
 * - `fpsMeter()` — a rolling frames-per-second meter on the shared loop.
 *
 * Effects: `idle-reveal` (enter) waits for an idle moment before fading in
 * (keeps first paint / input snappy); `gpu-lift` (hover) a compositor-only
 * lift (transform + opacity only). Reduced motion: idle-reveal just shows,
 * gpu-lift does nothing.
 */

type DrawProgram = string | ((ctx: CanvasRenderingContext2D, t: number, w: number, h: number, state: Record<string, unknown>) => void);

/**
 * `<usa-worker-canvas scene="particles">` (9.6) — a canvas animation that
 * renders in a Web Worker on an OffscreenCanvas (main thread stays free;
 * falls back to the shared frame loop): built-in `scene` = `particles` ·
 * `orbits` · `starfield`, or your own `program` (a function
 * `(ctx, t, w, h, state) => {…}`; 11.0: a source string only runs in a worker). Only runs while on screen.
 * `data-usa-backend` shows `worker` or `main`; `backend` property;
 * `usa:backend` { backend }. An `img` with `label`; reduced motion: one
 * still frame.
 */
interface UsaWorkerCanvasElement extends UsaElement {
    program: DrawProgram | null;
    readonly backend: string;
}
type SceneFn = (ctx: CanvasRenderingContext2D, t: number, w: number, h: number, s: any) => void;
/** Built-in programs must be self-contained so their source also runs in a dedicated Worker. */
declare const WORKER_SCENE_FNS: Record<string, SceneFn>;
declare const WORKER_SCENES: Record<string, string>;
declare function defineWorkerCanvas(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-motion-spec rules="enter: fade-up 600ms ease-out stagger 80ms; hover: pop 300ms">`
 * (9.7) — a motion spec sheet for design hand-off: one row per rule with
 * its trigger, effect, a duration / delay bar on a shared time axis and the
 * easing curve drawn from its cubic-bezier, plus a Play button that runs a
 * playhead across the timeline and "Copy CSS" (`motionToCss`). `rules`;
 * `parsed`, `play()`, `css`; `usa:copy`. A labelled `table`.
 */
interface UsaMotionSpecElement extends UsaElement {
    readonly parsed: MotionRule[];
    readonly css: string;
    play(): void;
}
declare function defineMotionSpec(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-native-preview rules="enter: fade-up 500ms smooth stagger 80ms; click: pop" platform="ios">`
 * (9.8) — preview web motion as it will feel on a phone and get the native
 * code: a device frame (iOS or Android chrome) whose children replay the
 * entrance with the rule's curve (Replay), press with a spring, and code
 * tabs with the generated React Native and Flutter source. `platform`,
 * `name`; `replay()`, `code(platform)`; `usa:replay`.
 */
interface UsaNativePreviewElement extends UsaElement {
    replay(): void;
    code(platform: 'react-native' | 'flutter'): string;
}
declare function defineNativePreview(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-plugin-card name="retro" title="Retro" version="1.2.0" author="Motionary" engine="^10.0.0" downloads="12400">`
 * (10.1) — a plugin detail card: version + Motionary compatibility badge
 * (`engine` semver range vs the running version), signature badge
 * (`integrity` checked against the code at `src` with Web Crypto), a
 * download counter and an expandable details panel, both animated with
 * **`motionary/runtime`** (requires the runtime core: `use()` first).
 * Children become the details. `toggle(open?)`, `verify()`, `compat()`;
 * `usa:toggle`, `usa:verified`, `usa:runtime-missing`.
 */
interface UsaPluginCardElement extends UsaElement {
    toggle(open?: boolean): void;
    verify(): Promise<boolean | null>;
    compat(): CompatResult;
}
declare function definePluginCard(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-install-button package="motionary" managers="npm pnpm yarn bun cdn" cdn="https://cdn.jsdelivr.net/npm/motionary@18/dist/runtime.iife.js">`
 * (10.1) — one-click install snippet: package-manager tabs (npm, pnpm, yarn,
 * bun, CDN), the command in a code row and a copy button that confirms with
 * a check. `package`, `dev` (dev dependency), `managers`, `cdn` (URL for the
 * CDN tab; `<script>` for .js URLs, `@import` for .css), `manager` (initial
 * tab). `command(manager)`, `copy()`; `usa:copy` `{ text, manager }`.
 */
interface UsaInstallButtonElement extends UsaElement {
    command(manager?: string): string;
    copy(): Promise<string>;
}
declare function defineInstallButton(tag?: string): CustomElementConstructor | undefined;

/** Easing functions (t ∈ [0, 1] → progress). Original implementations of the standard Penner-style curves. */
type Ease = (t: number) => number;

type Target = object | Element;
type Props = Record<string, number | string>;
interface PlayOptions {
    /** Delay before the first iteration, ms. */
    delay?: number;
    /** Extra iterations (-1 = forever). */
    repeat?: number;
    /** Alternate direction on every other iteration. */
    yoyo?: boolean;
    /** Start paused (`play()` to start). */
    paused?: boolean;
    onUpdate?: (progress: number) => void;
    onComplete?: () => void;
}
interface TweenOptions extends PlayOptions {
    to?: Props;
    from?: Props;
    /** ms (default 600). */
    duration?: number;
    ease?: string | Ease;
    /** Delay added per target index (ms) when several targets are given. */
    stagger?: number;
}
/** Common playback: delay, repeat, yoyo, direction, ticker attachment, promise. */
declare abstract class Playable {
    delay: number;
    repeat: number;
    yoyo: boolean;
    /** Playback rate multiplier. */
    timeScale: number;
    onUpdate?: (progress: number) => void;
    onComplete?: () => void;
    protected _t: number;
    private _dir;
    private _off;
    private _done;
    private _resolve;
    /** Resolves on completion (forward end, or start when reversed). */
    finished: Promise<void>;
    /** Set when owned by a timeline (then the ticker never drives it). */
    parent: Timeline | null;
    constructor(o: PlayOptions);
    /** One iteration, ms. */
    abstract get duration(): number;
    /** Render at `ms` into one iteration. */
    protected abstract renderLocal(ms: number, iterationEnded: boolean): void;
    get totalDuration(): number;
    get time(): number;
    get progress(): number;
    set progress(p: number);
    get isActive(): boolean;
    get reversed(): boolean;
    /** Jump to `ms` (total time, including the delay) and render. */
    seek(ms: number): this;
    play(): this;
    pause(): this;
    /** Play backwards from the current time. */
    reverse(): this;
    restart(): this;
    /** Stop and detach for good. */
    kill(): void;
    /** Promise-like: `await tween(...)`. */
    then<R>(ok?: (v: void) => R, err?: (e: unknown) => R): Promise<R>;
    private attach;
    private advance;
    protected complete(): void;
}
/** Position: ms number, '<' (start of previous), '>' (end of previous, default), '+=200' / '-=200' (relative to the end), 'label', 'label+=100', '<+=100'. */
type Position = number | string;
interface TimelineOptions extends PlayOptions {
    /** Defaults merged into every `.to()`. */
    defaults?: Omit<TweenOptions, 'to' | 'from'>;
}
/** A sequence of tweens, nested timelines and callbacks. */
declare class Timeline extends Playable {
    private children;
    private labels;
    private prevStart;
    private prevEnd;
    private defaults;
    private lastLocal;
    constructor(o?: TimelineOptions);
    get duration(): number;
    private resolve;
    /** Add a tween, timeline or callback at a position. */
    add(item: Playable | (() => void), position?: Position): this;
    /** `tween(target, vars)` placed at `position` (stagger across several targets). */
    to(target: Target | Target[] | ArrayLike<Target>, vars: TweenOptions, position?: Position): this;
    call(fn: () => void, position?: Position): this;
    label(name: string, position?: Position): this;
    /** Time of a label, ms. */
    labelTime(name: string): number | undefined;
    remove(item: Playable): void;
    /** Children in start order (callbacks excluded). */
    getChildren(): Playable[];
    protected renderLocal(ms: number): void;
}

/**
 * `<usa-scroll-scene start="top 80%" end="bottom 20%" scrub="120" pin markers>`
 * (10.2) — a scroll-linked scene powered by **`motionary/runtime/scroll`**
 * (requires `use(scroll)` first). Each child with `data-scrub="opacity: 0 -> 1;
 * x: -80 -> 0; rotate: -8deg -> 0deg"` is tweened across the scene; `stagger`
 * (ms of the scene's 1000 ms timeline) offsets the children. `scrub` = `true`
 * (direct) or a smoothing time in ms; without `scrub` the timeline plays on
 * enter and reverses on leave-back. `pin`, `markers`, `toggle-class`.
 * When the page cannot scroll (e.g. a thumbnail), `preview` loops the scene.
 * `progress` (read-only), `refresh()`, `timeline()`; `usa:progress`, `usa:enter`, `usa:leave`.
 */
interface UsaScrollSceneElement extends UsaElement {
    readonly progress: number;
    refresh(): void;
    timeline(): Timeline | null;
}
/** 'opacity: 0 -> 1; x: -80 -> 0' → [{ from: { opacity: '0', x: '-80' }, to: {...} }] */
declare function parseScrub(spec: string): {
    from: Record<string, string>;
    to: Record<string, string>;
};
declare function defineScrollScene(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-motion-inspector scope="#app" interval="500">` (10.2) — a live panel
 * listing the running animations under `scope` (Web Animations: CSS
 * animations / transitions, `element.animate()`, Motionary components) with
 * their target, state and progress, plus the `motionary/runtime` ticker
 * (fps, listeners) when the runtime is on the page. Pause / play all,
 * slow motion (0.25×) and per-row scrub. `refresh()`, `pauseAll()`,
 * `playAll()`, `setRate(rate)`, `animations()`; `usa:change`.
 */
interface UsaMotionInspectorElement extends UsaElement {
    refresh(): void;
    pauseAll(): void;
    playAll(): void;
    setRate(rate: number): void;
    animations(): Animation[];
}
declare function defineMotionInspector(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-route-transition effect="slide" cross-document>` (10.3, View
 * Transitions 2.0) — a route container: same-origin link clicks (and
 * `[data-to]` buttons) swap its content with the matching element of the
 * target page (fetched) or of an inline `<template data-route="/about">`,
 * animated with the View Transitions API when available (`engine="auto"`),
 * or with the Web Animations fallback (`engine="waapi"`). Elements with
 * `data-shared="hero"` morph between routes (shared-element transitions via
 * `view-transition-name`). `cross-document` opts the whole site into native
 * cross-document (MPA) view transitions. `effect` (fade | slide | zoom),
 * `selector` (element to take from fetched pages, default this element's
 * id), `history` (push | replace | off). `navigate(url)`, `current`;
 * `usa:navigate` (cancelable), `usa:navigated`.
 */
interface UsaRouteTransitionElement extends UsaElement {
    navigate(url: string, opts?: {
        history?: 'push' | 'replace' | 'off';
    }): Promise<boolean>;
    readonly current: string;
}
declare function defineRouteTransition(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-text-splitter split="chars" effect="rise" stagger="30">Hello world</usa-text-splitter>`
 * (10.3) — splits its text into characters, words or lines with
 * **`motionary/runtime/text`** (requires `use(text)` first) and animates the
 * pieces in with a runtime stagger when it scrolls into view. Accessible: the
 * element keeps an `aria-label` with the full text. `split` (chars | words |
 * lines), `effect` (rise | fade | blur | flip | wave), `stagger` (ms),
 * `duration` (ms), `loop` (replay every few seconds), `trigger` (view | load | hover).
 * `replay()`, `pieces()`; `usa:split`, `usa:done`.
 */
interface UsaTextSplitterElement extends UsaElement {
    replay(): void;
    pieces(): HTMLElement[];
}
declare function defineTextSplitter(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-scroll-ring label back-to-top></usa-scroll-ring>` (10.4, scroll-driven
 * 3.0) — a circular scroll-progress indicator for the page or for any scroll
 * container (`for=".article"`, looked up next to the ring first). Native
 * `animation-timeline: scroll()` first (the ring then animates off the main
 * thread, no script per frame); a small passive JS loop where scroll
 * timelines are missing (`engine="auto | native | js"`, the one in use is
 * reflected in `data-engine`). `label` shows the percentage, `back-to-top`
 * makes it a button that scrolls the target back to the start, `size`,
 * `thickness`, `horizontal`, `preview` (demo: glides the tracked container
 * back and forth while visible). `progress` (0–1); `usa:progress` on change
 * (whole percents), `usa:top`.
 */
interface UsaScrollRingElement extends UsaElement {
    readonly progress: number;
    readonly engine: 'native' | 'js';
}
declare function defineScrollRing(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-parallax-layers range="120"><img data-depth="0.2" …><h2 data-depth="-0.4">…</h2></usa-parallax-layers>`
 * (10.4, scroll-driven 3.0) — a parallax container: each child with
 * `data-depth` (−1…1; 0 = still, positive = slower / behind, negative =
 * faster / in front) moves by `depth × range` px while the container crosses
 * the viewport. Native `view()` scroll timeline first (no script per frame),
 * JS fallback otherwise (`engine="auto | native | js"`, reflected in
 * `data-engine`); `horizontal` moves layers sideways, `pointer` adds a
 * pointer-driven tilt of the layers (`strength` px), `preview` loops the
 * motion when the page cannot scroll (thumbnails). Static under reduced
 * motion. `layers()`, `progress`; `usa:progress`.
 */
interface UsaParallaxLayersElement extends UsaElement {
    layers(): HTMLElement[];
    readonly progress: number;
}
declare function defineParallaxLayers(tag?: string): CustomElementConstructor | undefined;

/**
 * `motionary/runtime/smooth` (10.4) — smooth (inertial) scrolling on the
 * runtime ticker, written for Motionary (own implementation and API).
 *
 * - Wheel / trackpad input is eased towards its target (`lerp` or a fixed
 *   `duration` + `ease`) on the shared ticker; keyboard, scrollbar dragging,
 *   find-in-page and screen-reader scrolling stay native (the target follows
 *   them), touch stays native by default (`touch: true` to smooth it).
 * - Works on the window or inside any scrollable `wrapper`; vertical or
 *   horizontal; nested scrollables and `[data-smooth-ignore]` are left alone.
 * - Anchor links (`#id`) glide to their target (with `offset`), focus moves
 *   for keyboard users, and the URL hash is kept.
 * - **Off under `prefers-reduced-motion: reduce`** (and while the media query
 *   matches; it re-enables when it stops matching) — wheel scrolling is then
 *   fully native. `force: true` overrides this only for non-motion use cases.
 * - Real `scroll` events still fire, so `motionary/runtime/scroll` scenes,
 *   IntersectionObservers and CSS scroll timelines all keep working.
 * SSR-safe: nothing touches `window` until `smoothScroll()` is called.
 */

interface SmoothOptions {
    /** Scroll container (default: the window / document scroller). */
    wrapper?: HTMLElement | Window;
    /** Easing factor per 60 fps frame, 0–1 (default 0.1). Ignored when `duration` is set. */
    lerp?: number;
    /** Fixed glide time in ms (with `ease`) instead of `lerp`. */
    duration?: number;
    ease?: string | Ease;
    orientation?: 'vertical' | 'horizontal';
    /** Wheel delta multiplier (default 1). */
    wheelMultiplier?: number;
    /** Smooth touch scrolling too (default false: native momentum is better on touch devices). */
    touch?: boolean;
    touchMultiplier?: number;
    /** Glide to `#anchor` links (default true). */
    anchors?: boolean | {
        offset?: number;
    };
    /** Ignore prefers-reduced-motion (default false — leave it off unless the motion is essential). */
    force?: boolean;
    onScroll?: (s: SmoothScroll) => void;
}
interface ScrollToOptions2 {
    offset?: number;
    /** Jump without animating. */
    immediate?: boolean;
    duration?: number;
    ease?: string | Ease;
    onComplete?: () => void;
}
declare class SmoothScroll {
    /** Current (animated) scroll position, px. */
    current: number;
    /** Where the scroll is heading, px. */
    target: number;
    /** px per frame of the last update. */
    velocity: number;
    /** True while gliding. */
    isScrolling: boolean;
    private o;
    private el;
    private win;
    private stopped;
    private reduced;
    private off;
    private tickOff;
    private written;
    private glide;
    private listeners;
    private touchY;
    constructor(o?: SmoothOptions);
    private on;
    private get horizontal();
    private axis;
    /** The scroll position the browser reports. */
    get native(): number;
    /** Maximum scroll, px. */
    get limit(): number;
    /** 0–1 */
    get progress(): number;
    /** Smoothing is running (not stopped, not reduced motion). */
    get active(): boolean;
    private wheel;
    private push;
    private start;
    private tick;
    private easeOf;
    private write;
    private halt;
    private anchor;
    /** Scroll to a position (px), an element, or a selector. Animated unless reduced motion / `immediate`. */
    scrollTo(to: number | string | Element, o?: ScrollToOptions2): void;
    /** Pause smoothing (native scrolling everywhere) — e.g. while a modal is open. */
    stop(): void;
    /** Resume after `stop()`. */
    resume(): void;
    /** Listen to every smoothed frame; returns an unsubscribe function. */
    onScroll(fn: (s: SmoothScroll) => void): () => void;
    /** Remove all listeners and restore native scrolling. */
    destroy(): void;
}

/**
 * `<usa-smooth-scroll lerp="0.1"></usa-smooth-scroll>` (10.4) — smooth,
 * inertial wheel scrolling with **`motionary/runtime/smooth`** (requires
 * `use(smooth)` first). Without `wrapper` it smooths the whole page while it
 * is in the document; with `wrapper` the element itself becomes the smooth
 * scroll container (give it a height). `lerp` (0–1), `duration` + `ease`
 * (fixed glide instead of lerp), `wheel-multiplier`, `horizontal`, `touch`,
 * `anchors` (default on; `anchors="false"` to keep native jumps), `offset`
 * (px, for sticky headers), `preview` (demo: glides through a wrapper while
 * visible). Off under reduced motion (native scrolling). `glideTo(target)`,
 * `stop()`, `resume()`, `instance`; `usa:ready`, `usa:scroll` (progress).
 */
interface UsaSmoothScrollElement extends UsaElement {
    glideTo(target: number | string | Element, opts?: {
        offset?: number;
        immediate?: boolean;
    }): void;
    stop(): void;
    resume(): void;
    readonly instance: SmoothScroll | null;
}
declare function defineSmoothScroll(tag?: string): CustomElementConstructor | undefined;

/**
 * `motionary/runtime/gl` (10.5) — a small WebGL2 scene renderer written for
 * Motionary (not a Three.js clone; own API, own shaders):
 *
 * - **math** (`mat4`, quaternions — column-major `Float32Array`s), pure;
 * - **scene graph**: `GlNode` (position / rotation quaternion / scale,
 *   children, optional mesh), `Camera` (perspective, `lookAt`), lights
 *   (`ambient`, up to 4 directional / point), `bounds()` + `frameNode()`;
 * - **geometry** builders (`box`, `plane`, `sphere`, `torus`) and custom
 *   geometry from typed arrays (indexed 16 / 32-bit or not);
 * - **materials**: `standard` (metallic-roughness PBR approximation, base
 *   colour texture, emissive, ACES-free Reinhard tone mapping, sRGB),
 *   `unlit`, and `shader` (your GLSL ES 3.00 fragment with the standard
 *   varyings + your uniforms);
 * - **textures** from images, canvases, bitmaps and **videos** (updated per
 *   decoded frame with `requestVideoFrameCallback`; `scrubVideo()` seeks a
 *   video from a 0–1 progress, e.g. a scroll scene);
 * - `orbitControls()` — drag / wheel / pinch / arrow keys, damping, optional
 *   auto-rotate (off under reduced motion).
 *
 * Math, geometry and the scene graph are pure (SSR / workers); rendering
 * needs WebGL2 (`createRenderer()` throws a clear error without it). Model
 * loaders live in `motionary/runtime/format-gltf` and `format-obj`.
 */

type Vec3$1 = [number, number, number];
type Quat = [number, number, number, number];
type Mat4 = Float32Array;
interface Geometry {
    positions: Float32Array;
    normals?: Float32Array;
    uvs?: Float32Array;
    indices?: Uint16Array | Uint32Array;
    /** 'triangles' (default), 'lines', 'points'. */
    mode?: 'triangles' | 'lines' | 'points';
    /** Bump after changing positions / normals in place (10.8: skinning, morph targets) — the renderer re-uploads them. */
    version?: number;
    /** Renderer cache. */
    _gpu?: unknown;
}
interface GlTexture {
    source: TexImageSource | {
        width: number;
        height: number;
        data: Uint8Array | Uint8ClampedArray;
    };
    /** sRGB colour data (default true for colour maps). */
    srgb?: boolean;
    repeat?: boolean;
    flipY?: boolean;
    /** Re-upload every frame a new video frame is ready. */
    video?: boolean;
    needsUpdate?: boolean;
    _gpu?: unknown;
}
interface Material {
    type: 'standard' | 'unlit' | 'shader';
    /** Linear RGBA multiplier (sRGB input converted by the shader). */
    color: [number, number, number, number];
    map?: GlTexture | null;
    metallic: number;
    roughness: number;
    emissive: Vec3$1;
    doubleSided?: boolean;
    transparent?: boolean;
    wireframe?: boolean;
    /** 'shader' materials: GLSL ES 3.00 fragment body + uniforms. */
    fragment?: string;
    uniforms?: Record<string, number | number[] | Float32Array | GlTexture>;
    _gpu?: unknown;
}
interface Mesh {
    geometry: Geometry;
    material: Material;
}
declare class GlNode {
    name: string;
    position: Vec3$1;
    rotation: Quat;
    scale: Vec3$1;
    /** Set to use a fixed local matrix instead of position / rotation / scale (glTF `matrix`). */
    matrix: Mat4 | null;
    children: GlNode[];
    parent: GlNode | null;
    mesh: Mesh | Mesh[] | null;
    visible: boolean;
    /** Free-form data (loaders put source info here). */
    extras: Record<string, unknown>;
    readonly world: Mat4;
    constructor(name?: string, mesh?: Mesh | Mesh[] | null);
    add(...nodes: GlNode[]): this;
    remove(n: GlNode): void;
    setEuler(x: number, y: number, z: number): this;
    local(): Mat4;
    /** Recompute world matrices of this subtree. */
    updateWorld(parent?: Mat4): void;
    traverse(fn: (n: GlNode) => void): void;
    find(name: string): GlNode | null;
}
declare class Camera extends GlNode {
    fov: number;
    near: number;
    far: number;
    aspect: number;
    target: Vec3$1;
    up: Vec3$1;
    constructor(o?: {
        fov?: number;
        near?: number;
        far?: number;
        position?: Vec3$1;
        target?: Vec3$1;
    });
    view(): Mat4;
    projection(): Mat4;
}
interface Light {
    type: 'directional' | 'point';
    /** Direction the light travels (directional) or position (point). */
    vector: Vec3$1;
    color: Vec3$1;
    intensity: number;
}
declare class Scene$1 {
    root: GlNode;
    ambient: Vec3$1;
    lights: Light[];
    /** Clear colour (sRGB, 0–1) or null for transparent. */
    background: [number, number, number, number] | null;
    exposure: number;
    add(...n: GlNode[]): this;
}

/**
 * `motionary/runtime/gltf-anim` (10.8) — glTF 2.0 animation, skinning and
 * morph targets for models loaded by `motionary/runtime/format-gltf`
 * (own implementation; requires `use(gl, formatGltf, gltfAnim)`).
 *
 * - animation channels on node `translation` / `rotation` / `scale` /
 *   `weights` with `LINEAR` (quaternions slerped), `STEP` and
 *   `CUBICSPLINE` (Hermite with in / out tangents) samplers;
 * - morph targets (POSITION + NORMAL deltas) with mesh default weights,
 *   node weights and animated weights;
 * - skins: joint hierarchy, inverse bind matrices, 4 joints / vertex
 *   (JOINTS_0 / WEIGHTS_0), skinned on the CPU and re-uploaded each frame
 *   (`geometry.version`), so it works with every runtime/gl material;
 * - `gltfAnimator(model)` plays a clip (by name or index) with loop / speed
 *   / seek, `update(dt)` from your loop or `play()` on the shared ticker.
 *
 * Sampling and deformation are pure (SSR / workers / tests).
 */

type Num$3 = number;
type ChannelPath = 'translation' | 'rotation' | 'scale' | 'weights';
type Interpolation = 'LINEAR' | 'STEP' | 'CUBICSPLINE';
interface GltfChannel {
    node: GlNode;
    path: ChannelPath;
    interpolation: Interpolation;
    times: Float32Array;
    values: Float32Array;
    /** Components per key (3, 4 or the morph target count). */
    size: Num$3;
}
interface GltfClip {
    name: string;
    duration: Num$3;
    channels: GltfChannel[];
}
interface GltfAnimator {
    readonly clips: GltfClip[];
    readonly clip: GltfClip | null;
    time: Num$3;
    speed: Num$3;
    loop: boolean;
    readonly playing: boolean;
    /** Switch clip (name or index); keeps playing state. */
    use(clip: string | Num$3): void;
    seek(t: Num$3): void;
    /** Advance by `dt` seconds and pose + deform. */
    update(dt: Num$3): void;
    /** Run on the shared ticker. */
    play(): void;
    pause(): void;
    dispose(): void;
}

/**
 * `<usa-gl-scene src="model.glb" controls auto-rotate></usa-gl-scene>` (10.5)
 * — a WebGL2 3D viewer on **`motionary/runtime/gl`** (requires `use(gl)`;
 * `.gltf` / `.glb` models also need `motionary/runtime/format-gltf`, `.obj`
 * needs `motionary/runtime/format-obj`). Without `src` it shows a built-in
 * `shape` (torus · box · sphere · plane). `color`, `metallic`, `roughness`,
 * `background`, `exposure`, `controls` (drag / wheel / pinch / arrow keys),
 * `auto-rotate` (deg/s; off under reduced motion), `video` (a video URL
 * mapped onto the shape as a texture; `video-scrub` ties its time to the
 * element's scroll position instead of playing), `label` (accessible name).
 * 10.8: `animation` (clip name or index; empty = the first) plays a glTF
 * animation with skinning and morph targets (requires
 * `motionary/runtime/gltf-anim`), `animation-speed`; reduced motion shows
 * the first pose. Renders only while visible. `scene`, `camera`, `root`,
 * `animator`, `reload()`; `usa:load` { meshes, animations }, `usa:error`.
 * (The 10.5 alias `<usa-three-scene>` was removed in 11.0.)
 */
interface UsaGlSceneElement extends UsaElement {
    readonly scene: Scene$1 | null;
    readonly camera: Camera | null;
    readonly root: GlNode | null;
    readonly animator: GltfAnimator | null;
    reload(): Promise<void>;
}
declare function defineGlScene(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-gpu-particles count="20000" mode="swirl"></usa-gpu-particles>` (10.5,
 * WebGPU effects 2.0) — a particle canvas simulated by a **WebGPU compute
 * shader** (positions + velocities in a storage buffer, drawn as instanced
 * quads), falling back to a CPU simulation on Canvas 2D (fewer particles)
 * where WebGPU is missing or refused. `mode` (swirl · galaxy · fountain),
 * `count`, `colors` (comma list), `size`, `speed`, `trail` (0–1 frame fade,
 * a one-pass post effect), `pointer` (particles flee the pointer), `label`.
 * Only simulates while visible; one still frame under reduced motion.
 * `data-usa-backend` = webgpu | canvas2d; `backend`; `usa:backend`.
 */
interface UsaGpuParticlesElement extends UsaElement {
    readonly backend: string;
}
/** WGSL compute pass: integrates every particle (flow field / orbit / fountain + pointer repulsion). */
declare const PARTICLE_SIM_WGSL = "struct P{pos:vec2f,vel:vec2f};struct U{t:f32,dt:f32,mode:f32,speed:f32,ptr:vec2f,aspect:f32,size:f32,c0:vec4f,c1:vec4f};\n@group(0) @binding(1) var<uniform> u:U;@group(0) @binding(0) var<storage,read_write> ps:array<P>;\nfn h(n:f32)->f32{return fract(sin(n)*43758.5453);}\n@compute @workgroup_size(64) fn sim(@builtin(global_invocation_id) id:vec3u){let i=id.x;if(i>=arrayLength(&ps)){return;}var p=ps[i];let fi=f32(i);\nvar acc=vec2f(0.0);let r=length(p.pos)+1e-3;\nif(u.mode<0.5){acc=vec2f(-p.pos.y,p.pos.x)*0.9/r+vec2f(sin(p.pos.y*3.0+u.t),cos(p.pos.x*3.0-u.t))*0.35-p.pos*0.15;}\nelse if(u.mode<1.5){acc=vec2f(-p.pos.y,p.pos.x)/(r*r*4.0+0.2)-p.pos*0.08/r;}\nelse{acc=vec2f(0.0,-1.4);if(p.pos.y<-1.1){p.pos=vec2f((h(fi+u.t)-0.5)*0.1,-1.0);p.vel=vec2f((h(fi*1.7+u.t)-0.5)*0.9,1.6+h(fi*3.1)*0.8);}}\nlet d=p.pos-u.ptr;let dl=length(d);if(dl<0.35&&u.ptr.x>-5.0){acc+=d/(dl*dl+0.02)*0.12;}\np.vel=(p.vel+acc*u.dt*u.speed)*pow(0.985,u.dt*60.0);p.pos+=p.vel*u.dt*u.speed;\nif(abs(p.pos.x)>1.6||abs(p.pos.y)>1.6){p.pos=vec2f(h(fi)-0.5,h(fi*7.3)-0.5)*1.6;p.vel=vec2f(0.0);}ps[i]=p;}";
/** WGSL render pass: instanced soft round quads, additive. */
declare const PARTICLE_DRAW_WGSL = "struct P{pos:vec2f,vel:vec2f};struct U{t:f32,dt:f32,mode:f32,speed:f32,ptr:vec2f,aspect:f32,size:f32,c0:vec4f,c1:vec4f};\n@group(0) @binding(1) var<uniform> u:U;@group(0) @binding(0) var<storage,read> ps:array<P>;\nstruct V{@builtin(position) pos:vec4f,@location(0) q:vec2f,@location(1) c:vec4f};\n@vertex fn vs(@builtin(vertex_index) vi:u32,@builtin(instance_index) ii:u32)->V{var c=array<vec2f,6>(vec2f(-1.0,-1.0),vec2f(1.0,-1.0),vec2f(-1.0,1.0),vec2f(-1.0,1.0),vec2f(1.0,-1.0),vec2f(1.0,1.0));let p=ps[ii];let q=c[vi];var o:V;\no.pos=vec4f(p.pos.x/u.aspect+q.x*u.size/u.aspect,p.pos.y+q.y*u.size,0.0,1.0);o.q=q;o.c=mix(u.c0,u.c1,clamp(length(p.vel)*0.8,0.0,1.0));return o;}\n@fragment fn fs(v:V)->@location(0) vec4f{let a=smoothstep(1.0,0.0,length(v.q));return vec4f(v.c.rgb*a,a*v.c.a);}";
declare function defineGpuParticles(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-shader-backdrop preset="aurora" post="bloom,vignette,grain"></usa-shader-backdrop>`
 * (10.5, WebGPU effects 2.0 — post-processing chain) — an animated shader
 * background (WebGL2) rendered into a framebuffer and run through a chain
 * of post passes in order: `bloom`, `vignette`, `grain`, `chromatic`
 * (aberration), `pixelate`, `scanlines`. `preset` (aurora · plasma · waves ·
 * nebula) or your own GLSL `vec3 scene(vec2 uv, float t)` in a child
 * `<script type="x-shader/x-fragment">`; `colors` (3), `speed`,
 * `intensity` (post strength 0–1), `label`. Content inside sits on top.
 * Renders only while visible; one still frame under reduced motion; a CSS
 * gradient without WebGL2. `passes` (the post chain in use); `usa:backend`.
 */
interface UsaShaderBackdropElement extends UsaElement {
    readonly passes: string[];
}
/** Built-in scenes: GLSL bodies of `vec3 scene(vec2 uv, float t)`. */
declare const BACKDROP_PRESETS: Record<string, string>;
/** Post passes (GLSL bodies reading `u_src`). */
declare const POST_PASSES: Record<string, string>;
declare function defineShaderBackdrop(tag?: string): CustomElementConstructor | undefined;

/**
 * `motionary/runtime/vector` (10.6) — a Lottie (bodymovin JSON) + dotLottie
 * player written for Motionary (own renderer on Canvas 2D; no lottie-web
 * code). Supported subset — see the compatibility table in
 * `docs/runtime/vector.md`:
 *
 * - layers: shape, solid, null, image, precomp (with time stretch / time
 *   remap), parenting, in / out points, hidden layers;
 * - transforms: anchor, position (incl. split X / Y and spatial bezier
 *   paths), scale, rotation, skew, opacity;
 * - shapes: groups, paths, rectangles (rounded), ellipses, stars / polygons;
 *   fills (non-zero / even-odd), strokes (caps, joins, dashes), linear and
 *   radial gradient fills / strokes, **trim paths** (individually /
 *   simultaneously);
 * - **masks** (add, subtract, intersect, inverted, opacity) and **track
 *   mattes** (alpha, alpha inverted; luma approximated by alpha);
 * - keyframes: bezier easing per dimension, hold keyframes, v4 (`e`) and v5+
 *   (`s` only) files;
 * - **dotLottie** (`.lottie`): zip (stored + deflate via the native
 *   `DecompressionStream`; 11.0: entry-count / size / ratio limits enforced
 *   while inflating — `ZipLimits`, `ZIP_LIMITS`), `manifest.json` v1 / v2, several animations,
 *   embedded images.
 *
 * 10.8: **text layers** (system / web fonts by family + style, justification,
 * tracking, line height, fill + stroke, box text with wrapping, source-text
 * keyframes and expressions) and an **expression subset** (see
 * `lottie-expr.ts`: time, value, wiggle, loopOut / loopIn, linear / ease,
 * Math…; no eval). Not supported (documented): 3D layers, effects, text
 * animators, glyph outlines (`chars`), merge paths, repeaters. `lottiePlayer()` is a
 * runtime timeline (seek, reverse, scrub with `progress`, markers → labels).
 */

type Num$2 = number;
interface LottieProp {
    a?: Num$2;
    k: any;
    x?: string;
    s?: boolean;
}
interface LottieLayer {
    t?: any;
    ty: Num$2;
    ind?: Num$2;
    parent?: Num$2;
    ip: Num$2;
    op: Num$2;
    st?: Num$2;
    sr?: Num$2;
    ks: any;
    shapes?: any[];
    hd?: boolean;
    tt?: Num$2;
    td?: Num$2;
    masksProperties?: any[];
    refId?: string;
    w?: Num$2;
    h?: Num$2;
    sw?: Num$2;
    sh?: Num$2;
    sc?: string;
    tm?: LottieProp;
    nm?: string;
    ddd?: Num$2;
    ef?: unknown[];
}
interface LottieAnimation {
    v?: string;
    fr: Num$2;
    ip: Num$2;
    op: Num$2;
    w: Num$2;
    h: Num$2;
    nm?: string;
    layers: LottieLayer[];
    assets?: {
        id: string;
        layers?: LottieLayer[];
        p?: string;
        u?: string;
        w?: Num$2;
        h?: Num$2;
        e?: Num$2;
    }[];
    markers?: {
        cm: string;
        tm: Num$2;
        dr: Num$2;
    }[];
    fonts?: {
        list?: {
            fName: string;
            fFamily?: string;
            fStyle?: string;
        }[];
    };
    chars?: unknown[];
}
type LottiePlayer = Playable & {
    readonly frame: Num$2;
    readonly totalFrames: Num$2;
    readonly animation: LottieAnimation;
    goToFrame(f: Num$2): void;
    setSegment(seg: [Num$2, Num$2] | string | null): void;
    markers: Record<string, [Num$2, Num$2]>;
};

/**
 * `<usa-lottie-player src="hero.lottie" autoplay loop></usa-lottie-player>`
 * (10.6) — plays Lottie JSON and dotLottie (`.lottie`) files with
 * **`motionary/runtime/vector`** (requires `use(vector)`): Motionary's own
 * Canvas 2D renderer for the documented subset (shapes, gradients, trim
 * paths, masks, track mattes, precomps, images). `animation` (id inside a
 * dotLottie), `autoplay`, `loop` (or a count), `speed`, `mode` (normal ·
 * bounce), `segment` ("0,30" or a marker name), `hover` (play on hover),
 * `scrub` (progress follows the element's scroll position), `fit` (contain ·
 * cover · fill), `background`, `label`. Methods `play()`, `pause()`,
 * `stop()`, `seek(frame)`, `player`, `animationData`, `unsupported`
 * (features in the file this renderer skips); `usa:load`, `usa:complete`,
 * `usa:error`. Reduced motion: first frame, no autoplay. Renders only while
 * visible.
 */
interface UsaLottiePlayerElement extends UsaElement {
    play(): void;
    pause(): void;
    stop(): void;
    seek(frame: number): void;
    readonly player: LottiePlayer | null;
    readonly animationData: LottieAnimation | null;
    readonly unsupported: string[];
}
declare function defineLottiePlayer(tag?: string): CustomElementConstructor | undefined;

/**
 * `<usa-rive src="vehicles.riv" state-machine="bumpy" autoplay></usa-rive>`
 * (10.6) — plays Rive (`.riv`) files with the **official Rive runtime**
 * `@rive-app/canvas` (an optional peer dependency; `.riv` is Rive's
 * proprietary binary format, so Motionary does not reimplement it). The
 * runtime is loaded lazily on first use: from `provideRiveRuntime(() =>
 * import('@rive-app/canvas'))` (bundlers, after `npm i @rive-app/canvas`),
 * from `window.rive` (the official CDN script), an import map, or from
 * `runtime-src` (a URL to the official ESM / UMD build). Missing →
 * a clear message in place + `usa:runtime-missing`. `artboard`,
 * `animation`, `state-machine`, `autoplay`, `fit` (contain · cover · fill ·
 * fitWidth · fitHeight · none), `label`. `rive` (the official instance),
 * `play()`, `pause()`, `input(name)` (state-machine input); `usa:load`,
 * `usa:error`. Reduced motion: paused on the first frame.
 */
interface UsaRiveElement extends UsaElement {
    readonly rive: any;
    play(): void;
    pause(): void;
    input(name: string): any;
}
declare const RIVE_PEER = "@rive-app/canvas";
declare const RIVE_CDN = "https://unpkg.com/@rive-app/canvas@2.44.1/rive.js";
/**
 * Hand `<usa-rive>` the official runtime yourself — the module, or (better) a
 * lazy loader such as `() => import('@rive-app/canvas')` for bundlers that do
 * not follow the element's own optional import. Call before the element mounts.
 */
declare function provideRiveRuntime(runtime: unknown | (() => unknown)): void;
/** Load the official runtime: window.rive → import('@rive-app/canvas') → `runtimeSrc` script. */
declare function loadRiveRuntime(runtimeSrc?: string): Promise<any>;
declare function defineRive(tag?: string): CustomElementConstructor | undefined;

/**
 * motionary/components/tokens — motion design tokens (4.2).
 *
 * One source of truth for durations, easings and springs: as CSS custom
 * properties (`--usa-duration-fast`, `--usa-easing-emphasized`,
 * `--usa-spring-bouncy-stiffness`…), as W3C Design Tokens JSON, and importable
 * from Figma Tokens (Tokens Studio) or Style Dictionary exports.
 *
 * ```ts
 * import { applyMotionTokens, importMotionTokens, motionToken } from 'motionary/components/tokens';
 * applyMotionTokens(importMotionTokens(await (await fetch('/tokens.json')).json()));
 * el.animate(frames, { duration: motionToken('duration', 'slow'), easing: motionToken('easing', 'emphasized') });
 * ```
 */

interface SpringToken {
    stiffness: number;
    damping: number;
    mass: number;
}
interface MotionTokens {
    /** Durations in ms. */
    duration: Record<string, number>;
    /** CSS easing strings. */
    easing: Record<string, string>;
    /** Spring physics parameters. */
    spring: Record<string, SpringToken>;
}

/**
 * `<usa-token-editor apply></usa-token-editor>` (10.6, motion design tokens
 * 2.0) — edit motion tokens (durations and cubic-bézier easings) with a live
 * preview per token, then export them as W3C Design Tokens (DTCG 2025.10 or
 * the earlier draft) or import a DTCG file (aliases resolved, problems
 * listed). `apply` writes the tokens to `:root` custom properties as you
 * edit; `format` (2025.10 · draft); `groups` (duration,easing). `tokens`,
 * `exportJSON()`, `importJSON(json)`; `usa:change` { tokens },
 * `usa:export` { json }, `usa:import` { problems }.
 */
interface UsaTokenEditorElement extends UsaElement {
    tokens: MotionTokens;
    exportJSON(): Record<string, unknown>;
    importJSON(json: unknown): string[];
}
declare function defineTokenEditor(tag?: string): CustomElementConstructor | undefined;

/**
 * `motionary/runtime/physics` (10.7) — a small 2D rigid-body engine written
 * for Motionary (own implementation and API; no Matter.js / Box2D code):
 *
 * - bodies: circles, boxes and convex polygons (static, dynamic or
 *   kinematic), density → mass + moment of inertia, restitution, friction,
 *   sensors, collision groups / masks, sleeping;
 * - collisions: sort-and-sweep broad phase, separating-axis narrow phase
 *   with clipped contact manifolds (up to 2 points), sequential, accumulated and
 *   clamped impulses (normal + Coulomb friction) with a Baumgarte position bias;
 * - constraints: `distance` (rigid or a spring with `stiffness` /
 *   `damping`), `pin` (a body point to a world point — also the pointer
 *   drag constraint) and `weld`-like stiff distance pairs;
 * - a fixed time step (default 1/60 s) with an accumulator, so results are
 *   the same at any frame rate; `world.run()` drives it from the shared
 *   runtime ticker (pauses while the ticker sleeps).
 *
 * Pure maths — no DOM: safe in SSR and workers. Units are up to you (the
 * defaults assume pixels: gravity 980 px/s²).
 */

type Num$1 = number;
interface Vec2 {
    x: Num$1;
    y: Num$1;
}
type ShapeKind = 'circle' | 'box' | 'polygon';
interface BodyOptions {
    shape?: ShapeKind;
    x?: Num$1;
    y?: Num$1;
    angle?: Num$1;
    /** circle */
    radius?: Num$1;
    /** box */
    width?: Num$1;
    height?: Num$1;
    /** polygon: local vertices (any winding; made convex-ccw) */
    vertices?: [Num$1, Num$1][];
    /** 'dynamic' (default), 'static' (never moves) or 'kinematic' (moves by its velocity, ignores forces / collisions). */
    type?: 'dynamic' | 'static' | 'kinematic';
    /** Mass per unit area (default 0.001 → a 40 px box weighs 1.6). */
    density?: Num$1;
    /** Overrides density. */
    mass?: Num$1;
    restitution?: Num$1;
    friction?: Num$1;
    vx?: Num$1;
    vy?: Num$1;
    angularVelocity?: Num$1;
    /** Linear / angular damping per second (0–1). */
    damping?: Num$1;
    angularDamping?: Num$1;
    /** Collides with nothing, reports overlaps only. */
    sensor?: boolean;
    /** Collision filtering: bodies collide when (a.category & b.mask) && (b.category & a.mask). */
    category?: Num$1;
    mask?: Num$1;
    /** No rotation (infinite inertia). */
    fixedRotation?: boolean;
    label?: string;
    /** Anything (e.g. a fill colour for your renderer). */
    data?: unknown;
}
declare class Body {
    readonly id: number;
    label: string;
    shape: ShapeKind;
    type: 'dynamic' | 'static' | 'kinematic';
    position: Vec2;
    velocity: Vec2;
    angle: Num$1;
    angularVelocity: Num$1;
    force: Vec2;
    torque: number;
    radius: number;
    /** Local convex vertices (counter-clockwise) for boxes / polygons. */
    verts: Vec2[];
    normals: Vec2[];
    mass: number;
    invMass: number;
    inertia: number;
    invInertia: number;
    restitution: Num$1;
    friction: Num$1;
    damping: Num$1;
    angularDamping: Num$1;
    sensor: boolean;
    category: Num$1;
    mask: Num$1;
    sleeping: boolean;
    sleepTime: number;
    data: unknown;
    /** Bounding box, refreshed every step. */
    aabb: {
        minX: number;
        minY: number;
        maxX: number;
        maxY: number;
    };
    private wv;
    private wvAngle;
    private wvPos;
    constructor(o?: BodyOptions);
    get isStatic(): boolean;
    /** Vertices in world space (cached per pose). */
    worldVerts(): Vec2[];
    worldNormal(i: Num$1): Vec2;
    updateAabb(): void;
    applyImpulse(j: Vec2, at?: Vec2): void;
    applyForce(f: Vec2, at?: Vec2): void;
    wake(): void;
    /** Is the world point inside this body? */
    contains(x: Num$1, y: Num$1): boolean;
}
interface Contact {
    point: Vec2;
    depth: Num$1;
}
interface Manifold {
    a: Body;
    b: Body;
    normal: Vec2;
    contacts: Contact[];
}
interface ConstraintOptions {
    type: 'distance' | 'pin';
    a: Body;
    /** distance: the other body; pin: omitted. */
    b?: Body;
    /** Anchor on a / b in body-local coordinates (default the centre). */
    anchorA?: [Num$1, Num$1];
    anchorB?: [Num$1, Num$1];
    /** pin: the world point. */
    point?: [Num$1, Num$1];
    /** Rest length (default: the current distance). */
    length?: Num$1;
    /** 1 = rigid; < 1 = spring (fraction of the error corrected per step). */
    stiffness?: Num$1;
    /** Spring damping (0–1). */
    damping?: Num$1;
    label?: string;
}
declare class Constraint {
    type: 'distance' | 'pin';
    a: Body;
    b: Body | null;
    anchorA: Vec2;
    anchorB: Vec2;
    point: Vec2;
    length: Num$1;
    stiffness: Num$1;
    damping: Num$1;
    label: string;
    constructor(o: ConstraintOptions);
    worldA(): Vec2;
    worldB(): Vec2;
    /** One velocity iteration (impulse along the constraint axis, with a position bias). */
    solve(h: Num$1): void;
}
interface WorldOptions {
    gravity?: [Num$1, Num$1];
    /** Velocity iterations per step (default 10). */
    iterations?: Num$1;
    /** Fixed step in seconds (default 1/60). */
    step?: Num$1;
    /** Let resting bodies sleep (default true). */
    sleeping?: boolean;
}
type CollisionListener = (m: Manifold) => void;
declare class World {
    gravity: Vec2;
    iterations: Num$1;
    fixedStep: Num$1;
    sleeping: boolean;
    bodies: Body[];
    constraints: Constraint[];
    /** Manifolds of the last step (incl. sensor overlaps, which have no response). */
    contacts: Manifold[];
    time: number;
    steps: number;
    private acc;
    private warm;
    private listeners;
    private stop;
    constructor(o?: WorldOptions);
    add<T extends Body | Constraint>(...items: T[]): T;
    body(o: BodyOptions): Body;
    constraint(o: ConstraintOptions): Constraint;
    remove(...items: (Body | Constraint)[]): void;
    clear(): void;
    /** Static walls around a w × h box (thickness t outside it). */
    bounds(w: Num$1, h: Num$1, t?: number, o?: {
        top?: boolean;
    }): Body[];
    onCollision(fn: CollisionListener): () => void;
    /** Bodies under a world point (topmost = last added first). */
    query(x: Num$1, y: Num$1): Body[];
    /** Advance by `seconds` of real time in fixed steps (max 8 steps per call). */
    update(seconds: Num$1): Num$1;
    /** One fixed step of h seconds. */
    step(h?: Num$1): void;
    /** Drive the world from the shared runtime ticker (needs the core). Returns a stopper. */
    run(): () => void;
    get running(): boolean;
    /** Total kinetic energy (handy for tests / "settled" checks). */
    energy(): Num$1;
}

/**
 * `motionary/runtime/format-scene` (10.7) — the versioned scene format
 * `motionary-scene@1`: a JSON description of a 2D physics scene (world,
 * named materials, bodies, constraints, per-body style) that
 * `<usa-physics-playground>` and your own code can load, validate,
 * migrate and save.
 *
 * ```json
 * { "format": "motionary-scene@1",
 *   "world": { "width": 600, "height": 360, "gravity": [0, 980], "walls": true },
 *   "materials": { "rubber": { "restitution": 0.8, "friction": 0.6, "density": 0.001 } },
 *   "bodies": [
 *     { "id": "ball", "shape": "circle", "radius": 20, "position": [120, 40], "material": "rubber", "style": { "fill": "#f472b6" } },
 *     { "id": "floor-plank", "shape": "box", "size": [300, 16], "position": [300, 300], "angle": 0.1, "static": true }
 *   ],
 *   "constraints": [ { "type": "distance", "a": "ball", "b": "floor-plank", "length": 120, "stiffness": 0.3 } ] }
 * ```
 *
 * - `validateScene(json)` lists problems (never throws);
 * - `migrateScene(json)` upgrades older shapes (an unversioned scene, the
 *   `motionary-scene@0` draft) to `@1` and reports what it changed;
 * - `parseScene(json)` = migrate + validate, throws on errors;
 * - `sceneToWorld(scene)` builds a `motionary/runtime/physics` world
 *   (bodies by id); `worldToScene(world)` saves one back.
 *
 * Needs `motionary/runtime/physics` registered for `sceneToWorld` /
 * `worldToScene`; validation and migration are pure.
 */

type Num = number;
declare const SCENE_FORMAT = "motionary-scene@1";
interface SceneMaterial {
    restitution?: Num;
    friction?: Num;
    density?: Num;
}
interface SceneBody {
    id: string;
    shape: 'circle' | 'box' | 'polygon';
    position: [Num, Num];
    angle?: Num;
    radius?: Num;
    size?: [Num, Num];
    vertices?: [Num, Num][];
    static?: boolean;
    kinematic?: boolean;
    material?: string;
    restitution?: Num;
    friction?: Num;
    density?: Num;
    velocity?: [Num, Num];
    angularVelocity?: Num;
    sensor?: boolean;
    style?: {
        fill?: string;
        stroke?: string;
        label?: string;
    };
}
interface SceneConstraint {
    type: 'distance' | 'pin';
    a: string;
    b?: string;
    point?: [Num, Num];
    anchorA?: [Num, Num];
    anchorB?: [Num, Num];
    length?: Num;
    stiffness?: Num;
    damping?: Num;
}
interface Scene {
    format: typeof SCENE_FORMAT;
    name?: string;
    world: {
        width: Num;
        height: Num;
        gravity?: [Num, Num];
        walls?: boolean | {
            top?: boolean;
        };
        iterations?: Num;
    };
    materials?: Record<string, SceneMaterial>;
    bodies: SceneBody[];
    constraints?: SceneConstraint[];
}

/**
 * `<usa-physics-playground preset="pyramid"></usa-physics-playground>` (10.7)
 * — a 2D rigid-body sandbox drawn on Canvas 2D, simulated by Motionary's own
 * **`motionary/runtime/physics`** and loaded from a **`motionary-scene@1`**
 * scene (`motionary/runtime/format-scene`). Requires `use(physics,
 * formatScene)` before it mounts.
 *
 * Attributes: `preset` (balls · pyramid · pendulum · dominoes), `src` (a
 * scene JSON URL) or an inline `<script type="application/json">` scene,
 * `gravity` (px/s², default 980), `spawn` (click / tap empty space drops a
 * body), `paused`, `label`. Drag any dynamic body (pointer or touch);
 * arrow keys nudge the last body touched. Reduced motion: the scene is
 * settled off-screen and drawn once (dragging still works, one frame per
 * move). Only steps while visible.
 *
 * API: `world`, `bodies` (by scene id), `scene` (the loaded scene),
 * `reset()`, `play()`, `pause()`, `toScene()`; events `usa:load` ({ bodies,
 * format }), `usa:collision` (first contact between two dynamic bodies per
 * step), `usa:error`, `usa:runtime-missing`.
 */
interface UsaPhysicsPlaygroundElement extends UsaElement {
    readonly world: World | null;
    readonly bodies: Record<string, Body>;
    readonly scene: Scene | null;
    reset(): void;
    play(): void;
    pause(): void;
    toScene(): Scene | null;
}
/** The built-in scenes (motionary-scene@1). */
declare const PHYSICS_PRESETS: Record<string, () => unknown>;
declare function definePhysicsPlayground(tag?: string): CustomElementConstructor | undefined;

/** A nested file index. Use native details/summary for folders and links for files. */
declare function defineFileTree(tag?: string): CustomElementConstructor | undefined;

/** A download picker. The author supplies a details element with a summary and download links. */
declare function defineDownloadMenu(tag?: string): CustomElementConstructor | undefined;

/** Film intertitles. Put a heading in each details/summary and use its body for the credits. */
declare function defineTitleSequence(tag?: string): CustomElementConstructor | undefined;

/**
 * Motion intent parser (10.7; 11.6: moved to Motion Core, re-exported by `motionary/tooling/ai`) — turns a short
 * natural-language description ("fade the cards up slowly when they scroll
 * into view, one after another") into a motion spec: effect, direction,
 * distance, duration, delay, easing, trigger, repeat, stagger, Web
 * Animations keyframes + options, a CSS rule and the Motionary components
 * that do it. English and Chinese phrases. A small deterministic parser —
 * no model, no network — shared by `<usa-motion-prompt>` and the
 * `suggest_motion` tool of `motionary-mcp` (which runs an evaluation set of
 * prompts against it in CI).
 *
 * Pure: no DOM access — safe in Node, workers and SSR.
 */
type MotionEffect = 'fade' | 'slide' | 'zoom' | 'rotate' | 'flip' | 'bounce' | 'shake' | 'pulse' | 'blur' | 'reveal' | 'typewriter' | 'count' | 'tilt' | 'magnetic' | 'ripple' | 'parallax' | 'marquee' | 'particles';
type MotionTrigger = 'load' | 'scroll' | 'hover' | 'click' | 'loop';
type Direction = 'up' | 'down' | 'left' | 'right' | null;
interface MotionIntent {
    /** The input, trimmed. */
    text: string;
    effect: MotionEffect;
    /** Secondary effects mentioned with the main one ("fade and zoom"). */
    also: MotionEffect[];
    direction: Direction;
    /** px for slides, scale factor for zooms, degrees for rotations / flips. */
    amount: number;
    duration: number;
    delay: number;
    easing: string;
    /** Named easing the text asked for ('spring', 'bouncy', 'smooth', 'linear', 'snappy', 'ease-out' …). */
    easingName: string;
    trigger: MotionTrigger;
    /** 1 = once, Infinity = forever. */
    iterations: number;
    alternate: boolean;
    /** ms between items for lists / groups (0 = none). */
    stagger: number;
    reducedMotion: 'respect';
    keyframes: Keyframe[];
    options: KeyframeAnimationOptions;
    css: string;
    /** Motionary components that implement it, best first. */
    components: {
        tag: string;
        why: string;
        snippet: string;
    }[];
    /** 0–1: how much of the text was understood. */
    confidence: number;
    /** Words / phrases that drove each decision (for explanations). */
    matched: string[];
}
interface MotionSuggestion {
    intent: MotionIntent;
    /** `local`: no provider given · `provider`: the provider's validated answer · `fallback`: provider failed or answered invalid JSON. */
    source: 'local' | 'provider' | 'fallback';
    provider?: string;
    errors: string[];
}

/**
 * `<usa-motion-prompt></usa-motion-prompt>` (10.7, AI-assisted motion) — type
 * what you want ("fade the cards up slowly, one after another" / "卡片从下往上
 * 依次淡入") and get a live preview plus ready code: Web Animations, CSS or a
 * Motionary component. Runs `describeMotion()` from
 * `motionary/tooling/ai` — a small deterministic parser (English and
 * Chinese), **no model and no network**; the same parser backs the
 * `suggest_motion` tool of `motionary-mcp`.
 *
 * Attributes: `value` (initial prompt), `format` (waapi · css · component,
 * default waapi), `placeholder`, `label`. The preview respects reduced
 * motion (shows the end state). API: `intent`, `suggest(text)`; events
 * `usa:suggest` ({ intent, source, errors }), `usa:copy` ({ format, code }).
 * 11.6: `suggester` — optional, e.g. `(text) => suggestMotion(text, { provider })` from `motionary/tooling/ai` (docs/ai-provider.md):
 * the local suggestion shows at once and is replaced by the validated answer (kept on any failure). No network unless you set it.
 */
interface UsaMotionPromptElement extends UsaElement {
    readonly intent: MotionIntent | null;
    /** 11.6: optional async suggester, e.g. `(t) => suggestMotion(t, { provider })` (motionary/tooling/ai). */
    suggester: ((text: string) => Promise<MotionSuggestion>) | null;
    suggest(text: string): MotionIntent;
}
declare function defineMotionPrompt(tag?: string): CustomElementConstructor | undefined;

/**
 * 17.3 — the shared core of `<mo-mega-menu>` and `<mo-nav-flyout>`: a row of top-level items, each either a plain link
 * or an item element holding a trigger `<button>` and a `[data-panel]`. Panels follow the disclosure navigation pattern
 * (`aria-expanded` / `aria-controls` on a real button, no `role="menu"`), open with hover intent, click or keyboard,
 * and sit on one shared surface (`.usa-np-bg`) that morphs between the panels instead of each panel fading on its own.
 */
interface UsaNavPanelsElement extends UsaElement {
    /** Index of the open item (`-1` when every panel is closed). */
    readonly openIndex: number;
    /** Open the item at `index` (a plain link item is ignored); `focus` moves focus to its first focusable control. */
    openItem(index: number, focus?: boolean): void;
    /** Close the open panel; `focusTrigger` returns focus to its trigger. */
    close(focusTrigger?: boolean): void;
}
/**
 * `<mo-mega-menu>` (17.3; legacy name `<usa-mega-menu>`) — a navigation bar whose items open full-width mega panels
 * (columns, a featured card, anything) on one shared surface that morphs its height from panel to panel.
 * Children: plain links, or an item element holding a trigger `<button>` and a `[data-panel]` element:
 * `<div><button>Products</button><div data-panel>…</div></div>`. Hover intent (`delay`, default 120 ms; once a panel
 * is open, moving to another trigger switches at once), click / tap toggles, `close-delay` (default 220 ms) after the
 * pointer leaves. Keyboard: ←/→ / Home / End move between triggers, ↓ opens and focuses the panel, Esc closes and
 * returns focus, Tab out closes. Disclosure pattern (`aria-expanded`, `aria-controls`); the host is a
 * `navigation` landmark named by `label` (default "Main"). Events `usa:open` / `usa:close` (`{ index }`); methods
 * `openItem(i, focus?)`, `close(focusTrigger?)`. Reduced motion: panels switch without the morph.
 */
declare const defineMegaMenu: (tag?: string) => CustomElementConstructor | undefined;
/**
 * `<mo-nav-flyout>` (17.3; legacy name `<usa-nav-flyout>`) — nav links with dropdown flyouts anchored under their
 * trigger. One shared background slides and resizes from flyout to flyout (position, width and height), so moving
 * along the bar feels like one surface. Same markup, keyboard, hover intent and events as `<mo-mega-menu>`:
 * `<div><button>Docs</button><div data-panel>…</div></div>` items or plain links; `label`, `delay`, `close-delay`;
 * `openItem(i, focus?)`, `close(focusTrigger?)`; `usa:open` / `usa:close` (`{ index }`). Flyouts stay inside the bar's
 * width. Reduced motion: the background jumps.
 */
declare const defineNavFlyout: (tag?: string) => CustomElementConstructor | undefined;
type UsaMegaMenuElement = UsaNavPanelsElement;
type UsaNavFlyoutElement = UsaNavPanelsElement;

/**
 * `<mo-fullscreen-menu>` (17.3; legacy name `<usa-fullscreen-menu>`) — a menu button that opens a full-screen overlay:
 * the overlay grows out of the button as a circle (`variant="circle"`, default) or drops as a curtain
 * (`variant="curtain"`), then the big links rise one after another. A link with `data-preview="image.jpg"` shows that
 * picture beside the list while it is hovered or focused. Children: the links (any elements); they move into the
 * overlay's `<nav>`. The overlay is a modal dialog (`role="dialog"`, `aria-modal`, named by `label`, default "Menu"):
 * focus moves to the first link and stays inside, Esc / the button / a link click closes it and focus returns to the
 * button, page scrolling is locked while open. Methods `show()`, `hide()`, `toggle(force?)`, property `open`; events
 * `usa:open` / `usa:close`. Reduced motion: the overlay and links appear without the reveal.
 */
interface UsaFullscreenMenuElement extends UsaElement {
    open: boolean;
    show(): void;
    hide(): void;
    toggle(force?: boolean): void;
}
declare function defineFullscreenMenu(tag?: string): CustomElementConstructor | undefined;

/**
 * `<mo-breadcrumbs>` (17.3; legacy name `<usa-breadcrumbs>`) — a breadcrumb trail that animates as you navigate:
 * crumbs that stay keep their place, new ones slide in, dropped ones slide out (`set(items)`). When the trail is longer
 * than `max` (default 4), the middle collapses into a "…" button that expands the hidden crumbs with a stagger.
 * Children: links, with the current page last (any element; it gets `aria-current="page"`). They move into an `<ol>`
 * inside a `navigation` landmark named by `label` (default "Breadcrumb"); separators are CSS only. Methods
 * `set(items)` (`{ label, href? }[]`; values are written as text and attributes), `expand()`; property `items`;
 * event `usa:expand` (`{ hidden }`). Reduced motion: crumbs change without sliding.
 */
interface BreadcrumbItem {
    label: string;
    href?: string;
}
interface UsaBreadcrumbsElement extends UsaElement {
    readonly items: BreadcrumbItem[];
    set(items: BreadcrumbItem[]): void;
    expand(): void;
}
declare function defineBreadcrumbs(tag?: string): CustomElementConstructor | undefined;

type MatterData = Record<string, string | number | boolean | null>;
interface UsaMatterElement extends UsaElement {
    play(): void;
    pause(): void;
    reset(): void;
    activate(): void;
    deactivate(): void;
    update(data: MatterData): void;
}

/** `<mo-gravity-well>` — an original interactive gravity study (17.6), with keyboard controls and motion-safe cleanup. */
interface UsaGravityWellElement extends UsaMatterElement {
    update(data: MatterData): void;
    reset(): void;
    play(): void;
    pause(): void;
    activate(): void;
    deactivate(): void;
}
declare function defineGravityWell(tag?: string): CustomElementConstructor | undefined;

/** `<mo-liquid-metal>` — an original interactive metal study (17.6), with keyboard controls and motion-safe cleanup. */
interface UsaLiquidMetalElement extends UsaMatterElement {
    update(data: MatterData): void;
    reset(): void;
    play(): void;
    pause(): void;
    activate(): void;
    deactivate(): void;
}
declare function defineLiquidMetal(tag?: string): CustomElementConstructor | undefined;

/** `<mo-reaction-field>` — an original interactive reaction study (17.6), with keyboard controls and motion-safe cleanup. */
interface UsaReactionFieldElement extends UsaMatterElement {
    update(data: MatterData): void;
    reset(): void;
    play(): void;
    pause(): void;
    activate(): void;
    deactivate(): void;
}
declare function defineReactionField(tag?: string): CustomElementConstructor | undefined;

/** `<mo-ink-flow>` — an original interactive ink study (17.6), with keyboard controls and motion-safe cleanup. */
interface UsaInkFlowElement extends UsaMatterElement {
    update(data: MatterData): void;
    reset(): void;
    play(): void;
    pause(): void;
    activate(): void;
    deactivate(): void;
}
declare function defineInkFlow(tag?: string): CustomElementConstructor | undefined;

/** `<mo-fluid-type>` — an original interactive fluid study (17.6), with keyboard controls and motion-safe cleanup. */
interface UsaFluidTypeElement extends UsaMatterElement {
    update(data: MatterData): void;
    reset(): void;
    play(): void;
    pause(): void;
    activate(): void;
    deactivate(): void;
}
declare function defineFluidType(tag?: string): CustomElementConstructor | undefined;

/** `<mo-magnetic-field>` — an original interactive magnetic study (17.6), with keyboard controls and motion-safe cleanup. */
interface UsaMagneticFieldElement extends UsaMatterElement {
    update(data: MatterData): void;
    reset(): void;
    play(): void;
    pause(): void;
    activate(): void;
    deactivate(): void;
}
declare function defineMagneticField(tag?: string): CustomElementConstructor | undefined;

/** `<mo-elastic-mesh>` — an original interactive mesh study (17.6), with keyboard controls and motion-safe cleanup. */
interface UsaElasticMeshElement extends UsaMatterElement {
    update(data: MatterData): void;
    reset(): void;
    play(): void;
    pause(): void;
    activate(): void;
    deactivate(): void;
}
declare function defineElasticMesh(tag?: string): CustomElementConstructor | undefined;

interface UsaMatterToolElement extends UsaElement {
    readonly params: Record<string, number>;
    update(data: MatterData): void;
    play(): void;
    pause(): void;
    reset(): void;
}

/** `<mo-spring-lab>` — an original interactive spring study (17.6), with keyboard controls and motion-safe cleanup. */
interface UsaSpringLabElement extends UsaMatterToolElement {
    update(data: MatterData): void;
    reset(): void;
    play(): void;
    pause(): void;
}
declare function defineSpringLab(tag?: string): CustomElementConstructor | undefined;

/** `<mo-bezier-lab>` — an original interactive bezier study (17.6), with keyboard controls and motion-safe cleanup. */
interface UsaBezierLabElement extends UsaMatterToolElement {
    update(data: MatterData): void;
    reset(): void;
    play(): void;
    pause(): void;
}
declare function defineBezierLab(tag?: string): CustomElementConstructor | undefined;

interface UsaMatterTextElement extends UsaElement {
    reset(): void;
    update(data: MatterData): void;
}

/** `<mo-text-loupe>` — an original interactive loupe study (17.6), with keyboard controls and motion-safe cleanup. */
interface UsaTextLoupeElement extends UsaMatterTextElement {
    update(data: MatterData): void;
    reset(): void;
    focusAt(x: number, y: number): void;
}
declare function defineTextLoupe(tag?: string): CustomElementConstructor | undefined;

/** `<mo-revision-reveal>` — an original interactive revision study (17.6), with keyboard controls and motion-safe cleanup. */
interface UsaRevisionRevealElement extends UsaMatterTextElement {
    update(data: MatterData): void;
    reset(): void;
    value: number;
}
declare function defineRevisionReveal(tag?: string): CustomElementConstructor | undefined;

/** `<mo-hold-action>` — cancellable pointer/keyboard hold. Emits confirmation only; it performs no external action. */
interface UsaHoldActionElement extends UsaElement {
    readonly value: number;
    readonly confirmed: boolean;
    reset(): void;
    cancel(): void;
    update(data: MatterData): void;
}
declare function defineHoldAction(tag?: string): CustomElementConstructor | undefined;

/** `<mo-scrub-number>` — editable number with horizontal precision dragging; vertical touch scrolling remains available. */
interface UsaScrubNumberElement extends UsaElement {
    value: number;
    stepUp(amount?: number): void;
    stepDown(amount?: number): void;
    reset(): void;
    update(data: MatterData): void;
}
declare function defineScrubNumber(tag?: string): CustomElementConstructor | undefined;

type ActivityData = Record<string, string | number | boolean | null>;
interface UsaActivityElement extends UsaElement {
    value: number;
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}

/** `<mo-flight-status>` — compact live-activity flight status. Data is supplied by attributes or update().
 * No network or simulated readings. `animated` enables ornamental motion; `running` explicitly enables supported clocks.
 * Buttons emit usa:action / usa:change; clocks emit usa:tick and usa:complete. All resources stop on disconnect.
 */
interface UsaFlightStatusElement extends UsaActivityElement {
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}
declare function defineFlightStatus(tag?: string): CustomElementConstructor | undefined;

/** `<mo-transit-progress>` — compact live-activity transit progress. Data is supplied by attributes or update().
 * No network or simulated readings. `animated` enables ornamental motion; `running` explicitly enables supported clocks.
 * Buttons emit usa:action / usa:change; clocks emit usa:tick and usa:complete. All resources stop on disconnect.
 */
interface UsaTransitProgressElement extends UsaActivityElement {
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}
declare function defineTransitProgress(tag?: string): CustomElementConstructor | undefined;

/** `<mo-sun-timeline>` — compact live-activity sun timeline. Data is supplied by attributes or update().
 * No network or simulated readings. `animated` enables ornamental motion; `running` explicitly enables supported clocks.
 * Buttons emit usa:action / usa:change; clocks emit usa:tick and usa:complete. All resources stop on disconnect.
 */
interface UsaSunTimelineElement extends UsaActivityElement {
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}
declare function defineSunTimeline(tag?: string): CustomElementConstructor | undefined;

/** `<mo-delivery-tracker>` — compact live-activity delivery tracker. Data is supplied by attributes or update().
 * No network or simulated readings. `animated` enables ornamental motion; `running` explicitly enables supported clocks.
 * Buttons emit usa:action / usa:change; clocks emit usa:tick and usa:complete. All resources stop on disconnect.
 */
interface UsaDeliveryTrackerElement extends UsaActivityElement {
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}
declare function defineDeliveryTracker(tag?: string): CustomElementConstructor | undefined;

/** `<mo-glucose-sparkline>` — compact live-activity glucose sparkline. Data is supplied by attributes or update().
 * No network or simulated readings. `animated` enables ornamental motion; `running` explicitly enables supported clocks.
 * Buttons emit usa:action / usa:change; clocks emit usa:tick and usa:complete. All resources stop on disconnect.
 */
interface UsaGlucoseSparklineElement extends UsaActivityElement {
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}
declare function defineGlucoseSparkline(tag?: string): CustomElementConstructor | undefined;

/** `<mo-coffee-timer>` — compact live-activity coffee timer. Data is supplied by attributes or update().
 * No network or simulated readings. `animated` enables ornamental motion; `running` explicitly enables supported clocks.
 * Buttons emit usa:action / usa:change; clocks emit usa:tick and usa:complete. All resources stop on disconnect.
 */
interface UsaCoffeeTimerElement extends UsaActivityElement {
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}
declare function defineCoffeeTimer(tag?: string): CustomElementConstructor | undefined;

/** `<mo-vital-wave>` — compact live-activity vital wave. Data is supplied by attributes or update().
 * No network or simulated readings. `animated` enables ornamental motion; `running` explicitly enables supported clocks.
 * Buttons emit usa:action / usa:change; clocks emit usa:tick and usa:complete. All resources stop on disconnect.
 */
interface UsaVitalWaveElement extends UsaActivityElement {
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}
declare function defineVitalWave(tag?: string): CustomElementConstructor | undefined;

/** `<mo-orbit-pass>` — compact live-activity orbit pass. Data is supplied by attributes or update().
 * No network or simulated readings. `animated` enables ornamental motion; `running` explicitly enables supported clocks.
 * Buttons emit usa:action / usa:change; clocks emit usa:tick and usa:complete. All resources stop on disconnect.
 */
interface UsaOrbitPassElement extends UsaActivityElement {
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}
declare function defineOrbitPass(tag?: string): CustomElementConstructor | undefined;

/** `<mo-meter-countdown>` — compact live-activity meter countdown. Data is supplied by attributes or update().
 * No network or simulated readings. `animated` enables ornamental motion; `running` explicitly enables supported clocks.
 * Buttons emit usa:action / usa:change; clocks emit usa:tick and usa:complete. All resources stop on disconnect.
 */
interface UsaMeterCountdownElement extends UsaActivityElement {
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}
declare function defineMeterCountdown(tag?: string): CustomElementConstructor | undefined;

/** `<mo-race-telemetry>` — compact live-activity race telemetry. Data is supplied by attributes or update().
 * No network or simulated readings. `animated` enables ornamental motion; `running` explicitly enables supported clocks.
 * Buttons emit usa:action / usa:change; clocks emit usa:tick and usa:complete. All resources stop on disconnect.
 */
interface UsaRaceTelemetryElement extends UsaActivityElement {
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}
declare function defineRaceTelemetry(tag?: string): CustomElementConstructor | undefined;

/** `<mo-workout-player>` — compact live-activity workout player. Data is supplied by attributes or update().
 * No network or simulated readings. `animated` enables ornamental motion; `running` explicitly enables supported clocks.
 * Buttons emit usa:action / usa:change; clocks emit usa:tick and usa:complete. All resources stop on disconnect.
 */
interface UsaWorkoutPlayerElement extends UsaActivityElement {
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}
declare function defineWorkoutPlayer(tag?: string): CustomElementConstructor | undefined;

/** `<mo-status-pill>` — compact live-activity status pill. Data is supplied by attributes or update().
 * No network or simulated readings. `animated` enables ornamental motion; `running` explicitly enables supported clocks.
 * Buttons emit usa:action / usa:change; clocks emit usa:tick and usa:complete. All resources stop on disconnect.
 */
interface UsaStatusPillElement extends UsaActivityElement {
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}
declare function defineStatusPill(tag?: string): CustomElementConstructor | undefined;

/** `<mo-ride-status>` — compact live-activity ride status. Data is supplied by attributes or update().
 * No network or simulated readings. `animated` enables ornamental motion; `running` explicitly enables supported clocks.
 * Buttons emit usa:action / usa:change; clocks emit usa:tick and usa:complete. All resources stop on disconnect.
 */
interface UsaRideStatusElement extends UsaActivityElement {
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}
declare function defineRideStatus(tag?: string): CustomElementConstructor | undefined;

/** `<mo-route-sparkline>` — compact live-activity route sparkline. Data is supplied by attributes or update().
 * No network or simulated readings. `animated` enables ornamental motion; `running` explicitly enables supported clocks.
 * Buttons emit usa:action / usa:change; clocks emit usa:tick and usa:complete. All resources stop on disconnect.
 */
interface UsaRouteSparklineElement extends UsaActivityElement {
    update(data: ActivityData): void;
    play(): void;
    pause(): void;
    reset(): void;
}
declare function defineRouteSparkline(tag?: string): CustomElementConstructor | undefined;

/** `<mo-activity-wall>` — drifting columns of live-activity cards. Supply direct children with data-column.
 * Pauses on hover, focus, hidden document and offscreen. `paused` is reflected. No duplicate interactive content.
 */
interface UsaActivityWallElement extends UsaElement {
    paused: boolean;
    play(): void;
    pause(): void;
}
declare function defineActivityWall(tag?: string): CustomElementConstructor | undefined;

/** `<mo-luminous-switch>` — a glass day/night switch with a sliding halo and particle sun/moon morph.
 * `checked` is reflected; optional `target` receives data-usa-surface=light/dark. No page theme is changed without target.
 * Native button keyboard semantics; `name`/`value` participate in forms, including reset. `usa:change` { checked, theme }.
 */
interface UsaLuminousSwitchElement extends UsaElement {
    checked: boolean;
    toggle(force?: boolean): void;
}
declare function defineLuminousSwitch(tag?: string): CustomElementConstructor | undefined;

/** `<mo-particle-icon icon="moon">` — 64 SVG particles morph between sun, moon, check, heart, play, pause, spark and power.
 * Set `icon` or call morph(name). A labelled image; `decorative` hides it from assistive technology. No idle animation.
 */
interface UsaParticleIconElement extends UsaElement {
    icon: string;
    morph(name: string): void;
}
declare function defineParticleIcon(tag?: string): CustomElementConstructor | undefined;

/** `<mo-particle-button label="Save" icon="spark" active-icon="check">` — glass action/toggle button with a particle burst.
 * `toggle` enables reflected `pressed`/aria-pressed; otherwise it is an ordinary action button. `usa:activate` { pressed }.
 */
interface UsaParticleButtonElement extends UsaElement {
    pressed: boolean;
    activate(): void;
}
declare function defineParticleButton(tag?: string): CustomElementConstructor | undefined;

/** `<mo-halo-segmented options="Studio,Gallery,Export" value="Studio">` — glowing glass radio choices with a spring pill.
 * `value` is reflected. Arrow keys (including RTL), Home/End and native Space activation. `usa:change` { value, index }.
 */
interface UsaHaloSegmentedElement extends UsaElement {
    value: string;
}
declare function defineHaloSegmented(tag?: string): CustomElementConstructor | undefined;

/** `<mo-halo-slider value="40" label="Brightness">` — native range input with a glass thumb and luminous fill.
 * Native touch, keyboard, step, form name and disabled semantics. Reflected numeric value. `usa:input` / `usa:change` { value }.
 */
interface UsaHaloSliderElement extends UsaElement {
    value: number;
}
declare function defineHaloSlider(tag?: string): CustomElementConstructor | undefined;

/** `<mo-orbit-progress value="65" max="100" label="Export">` — determinate luminous glass progress dial.
 * Reflected numeric value, bounded to 0..max. Accessible progressbar. No idle rotation or invented progress.
 */
interface UsaOrbitProgressElement extends UsaElement {
    value: number;
}
declare function defineOrbitProgress(tag?: string): CustomElementConstructor | undefined;

/**
 * Where an eye's pupil sits when the thing it looks at is (`dx`, `dy`) px away: in that direction, at most `reach` px
 * from the middle, getting there smoothly (a target 60 px away already pulls it more than halfway).
 */
declare function lookAt(dx: number, dy: number, reach?: number): {
    x: number;
    y: number;
};
/** How closed a blinking eyelid is `t` ms into a blink that lasts `dur` ms: 0 open, 1 shut at the middle, open again. */
declare function lidAt(t: number, dur?: number): number;
/** The wait before the next blink, `min`–`max` ms, for a random `roll` (0–1). */
declare const blinkGap: (roll: number, min?: number, max?: number) => number;
/**
 * The squash of a soft body pressed by `p` (−1–1; negative stretches it): it gets `max` × `p` shorter and wider, keeping
 * roughly the same area (the width grows with one over the square root of the height).
 */
declare function squash(p: number, max?: number): {
    sx: number;
    sy: number;
};
/** The lines of a `lines` attribute: split at `|` or new lines, trimmed, empty ones dropped. */
declare function parseLines(list: string | null | undefined): string[];
/**
 * The line to say after line `i` of `n`: the next one round, or with `random` any other line (picked by `roll`, 0–1),
 * never the same one twice in a row. −1 when there are no lines.
 */
declare function nextLine(i: number, n: number, random?: boolean, roll?: number): number;
/** How many of a line's `len` characters show `ms` after it starts typing at `cps` characters a second. */
declare function typedCount(ms: number, len: number, cps?: number): number;
type PeekEdge = 'top' | 'right' | 'bottom' | 'left';
declare const PEEK_EDGES: readonly PeekEdge[];
/** A `edge` attribute as an edge (top by default). */
declare const peekEdge: (v: string | null | undefined) => PeekEdge;
/**
 * The CSS transform of a buddy `size` px across that waits behind a card, just inside its `edge`, and rises `out` (0
 * tucked away, 1 out) of the way to show `show` (0–1) of itself past that edge, head first: upright over the top edge,
 * upside down under the bottom one and on its side past the left or right one.
 */
declare function peekTransform(edge: string, out: number, size: number, show?: number): string;
/**
 * Where bubble `i` drifts `t` ms in: a slow bob up and down with a sideways sway (`amp` px), each bubble out of step with
 * the others, and a gentle wobble of its skin (`sx`, `sy` about 1).
 */
declare function bubbleDrift(t: number, i: number, amp?: number): {
    x: number;
    y: number;
    sx: number;
    sy: number;
};
/**
 * A thing dropped from rest falling `h` px to a floor under gravity `g` (px/s²) and bouncing, losing `bounce` of its
 * speed each time: how far down it is `t` ms after it was let go (0 at the start, `h` on the floor) and whether it has
 * come to rest.
 */
declare function dropFall(t: number, h: number, g?: number, bounce?: number): {
    y: number;
    done: boolean;
};
type PeelCorner = 'tl' | 'tr' | 'bl' | 'br';
declare const PEEL_CORNERS: readonly PeelCorner[];
/** A `corner` attribute as a corner (bottom right by default). */
declare const peelCorner: (v: string | null | undefined) => PeelCorner;
/**
 * The shapes of a `w` × `h` card whose `corner` is folded back by `d` px along a 45° crease: `front` is what is left of
 * the face (a CSS `polygon()`), `flap` the folded-over triangle lying on it and `hole` the bared triangle where the back
 * shows. `d` is kept between 0 and the shorter side, so the crease never leaves the card.
 */
declare function peelShapes(corner: string, w: number, h: number, d: number): {
    front: string;
    flap: string;
    hole: string;
};
/**
 * How far a corner is peeled when it is dragged (`dx`, `dy`) px from where it was grabbed: the drag measured along the
 * card's diagonal, towards its middle (a 45° crease moves half as far as the corner).
 */
declare function peelDrag(corner: string, dx: number, dy: number): number;
/** One tossed tile: its middle (`x`, `y`) in px, its speed (px/s), its turn `a` (deg) and spin `va` (deg/s), and whether it is at rest. */
interface TossTile {
    x: number;
    y: number;
    vx: number;
    vy: number;
    a: number;
    va: number;
    rest: boolean;
}
/**
 * Tile `i` of `n`, `size` px across, thrown into a box `w` px wide: it starts above the box, spread across it, with a
 * little sideways speed and spin from `rnd` (a 0–1 generator, e.g. `seeded()`).
 */
declare function tossStart(i: number, n: number, w: number, size: number, rnd?: () => number): TossTile;
/**
 * One step of `dt` ms for a tossed tile in a box `w` × `h` px: gravity `g` pulls it down, the walls and the floor bounce
 * it back (losing half its speed and some spin), the floor's friction slows it, and it comes to rest lying on the floor
 * at whatever tilt it landed with (kept within ±18°).
 */
declare function tossStep(t: TossTile, dt: number, w: number, h: number, size: number, g?: number): TossTile;
/** Where tile `i` of `n` lies at rest when there is no motion (reduced motion): along the floor, each a little turned. */
declare function tossRest(i: number, n: number, w: number, h: number, size: number): TossTile;
/** How charged a jump is after the mochi has been held down `ms` ms: 0–1, filling fast at first and reaching 1 at `full` ms. */
declare function mochiCharge(ms: number, full?: number): number;
/** The height (px) of a jump with `power` (0–1): a hop of 14 px at least, up to `max`. */
declare const jumpHeight: (power: number, max?: number) => number;
/**
 * A mochi's jump `t` ms after take-off to a height of `H` px under gravity `g` (px/s²): how high it is (`y`, up is
 * positive), its stretch while it flies (taller and thinner the faster it goes), the squash and wobble when it lands, and
 * whether it has settled.
 */
declare function mochiHop(t: number, H: number, g?: number): {
    y: number;
    sx: number;
    sy: number;
    done: boolean;
};
/** The start delay (ms) of letter `i` of `n` in a stagger of `stagger` ms that runs from the `start`, the `end` or the `center` out. */
declare function letterDelay(i: number, n: number, stagger?: number, from?: string): number;
/** The CSS translate of a title's outline twin `p` (0 in register, 1 fully apart) of the way to `offset` px down and right. */
declare const twinShift: (p: number, offset?: number) => string;

/**
 * 17.24: the soft round buddy that talk-buddy, peek-buddy and mochi-jump draw: a body with two eyes and a small mouth,
 * all decorative (`aria-hidden`). `look(dx, dy)` turns the eyes towards a point that far away, `lid(v)` closes them
 * (0 open, 1 shut) and `mood('o')` rounds the mouth. Colours: `--usa-toy-color` (body) and `--usa-toy-eye`.
 */
interface ToyFace {
    el: HTMLSpanElement;
    look(dx: number, dy: number, reach?: number): void;
    lid(v: number): void;
    mood(m: '' | 'o'): void;
}
declare function toyFace(className?: string): ToyFace;

/**
 * Where an idle loop takes its rhythm from:
 * - `shared`: the page breath that `motionary/runtime/breath` runs (`use(breath)`), so every loop is in step with it;
 * - `era`: a page marked `<html data-mo-era="18">` without the runtime: the same 5.5 s breath on the same clock, so it
 *   lines up with the shared one the moment that starts;
 * - `own`: the 17 default: each widget keeps its own lap;
 * - `still`: reduced motion: nothing loops.
 */
type QuietBreath = 'shared' | 'era' | 'own' | 'still';
interface PageBreath {
    align(el: Element | null | undefined, multiple?: number): void;
    sample(): {
        value: number;
        depth: number;
    };
    readonly sync: boolean;
}
/** The page breath if `motionary/runtime/breath` runs one and lets components follow it (`sync` not false). */
declare function pageBreath(): PageBreath | null;
/** The rhythm for a widget: `pref` is its `breath` attribute (`auto` (default), `page` or `own`). */
declare function quietBreathMode(pref: unknown, reduced: boolean, era?: '17' | '18', shared?: boolean): QuietBreath;
/** The page's breath depth from `<html data-mo-breath>`: 1 awake, 0.5 resting, 0 asleep or still. */
declare const breathDepthOf: (state: unknown) => number;
/**
 * The breath at `nowMs` for a widget whose own lap is `lapMs`: `value` 0 (empty) → 1 (full) and `depth` 0–1.
 * `own` is a plain sine at the widget's lap; `era` and `shared` are the page breath (`shared` reads the live one).
 */
declare function quietBreathAt(mode: QuietBreath, nowMs: number, lapMs: number, pageState?: unknown): {
    value: number;
    depth: number;
};
interface QuietHost {
    readonly reduced: boolean;
    str(name: string, fallback?: string): string;
    onCleanup(fn: () => void): void;
}
/**
 * Links a widget's loop element to its rhythm: sets `--mo-breath-period` and `--mo-breath-delay` on `el` (a CSS loop
 * reads `animation: x var(--mo-breath-period) var(--mo-breath-delay) infinite`) and `data-breath` on it. Watches
 * `<html data-mo-era>` and `<html data-mo-breath>`, so a page switched to 18 (or back), or a page breath that starts
 * later, moves the loop with it. Returns the current mode and a
 * sampler for script loops.
 */
declare function linkQuietBreath(host: QuietHost, el: HTMLElement, lapMs: number, multiple?: number): {
    mode: () => QuietBreath;
    sample: () => {
        value: number;
        depth: number;
    };
};
/** A small seeded random source (mulberry32): the same seed gives the same numbers, 0 ≤ n < 1. */
declare function quietSeeded(seed: number): () => number;
/** Wax left (0–1) after burning `ms` from `height`, when a whole candle burns in `burnMinutes`. */
declare const waxAfter: (height: number, ms: number, burnMinutes: number) => number;
/** How far a flame leans (degrees, −24…24) from a draft moving at `vx` px/ms: away from the air's direction. */
declare const flameLean: (vx: number) => number;
interface LavaBlob {
    /** Across the glass (0–1), down the glass (0 top, 1 bottom), size (fraction of the glass width), heat (0–1). */
    x: number;
    y: number;
    r: number;
    heat: number;
    vy: number;
}
/** `count` blobs (1–8) pooled cold at the bottom, sized and placed by `seed`. */
declare function lavaInit(count: number, seed?: number): LavaBlob[];
/**
 * One step of `dtMs` for the blobs (a new array). The lamp heats the bottom (`power` 0–1, 0 = off) and the top cools;
 * warm wax is lighter and rises, cool wax sinks, water drag keeps it slow. Big blobs warm and cool more slowly.
 */
declare function lavaStep(blobs: LavaBlob[], dtMs: number, power: number): LavaBlob[];
type GuidePhase = 'in' | 'hold' | 'out' | 'rest' | 'done';
/**
 * A pattern as `[in, hold, out, rest]` seconds: a name (`box` 4-4-4-4, `478` 4-7-8, `calm` 5.5-5.5, `sigh` 3-1-6) or up
 * to four numbers. Breathing in and out take 1–20 s, holds 0–20 s; anything else gives `box`.
 */
declare function parseBreathPattern(text: unknown): number[];
/**
 * Where a guided breath is `ms` after it started: the round (from 1), the phase, whole seconds left in it, how far
 * through it (0–1) and the size of the circle (0 empty → 1 full; a soft sine on the way in and out).
 */
declare function guideAt(ms: number, pattern: number[], rounds?: number): {
    round: number;
    phase: GuidePhase;
    left: number;
    progress: number;
    size: number;
};
/** The height of a heartbeat trace at `phase` (0–1 through one beat): P wave, the QRS spike and the T wave. */
declare function ecgAt(phase: number): number;
/** ms between beats at `bpm` (20–250). */
declare const beatMs$1: (bpm: number) => number;
/** `'low'`, `'high'` or `null` for a rate against its alarm limits. */
declare const heartAlarm: (bpm: number, low?: number, high?: number) => "low" | "high" | null;
/**
 * Soil moisture (0–1) after `ms`: a full pot dries in `dryHours` (sped up `speed` times), and soil wetter than 1 (a pot
 * that was overwatered) drains back to 1 four times as fast.
 */
declare function soilAfter(moisture: number, ms: number, dryHours?: number, speed?: number): number;
/** A word for the soil: dry, thirsty, moist, wet or soggy. */
declare const soilWord: (m: number) => "dry" | "thirsty" | "moist" | "wet" | "soggy";
/** How far the leaves hang (0 upright → 1 limp): they start to droop below 0.35 and go limp when dry. */
declare const leafDroop: (m: number) => number;
/** Tube notes as `{ name, freq }` (a pentatonic C major by default), 3–8 tubes. */
declare function parseChimes(text: unknown): {
    name: string;
    freq: number;
}[];
/** One step of a swinging tube: a damped pendulum (`angle` in degrees, `vel` in degrees/s) pushed by `push` deg/s². */
declare function chimeStep(s: {
    angle: number;
    vel: number;
}, dtMs: number, push?: number): {
    angle: number;
    vel: number;
};
/** The tubes a stroke from `x0` to `x1` crossed (their centres `xs`), in the order it met them. */
declare function crossedTubes(x0: number, x1: number, xs: number[]): number[];
interface LightChar {
    /** The kind: F fixed, Fl flashing, LFl long-flashing, Oc occulting, Iso isophase, Q quick, VQ very quick. */
    kind: 'F' | 'Fl' | 'LFl' | 'Oc' | 'Iso' | 'Q' | 'VQ';
    /** Flashes (or eclipses) in a group. */
    group: number;
    /** Colour letters, e.g. `W` or `WR`. */
    color: string;
    /** ms for one full period. */
    period: number;
    /** Light and dark in turn, starting with light, ms; they add up to `period`. */
    steps: number[];
    /** The code, tidied: `Fl(2) W 10s`. */
    code: string;
}
/**
 * A light's characteristic from a chart code like `Fl(2) W 10s`, `Oc 6s`, `Iso G 4s`, `LFl 10s`, `Q R` or `F`
 * (kinds F, Fl, LFl, Oc, Iso, Q, VQ; a group of 1–6; colours W R G Y; a period of 1–60 s). Anything else is `Fl W 5s`.
 */
declare function parseLight(text: unknown): LightChar;
/** Whether the light shows at `ms` into its cycle. */
declare function lightOn(ms: number, light: LightChar): boolean;
/** The characteristic in words: `Group flashing (2), white, every 10 seconds`. */
declare function lightWords(light: LightChar): string;
interface TeaKind {
    name: string;
    /** Water temperature (°C) and steeping time (s) for it, and the colour of a full steep. */
    temp: number;
    steep: number;
    color: string;
}
/** The teas a cup knows: water temperature and steeping time from common brewing guides. */
declare const TEAS: Record<string, TeaKind>;
/** The temperature of a cup `minutes` after it was `t0` °C in a `room` °C room (Newton's cooling, `k` per minute). */
declare const teaTemp: (t0: number, room: number, minutes: number, k?: number) => number;
/** How much steam (0–1) a cup at `temp` °C gives off: none below 45 °C, full at 85 °C. */
declare const steamLevel: (temp: number) => number;
/** How far a cup has steeped (0 clear → 1 full colour) `s` seconds into a `steep`-second brew; about 0.95 at time. */
declare const steepShade: (s: number, steep: number) => number;
/** A word for drinking it: `scalding` (above 70 °C), `hot`, `just right` (50–60 °C), `warm` or `cold` (below 35 °C). */
declare const sipWord: (temp: number) => "scalding" | "hot" | "just right" | "warm" | "cold";
/** ms into the day for `HH:MM[:SS]`, or null. */
declare const parseClockTime: (text: unknown) => number | null;
/** Hand angles in degrees from 12 o'clock for a time of day. */
declare function clockAngles(h: number, m: number, s: number): {
    hour: number;
    minute: number;
    second: number;
};
/** How many times a clock strikes at h:m: the hour on the hour, once at half past, otherwise not at all. */
declare const strikeCount: (h: number, m: number) => number;
/** The pendulum's angle (degrees) `ms` into a run: one swing a second, `amp` degrees each side. */
declare const pendulumAngle$1: (ms: number, amp?: number) => number;
interface Fish {
    /** Position in the tank (0–1 each way), velocity per second, and the wander heading in radians. */
    x: number;
    y: number;
    vx: number;
    vy: number;
    wander: number;
}
/**
 * One step of `dtMs` for a fish (a new object): it wanders, steers to `food` when there is some, darts from `scare`
 * within a third of the tank, keeps off the glass and holds a cruising speed. `rnd` gives the wander.
 */
declare function fishStep(f: Fish, dtMs: number, rnd: () => number, food?: {
    x: number;
    y: number;
} | null, scare?: {
    x: number;
    y: number;
} | null): Fish;
/** Days in a synodic month (new moon to new moon). */
declare const SYNODIC = 29.530588853;
/** The moon's age in days (0 new → ~14.8 full → ~29.5) at a time (ms or a Date). */
declare const moonAge: (t: number | Date) => number;
/** How much of the disc is lit (0–1) at an age in days. */
declare const moonLit: (age: number) => number;
/** The phase's name at an age in days (eight phases, each centred on its moment). */
declare const moonPhaseName: (age: number) => string;
/** The next new moon (`fraction` 0), first quarter (0.25), full moon (0.5) or last quarter (0.75) after `t`, in ms. */
declare function nextMoon(t: number | Date, fraction: number): number;
/**
 * The lit part of a moon of radius `r` centred on 0,0 as an SVG path: the bright limb (right while waxing, left while
 * waning) and back along the terminator, an ellipse whose width follows the phase.
 */
declare function moonShadePath(age: number, r?: number): string;
/** Spin (degrees/s) after `dtMs` of air drag (`friction` per second); a slow spin stops. */
declare function spinDecay(vel: number, dtMs: number, friction?: number): number;
/** Turns a minute for a spin in degrees per second. */
declare const rpmOf: (degPerSec: number) => number;
/** Angular speed (degrees/s) of a drag from its last samples (`a` degrees, `t` ms); only the last 100 ms count. */
declare function flickSpeed(samples: {
    a: number;
    t: number;
}[]): number;
/** The angle (degrees, 0 = up, clockwise) of a point from a centre. */
declare const angleFrom: (cx: number, cy: number, x: number, y: number) => number;

type Demo = {
    el: HTMLElement;
    start?: () => void;
    destroy: () => void;
};

/**
 * Every demo of Liquid Glass UI's documentation (liquidglass.onemorethink.dev/docs), by the name of its file
 * there without the `glass-` prefix. The demos are the originals (MIT, github.com/bilalgursen/liquid-glass),
 * rebuilt with this kit's plain-DOM ports: the same classes, copy and behaviour.
 */
declare const GLASS_DEMOS: Record<string, () => Demo>;
type GlassDemo = Demo;
/**
 * Puts one demo of Liquid Glass UI's documentation in `host`, exactly as the docs show it (`menu-sides`; the names are
 * the keys of GLASS_DEMOS). It adds no box of its own: put it where the demo should stand (the docs centre it on a
 * light stage). Returns what takes it away again, or null for a name that is not a demo.
 */
declare function mountGlassDemo(host: Element, name: string): (() => void) | null;

interface GlassOpts {
    /** Displacement in px at the rim (default 18). */
    strength?: number;
    /** Width of the bent rim in px (default: 40 % of the short side, 6–36). */
    bezel?: number;
    /** Colour split at the rim, 0–0.4 (default 0.08). */
    dispersion?: number;
    /** Corner radius in px; default: the element's computed radius. */
    radius?: number;
}
interface GlassHandle {
    readonly refracts: boolean;
    /** Re-read the size and radius now. */
    refresh(): void;
    set(opts: GlassOpts): void;
    dispose(): void;
}
/**
 * Make `el` refracting glass. Its CSS (class `usa-lg-glass`) gives the frost, tint and rim; this adds the bend. The
 * filter follows the element's layout size (transforms do not rebuild it, so a spring that scales the glass is free).
 */
declare function glassify(el: HTMLElement, opts?: GlassOpts): GlassHandle;
type Tempo = 'default' | 'quick';
/** The page-wide tempo of glass openings (a component's own `tempo` wins). */
declare function setGlassTempo(t: Tempo): void;
type PopMode = 'neck' | 'pour' | 'center' | 'edge';
interface PopOpts {
    trigger: HTMLElement;
    panel: HTMLElement;
    /** Where the motion starts from (default: the trigger). */
    anchor?: () => HTMLElement;
    mode: PopMode;
    side?: Side;
    align?: Align;
    gap?: number;
    tempo?: () => Tempo;
    matchWidth?: boolean;
    /** Close on an outside press / focus leaving (default true). */
    light?: boolean;
    /** Other elements that count as inside (a submenu). */
    inside?: () => Element[];
    onOpen?: () => void;
    onClose?: (reason: string) => void;
    /** Called while closing finishes (the panel is hidden). */
    onHidden?: () => void;
    durations?: [number, number];
}
interface Pop {
    readonly isOpen: boolean;
    open(): void;
    close(reason?: string, focusBack?: boolean): void;
    toggle(): void;
    place(): void;
    dispose(): void;
}
/**
 * A panel that grows out of its control. The panel is shown in the top layer where the browser has one (popover API),
 * else fixed; it is placed beside the control (flipping when there is no room) or over it (`center`).
 */
declare function createPop(o: PopOpts): Pop;
/** Stroke icons on a 24 grid (Motionary's own drawings). */
declare const GLASS_ICONS: Record<string, string>;

/**
 * 18.0 line loops: 42 small looping line icons for `<mo-line-loop>` (and the stage glyphs of `<mo-agent-run>`), rebuilt
 * from "Loading states — 42 loops" shared by 观默 (@guanmo_ai) on X. Thin strokes in the ink colour, one accent dot each.
 * Every icon is drawn on a 48 × 48 view box from a few primitives; the motion is plain CSS (`line-loop-18.css`) on parts
 * marked `data-a`, so a page can hold dozens of them for free. Periods are divisions of the 18 page breath (5.5 s), and a
 * shared negative delay puts every loop on the same clock, so a wall of them moves together. Original drawings.
 */
/** Loop names, in the order of the original wall. */
declare const LINE_LOOPS: readonly ["brewing", "orbiting", "connecting", "rocking", "waiting", "rotating", "twisting", "typing", "trailing", "charging", "splicing", "waxing", "rising", "turning", "syncing", "swinging", "ticking", "circling", "boosting", "beaming", "shining", "downloading", "bonding", "playing", "bouncing", "flying", "pulsing", "unlocking", "listening", "reading", "spinning", "rippling", "searching", "focusing", "hovering", "balancing", "breathing", "blooming", "raining", "sending", "scanning", "sailing"];
type LineLoopName = (typeof LINE_LOOPS)[number];
/** The name, normalised: lower case, a known loop or `fallback`. */
declare function lineLoopName(v: unknown, fallback?: LineLoopName): LineLoopName;
/** The caption for a loop name. */
declare function lineLoopCaption(name: LineLoopName): string;
/** The SVG markup of a loop (no outer `<svg>`). */
declare function lineLoopMarkup(name: LineLoopName): string;
/** The whole `<svg>` for a loop, sized by CSS. */
declare function lineLoopSvg(name: LineLoopName): string;
/** The page breath (ms) every loop period divides. */
declare const LOOP_BREATH = 5500;
/** Base loop period: half a breath. `speed` 2 halves it again, 0.5 doubles it. */
declare function loopPeriod(speed: unknown): number;
/** A negative delay (ms) that puts a loop on the shared page clock at `nowMs`. */
declare function loopDelay(nowMs: number, period?: number): number;

/**
 * 18.0 light loaders: 36 small wireframe solids for `<mo-light-loader>`, rebuilt from "36 loaders, one roaming light"
 * shared by 观默 (@guanmo_ai) on X. Each shape is a list of 3D polylines in a unit box; the element turns it, projects it
 * with a little perspective and lights every segment by how close it passes to a light that drifts round the shape.
 * Pure maths, no DOM, so the shapes can be tested and reused. Original geometry.
 */
type Vec3 = [number, number, number];
type Wire = Vec3[];
/** Shape names, in the order of the original grid. */
declare const LIGHT_LOADERS: readonly ["cube", "tetra", "octa", "icosa", "sphere", "torus", "cylinder", "cone", "helix", "double-helix", "knot", "spring", "prism", "pyramid", "diamond", "ring", "gyroscope", "atom", "wave-grid", "ripple", "tube", "star", "capsule", "hourglass", "spiral", "lissajous", "nested-cubes", "tesseract", "crystal", "globe", "saturn", "vortex", "cage", "columns", "mobius", "bloom"];
type LightLoaderName = (typeof LIGHT_LOADERS)[number];
declare function lightLoaderName(v: unknown, fallback?: LightLoaderName): LightLoaderName;
/** A caption: `Double helix`, `Wave grid`… */
declare function lightLoaderCaption(name: LightLoaderName): string;
/** The wireframe for a shape: polylines of [x, y, z] in about −1…1. */
declare function lightLoaderWires(name: LightLoaderName): Wire[];
/** Turn a point by `ay` round y and `ax` round x. */
declare function turn3(p: Vec3, ax: number, ay: number): Vec3;
/** Perspective: `[sx, sy, depth]` in −1…1 screen units; depth is 0 at the back, 1 at the front. */
declare function project(p: Vec3, dist?: number): [number, number, number];
/** Where the roaming light is at phase `t` (0…1): it circles the shape and bobs up and down. */
declare function lightAt(t: number): Vec3;
/** How brightly the light catches a point (0…1): a soft falloff with distance. */
declare function glowFor(p: Vec3, light: Vec3): number;
/** Light tints: base stroke, hot colour (`r,g,b`). */
declare const LIGHT_TINTS: Readonly<Record<string, readonly [string, string]>>;
declare function lightTint(v: unknown): readonly [string, string];

/**
 * 18.0 pixel status: 12 agent states for `<mo-pixel-status>`, rebuilt from "pixel agent status" shared by 观默
 * (@guanmo_ai) on X: a 7 × 7 pixel glyph that animates beside a shimmering word. Each state is a base bitmap and a
 * small rule that lights pixels frame by frame. Pure functions, no DOM. Original glyphs.
 */
declare const PIXEL_STATES: readonly ["thinking", "searching", "reading", "writing", "coding", "planning", "browsing", "analyzing", "generating", "reviewing", "testing", "done"];
type PixelState = (typeof PIXEL_STATES)[number];
declare function pixelState(v: unknown, fallback?: PixelState): PixelState;
/** The default word for a state: `Thinking`, `Done`. */
declare function pixelWord(s: PixelState): string;
/**
 * The 49 pixel levels (0…1) of `state` at frame `f` (frames tick 10 times a second). Row-major, top left first.
 */
declare function pixelFrame(state: PixelState, f: number): number[];

/**
 * 18.0 agent kit: the timing maths shared by `<mo-agent-run>`, `<mo-dot-matrix-gen>` and `<mo-agent-desk>`, rebuilt
 * from agent and generation clips shared by 观默 (@guanmo_ai) on X. Stages are `Name:seconds[:loop]` parts joined by
 * `|`; a run walks through them on a clock. Pure functions, no DOM.
 */

interface AgentStage {
    name: string;
    seconds: number;
    loop: LineLoopName;
}
/** A loop icon that fits a stage word (`Searching` → `searching`). */
declare function stageLoop(name: string): LineLoopName;
declare const DEFAULT_STAGES = "Understanding:0.8|Searching:1.6|Reading:1.4|Planning:1.1|Drafting:1.5|Checking:0.8|Polishing:0.6";
/** Parse `Name:seconds[:loop]|…` (at most 12 stages; seconds 0.1–30, default 1). */
declare function parseStages(v: unknown, fallback?: string): AgentStage[];
/** Total run time in seconds, rounded to tenths. */
declare function totalSeconds(stages: readonly AgentStage[]): number;
/** Where a run is after `elapsed` seconds: the stage index (stages.length when done) and the fraction of that stage. */
declare function stageAt(stages: readonly AgentStage[], elapsed: number): {
    index: number;
    within: number;
};
/** `1.6s`, `12s`. */
declare function formatSeconds(s: number): string;
declare const GEN_STAGES = "Imagining:2|Sketching:2.5|Denoising:3|Refining:2.5|Upscaling:2";
/** A tiny seeded random (mulberry32). */
declare function seeded$3(seed: number): () => number;
/** 8 × 8 target pictures the matrix resolves into. */
declare const MATRIX_SCENES: Readonly<Record<string, string>>;
declare function matrixScene(v: unknown): string;
/**
 * The 64 LED levels (0…1) of a generation at progress `p` (0…1): noise that slowly settles into `scene`. Early frames
 * flicker at random, the middle drifts toward the picture, the end is the picture with a soft glow sweep.
 */
declare function matrixFrame(scene: string, p: number, frame: number): number[];

/**
 * 18.0 moment tiles: 72 small interactive icons for `<mo-moment-tile>`, rebuilt from the two "36 interactions" walls
 * shared by 观默 (@guanmo_ai) on X: a light set (thin black lines, Arc Pair to Hex Trace) and a dark set with a soft glow
 * (Orbit Pair to Square Trace). Every tile is drawn on a canvas in a 24-unit box from a state: the clock `t` (seconds),
 * `on` (0…1, eased toward the toggled state), `hit` (1 right after a press, falling to 0) and a counter `n`. Three kinds:
 * `loop` tiles move all the time and a press gives them a kick, `toggle` tiles flip between two looks, `press` tiles
 * play a one-shot. Original drawings.
 */
interface MomentState {
    t: number;
    on: number;
    hit: number;
    n: number;
    ink: string;
    accent: string;
    dim: string;
}
type MomentKind = 'loop' | 'toggle' | 'press';
/** Every tile name: the 36 of the light wall, then the 36 of the dark wall. */
declare const MOMENT_TILES: readonly string[];
declare const MOMENT_LIGHT: readonly string[];
declare const MOMENT_DARK: readonly string[];
declare function momentName(v: unknown, fallback?: string): string;
/** `{ set, kind, label, states, n }` for a tile (no drawing). */
declare function momentInfo(name: string): {
    set: 'light' | 'dark';
    kind: MomentKind;
    label: string;
    states: number;
    n: number;
};
/** Draw a tile into a context already scaled to a 24-unit box. */
declare function drawMoment(c: CanvasRenderingContext2D, name: string, s: MomentState): void;

/**
 * `<mo-celebrate>`: pure helpers for the intensity row, the level words and the confetti physics. Nothing here touches
 * the DOM, so the maths is testable on its own. Original implementation after a celebrate-intensity control shared on X
 * (see docs/celebrate.md); no outside code, art or wording.
 */
/** The confetti shapes: paper strips, squares, dots and curly ribbons. */
type PieceShape = 'strip' | 'square' | 'dot' | 'curl';
/** One piece in flight. Positions in CSS px, speeds in px/s, angles in radians. */
interface Piece {
    x: number;
    y: number;
    vx: number;
    vy: number;
    rot: number;
    spin: number;
    /** phase of the paper flip (the piece reads as turning over in the air) */
    flip: number;
    flipSpeed: number;
    /** phase and size of the side-to-side flutter */
    sway: number;
    swayAmp: number;
    size: number;
    shape: PieceShape;
    color: string;
    age: number;
    life: number;
    /** under reduced motion a piece only shows and fades where it is */
    still?: boolean;
}
/** The default palette: blue, orange, teal, pink, violet, green, yellow and cobalt, as in a paper party popper. */
declare const CONFETTI_COLORS: string[];
declare const DEFAULT_LEVELS: string[];
/** A small seeded random generator (mulberry32), so a row of dots looks the same on every render. */
declare function seeded$2(seed: number): () => number;
/** The level words from an attribute: `|`-separated, blanks dropped; the defaults when nothing is left. */
declare function parseLevels(text: string | null | undefined): string[];
/** Colours from an attribute (space- or comma-separated); the default palette when none is given. */
declare function parseColors(text: string | null | undefined): string[];
/** The number of steps on the row, 5–30 (20 by default). */
declare function clampSteps(n: number): number;
/** A value on the row, 1–steps. */
declare function clampValue(n: number, steps: number): number;
/** The word for a value: the row is cut into as many equal bands as there are words, the last word only at the top. */
declare function levelFor(value: number, steps: number, levels: string[]): string;
/** How a dot on the row looks once it is filled: the same shape, colour and tilt every time for that index. */
declare function dotLook(index: number, colors: string[]): {
    shape: PieceShape;
    color: string;
    tilt: number;
};
/**
 * What one press throws for a value: `burst` pieces from the button, `rain` pieces across the top of the screen (only
 * near the top of the row, so the last steps fill the screen), and the burst's speed and spread.
 */
declare function burstPlan(value: number, steps: number): {
    burst: number;
    rain: number;
    speed: number;
    spread: number;
};
/** A new piece thrown up from (x, y): spread in degrees around straight up, speed in px/s. */
declare function launchPiece(rand: () => number, x: number, y: number, speed: number, spread: number, colors: string[]): Piece;
/** A new piece falling in from above the top edge, somewhere across `width`. */
declare function rainPiece(rand: () => number, width: number, colors: string[]): Piece;
/**
 * Move a piece on by `dt` seconds: gravity, air drag that is strong on the way up and lets paper settle at a slow fall,
 * a flutter from side to side and the spin. Returns the same object.
 */
declare function stepPiece(p: Piece, dt: number): Piece;
/** Opacity over a piece's life: full, then a fade over its last 0.6 s. */
declare function pieceAlpha(p: Piece): number;
/** Whether a piece is gone: past its life, or below the bottom edge. */
declare function pieceDone(p: Piece, height: number): boolean;

/**
 * 17.31 helpers shared by the workbench widgets (piano-keys, abacus, combination-lock, balance-scale, gear-train,
 * dip-switch, sliding-puzzle, protractor, zipper, bookshelf, chess-clock, spirit-level). Pure functions with no DOM
 * access, so they are easy to test. Original Motionary designs after tools and instruments on a workbench; nothing is
 * taken from another library or site. Docs: docs/workbench-17-31.md, demo showcase/workbench.html.
 */
/** The name of a MIDI note number, with its octave (`60` → `C4`, `61` → `C#4`). */
declare const noteName: (midi: number) => string;
/** A note name (`C4`, `F#3`, `Bb2`, `c5`) as a MIDI number; `fallback` when it isn't one. */
declare function parseNote(name: unknown, fallback?: number): number;
/** The frequency of a MIDI note in Hz, A4 = 440 (two decimals). */
declare const noteFreq: (midi: number) => number;
/** Whether a MIDI note is a black key. */
declare const isBlack: (midi: number) => boolean;
/** The keys of a keyboard from `from` for `count` semitones: each with its MIDI note, colour and place along the row
 *  in white-key widths (a black key sits across the line between two white keys). Starts on a white key. */
declare function keyLayout(from: number, count: number): {
    midi: number;
    black: boolean;
    x: number;
}[];
/** The computer keys that play a keyboard, two rows like a piano: A = the first white key, W the black key after it… */
declare const KEY_ROW = "awsedftgyhujkolp;";
/** The beads of one rod for a digit: the heaven bead (worth five) down or up, and how many earth beads are pushed up. */
declare const rodBeads: (digit: number) => {
    five: boolean;
    ones: number;
};
/** The digit after touching a bead: `heaven` flips the five; earth bead `k` (0 = nearest the bar) moves the beads so the
 *  touched one ends on the other side, the way a finger pushes a run of beads at once. */
declare function beadTouch(digit: number, bead: 'heaven' | number): number;
/** The digits of `value` on `rods` rods, most significant first (the value is clipped to what fits). */
declare function abacusDigits(value: number, rods: number): number[];
/** The value of rod digits, most significant first. */
declare const abacusValue: (digits: readonly number[]) => number;
/** A wheel's digit after `steps` clicks (wraps 0–9). */
declare const wheelStep: (digit: number, steps: number) => number;
/** A drag of `dy` px on a wheel whose cells are `cell` px tall: whole clicks (dragging up turns it on) and what is left. */
declare function wheelDrag(dy: number, cell: number): {
    steps: number;
    rest: number;
};
/** Whether the wheels show `code` (only digits count; an empty code never opens). */
declare const lockMatch: (digits: readonly number[], code: unknown) => boolean;
/** Weights from `"1|2|5|5 g"` style text: the numbers, positive, at most 12. */
declare const parseWeights: (text: unknown) => number[];
/** The beam's tilt in degrees (positive: the right pan is lower), easing toward `max` as the difference grows. */
declare const beamTilt: (left: number, right: number, max?: number) => number;
/** Sums of the weights on each pan; `where[i]` is 0 tray, 1 left, 2 right. */
declare function panSums(weights: readonly number[], where: readonly number[]): {
    left: number;
    right: number;
};
/** Tooth counts from `"24 12 36"`: 6–96 teeth each, two to five gears. */
declare const parseTeeth: (text: unknown) => number[];
/** How fast each gear of a simple train turns for one turn of the first: neighbours turn the other way, and the speed
 *  goes by the ratio of teeth (the idler in the middle changes direction, not speed). */
declare const gearRatios: (teeth: readonly number[]) => number[];
/** Pitch radius of a gear with `teeth` teeth, for a tooth pitch of `module` px. */
declare const gearRadius: (teeth: number, module?: number) => number;
/** An SVG path for a gear centred on 0, 0: trapezoid teeth on a pitch circle of `r`, with a round hole. */
declare function gearPath(teeth: number, r: number): string;
/** The angle (degrees) to start gear `i` at so its teeth fall between its neighbour's: every second gear is turned
 *  half a tooth. */
declare const gearPhase: (teeth: number, i: number) => number;
/** The bits of `value` on `n` switches, switch 1 (the lowest bit) first. */
declare const bitsOf: (value: number, n: number) => boolean[];
/** The value of switch bits, switch 1 the lowest. */
declare const valueOfBits: (bits: readonly boolean[]) => number;
/** A value written out in binary (grouped by four), hexadecimal and decimal. */
declare const bitText: (value: number, n: number) => {
    bin: string;
    hex: string;
    dec: string;
};
/** A solved board of size `n`: 1, 2, … with the gap (0) last. */
declare const solvedBoard: (n: number) => number[];
declare const isSolved: (board: readonly number[]) => boolean;
/** Whether the tile at `i` can slide into the gap (they share a side). */
declare function canSlide(board: readonly number[], i: number): boolean;
/** The board after sliding the tile at `i` into the gap (the same board when it can't). */
declare function slide(board: readonly number[], i: number): number[];
/** The tile that moves when an arrow key is pressed: the arrow pushes a tile into the gap from the other side. */
declare function arrowTile(board: readonly number[], key: string): number;
/** A shuffled board reached by `moves` random slides from the solved one, so it can always be solved; never solved
 *  itself and never sliding a tile straight back. `rnd` returns 0–1. */
declare function shuffleBoard(n: number, moves: number, rnd?: () => number): number[];
/** A small seeded random source (mulberry32): the same seed gives the same numbers, 0–1. */
declare function seeded$1(seed: number): () => number;
/** How many tiles are already in their place (the gap doesn't count). */
declare const tilesHome: (board: readonly number[]) => number;
/** The angle (0–180°) of a point at `dx`, `dy` from the centre of a protractor, measured anticlockwise from the right
 *  (screen y grows down; points below the base line clamp to the nearer end). */
declare function protractorAngle(dx: number, dy: number): number;
/** Snaps an angle to `step` degrees inside 0–180. */
declare const snapAngle: (a: number, step?: number) => number;
/** What kind of angle it is. */
declare const angleKind: (a: number) => "zero" | "acute" | "right" | "obtuse" | "straight";
/** How far apart (0–1) the two teeth of pair `i` of `count` stand when the slider is at `progress` (0 closed, 1 open):
 *  pairs above the slider are open, and the few just above it part along a V. */
declare function zipperGap(progress: number, i: number, count: number, spread?: number): number;
/** Where the slider settles when let go: past `commit` it runs to the end, otherwise back to closed. */
declare const zipperSettle: (progress: number, commit?: number) => number;
/** A stable small hash of a string (FNV-1a), so a title always gets the same spine. */
declare const hashText: (s: string) => number;
/** How a book looks on the shelf: height (0.72–1 of the shelf), thickness (px), hue (0–359) and a band on the spine. */
declare function spineLook(title: string): {
    height: number;
    width: number;
    hue: number;
    band: boolean;
};
/** How far a book leans (degrees) when the one at `open` is pulled out: its neighbours tip into the gap. */
declare const spineLean: (i: number, open: number) => number;
/** The time on a chess clock face: m:ss, h:mm:ss over an hour, and tenths under ten seconds. */
declare function clockFace(ms: number): string;
/** Parses `"5+3"` (minutes plus seconds added per move) or `"90s"`: the base time and the increment in ms. */
declare function parseControl(text: unknown): {
    base: number;
    inc: number;
};
/** Where the bubble sits along the vial (−1…1) for a tilt of `angle` degrees: it runs to the high end, all the way at
 *  `range` degrees. */
declare const bubbleAt: (angle: number, range?: number) => number;
/** Whether a tilt counts as level. */
declare const isLevel: (angle: number, tolerance?: number) => boolean;
/** The tilt from a device's orientation: `beta` and `gamma` from `deviceorientation`, with the screen turned `turn`°.
 *  A level lying along the screen's long edge reads `gamma` in portrait and `beta` in landscape. */
declare function deviceTilt(beta: number, gamma: number, turn?: number): number;

/**
 * 17.26 helpers shared by the retro gadgets (rotary-dial, cassette-tape, polaroid-print, radio-tuner, nixie-tube,
 * metronome, label-maker, tape-measure). Pure functions with no DOM access, so they are easy to test. Original Motionary
 * designs after old household gadgets; nothing is taken from another library or site. Docs: docs/retro-gadgets-17-26.md,
 * demo showcase/retro-gadgets.html.
 */
/** The digits round a rotary dial, in the order of its holes: 1 next to the finger stop, 0 farthest from it. */
declare const DIAL_DIGITS: readonly number[];
/** Where the finger stop sits, in degrees clockwise from 3 o'clock (screen angles: y grows down). */
declare const DIAL_STOP = 60;
/** How far the hole of the 1 is from the stop; each next hole is 30° farther round. */
declare const DIAL_GAP = 35;
/** The screen angle (degrees, −180…180) of the hole for `digit` while the dial is at rest. */
declare function dialHole(digit: number): number;
/** How far (degrees, clockwise) the dial must turn to bring the hole of `digit` to the finger stop. */
declare const dialTravel: (digit: number) => number;
/** The digit whose hole is nearest a pointer at screen angle `angle` (degrees), within `reach`°; −1 when none is. */
declare function dialPick(angle: number, reach?: number): number;
/**
 * The dial's new turn (degrees, clockwise) when a pointer that grabbed the hole of `digit` moved from screen angle
 * `from` to `to`, starting from `prev`: the small step between the two angles is added, so it unwraps past ±180°,
 * and the dial never turns back past rest or on past the finger stop.
 */
declare function dialTurn(prev: number, from: number, to: number, digit: number): number;
/** A rotary dial runs back to rest at a steady speed, `speed`° per ms; how far it still is turned `t` ms in. */
declare function dialReturn(t: number, from: number, speed?: number): {
    turn: number;
    done: boolean;
};
/**
 * The pulses a dial has sent while it ran back from the stop for `digit` to `turn`°: one per 30° of the way, so a 1
 * sends one, a 9 nine and a 0 ten (the line counts them to know the number).
 */
declare function dialPulses(digit: number, turn: number): number;
/** Groups a dialled number for reading: `0612345678` → `061 234 5678`; up to 3 digits stay as they are. */
declare function dialGroups(value: string): string;
/**
 * The radius of a reel holding `share` (0–1) of the tape, from a bare `hub` to a `full` reel. The tape's area grows
 * with the share, so the radius grows with its square root.
 */
declare function reelRadius(share: number, hub?: number, full?: number): number;
/** How far (degrees) a reel of radius `r` px turns in `dt` ms while the tape runs past at `speed` px per second. */
declare const reelSpin: (dt: number, r: number, speed?: number) => number;
/** `m:ss` for a time in seconds (whole seconds, rounded down). */
declare function tapeClock(sec: number): string;
/**
 * How far an instant print has come out of the camera `t` ms after the shutter (0 inside, 1 all the way out): a motor
 * pushes it in small steps, so it moves in a slightly juddering line, and it takes `dur` ms.
 */
declare function ejectAt(t: number, dur?: number): number;
/**
 * How a print looks `p` (0–1) of the way through developing: at first a flat grey-green fog hides it, then the picture
 * comes up dark and cool, and the colour and warmth come last. `fog` is the cover's opacity, `sat` the saturation,
 * `bright` the brightness and `warm` a sepia share, for CSS filters.
 */
declare function developLook(p: number): {
    fog: number;
    sat: number;
    bright: number;
    warm: number;
};
interface Station {
    freq: number;
    name: string;
}
/** Reads `88.1 Jazz|96.5 News|101.7`: a frequency, then a name (the frequency itself when none is given), sorted. */
declare function parseStations(list: string | null | undefined): Station[];
/**
 * How well a radio at `value` picks up the nearest station: 1 right on it, falling to 0 at `width` away. `station` is
 * that station's index (−1 when nothing is in reach).
 */
declare function tunerSignal(value: number, stations: readonly Station[], width?: number): {
    strength: number;
    station: number;
};
/** Where a tuner let go at `value` settles: on a station within `reach`, otherwise where it was left. */
declare function tunerSnap(value: number, stations: readonly Station[], reach?: number): number;
/** The next station above `value` (`dir` 1) or below it (−1), round the ends; −1 when there are none. */
declare function nextStation(value: number, stations: readonly Station[], dir?: number): number;
/** The cells of a nixie display: a digit `0`–`9` per tube, and `:` or `.` as small neon dots. Anything else is a blank tube. */
declare function nixieCells(value: string | number | null | undefined): string[];
/**
 * The digit a tube lights `t` ms after it was told to change from `from` to `to`: it runs through the cathodes in
 * between, counting up and going round at least `min` steps, faster than the eye can follow, and settles on `to` after
 * `dur` ms.
 */
declare function nixieRoll(from: number, to: number, t: number, dur?: number, min?: number): number;
/** The time on a nixie clock: `HH:MM:SS`, or `HH:MM` without `seconds`; `hour12` counts 1–12. */
declare function clockDigits(date: Date, seconds?: boolean, hour12?: boolean): string;
/** The time between two beats at `bpm` beats a minute, in ms. */
declare const beatMs: (bpm: number) => number;
/**
 * The pendulum's angle `t` ms after it was started at `bpm`: it swings `amp`° out to each side, reaching an end on every
 * beat (one to the right, the next to the left), slowing at the ends and fastest through the middle.
 */
declare const pendulumAngle: (t: number, bpm: number, amp?: number) => number;
/**
 * Where the sliding weight sits on the rod (0 bottom, 1 top) for `bpm` between `min` and `max`: higher is slower.
 * Kept to four places so that `bpmAt(weightAt(b))` gives back `b` on any whole-beat scale up to a few thousand steps.
 */
declare function weightAt(bpm: number, min?: number, max?: number): number;
/** The tempo for a weight at `pos` (0 bottom, 1 top) on the rod: whole beats a minute between `min` and `max`. */
declare function bpmAt(pos: number, min?: number, max?: number): number;
/** The Italian name a metronome's scale gives `bpm`. */
declare function tempoName(bpm: number): string;
/** Beat `n` (0 first) counted in bars of `beats`: its place in the bar (1 first) and whether it is the bar's first, accented beat. */
declare function beatIn(n: number, beats?: number): {
    beat: number;
    accent: boolean;
};
/** The text a label maker prints: one line, runs of spaces as one, cut to `max` characters (whole characters, emoji kept whole). */
declare function labelText(text: string | null | undefined, max?: number): string;
/**
 * How far a label of `n` letters has printed `t` ms in, at `per` ms a letter: `shown` letters are pressed, the letter
 * under the die is `press` (0–1) of the way through its squeeze, and `done` once every letter is out.
 */
declare function labelFeed(t: number, n: number, per?: number): {
    shown: number;
    press: number;
    done: boolean;
};
/** The cut label drops away from the cutter `t` ms after the snip: it falls `y` px, tilts `a`° and curls `curl` (0–1). */
declare function labelCut(t: number, dur?: number): {
    y: number;
    a: number;
    curl: number;
    done: boolean;
};
/** The reading for a blade pulled `px` px out at `scale` px a unit: rounded to `step`, between 0 and `max`. */
declare function tapeLength(px: number, scale?: number, max?: number, step?: number): number;
/**
 * A blade let go at `from` units winds back in: slow for a moment, then fast (`len`), until it is in; then the case
 * jolts as the hook hits it (`kick`, degrees, dying away). The longer the blade, the longer the wind.
 */
declare function tapeRetract(t: number, from: number): {
    len: number;
    kick: number;
    done: boolean;
};
/** The numbers printed along a blade of `max` units: every `every` units from `every` on. */
declare function tapeMarks(max?: number, every?: number): number[];

/**
 * 17.25 helpers shared by the desk toys (newton-cradle, snow-globe, rubber-stamp, hourglass, dice-roll, fortune-cookie,
 * sand-rake, tear-pad). Pure functions with no DOM access, so they are easy to test. Original Motionary designs after
 * everyday desk toys; nothing is taken from another library or site. Docs: docs/desk-toys-17-25.md, demo
 * showcase/desk-toys.html.
 */
/**
 * The swing of a Newton's cradle `t` ms after an end ball was let go from `amp`° (positive: the left ball was lifted,
 * negative: the right one). The two end balls take turns: the left one swings in, the click passes through the middle
 * balls and the right one swings out and back, and so on, each swing a little lower (`decay` ms time constant) until
 * it is still. `left` is the left ball's angle (0 or less), `right` the right ball's (0 or more), in degrees.
 */
declare function cradleSwing(t: number, amp?: number, period?: number, decay?: number): {
    left: number;
    right: number;
    done: boolean;
};
/** How many clicks a cradle has made `t` ms into its swing: one each time the end balls meet the middle ones. */
declare const cradleClicks: (t: number, period?: number) => number;
/** The angle (degrees, within ±`max`) of an end ball on a string `len` px long, pulled `dx` px sideways. */
declare function cradleLift(dx: number, len?: number, max?: number): number;
interface Flake {
    x: number;
    y: number;
    vx: number;
    vy: number;
    rest: boolean;
}
/** The floor of a globe `h` px tall: the snow settles `base` (share of the height) above its bottom. */
declare const globeFloor: (h: number, base?: number) => number;
/** Flake `i` of `n` lying on the floor of a globe `w` × `h` px, spread across it (`rnd` jitters it). */
declare function flakeStart(i: number, n: number, w: number, h: number, rnd?: () => number): Flake;
/** A shake of strength `power` (0–1) throws a flake up and sideways (`rnd` picks how far). */
declare function globeShake(f: Flake, power?: number, rnd?: () => number): Flake;
/**
 * One step of `dt` ms for a flake in a globe `w` × `h` px: thick water slows it, it drifts down slowly (a light pull,
 * a low top speed), bounces softly off the sides and lies still once it reaches the floor.
 */
declare function flakeStep(f: Flake, dt: number, w: number, h: number): Flake;
/**
 * A stamp coming down `t` ms into a press that lasts `dur` ms: it drops from `lift` px above the paper (speeding up),
 * squashes on the paper as the ink goes down, then lifts away. `ink` turns 1 the moment it touches.
 */
declare function stampPress(t: number, dur?: number, lift?: number): {
    y: number;
    sy: number;
    ink: number;
    done: boolean;
};
/** The tilt of a stamped mark for a random `roll` (0–1): up to `max`° either way, so no two look the same. */
declare const stampTilt: (roll: number, max?: number) => number;
/** Where a mark `size` px across lands for a press at (`x`, `y`) on paper `w` × `h` px: kept wholly on the paper. */
declare function stampSpot(x: number, y: number, w: number, h: number, size?: number): {
    x: number;
    y: number;
};
/**
 * How full each bulb of an hourglass is (as a share of its height) once `p` (0–1) of the sand has run: the top bulb
 * is a cone with its tip at the neck, so its sand sinks slowly at first and fast at the end (height = ∛ of what is
 * left); the bottom one fills the other way.
 */
declare function sandLevels(p: number): {
    top: number;
    bottom: number;
};
/** After a flip the sand that had run (`elapsed` of `dur` ms) is on top again, so `dur − elapsed` has run. */
declare const hourglassFlip: (elapsed: number, dur: number) => number;
/** `ms` as a clock, rounded up to the second: `0:05`, `1:30`, `1:02:03`. */
declare function clockLabel(ms: number): string;
/** The turn (degrees about x and y) that brings each face of a die to the front. */
declare const DIE_FACES: Readonly<Record<number, {
    x: number;
    y: number;
}>>;
/** A die value, 1–6, for a random `roll` (0–1). */
declare const dieValue: (roll: number) => number;
/**
 * Where a die at `from` should turn to so it shows `value` after `spins` extra full turns on each axis, always turning
 * forwards from where it is.
 */
declare function dieTarget(value: number, from?: {
    x: number;
    y: number;
}, spins?: number): {
    x: number;
    y: number;
};
/**
 * A die tumbling from `from` to `to` (degrees) `t` ms into a roll of `dur` ms: it turns fast and slows down, hopping
 * up `hop` px a couple of times, lower each time, and lands.
 */
declare function dieRoll(t: number, from: {
    x: number;
    y: number;
}, to: {
    x: number;
    y: number;
}, dur?: number, hop?: number): {
    x: number;
    y: number;
    lift: number;
    done: boolean;
};
/**
 * A fortune cookie `t` ms after it is tapped: it wobbles (`wobble`, degrees) for 280 ms, then its halves come apart
 * (`split` 0–1, with a little overshoot) and the paper slip slides out (`slip` 0–1). Done after 1100 ms.
 */
declare function crackPhase(t: number): {
    wobble: number;
    split: number;
    slip: number;
    done: boolean;
};
/**
 * The tips of a rake with `tines` tines `gap` px apart, its middle at (`x`, `y`), dragged in the direction `angle`
 * (radians): they lie across the way it moves, so the grooves run side by side behind it.
 */
declare function tinePoints(x: number, y: number, angle: number, tines?: number, gap?: number): {
    x: number;
    y: number;
}[];
/** The way a rake faces after moving (`dx`, `dy`): along the move, or `prev` for a move too small to tell. */
declare function rakeAngle(dx: number, dy: number, prev?: number): number;
/** How deep a groove `age` ms old still looks when the sand smooths itself over `fade` ms (0: never). */
declare const grooveAlpha: (age: number, fade?: number) => number;
/** How far a sheet `h` px tall is torn after a drag of (`dx`, `dy`): 1 once it has been pulled 45% of its height. */
declare function padTear(dx: number, dy: number, h: number): number;
/**
 * A sheet torn off a pad, `t` ms later: it flutters to the `dir` side (−1 left, 1 right), turning as it drops under a
 * light pull, and fades out. Done after 720 ms.
 */
declare function padFall(t: number, dir?: number): {
    x: number;
    y: number;
    a: number;
    o: number;
    done: boolean;
};

/**
 * 17.21 force parts: the pure helpers behind `<usa-scatter-field>` — a field of items that a pointer pushes away and a
 * tap scatters, each pulled back home by its own damped spring. No DOM; exported from `motionary/components/widgets`.
 */
/** A point mass: offset from its home (`x`, `y`, px) and velocity (`vx`, `vy`, px/s). */
interface ForceBody {
    x: number;
    y: number;
    vx: number;
    vy: number;
}
/** The most columns a field lays out. */
declare const SCATTER_MAX_COLUMNS = 24;
/** Columns for `count` items: `columns` when it is a positive integer, otherwise a near-square grid. */
declare function scatterColumns(count: number, columns?: number): number;
/**
 * Where an item `dx`, `dy` px from the pointer is pushed: straight away from the pointer, hardest right next to it
 * and not at all from `radius` on (a smooth `(1 - d / radius)²` fall-off), at most `0.6 × radius × strength` px.
 * `strength` is clamped to 0–3. An item exactly under the pointer is pushed up.
 */
declare function repelOffset(dx: number, dy: number, radius: number, strength?: number): {
    x: number;
    y: number;
};
/**
 * The outward kick (px/s) a tap gives an item `dx`, `dy` px from it: up to `1800 × power` px/s next to the tap,
 * falling off linearly to nothing at `reach`. `power` is clamped to 0–3. An item exactly under the tap is kicked up.
 */
declare function shockKick(dx: number, dy: number, reach: number, power?: number): {
    x: number;
    y: number;
};
/**
 * Advance a body towards `tx`, `ty` over `dt` ms on a damped spring (`stiffness` k, `damping` c per unit mass).
 * Sub-stepped in 4 ms steps, so a long frame stays stable; `dt` is clamped to 0–100 ms.
 */
declare function settleStep(b: ForceBody, tx: number, ty: number, dt: number, stiffness?: number, damping?: number): ForceBody;
/** Whether a body has settled at `tx`, `ty`: within 0.25 px and slower than 2 px/s. */
declare function bodyAtRest(b: ForceBody, tx?: number, ty?: number): boolean;
/** The tilt (degrees) of an item pushed `x` px sideways: 0.22° per px, at most ±18°. */
declare function scatterTilt(x: number): number;

/**
 * Snap points of a sheet from text such as "0.4, 0.9" or "40%, 90%": fractions of the frame's height, kept in
 * (0, 1], sorted, duplicates dropped. Falls back to `[0.5, 1]` when nothing usable is given.
 */
declare function parseSnaps(text: string | null | undefined): number[];
/**
 * Where a released sheet comes to rest: the snap (index into `snaps`) nearest to where its momentum would carry it,
 * or -1 to close. `shown` is the visible fraction (0–1) and `velocity` how fast it grows, in fractions per second.
 * A sheet may only close when `closable` and the projection falls below half of the lowest snap.
 */
declare function sheetRest(shown: number, velocity: number, snaps: readonly number[], closable?: boolean): number;
/**
 * The page a pager settles on after a drag: the page under its projected position, but never more than one page
 * from where the drag began (`from`), so a hard flick turns one page, as on a phone. `offset` is the track's
 * position in px (0 = first page, growing to the right), `velocity` in px/s.
 */
declare function pageAfter(offset: number, velocity: number, width: number, count: number, from: number): number;
/**
 * A position inside `[min, max]`, or past an end with rubber-band resistance (the further, the stiffer), as an
 * iOS scroll view does. `dimension` is the size that sets how stiff the band is.
 */
declare function dampedAt(position: number, min: number, max: number, dimension: number, constant?: number): number;
/**
 * The layout of card `i` of `n` in a stack: collapsed, cards tuck behind the first (each `peek` px lower and a
 * little smaller); open (`t` = 1), they lie one under another `gap` px apart. `heights` are the cards' heights.
 * Returns the y offset in px and the scale; `t` in between blends the two.
 */
declare function pilePose(i: number, heights: readonly number[], t: number, peek?: number, gap?: number): {
    y: number;
    scale: number;
    opacity: number;
};
/** Height of `lines` lines of text with the given line height in px (at least one line). */
declare const linesHeight: (lines: number, lineHeight: number) => number;

/**
 * 17.17 helpers shared by the spring parts (like-button, star-rating, copy-button, tag-input, pin-input, reorder-list,
 * swipe-item, toast-stack, spring-accordion, spring-counter). Pure functions with no DOM access, so they are easy to
 * test. The motion itself comes from the 17.16 spring core (`createSpringGroup`, `micro()`, `feedback()`).
 * Original implementations; see docs/spring-parts-17-17.md.
 */
/**
 * Where the `n` dots of a burst fly to: evenly round a circle of `radius` px, the first one straight up, each with a
 * small alternating inward step so the ring looks hand-thrown rather than ruled. Offsets from the centre, 0.1 px.
 */
declare function burstPoints(n: number, radius?: number): {
    x: number;
    y: number;
}[];
/** A count shown compactly: 999, 1.2k, 12k, 1.2M (`locale` digits are left to the caller). */
declare function compactCount(n: number): string;
/**
 * The rating under a pointer at `x` px across a row `width` px wide with `max` stars: 1…max, or in halves with
 * `half`. Positions left of the row give the lowest step, right of it `max`.
 */
declare function ratingAt(x: number, width: number, max?: number, half?: boolean): number;
/** How full star `i` (0-based) is for a rating: 0, 0.5 or 1. */
declare const starFill: (value: number, i: number) => number;
/** Tags from text: split on commas or new lines, trimmed, inner spaces collapsed, empties dropped. */
declare function parseTags(text: string): string[];
/**
 * Add the tags in `raw` to `tags`: case-insensitive duplicates are refused (their index is reported), each tag is cut
 * to `maxLength` characters and nothing is added past `max` tags.
 */
declare function addTags(tags: readonly string[], raw: string, max?: number, maxLength?: number): {
    tags: string[];
    added: string[];
    duplicate: number;
    full: boolean;
};
/** The characters a one-time-code field keeps from typed or pasted text: digits, or letters and digits upper-cased. */
declare function codeChars(text: string, mode?: 'numeric' | 'alphanumeric', length?: number): string[];
/**
 * The slot a dragged item belongs in: `tops` are the slot tops in px (in order), `y` is the dragged item's centre.
 * The item takes the last slot whose middle it has passed.
 */
declare function slotAt(y: number, tops: readonly number[], heights: readonly number[]): number;
/** Offsets that make room for an item being moved from `from` to `to`: the items between shift by `size` px. */
declare function shiftFor(i: number, from: number, to: number, size: number): number;
/**
 * Whether a swiped row should end open: past half the actions' `width`, or flicked open at more than `fling` px/s;
 * a flick the other way closes it. `offset` and `velocity` are positive toward open.
 */
declare function swipeOpen(offset: number, width: number, velocity?: number, fling?: number): boolean;
/**
 * Where toast `i` (0 = newest) of `count` sits in a stack: collapsed, the older ones peek out `peek` px behind the
 * newest and shrink; expanded, they spread out with `gap` px between them. `heights` are the toasts' heights.
 */
declare function stackLayout(i: number, heights: readonly number[], expanded: boolean, gap?: number, peek?: number): {
    y: number;
    scale: number;
    opacity: number;
};
/** A number as the characters a rolling counter shows: fixed `decimals`, optional thousands `group` separator. */
declare function counterText(value: number, decimals?: number, group?: string): string;
/**
 * Line up two counter texts from the right so each digit column keeps its place value: shorter texts are padded
 * with '' on the left. Returns the columns as [before, after] pairs.
 */
declare function alignDigits(before: string, after: string): [string, string][];
/** Open panel indexes from an attribute like "0, 2"; with `multiple` false only the first one is kept. */
declare function openSet(text: string, count: number, multiple?: boolean): number[];

/**
 * 17.12 helpers shared by the tab, copy and list widgets (progress-tabs, code-tabs, share-button, sortable-list, …).
 * Original implementations; see docs/collections-17-12.md.
 */
/**
 * The index a roving-focus key moves to in a row of `n` items: ArrowRight / ArrowDown go forward, ArrowLeft / ArrowUp
 * back (both wrap), Home and End jump to the ends. Any other key returns `-1`. `rtl` swaps left and right.
 */
declare function rovingIndex(key: string, index: number, n: number, rtl?: boolean): number;
/** Copy `text` to the clipboard; resolves `true` when a copy happened (Clipboard API, then a hidden textarea). */
declare function copyText(text: string): Promise<boolean>;
/** A small deterministic pseudo-random number in [0, 1) for index `i` and `seed` (stable layouts, no Math.random). */
declare function seeded(i: number, seed?: number): number;
/** Move one item of a copy of `list` from `from` to `to` (both clamped). */
declare function moveItem<T>(list: readonly T[], from: number, to: number): T[];
/** Numbers from a comma / space separated attribute; non-numbers become 0, negatives 0; at most `max` values. */
declare function numbers(text: string, max?: number): number[];

/**
 * The built-in icon set: 753 original line icons drawn on a 24 × 24 grid with a 2px round stroke, grouped in
 * 34 categories (17.14 drew the first 253 in 14 categories; 17.15 and 17.17 each added 250 more in 10 new ones). Each icon is a short list of shapes separated by `;`:
 *
 * - `c cx cy r` is a circle,
 * - `r x y width height [radius]` is a rectangle,
 * - anything else is SVG path data.
 *
 * `iconParts()` turns one into element descriptions, `iconSvg()` into markup, and `searchIcons()` filters the set.
 * The shapes carry no colour: they are stroked with `currentColor`, so an icon takes the colour of its text.
 */
type IconCategory = 'arrows' | 'interface' | 'media' | 'files' | 'communication' | 'devices' | 'weather' | 'commerce' | 'editor' | 'travel' | 'people' | 'nature' | 'shapes' | 'time' | 'development' | 'security' | 'health' | 'food' | 'household' | 'sports' | 'education' | 'finance' | 'charts' | 'tools' | 'animals' | 'music' | 'gaming' | 'transport' | 'office' | 'science' | 'buildings' | 'celebration' | 'clothing' | 'gestures';
/** Categories in display order, with English and Chinese names. */
declare const ICON_CATEGORIES: readonly {
    id: IconCategory;
    en: string;
    zh: string;
}[];
/** Every icon by category; names are unique across the whole set. */
declare const ICON_GROUPS: Readonly<Record<IconCategory, Readonly<Record<string, string>>>>;
/** Every icon by name, flattened from `ICON_GROUPS`. */
declare const ICONS: Readonly<Record<string, string>>;
/** All icon names in category order, or those of one category. */
declare function iconNames(category?: string): string[];
/** The category an icon belongs to, or undefined for an unknown name. */
declare function iconCategory(name: string): IconCategory | undefined;
interface IconPart {
    tag: 'path' | 'circle' | 'rect';
    attrs: Record<string, string>;
}
/** One icon's shapes as element descriptions; an unknown name gives []. */
declare function iconParts(name: string): IconPart[];
/** Attributes shared by every icon's `<svg>`. */
declare const ICON_SVG_ATTRS: Readonly<Record<string, string>>;
/**
 * One icon as an `<svg>` string (empty for an unknown name). `size` is in px (24), `stroke` the line width (2).
 * Without a `label` the svg is hidden from screen readers; with one it is an image with that name.
 */
declare function iconSvg(name: string, opts?: {
    size?: number;
    stroke?: number;
    label?: string;
}): string;
/**
 * Names matching a search, in set order. Every word of the query must appear in the name or the category (English or
 * Chinese category name); `category` narrows to one category first.
 */
declare function searchIcons(query?: string, category?: string): string[];

/**
 * 17.15 helpers shared by the toolkit widgets (radial-menu, time-picker, color-swatches, calendar-strip,
 * comparison-table, radial-bars, bar-race, slope-chart, …). Pure functions with no DOM access, so they are easy to
 * test. Original implementations; see docs/toolkit-17-15.md.
 */
/**
 * Where `n` items sit on a circle of `radius` px, starting at `start` degrees (0 = east, -90 = north) and spread over
 * `spread` degrees. A full circle (360) spaces them evenly without doubling the first spot; a part circle puts the
 * first and last item on its two ends. Offsets are from the centre, rounded to 0.1 px.
 */
declare function radialSpots(n: number, radius?: number, start?: number, spread?: number): {
    x: number;
    y: number;
    angle: number;
}[];
/** "HH:MM" (24-hour) as hours and minutes, or null when it is not a real time. */
declare function timeParts(text: string): {
    h: number;
    m: number;
} | null;
/** Minutes since midnight back to "HH:MM", wrapping round the day either way. */
declare function formatTime(minutes: number): string;
/**
 * Step a time by `delta` steps of `step` minutes in one `unit`: hours move by whole hours, minutes snap to the step
 * grid first (so 10:07 with a 5-minute step goes up to 10:10 and down to 10:05) and wrap within the hour.
 */
declare function stepTime(text: string, unit: 'h' | 'm', delta: number, step?: number): string;
/** A 24-hour hour as a 12-hour clock: hour 1–12 and whether it is after noon. */
declare const hour12: (h: number) => {
    hour: number;
    pm: boolean;
};
/** Relative luminance of a `#rgb` / `#rrggbb` color (0 dark … 1 light), or NaN for anything else. */
declare function luminance(hex: string): number;
/** The ink (black or white) that reads best on a hex color; anything that is not hex gets white. */
declare function inkOn(hex: string): '#000000' | '#ffffff';
/** A "YYYY-MM-DD" day as a UTC day number (days since 1970-01-01), or NaN. */
declare function parseDay(text: string): number;
/** A UTC day number back to "YYYY-MM-DD". */
declare function dayText(day: number): string;
/** The day that starts the week holding `day`, with weeks starting on `weekStart` (0 Sunday … 6 Saturday; 1 by default). */
declare function weekStartOf(day: number, weekStart?: number): number;
/** Whether a table row's cells (after the first, which names the row) are not all the same, ignoring case and spaces. */
declare function rowDiffers(cells: readonly string[]): boolean;
/** A comparison cell that is really a yes or a no: "yes", "✓", "true", "是" … → 'yes'; "no", "✗", "—" … → 'no'; else ''. */
declare function cellMark(text: string): 'yes' | 'no' | '';
/**
 * Stroke-dash numbers for an arc that covers `fraction` of a `sweep`-degree track on a circle of radius `r`:
 * the visible length, the track length and the full circumference.
 */
declare function arcDash(fraction: number, r: number, sweep?: number): {
    on: number;
    track: number;
    circumference: number;
};
/**
 * The order of names for one frame of a bar race: indexes sorted by value, largest first, ties kept in input order,
 * cut to the `top` places. Each entry carries its place and value.
 */
declare function raceRanks(values: readonly number[], top?: number): {
    index: number;
    value: number;
    place: number;
}[];
/** Frames of numbers from text like "1,2,3; 4,5,6": frames split on ";", numbers on commas or spaces (non-numbers → 0). */
declare function frameValues(text: string, maxFrames?: number, maxValues?: number): number[][];
/**
 * Push label positions apart so no two are closer than `gap`, keeping them inside [min, max] and their order. Used for
 * the end labels of a slope chart. Returns new positions in the input order.
 */
declare function spreadLabels(ys: readonly number[], gap?: number, min?: number, max?: number): number[];
/** Signed numbers (negatives kept) from a comma / space separated attribute; non-numbers become 0; at most `max`. */
declare function signedNumbers(text: string, max?: number): number[];
/** Change from `before` to `after` as a fraction of `before` (0.25 = +25%); 0 when `before` is 0. */
declare const relativeChange: (before: number, after: number) => number;

type LookFamily = 'ui' | 'parts' | 'motion';
/** Palette: ink, paper, accent, second accent. `DARK_PALETTES` lists the dark ones. */
declare const LOOK_PALETTES: {
    readonly indigo: readonly ["#18181b", "#ffffff", "#4f46e5", "#a855f7"];
    readonly ocean: readonly ["#0c2a3e", "#f0f9ff", "#0369a1", "#22d3ee"];
    readonly forest: readonly ["#14281d", "#f3f8f2", "#15803d", "#a3e635"];
    readonly sunset: readonly ["#3b1d0e", "#fff7ed", "#c2410c", "#fb7185"];
    readonly rose: readonly ["#3f0d1f", "#fff1f5", "#be123c", "#f472b6"];
    readonly grape: readonly ["#2a1240", "#faf5ff", "#7c3aed", "#e879f9"];
    readonly amber: readonly ["#2f2104", "#fffbeb", "#b45309", "#facc15"];
    readonly slate: readonly ["#0f172a", "#f8fafc", "#475569", "#94a3b8"];
    readonly mint: readonly ["#062a24", "#f0fdfa", "#0f766e", "#34d399"];
    readonly coral: readonly ["#3a1410", "#fff5f2", "#c43d1c", "#ffb703"];
    readonly midnight: readonly ["#e2e8f0", "#0b1020", "#818cf8", "#22d3ee"];
    readonly ember: readonly ["#fef3c7", "#1c1210", "#fb923c", "#f87171"];
    readonly cherry: readonly ["#3b0a0f", "#fff5f5", "#b91c1c", "#fca5a5"];
    readonly olive: readonly ["#1f2410", "#f9faf1", "#4d6b0f", "#bef264"];
    readonly cobalt: readonly ["#0b1640", "#f3f6ff", "#1d4ed8", "#60a5fa"];
    readonly plum: readonly ["#2b0b2a", "#fdf4fb", "#a21caf", "#f0abfc"];
    readonly sand: readonly ["#2b2418", "#fbf8f1", "#8a5a1f", "#e7c98b"];
    readonly teal: readonly ["#042f2e", "#effcfa", "#0e7490", "#5eead4"];
    readonly aurora: readonly ["#e0f2fe", "#06121f", "#a78bfa", "#34d399"];
    readonly velvet: readonly ["#fce7f3", "#1a0b16", "#f472b6", "#fbbf24"];
    readonly lavender: readonly ["#1e1b3a", "#f7f5ff", "#6d28d9", "#c4b5fd"];
    readonly moss: readonly ["#18230f", "#f6f8ef", "#3f6212", "#d9f99d"];
    readonly copper: readonly ["#2a160c", "#fdf6f0", "#9a3412", "#fdba74"];
    readonly lagoon: readonly ["#062430", "#f0fbfc", "#155e75", "#67e8f9"];
    readonly berry: readonly ["#2a0a1f", "#fdf2f8", "#9d174d", "#f9a8d4"];
    readonly sage: readonly ["#1a2620", "#f4f7f4", "#3f6b56", "#a7c4b5"];
    readonly espresso: readonly ["#2b1d16", "#faf6f2", "#6f4e37", "#d6b48c"];
    readonly navy: readonly ["#0a1433", "#f5f7fc", "#1e3a8a", "#fbbf24"];
    readonly obsidian: readonly ["#e5e7eb", "#0a0a0c", "#a3e635", "#38bdf8"];
    readonly abyss: readonly ["#ccfbf1", "#03141a", "#2dd4bf", "#818cf8"];
    readonly jade: readonly ["#052e1f", "#effdf6", "#047857", "#6ee7b7"];
    readonly saffron: readonly ["#2e1a02", "#fffaeb", "#a16207", "#fde047"];
    readonly denim: readonly ["#0f1b2d", "#f4f7fb", "#2f5d8a", "#93c5fd"];
    readonly orchid: readonly ["#2e0b33", "#fcf4ff", "#86198f", "#e9a8f5"];
    readonly rust: readonly ["#2b1206", "#fdf5f0", "#9a3b12", "#fbbf24"];
    readonly spruce: readonly ["#06211f", "#f0f8f7", "#115e59", "#5eead4"];
    readonly flamingo: readonly ["#3a0d1c", "#fff3f6", "#be185d", "#f9a8c9"];
    readonly periwinkle: readonly ["#16183a", "#f5f6ff", "#3f4bb8", "#b4bcfb"];
    readonly onyx: readonly ["#f4f4f5", "#0c0c0e", "#fda4af", "#fcd34d"];
    readonly nebula: readonly ["#ede9fe", "#0d0a1f", "#c084fc", "#67e8f9"];
};
type LookPalette = keyof typeof LOOK_PALETTES;
/** What a look sets. Colors that a reader has to read against (`ink`, `paper`, `bg`, `cta`) are plain hex where they can be. */
interface LookSpec {
    ink: string;
    paper: string;
    accent: string;
    onAccent: string;
    /** The opaque color behind the widget that the look was tuned for (the paper, or the tint under frosted glass). */
    bg: string;
    dark: boolean;
    soft?: string;
    line?: string;
    radius?: string;
    shadow?: string;
    glow?: string;
    bw?: string;
    bs?: string;
    /** Dash pattern for drawn outlines (the elastic frame). */
    dash?: string;
    backdrop?: string;
    cta?: string;
    onCta?: string;
    ok?: string;
    bad?: string;
    mediaFilter?: string;
    mediaRadius?: string;
    frame?: string;
    speed?: string;
    beamA?: string;
    beamB?: string;
    font?: string;
    /** 17.17: the micro-interaction feel (a `MICRO_FEELS` name, or `default` for the springs as tuned), set as `--mo-feel`. */
    feel?: string;
}
interface LookInfo extends LookSpec {
    name: string;
    family: LookFamily;
    treatment: string;
    palette: LookPalette;
}
interface Pal {
    ink: string;
    paper: string;
    accent: string;
    a2: string;
    on: string;
    dark: boolean;
}
type Treatment = (p: Pal) => Partial<LookSpec>;
declare const LOOK_TREATMENTS: Record<LookFamily, Record<string, Treatment>>;
/**
 * 17.17: how each treatment moves. Every look sets `--mo-feel`, which the spring core (`micro()`, the spring widgets)
 * reads, so a brutal look lands heavy, a clay look plays, a terminal look snaps: the motion matches the surface.
 */
declare const LOOK_FEELS: Record<LookFamily, Record<string, string>>;
declare const LOOK_FAMILIES: LookFamily[];
/** Every look name, or a family's, in treatment then palette order. */
declare function lookNames(family?: LookFamily): string[];
/** What a look sets, or null for an unknown name. */
declare function lookInfo(name: string): LookInfo | null;
/** A look's custom properties, as `{ '--mo-kit-ink': '#…', … }` (empty for an unknown name). */
declare function lookTokens(name: string): Record<string, string>;
/** The CSS rule for one look (empty for an unknown name). */
declare function lookRule(name: string): string;
/** The stylesheet for every look, or one family's. */
declare function looksCss(family?: LookFamily): string;
/** Add the rules for every look (or one family's) to the document, once. */
declare function adoptLooks(family?: LookFamily): void;
/** Give `el` a look (adopting just that rule); null removes it. False for an unknown name. */
declare function applyLook(el: Element | null, name: string | null): boolean;

/**
 * 17.9 "Moments" loaders: shared mount for the small CSS-only activity indicators (`mo-six-dot-orbit`, `mo-center-bars`,
 * `mo-quarter-ring`, `mo-triple-pulse`, `mo-breath-orb`, `mo-three-dot-bounce`, `mo-infinity-loop`, `mo-sweep-lines`).
 * Each observes `label`, `paused` and `duration`. Each one is a `role="status"` region whose label is read once; the drawing is `aria-hidden`. The animation is pure CSS,
 * pauses while the element is off screen or `paused`, and stands still under reduced motion.
 *
 * 18.0 (`idle-sync`, docs/deprecations-v18.md): a loader without a `duration` attribute follows the page breath: its
 * lap becomes a whole fraction of the 5.5 s breath and it lines up once with a negative delay (`--shift`), so every
 * loader on the page moves in step; it pauses while the page breath sleeps (`<html data-mo-breath="sleep|still">`).
 * `duration="…"`, a page pinned to `<html data-mo-era="17">`, or `getBreath().configure({ sync: false })` keeps the
 * loader's own lap.
 */

/** One page breath in ms (motionary/runtime/breath's default period). */
declare const LOADER_BREATH = 5500;
/** The lap a loader takes on the page breath: the whole fraction of `breath` nearest to its own lap. */
declare function breathLap(lap: number, breath?: number): number;
/** The negative delay (ms) that puts a `lap`-long loop in phase with the breath clock at `nowMs`. */
declare function breathShift(nowMs: number, lap: number): number;
/** Whether loaders follow the page breath: the 18 era, motion allowed, and no page breath with `sync: false`. */
declare function loaderFollowsBreath(era: '17' | '18', reduced: boolean): boolean;

/**
 * motionary/components — the phone viewport (13.3.0): one shared watcher for the soft keyboard
 * (`visualViewport`) and screen rotation, used by `<usa-bottom-sheet>`, `<usa-drawer>`, `<usa-modal>`, `<usa-sheet>`,
 * `<usa-toast-stack>` and `<usa-pagination>`. Public from `motionary/components/widgets`.
 */

/** The visible viewport height: the layout height minus what the soft keyboard covers (13.3.0). */
declare const viewportHeight: () => number;
/**
 * Watch the visible viewport on phones (13.3.0): `fn` runs when the soft keyboard opens or closes
 * (`visualViewport` resize / scroll), on window resize and on `orientationchange`. While at least one
 * watcher is active, `<html>` has `--usa-vvh` and `--usa-kb` (px). Returns the unsubscribe function;
 * the last one removes every listener and both variables.
 */
declare function watchViewport(fn?: () => void): Cleanup;

declare const WIDGETS: Record<string, Record<string, (tag?: string) => CustomElementConstructor | undefined>>;
/** Every widget tag, in release order. */
declare const WIDGET_TAGS: string[];
/**
 * Register every widget (or only those of one release, e.g. `'6.2'`). 17.3: `mo-*` is the default name — this turns on
 * the `<mo-*>` names first (`defineMoAliases()`); the `usa-*` names stay registered as deprecated aliases.
 */
declare function defineWidgets(release?: string): void;
declare global {
    interface HTMLElementTagNameMap {
        'usa-eclipse-toggle': UsaEclipseToggleElement;
        'mo-eclipse-toggle': UsaEclipseToggleElement;
        'usa-hue-orbit': UsaHueOrbitElement;
        'mo-hue-orbit': UsaHueOrbitElement;
        'usa-notch-slider': UsaNotchSliderElement;
        'mo-notch-slider': UsaNotchSliderElement;
        'usa-bulge-volume': UsaBulgeVolumeElement;
        'mo-bulge-volume': UsaBulgeVolumeElement;
        'usa-copy-button': UsaCopyButtonElement;
        'mo-copy-button': UsaCopyButtonElement;
        'usa-tile-relay': UsaTileRelayElement;
        'mo-tile-relay': UsaTileRelayElement;
        'usa-squish-key': UsaSquishKeyElement;
        'mo-squish-key': UsaSquishKeyElement;
        'usa-squish-stepper': UsaSquishStepperElement;
        'mo-squish-stepper': UsaSquishStepperElement;
        'usa-analog-stick': UsaAnalogStickElement;
        'mo-analog-stick': UsaAnalogStickElement;
        'usa-transfer-button': UsaTransferButtonElement;
        'mo-transfer-button': UsaTransferButtonElement;
        'usa-six-dot-orbit': UsaSixDotOrbitElement;
        'mo-six-dot-orbit': UsaSixDotOrbitElement;
        'usa-center-bars': UsaCenterBarsElement;
        'mo-center-bars': UsaCenterBarsElement;
        'usa-quarter-ring': UsaQuarterRingElement;
        'mo-quarter-ring': UsaQuarterRingElement;
        'usa-triple-pulse': UsaTriplePulseElement;
        'mo-triple-pulse': UsaTriplePulseElement;
        'usa-breath-orb': UsaBreathOrbElement;
        'mo-breath-orb': UsaBreathOrbElement;
        'usa-three-dot-bounce': UsaThreeDotBounceElement;
        'mo-three-dot-bounce': UsaThreeDotBounceElement;
        'usa-infinity-loop': UsaInfinityLoopElement;
        'mo-infinity-loop': UsaInfinityLoopElement;
        'usa-sweep-lines': UsaSweepLinesElement;
        'mo-sweep-lines': UsaSweepLinesElement;
        'usa-wifi-signal': UsaWifiSignalElement;
        'mo-wifi-signal': UsaWifiSignalElement;
        'usa-text-reveal': UsaTextRevealElement;
        'mo-text-reveal': UsaTextRevealElement;
        'usa-jelly-button': UsaJellyButtonElement;
        'mo-jelly-button': UsaJellyButtonElement;
        'usa-bounce-button': UsaBounceButtonElement;
        'mo-bounce-button': UsaBounceButtonElement;
        'usa-tada-button': UsaTadaButtonElement;
        'mo-tada-button': UsaTadaButtonElement;
        'usa-groove-toggle': UsaGrooveToggleElement;
        'mo-groove-toggle': UsaGrooveToggleElement;
        'usa-cart-badge': UsaCartBadgeElement;
        'mo-cart-badge': UsaCartBadgeElement;
        'usa-chip-input': UsaChipInputElement;
        'mo-chip-input': UsaChipInputElement;
        'usa-plan-picker': UsaPlanPickerElement;
        'mo-plan-picker': UsaPlanPickerElement;
        'usa-align-switch': UsaAlignSwitchElement;
        'mo-align-switch': UsaAlignSwitchElement;
        'usa-elastic-slider': UsaElasticSliderElement;
        'mo-elastic-slider': UsaElasticSliderElement;
        'usa-code-shake': UsaCodeShakeElement;
        'mo-code-shake': UsaCodeShakeElement;
        'usa-strength-meter': UsaStrengthMeterElement;
        'mo-strength-meter': UsaStrengthMeterElement;
        'usa-step-track': UsaStepTrackElement;
        'mo-step-track': UsaStepTrackElement;
        'usa-elastic-accordion': UsaElasticAccordionElement;
        'mo-elastic-accordion': UsaElasticAccordionElement;
        'usa-squish-indicator': UsaSquishIndicatorElement;
        'mo-squish-indicator': UsaSquishIndicatorElement;
        'usa-sidebar': UsaSidebarElement;
        'mo-sidebar': UsaSidebarElement;
        'usa-scrollspy': UsaScrollspyElement;
        'mo-scrollspy': UsaScrollspyElement;
        'usa-pricing': UsaPricingElement;
        'mo-pricing': UsaPricingElement;
        'usa-announcement-bar': UsaAnnouncementBarElement;
        'mo-announcement-bar': UsaAnnouncementBarElement;
        'usa-sticky-cta': UsaStickyCtaElement;
        'mo-sticky-cta': UsaStickyCtaElement;
        'usa-bento': UsaBentoElement;
        'mo-bento': UsaBentoElement;
        'usa-empty-state': UsaEmptyStateElement;
        'mo-empty-state': UsaEmptyStateElement;
        'usa-lightbox': UsaLightboxElement;
        'mo-lightbox': UsaLightboxElement;
        'usa-data-table': UsaDataTableElement;
        'mo-data-table': UsaDataTableElement;
        'usa-filter-chips': UsaFilterChipsElement;
        'mo-filter-chips': UsaFilterChipsElement;
        'usa-hotspots': UsaHotspotsElement;
        'mo-hotspots': UsaHotspotsElement;
        'usa-fan-carousel': UsaFanCarouselElement;
        'mo-fan-carousel': UsaFanCarouselElement;
        'usa-expand-cards': UsaExpandCardsElement;
        'mo-expand-cards': UsaExpandCardsElement;
        'usa-json-viewer': UsaJsonViewerElement;
        'mo-json-viewer': UsaJsonViewerElement;
        'usa-scroll-velocity': UsaScrollVelocityElement;
        'mo-scroll-velocity': UsaScrollVelocityElement;
        'usa-horizontal-scroll': UsaHorizontalScrollElement;
        'mo-horizontal-scroll': UsaHorizontalScrollElement;
        'usa-image-trail': UsaImageTrailElement;
        'mo-image-trail': UsaImageTrailElement;
        'usa-hover-reveal-list': UsaHoverRevealListElement;
        'mo-hover-reveal-list': UsaHoverRevealListElement;
        'usa-liquid-glass': UsaLiquidGlassElement;
        'mo-liquid-glass': UsaLiquidGlassElement;
        'usa-path-motion': UsaPathMotionElement;
        'mo-path-motion': UsaPathMotionElement;
        'usa-cut-reveal': UsaCutRevealElement;
        'mo-cut-reveal': UsaCutRevealElement;
        'usa-search-bar': UsaSearchBarElement;
        'mo-search-bar': UsaSearchBarElement;
        'usa-subscribe': UsaSubscribeElement;
        'mo-subscribe': UsaSubscribeElement;
        'usa-download-button': UsaDownloadButtonElement;
        'mo-download-button': UsaDownloadButtonElement;
        'usa-reveal-footer': UsaRevealFooterElement;
        'mo-reveal-footer': UsaRevealFooterElement;
        'usa-shape-divider': UsaShapeDividerElement;
        'mo-shape-divider': UsaShapeDividerElement;
        'usa-scroll-cue': UsaScrollCueElement;
        'mo-scroll-cue': UsaScrollCueElement;
        'usa-virtual-list': UsaVirtualListElement;
        'mo-virtual-list': UsaVirtualListElement;
        'usa-infinite-scroll': UsaInfiniteScrollElement;
        'mo-infinite-scroll': UsaInfiniteScrollElement;
        'usa-context-menu': UsaContextMenuElement;
        'mo-context-menu': UsaContextMenuElement;
        'usa-split-pane': UsaSplitPaneElement;
        'mo-split-pane': UsaSplitPaneElement;
        'usa-desktop-windows': UsaDesktopWindowsElement;
        'mo-desktop-windows': UsaDesktopWindowsElement;
        'usa-stack-slider': UsaStackSliderElement;
        'mo-stack-slider': UsaStackSliderElement;
        'usa-morph-card': UsaMorphCardElement;
        'mo-morph-card': UsaMorphCardElement;
        'usa-scroll-zoom': UsaScrollZoomElement;
        'mo-scroll-zoom': UsaScrollZoomElement;
        'usa-scroll-bg': UsaScrollBgElement;
        'mo-scroll-bg': UsaScrollBgElement;
        'usa-image-tunnel': UsaImageTunnelElement;
        'mo-image-tunnel': UsaImageTunnelElement;
        'usa-orbit-gallery': UsaOrbitGalleryElement;
        'mo-orbit-gallery': UsaOrbitGalleryElement;
        'usa-clothesline': UsaClotheslineElement;
        'mo-clothesline': UsaClotheslineElement;
        'usa-elastic-frame': UsaElasticFrameElement;
        'mo-elastic-frame': UsaElasticFrameElement;
        'usa-border-beam': UsaBorderBeamElement;
        'mo-border-beam': UsaBorderBeamElement;
        'usa-progress-tabs': UsaProgressTabsElement;
        'mo-progress-tabs': UsaProgressTabsElement;
        'usa-code-tabs': UsaCodeTabsElement;
        'mo-code-tabs': UsaCodeTabsElement;
        'usa-helpful-vote': UsaHelpfulVoteElement;
        'mo-helpful-vote': UsaHelpfulVoteElement;
        'usa-share-button': UsaShareButtonElement;
        'mo-share-button': UsaShareButtonElement;
        'usa-inline-edit': UsaInlineEditElement;
        'mo-inline-edit': UsaInlineEditElement;
        'usa-tag-cloud': UsaTagCloudElement;
        'mo-tag-cloud': UsaTagCloudElement;
        'usa-heatmap': UsaHeatmapElement;
        'mo-heatmap': UsaHeatmapElement;
        'usa-donut-chart': UsaDonutChartElement;
        'mo-donut-chart': UsaDonutChartElement;
        'usa-sortable-list': UsaSortableListElement;
        'mo-sortable-list': UsaSortableListElement;
        'usa-zoom-lens': UsaZoomLensElement;
        'mo-zoom-lens': UsaZoomLensElement;
        'usa-rating-bars': UsaRatingBarsElement;
        'mo-rating-bars': UsaRatingBarsElement;
        'usa-checklist': UsaChecklistElement;
        'mo-checklist': UsaChecklistElement;
        'usa-meteors': UsaMeteorsElement;
        'mo-meteors': UsaMeteorsElement;
        'usa-connect-beam': UsaConnectBeamElement;
        'mo-connect-beam': UsaConnectBeamElement;
        'usa-retro-grid': UsaRetroGridElement;
        'mo-retro-grid': UsaRetroGridElement;
        'usa-orbit-rings': UsaOrbitRingsElement;
        'mo-orbit-rings': UsaOrbitRingsElement;
        'usa-letter-swap': UsaLetterSwapElement;
        'mo-letter-swap': UsaLetterSwapElement;
        'usa-ripple-grid': UsaRippleGridElement;
        'mo-ripple-grid': UsaRippleGridElement;
        'usa-tour': UsaTourElement;
        'mo-tour': UsaTourElement;
        'usa-signature-pad': UsaSignaturePadElement;
        'mo-signature-pad': UsaSignaturePadElement;
        'usa-wheel-picker': UsaWheelPickerElement;
        'mo-wheel-picker': UsaWheelPickerElement;
        'usa-mention-input': UsaMentionInputElement;
        'mo-mention-input': UsaMentionInputElement;
        'usa-emoji-picker': UsaEmojiPickerElement;
        'mo-emoji-picker': UsaEmojiPickerElement;
        'usa-comment-thread': UsaCommentThreadElement;
        'mo-comment-thread': UsaCommentThreadElement;
        'usa-diff-viewer': UsaDiffViewerElement;
        'mo-diff-viewer': UsaDiffViewerElement;
        'usa-line-chart': UsaLineChartElement;
        'mo-line-chart': UsaLineChartElement;
        'usa-funnel-chart': UsaFunnelChartElement;
        'mo-funnel-chart': UsaFunnelChartElement;
        'usa-treemap': UsaTreemapElement;
        'mo-treemap': UsaTreemapElement;
        'usa-gantt': UsaGanttElement;
        'mo-gantt': UsaGanttElement;
        'usa-waffle-chart': UsaWaffleChartElement;
        'mo-waffle-chart': UsaWaffleChartElement;
        'usa-split-flap': UsaSplitFlapElement;
        'mo-split-flap': UsaSplitFlapElement;
        'usa-scratch-card': UsaScratchCardElement;
        'mo-scratch-card': UsaScratchCardElement;
        'usa-page-flip': UsaPageFlipElement;
        'mo-page-flip': UsaPageFlipElement;
        'usa-circular-text': UsaCircularTextElement;
        'mo-circular-text': UsaCircularTextElement;
        'usa-pixel-transition': UsaPixelTransitionElement;
        'mo-pixel-transition': UsaPixelTransitionElement;
        'usa-magnet-lines': UsaMagnetLinesElement;
        'mo-magnet-lines': UsaMagnetLinesElement;
        'usa-text-pressure': UsaTextPressureElement;
        'mo-text-pressure': UsaTextPressureElement;
        'usa-shuffle-grid': UsaShuffleGridElement;
        'mo-shuffle-grid': UsaShuffleGridElement;
        'usa-icon': UsaIconElement;
        'mo-icon': UsaIconElement;
        'usa-icon-picker': UsaIconPickerElement;
        'mo-icon-picker': UsaIconPickerElement;
        'usa-radial-menu': UsaRadialMenuElement;
        'mo-radial-menu': UsaRadialMenuElement;
        'usa-hover-card': UsaHoverCardElement;
        'mo-hover-card': UsaHoverCardElement;
        'usa-toggle-group': UsaToggleGroupElement;
        'mo-toggle-group': UsaToggleGroupElement;
        'usa-time-picker': UsaTimePickerElement;
        'mo-time-picker': UsaTimePickerElement;
        'usa-color-swatches': UsaColorSwatchesElement;
        'mo-color-swatches': UsaColorSwatchesElement;
        'usa-calendar-strip': UsaCalendarStripElement;
        'mo-calendar-strip': UsaCalendarStripElement;
        'usa-comparison-table': UsaComparisonTableElement;
        'mo-comparison-table': UsaComparisonTableElement;
        'usa-radial-bars': UsaRadialBarsElement;
        'mo-radial-bars': UsaRadialBarsElement;
        'usa-bar-race': UsaBarRaceElement;
        'mo-bar-race': UsaBarRaceElement;
        'usa-bullet-chart': UsaBulletChartElement;
        'mo-bullet-chart': UsaBulletChartElement;
        'usa-slope-chart': UsaSlopeChartElement;
        'mo-slope-chart': UsaSlopeChartElement;
        'usa-dot-plot': UsaDotPlotElement;
        'mo-dot-plot': UsaDotPlotElement;
        'usa-micro': UsaMicroElement;
        'mo-micro': UsaMicroElement;
        'usa-micro-switch': UsaMicroSwitchElement;
        'mo-micro-switch': UsaMicroSwitchElement;
        'usa-micro-checkbox': UsaMicroCheckboxElement;
        'mo-micro-checkbox': UsaMicroCheckboxElement;
        'usa-micro-input': UsaMicroInputElement;
        'mo-micro-input': UsaMicroInputElement;
        'usa-micro-button': UsaMicroButtonElement;
        'mo-micro-button': UsaMicroButtonElement;
        'usa-micro-slider': UsaMicroSliderElement;
        'mo-micro-slider': UsaMicroSliderElement;
        'usa-micro-segmented': UsaMicroSegmentedElement;
        'mo-micro-segmented': UsaMicroSegmentedElement;
        'usa-micro-stepper': UsaMicroStepperElement;
        'mo-micro-stepper': UsaMicroStepperElement;
        'usa-spring-like': UsaSpringLikeElement;
        'mo-spring-like': UsaSpringLikeElement;
        'usa-spring-rating': UsaSpringRatingElement;
        'mo-spring-rating': UsaSpringRatingElement;
        'usa-spring-copy': UsaSpringCopyElement;
        'mo-spring-copy': UsaSpringCopyElement;
        'usa-spring-tags': UsaSpringTagsElement;
        'mo-spring-tags': UsaSpringTagsElement;
        'usa-spring-code': UsaSpringCodeElement;
        'mo-spring-code': UsaSpringCodeElement;
        'usa-spring-list': UsaSpringListElement;
        'mo-spring-list': UsaSpringListElement;
        'usa-spring-swipe': UsaSpringSwipeElement;
        'mo-spring-swipe': UsaSpringSwipeElement;
        'usa-spring-toasts': UsaSpringToastsElement;
        'mo-spring-toasts': UsaSpringToastsElement;
        'usa-spring-accordion': UsaSpringAccordionElement;
        'mo-spring-accordion': UsaSpringAccordionElement;
        'usa-spring-counter': UsaSpringCounterElement;
        'mo-spring-counter': UsaSpringCounterElement;
        'usa-spring-collapse': UsaSpringCollapseElement;
        'mo-spring-collapse': UsaSpringCollapseElement;
        'usa-read-more': UsaReadMoreElement;
        'mo-read-more': UsaReadMoreElement;
        'usa-spring-sheet': UsaSpringSheetElement;
        'mo-spring-sheet': UsaSpringSheetElement;
        'usa-spring-pager': UsaSpringPagerElement;
        'mo-spring-pager': UsaSpringPagerElement;
        'usa-elastic-scroll': UsaElasticScrollElement;
        'mo-elastic-scroll': UsaElasticScrollElement;
        'usa-spring-stack': UsaSpringStackElement;
        'mo-spring-stack': UsaSpringStackElement;
        'usa-spring-pip': UsaSpringPipElement;
        'mo-spring-pip': UsaSpringPipElement;
        'usa-spring-island': UsaSpringIslandElement;
        'mo-spring-island': UsaSpringIslandElement;
        'usa-spring-peek': UsaSpringPeekElement;
        'mo-spring-peek': UsaSpringPeekElement;
        'usa-spring-scrollbar': UsaSpringScrollbarElement;
        'mo-spring-scrollbar': UsaSpringScrollbarElement;
        'usa-slide-confirm': UsaSlideConfirmElement;
        'mo-slide-confirm': UsaSlideConfirmElement;
        'usa-spring-chain': UsaSpringChainElement;
        'mo-spring-chain': UsaSpringChainElement;
        'usa-fling-marquee': UsaFlingMarqueeElement;
        'mo-fling-marquee': UsaFlingMarqueeElement;
        'usa-fling-ruler': UsaFlingRulerElement;
        'mo-fling-ruler': UsaFlingRulerElement;
        'usa-fling-dial': UsaFlingDialElement;
        'mo-fling-dial': UsaFlingDialElement;
        'usa-spring-grid': UsaSpringGridElement;
        'mo-spring-grid': UsaSpringGridElement;
        'usa-chat-head': UsaChatHeadElement;
        'mo-chat-head': UsaChatHeadElement;
        'usa-fling-tabs': UsaFlingTabsElement;
        'mo-fling-tabs': UsaFlingTabsElement;
        'usa-swing-sign': UsaSwingSignElement;
        'mo-swing-sign': UsaSwingSignElement;
        'usa-ascii-print': UsaAsciiPrintElement;
        'mo-ascii-print': UsaAsciiPrintElement;
        'usa-dither-gradient': UsaDitherGradientElement;
        'mo-dither-gradient': UsaDitherGradientElement;
        'usa-flashlight-tabs': UsaFlashlightTabsElement;
        'mo-flashlight-tabs': UsaFlashlightTabsElement;
        'usa-edge-glow': UsaEdgeGlowElement;
        'mo-edge-glow': UsaEdgeGlowElement;
        'usa-contents-island': UsaContentsIslandElement;
        'mo-contents-island': UsaContentsIslandElement;
        'usa-stretch-dots': UsaStretchDotsElement;
        'mo-stretch-dots': UsaStretchDotsElement;
        'usa-ink-switch': UsaInkSwitchElement;
        'mo-ink-switch': UsaInkSwitchElement;
        'usa-bloom-toggle': UsaBloomToggleElement;
        'mo-bloom-toggle': UsaBloomToggleElement;
        'usa-rocker-switch': UsaRockerSwitchElement;
        'mo-rocker-switch': UsaRockerSwitchElement;
        'usa-leaf-tabs': UsaLeafTabsElement;
        'mo-leaf-tabs': UsaLeafTabsElement;
        'usa-tide-progress': UsaTideProgressElement;
        'mo-tide-progress': UsaTideProgressElement;
        'usa-pebble-rating': UsaPebbleRatingElement;
        'mo-pebble-rating': UsaPebbleRatingElement;
        'usa-domino-row': UsaDominoRowElement;
        'mo-domino-row': UsaDominoRowElement;
        'usa-flip-coin': UsaFlipCoinElement;
        'mo-flip-coin': UsaFlipCoinElement;
        'usa-elastic-string': UsaElasticStringElement;
        'mo-elastic-string': UsaElasticStringElement;
        'usa-merge-drops': UsaMergeDropsElement;
        'mo-merge-drops': UsaMergeDropsElement;
        'usa-jelly-cube': UsaJellyCubeElement;
        'mo-jelly-cube': UsaJellyCubeElement;
        'usa-scrub-wave': UsaScrubWaveElement;
        'mo-scrub-wave': UsaScrubWaveElement;
        'usa-zoom-slider': UsaZoomSliderElement;
        'mo-zoom-slider': UsaZoomSliderElement;
        'usa-paper-plane': UsaPaperPlaneElement;
        'mo-paper-plane': UsaPaperPlaneElement;
        'usa-talk-buddy': UsaTalkBuddyElement;
        'mo-talk-buddy': UsaTalkBuddyElement;
        'usa-peek-buddy': UsaPeekBuddyElement;
        'mo-peek-buddy': UsaPeekBuddyElement;
        'usa-float-bubbles': UsaFloatBubblesElement;
        'mo-float-bubbles': UsaFloatBubblesElement;
        'usa-peel-card': UsaPeelCardElement;
        'mo-peel-card': UsaPeelCardElement;
        'usa-tile-toss': UsaTileTossElement;
        'mo-tile-toss': UsaTileTossElement;
        'usa-mochi-jump': UsaMochiJumpElement;
        'mo-mochi-jump': UsaMochiJumpElement;
        'usa-twin-title': UsaTwinTitleElement;
        'mo-twin-title': UsaTwinTitleElement;
        'usa-follow-eyes': UsaFollowEyesElement;
        'mo-follow-eyes': UsaFollowEyesElement;
        'usa-magnetic-cluster': UsaMagneticClusterElement;
        'mo-magnetic-cluster': UsaMagneticClusterElement;
        'usa-pinch-stage': UsaPinchStageElement;
        'mo-pinch-stage': UsaPinchStageElement;
        'usa-softbody-panel': UsaSoftbodyPanelElement;
        'mo-softbody-panel': UsaSoftbodyPanelElement;
        'usa-liquid-lens': UsaLiquidLensElement;
        'mo-liquid-lens': UsaLiquidLensElement;
        'usa-iridescent-surface': UsaIridescentSurfaceElement;
        'mo-iridescent-surface': UsaIridescentSurfaceElement;
        'usa-product-stage': UsaProductStageElement;
        'mo-product-stage': UsaProductStageElement;
        'usa-fluid-orb': UsaFluidOrbElement;
        'mo-fluid-orb': UsaFluidOrbElement;
        'usa-ai-stream': UsaAiStreamElement;
        'mo-ai-stream': UsaAiStreamElement;
        'usa-generation-queue': UsaGenerationQueueElement;
        'mo-generation-queue': UsaGenerationQueueElement;
        'usa-node-canvas': UsaNodeCanvasElement;
        'mo-node-canvas': UsaNodeCanvasElement;
        'usa-clip-trimmer': UsaClipTrimmerElement;
        'mo-clip-trimmer': UsaClipTrimmerElement;
        'usa-contextual-toolbar': UsaContextualToolbarElement;
        'mo-contextual-toolbar': UsaContextualToolbarElement;
        'usa-turntable': UsaTurntableElement;
        'mo-turntable': UsaTurntableElement;
        'usa-piano-keys': UsaPianoKeysElement;
        'mo-piano-keys': UsaPianoKeysElement;
        'usa-abacus': UsaAbacusElement;
        'mo-abacus': UsaAbacusElement;
        'usa-combination-lock': UsaCombinationLockElement;
        'mo-combination-lock': UsaCombinationLockElement;
        'usa-balance-scale': UsaBalanceScaleElement;
        'mo-balance-scale': UsaBalanceScaleElement;
        'usa-gear-train': UsaGearTrainElement;
        'mo-gear-train': UsaGearTrainElement;
        'usa-dip-switch': UsaDipSwitchElement;
        'mo-dip-switch': UsaDipSwitchElement;
        'usa-sliding-puzzle': UsaSlidingPuzzleElement;
        'mo-sliding-puzzle': UsaSlidingPuzzleElement;
        'usa-protractor': UsaProtractorElement;
        'mo-protractor': UsaProtractorElement;
        'usa-zipper': UsaZipperElement;
        'mo-zipper': UsaZipperElement;
        'usa-bookshelf': UsaBookshelfElement;
        'mo-bookshelf': UsaBookshelfElement;
        'usa-chess-clock': UsaChessClockElement;
        'mo-chess-clock': UsaChessClockElement;
        'usa-spirit-level': UsaSpiritLevelElement;
        'mo-spirit-level': UsaSpiritLevelElement;
        'usa-calculator': UsaCalculatorElement;
        'mo-calculator': UsaCalculatorElement;
        'usa-ticket-dispenser': UsaTicketDispenserElement;
        'mo-ticket-dispenser': UsaTicketDispenserElement;
        'usa-scoreboard': UsaScoreboardElement;
        'mo-scoreboard': UsaScoreboardElement;
        'usa-stopwatch': UsaStopwatchElement;
        'mo-stopwatch': UsaStopwatchElement;
        'usa-elevator-panel': UsaElevatorPanelElement;
        'mo-elevator-panel': UsaElevatorPanelElement;
        'usa-vending-machine': UsaVendingMachineElement;
        'mo-vending-machine': UsaVendingMachineElement;
        'usa-traffic-light': UsaTrafficLightElement;
        'mo-traffic-light': UsaTrafficLightElement;
        'usa-thermostat': UsaThermostatElement;
        'mo-thermostat': UsaThermostatElement;
        'usa-tic-tac-toe': UsaTicTacToeElement;
        'mo-tic-tac-toe': UsaTicTacToeElement;
        'usa-peg-board': UsaPegBoardElement;
        'mo-peg-board': UsaPegBoardElement;
        'usa-drum-pad': UsaDrumPadElement;
        'mo-drum-pad': UsaDrumPadElement;
        'usa-music-box': UsaMusicBoxElement;
        'mo-music-box': UsaMusicBoxElement;
        'usa-candle': UsaCandleElement;
        'mo-candle': UsaCandleElement;
        'usa-lava-lamp': UsaLavaLampElement;
        'mo-lava-lamp': UsaLavaLampElement;
        'usa-breath-guide': UsaBreathGuideElement;
        'mo-breath-guide': UsaBreathGuideElement;
        'usa-heart-monitor': UsaHeartMonitorElement;
        'mo-heart-monitor': UsaHeartMonitorElement;
        'usa-houseplant': UsaHouseplantElement;
        'mo-houseplant': UsaHouseplantElement;
        'usa-wind-chime': UsaWindChimeElement;
        'mo-wind-chime': UsaWindChimeElement;
        'usa-lighthouse': UsaLighthouseElement;
        'mo-lighthouse': UsaLighthouseElement;
        'usa-tea-cup': UsaTeaCupElement;
        'mo-tea-cup': UsaTeaCupElement;
        'usa-pendulum-clock': UsaPendulumClockElement;
        'mo-pendulum-clock': UsaPendulumClockElement;
        'usa-aquarium': UsaAquariumElement;
        'mo-aquarium': UsaAquariumElement;
        'usa-moon-phase': UsaMoonPhaseElement;
        'mo-moon-phase': UsaMoonPhaseElement;
        'usa-pinwheel': UsaPinwheelElement;
        'mo-pinwheel': UsaPinwheelElement;
        'usa-postage-scale': UsaPostageScaleElement;
        'mo-postage-scale': UsaPostageScaleElement;
        'usa-wax-seal': UsaWaxSealElement;
        'mo-wax-seal': UsaWaxSealElement;
        'usa-postmark': UsaPostmarkElement;
        'mo-postmark': UsaPostmarkElement;
        'usa-pigeonholes': UsaPigeonholesElement;
        'mo-pigeonholes': UsaPigeonholesElement;
        'usa-po-box': UsaPoBoxElement;
        'mo-po-box': UsaPoBoxElement;
        'usa-stamp-sheet': UsaStampSheetElement;
        'mo-stamp-sheet': UsaStampSheetElement;
        'usa-franking-meter': UsaFrankingMeterElement;
        'mo-franking-meter': UsaFrankingMeterElement;
        'usa-pneumatic-tube': UsaPneumaticTubeElement;
        'mo-pneumatic-tube': UsaPneumaticTubeElement;
        'usa-parcel-twine': UsaParcelTwineElement;
        'mo-parcel-twine': UsaParcelTwineElement;
        'usa-letter-opener': UsaLetterOpenerElement;
        'mo-letter-opener': UsaLetterOpenerElement;
        'usa-mail-bag': UsaMailBagElement;
        'mo-mail-bag': UsaMailBagElement;
        'usa-mail-slot': UsaMailSlotElement;
        'mo-mail-slot': UsaMailSlotElement;
        'usa-enlarger-timer': UsaEnlargerTimerElement;
        'mo-enlarger-timer': UsaEnlargerTimerElement;
        'usa-safelight': UsaSafelightElement;
        'mo-safelight': UsaSafelightElement;
        'usa-process-trays': UsaProcessTraysElement;
        'mo-process-trays': UsaProcessTraysElement;
        'usa-film-advance': UsaFilmAdvanceElement;
        'mo-film-advance': UsaFilmAdvanceElement;
        'usa-step-wedge': UsaStepWedgeElement;
        'mo-step-wedge': UsaStepWedgeElement;
        'usa-negative-carrier': UsaNegativeCarrierElement;
        'mo-negative-carrier': UsaNegativeCarrierElement;
        'usa-test-strip': UsaTestStripElement;
        'mo-test-strip': UsaTestStripElement;
        'usa-lens-aperture': UsaLensApertureElement;
        'mo-lens-aperture': UsaLensApertureElement;
        'usa-chem-thermometer': UsaChemThermometerElement;
        'mo-chem-thermometer': UsaChemThermometerElement;
        'usa-enlarging-easel': UsaEnlargingEaselElement;
        'mo-enlarging-easel': UsaEnlargingEaselElement;
        'usa-paper-trimmer': UsaPaperTrimmerElement;
        'mo-paper-trimmer': UsaPaperTrimmerElement;
        'usa-paper-safe': UsaPaperSafeElement;
        'mo-paper-safe': UsaPaperSafeElement;
        'usa-sewing-machine': UsaSewingMachineElement;
        'mo-sewing-machine': UsaSewingMachineElement;
        'usa-thread-tension': UsaThreadTensionElement;
        'mo-thread-tension': UsaThreadTensionElement;
        'usa-steam-iron': UsaSteamIronElement;
        'mo-steam-iron': UsaSteamIronElement;
        'usa-bobbin-winder': UsaBobbinWinderElement;
        'mo-bobbin-winder': UsaBobbinWinderElement;
        'usa-seam-gauge': UsaSeamGaugeElement;
        'mo-seam-gauge': UsaSeamGaugeElement;
        'usa-size-chart': UsaSizeChartElement;
        'mo-size-chart': UsaSizeChartElement;
        'usa-fabric-bolt': UsaFabricBoltElement;
        'mo-fabric-bolt': UsaFabricBoltElement;
        'usa-embroidery-hoop': UsaEmbroideryHoopElement;
        'mo-embroidery-hoop': UsaEmbroideryHoopElement;
        'usa-knitting-counter': UsaKnittingCounterElement;
        'mo-knitting-counter': UsaKnittingCounterElement;
        'usa-button-gauge': UsaButtonGaugeElement;
        'mo-button-gauge': UsaButtonGaugeElement;
        'usa-watch-crown': UsaWatchCrownElement;
        'mo-watch-crown': UsaWatchCrownElement;
        'usa-vernier-caliper': UsaVernierCaliperElement;
        'mo-vernier-caliper': UsaVernierCaliperElement;
        'usa-drafting-compass': UsaDraftingCompassElement;
        'mo-drafting-compass': UsaDraftingCompassElement;
        'usa-slide-rule': UsaSlideRuleElement;
        'mo-slide-rule': UsaSlideRuleElement;
        'usa-grainline': UsaGrainlineElement;
        'mo-grainline': UsaGrainlineElement;
        'usa-button-sewing': UsaButtonSewingElement;
        'mo-button-sewing': UsaButtonSewingElement;
        'usa-compass': UsaCompassElement;
        'mo-compass': UsaCompassElement;
        'usa-barometer': UsaBarometerElement;
        'mo-barometer': UsaBarometerElement;
        'usa-rain-gauge': UsaRainGaugeElement;
        'mo-rain-gauge': UsaRainGaugeElement;
        'usa-anemometer': UsaAnemometerElement;
        'mo-anemometer': UsaAnemometerElement;
        'usa-sundial': UsaSundialElement;
        'mo-sundial': UsaSundialElement;
        'usa-campfire': UsaCampfireElement;
        'mo-campfire': UsaCampfireElement;
        'usa-star-finder': UsaStarFinderElement;
        'mo-star-finder': UsaStarFinderElement;
        'usa-trail-map': UsaTrailMapElement;
        'mo-trail-map': UsaTrailMapElement;
        'usa-lantern': UsaLanternElement;
        'mo-lantern': UsaLanternElement;
        'usa-kite': UsaKiteElement;
        'mo-kite': UsaKiteElement;
        'usa-binoculars': UsaBinocularsElement;
        'mo-binoculars': UsaBinocularsElement;
        'usa-firefly-jar': UsaFireflyJarElement;
        'mo-firefly-jar': UsaFireflyJarElement;
        'usa-glass-folder': UsaGlassFolderElement;
        'mo-glass-folder': UsaGlassFolderElement;
        'usa-sand-player': UsaSandPlayerElement;
        'mo-sand-player': UsaSandPlayerElement;
        'usa-frost-card': UsaFrostCardElement;
        'mo-frost-card': UsaFrostCardElement;
        'usa-studio-rail': UsaStudioRailElement;
        'mo-studio-rail': UsaStudioRailElement;
        'usa-fluted-glass': UsaFlutedGlassElement;
        'mo-fluted-glass': UsaFlutedGlassElement;
        'usa-particle-orb': UsaParticleOrbElement;
        'mo-particle-orb': UsaParticleOrbElement;
        'usa-celebrate': UsaCelebrateElement;
        'mo-celebrate': UsaCelebrateElement;
        'usa-drop-control': UsaDropControlElement;
        'mo-drop-control': UsaDropControlElement;
        'usa-cable-connect': UsaCableConnectElement;
        'mo-cable-connect': UsaCableConnectElement;
        'usa-warm-moment': UsaWarmMomentElement;
        'mo-warm-moment': UsaWarmMomentElement;
        'usa-fluff-mascot': UsaFluffMascotElement;
        'mo-fluff-mascot': UsaFluffMascotElement;
        'usa-jelly-switch': UsaJellySwitchElement;
        'mo-jelly-switch': UsaJellySwitchElement;
        'usa-tick-gauge': UsaTickGaugeElement;
        'mo-tick-gauge': UsaTickGaugeElement;
        'usa-peel-button': UsaPeelButtonElement;
        'mo-peel-button': UsaPeelButtonElement;
        'usa-refract-bar': UsaRefractBarElement;
        'mo-refract-bar': UsaRefractBarElement;
        'usa-glance-card': UsaGlanceCardElement;
        'mo-glance-card': UsaGlanceCardElement;
        'usa-flow-edge': UsaFlowEdgeElement;
        'mo-flow-edge': UsaFlowEdgeElement;
        'usa-ribbon-player': UsaRibbonPlayerElement;
        'mo-ribbon-player': UsaRibbonPlayerElement;
        'usa-download-glow': UsaDownloadGlowElement;
        'mo-download-glow': UsaDownloadGlowElement;
        'usa-bunny-state': UsaBunnyStateElement;
        'mo-bunny-state': UsaBunnyStateElement;
        'usa-paw-refresh': UsaPawRefreshElement;
        'mo-paw-refresh': UsaPawRefreshElement;
        'usa-glass-button': UsaGlassButtonElement;
        'mo-glass-button': UsaGlassButtonElement;
        'usa-glass-action-button': UsaGlassActionButtonElement;
        'mo-glass-action-button': UsaGlassActionButtonElement;
        'usa-glass-sweep': UsaGlassSweepElement;
        'mo-glass-sweep': UsaGlassSweepElement;
        'usa-glass-tabs': UsaGlassTabsElement;
        'mo-glass-tabs': UsaGlassTabsElement;
        'usa-glass-badge': UsaGlassBadgeElement;
        'mo-glass-badge': UsaGlassBadgeElement;
        'usa-glass-slide-confirm': UsaGlassSlideConfirmElement;
        'mo-glass-slide-confirm': UsaGlassSlideConfirmElement;
        'usa-glass-card': UsaGlassCardElement;
        'mo-glass-card': UsaGlassCardElement;
        'usa-glass-slider': UsaGlassSliderElement;
        'mo-glass-slider': UsaGlassSliderElement;
        'usa-glass-switch': UsaGlassSwitchElement;
        'mo-glass-switch': UsaGlassSwitchElement;
        'usa-glass-checkbox': UsaGlassCheckboxElement;
        'mo-glass-checkbox': UsaGlassCheckboxElement;
        'usa-glass-select': UsaGlassSelectElement;
        'mo-glass-select': UsaGlassSelectElement;
        'usa-glass-button-group': UsaGlassButtonGroupElement;
        'mo-glass-button-group': UsaGlassButtonGroupElement;
        'usa-glass-dropdown': UsaGlassDropdownElement;
        'mo-glass-dropdown': UsaGlassDropdownElement;
        'usa-glass-popover': UsaGlassPopoverElement;
        'mo-glass-popover': UsaGlassPopoverElement;
        'usa-glass-menu': UsaGlassMenuElement;
        'mo-glass-menu': UsaGlassMenuElement;
        'usa-glass-search': UsaGlassSearchElement;
        'mo-glass-search': UsaGlassSearchElement;
        'usa-glass-input': UsaGlassInputElement;
        'mo-glass-input': UsaGlassInputElement;
        'usa-glass-dialog': UsaGlassDialogElement;
        'mo-glass-dialog': UsaGlassDialogElement;
        'usa-glass-accordion': UsaGlassAccordionElement;
        'mo-glass-accordion': UsaGlassAccordionElement;
        'usa-glass-toaster': UsaGlassToasterElement;
        'mo-glass-toaster': UsaGlassToasterElement;
        'usa-glass-date-reel': UsaGlassDateReelElement;
        'mo-glass-date-reel': UsaGlassDateReelElement;
        'usa-line-loop': UsaLineLoopElement;
        'mo-line-loop': UsaLineLoopElement;
        'usa-light-loader': UsaLightLoaderElement;
        'mo-light-loader': UsaLightLoaderElement;
        'usa-pixel-status': UsaPixelStatusElement;
        'mo-pixel-status': UsaPixelStatusElement;
        'usa-agent-run': UsaAgentRunElement;
        'mo-agent-run': UsaAgentRunElement;
        'usa-dot-matrix-gen': UsaDotMatrixGenElement;
        'mo-dot-matrix-gen': UsaDotMatrixGenElement;
        'usa-agent-desk': UsaAgentDeskElement;
        'mo-agent-desk': UsaAgentDeskElement;
        'usa-moment-tile': UsaMomentTileElement;
        'mo-moment-tile': UsaMomentTileElement;
        'usa-moment-grid': UsaMomentGridElement;
        'mo-moment-grid': UsaMomentGridElement;
        'usa-light-study': UsaLightStudyElement;
        'mo-light-study': UsaLightStudyElement;
        'usa-squircle': UsaSquircleElement;
        'mo-squircle': UsaSquircleElement;
        'usa-gradient-editor': UsaGradientEditorElement;
        'mo-gradient-editor': UsaGradientEditorElement;
        'usa-tone-curve': UsaToneCurveElement;
        'mo-tone-curve': UsaToneCurveElement;
        'usa-audio-mixer': UsaAudioMixerElement;
        'mo-audio-mixer': UsaAudioMixerElement;
        'usa-contact-sheet': UsaContactSheetElement;
        'mo-contact-sheet': UsaContactSheetElement;
        'usa-storyboard': UsaStoryboardElement;
        'mo-storyboard': UsaStoryboardElement;
        'usa-rotary-dial': UsaRotaryDialElement;
        'mo-rotary-dial': UsaRotaryDialElement;
        'usa-cassette-tape': UsaCassetteTapeElement;
        'mo-cassette-tape': UsaCassetteTapeElement;
        'usa-polaroid-print': UsaPolaroidPrintElement;
        'mo-polaroid-print': UsaPolaroidPrintElement;
        'usa-radio-tuner': UsaRadioTunerElement;
        'mo-radio-tuner': UsaRadioTunerElement;
        'usa-nixie-tube': UsaNixieTubeElement;
        'mo-nixie-tube': UsaNixieTubeElement;
        'usa-metronome': UsaMetronomeElement;
        'mo-metronome': UsaMetronomeElement;
        'usa-label-maker': UsaLabelMakerElement;
        'mo-label-maker': UsaLabelMakerElement;
        'usa-tape-measure': UsaTapeMeasureElement;
        'mo-tape-measure': UsaTapeMeasureElement;
        'usa-newton-cradle': UsaNewtonCradleElement;
        'mo-newton-cradle': UsaNewtonCradleElement;
        'usa-snow-globe': UsaSnowGlobeElement;
        'mo-snow-globe': UsaSnowGlobeElement;
        'usa-rubber-stamp': UsaRubberStampElement;
        'mo-rubber-stamp': UsaRubberStampElement;
        'usa-hourglass': UsaHourglassElement;
        'mo-hourglass': UsaHourglassElement;
        'usa-dice-roll': UsaDiceRollElement;
        'mo-dice-roll': UsaDiceRollElement;
        'usa-fortune-cookie': UsaFortuneCookieElement;
        'mo-fortune-cookie': UsaFortuneCookieElement;
        'usa-sand-rake': UsaSandRakeElement;
        'mo-sand-rake': UsaSandRakeElement;
        'usa-tear-pad': UsaTearPadElement;
        'mo-tear-pad': UsaTearPadElement;
        'usa-bell-toggle': UsaBellToggleElement;
        'mo-bell-toggle': UsaBellToggleElement;
        'usa-tristate-check': UsaTristateCheckElement;
        'mo-tristate-check': UsaTristateCheckElement;
        'usa-scatter-field': UsaScatterFieldElement;
        'mo-scatter-field': UsaScatterFieldElement;
        'usa-lens-stack': UsaLensStackElement;
        'mo-lens-stack': UsaLensStackElement;
        'usa-iris-diaphragm': UsaIrisDiaphragmElement;
        'mo-iris-diaphragm': UsaIrisDiaphragmElement;
        'usa-contour-relief': UsaContourReliefElement;
        'mo-contour-relief': UsaContourReliefElement;
        'usa-select': UsaSelectElement;
        'mo-select': UsaSelectElement;
        'usa-combobox': UsaComboboxElement;
        'mo-combobox': UsaComboboxElement;
        'usa-multi-select': UsaMultiSelectElement;
        'mo-multi-select': UsaMultiSelectElement;
        'usa-textarea': UsaTextareaElement;
        'mo-textarea': UsaTextareaElement;
        'usa-search-field': UsaSearchFieldElement;
        'mo-search-field': UsaSearchFieldElement;
        'usa-form-stepper': UsaFormStepperElement;
        'mo-form-stepper': UsaFormStepperElement;
        'usa-number-stepper': UsaNumberStepperElement;
        'mo-number-stepper': UsaNumberStepperElement;
        'usa-password': UsaPasswordElement;
        'mo-password': UsaPasswordElement;
        'usa-range-slider': UsaRangeSliderElement;
        'mo-range-slider': UsaRangeSliderElement;
        'usa-consent': UsaConsentElement;
        'mo-consent': UsaConsentElement;
        'usa-cta-popup': UsaCtaPopupElement;
        'mo-cta-popup': UsaCtaPopupElement;
        'usa-validation-summary': UsaValidationSummaryElement;
        'mo-validation-summary': UsaValidationSummaryElement;
        'usa-gravity-well': UsaGravityWellElement;
        'mo-gravity-well': UsaGravityWellElement;
        'usa-liquid-metal': UsaLiquidMetalElement;
        'mo-liquid-metal': UsaLiquidMetalElement;
        'usa-reaction-field': UsaReactionFieldElement;
        'mo-reaction-field': UsaReactionFieldElement;
        'usa-ink-flow': UsaInkFlowElement;
        'mo-ink-flow': UsaInkFlowElement;
        'usa-fluid-type': UsaFluidTypeElement;
        'mo-fluid-type': UsaFluidTypeElement;
        'usa-magnetic-field': UsaMagneticFieldElement;
        'mo-magnetic-field': UsaMagneticFieldElement;
        'usa-elastic-mesh': UsaElasticMeshElement;
        'mo-elastic-mesh': UsaElasticMeshElement;
        'usa-spring-lab': UsaSpringLabElement;
        'mo-spring-lab': UsaSpringLabElement;
        'usa-bezier-lab': UsaBezierLabElement;
        'mo-bezier-lab': UsaBezierLabElement;
        'usa-text-loupe': UsaTextLoupeElement;
        'mo-text-loupe': UsaTextLoupeElement;
        'usa-revision-reveal': UsaRevisionRevealElement;
        'mo-revision-reveal': UsaRevisionRevealElement;
        'usa-hold-action': UsaHoldActionElement;
        'mo-hold-action': UsaHoldActionElement;
        'usa-scrub-number': UsaScrubNumberElement;
        'mo-scrub-number': UsaScrubNumberElement;
        'usa-flight-status': UsaFlightStatusElement;
        'mo-flight-status': UsaFlightStatusElement;
        'usa-transit-progress': UsaTransitProgressElement;
        'mo-transit-progress': UsaTransitProgressElement;
        'usa-sun-timeline': UsaSunTimelineElement;
        'mo-sun-timeline': UsaSunTimelineElement;
        'usa-delivery-tracker': UsaDeliveryTrackerElement;
        'mo-delivery-tracker': UsaDeliveryTrackerElement;
        'usa-glucose-sparkline': UsaGlucoseSparklineElement;
        'mo-glucose-sparkline': UsaGlucoseSparklineElement;
        'usa-coffee-timer': UsaCoffeeTimerElement;
        'mo-coffee-timer': UsaCoffeeTimerElement;
        'usa-vital-wave': UsaVitalWaveElement;
        'mo-vital-wave': UsaVitalWaveElement;
        'usa-orbit-pass': UsaOrbitPassElement;
        'mo-orbit-pass': UsaOrbitPassElement;
        'usa-meter-countdown': UsaMeterCountdownElement;
        'mo-meter-countdown': UsaMeterCountdownElement;
        'usa-race-telemetry': UsaRaceTelemetryElement;
        'mo-race-telemetry': UsaRaceTelemetryElement;
        'usa-workout-player': UsaWorkoutPlayerElement;
        'mo-workout-player': UsaWorkoutPlayerElement;
        'usa-status-pill': UsaStatusPillElement;
        'mo-status-pill': UsaStatusPillElement;
        'usa-ride-status': UsaRideStatusElement;
        'mo-ride-status': UsaRideStatusElement;
        'usa-route-sparkline': UsaRouteSparklineElement;
        'mo-route-sparkline': UsaRouteSparklineElement;
        'usa-activity-wall': UsaActivityWallElement;
        'mo-activity-wall': UsaActivityWallElement;
        'usa-luminous-switch': UsaLuminousSwitchElement;
        'mo-luminous-switch': UsaLuminousSwitchElement;
        'usa-particle-icon': UsaParticleIconElement;
        'mo-particle-icon': UsaParticleIconElement;
        'usa-particle-button': UsaParticleButtonElement;
        'mo-particle-button': UsaParticleButtonElement;
        'usa-halo-segmented': UsaHaloSegmentedElement;
        'mo-halo-segmented': UsaHaloSegmentedElement;
        'usa-halo-slider': UsaHaloSliderElement;
        'mo-halo-slider': UsaHaloSliderElement;
        'usa-orbit-progress': UsaOrbitProgressElement;
        'mo-orbit-progress': UsaOrbitProgressElement;
        'usa-carousel': UsaCarouselElement;
        'usa-mega-menu': UsaMegaMenuElement;
        'mo-mega-menu': UsaMegaMenuElement;
        'usa-nav-flyout': UsaNavFlyoutElement;
        'mo-nav-flyout': UsaNavFlyoutElement;
        'usa-fullscreen-menu': UsaFullscreenMenuElement;
        'mo-fullscreen-menu': UsaFullscreenMenuElement;
        'usa-breadcrumbs': UsaBreadcrumbsElement;
        'mo-breadcrumbs': UsaBreadcrumbsElement;
        'usa-tab-bar': UsaTabBarElement;
        'usa-disclosure': UsaDisclosureElement;
        'usa-stories': UsaStoriesElement;
        'usa-toast-stack': UsaToastStackElement;
        'usa-modal': UsaModalElement;
        'usa-sheet': UsaSheetElement;
        'usa-menu': UsaMenuElement;
        'usa-progress-ring': UsaProgressRingElement;
        'usa-odometer': UsaOdometerElement;
        'usa-skeleton-reveal': UsaSkeletonRevealElement;
        'usa-star-rating': UsaStarRatingElement;
        'usa-milestones': UsaMilestonesElement;
        'usa-masonry-flow': UsaMasonryFlowElement;
        'usa-compare': UsaCompareElement;
        'usa-cube-gallery': UsaCubeGalleryElement;
        'usa-dock': UsaDockElement;
        'usa-nav-morph': UsaNavMorphElement;
        'usa-menu-toggle': UsaMenuToggleElement;
        'usa-tip': UsaTipElement;
        'usa-stepper': UsaStepperElement;
        'usa-pagination': UsaPaginationElement;
        'usa-segmented': UsaSegmentedElement;
        'usa-switch': UsaSwitchElement;
        'usa-kanban': UsaKanbanElement;
        'usa-swipe-deck': UsaSwipeDeckElement;
        'usa-weather-card': UsaWeatherCardElement;
        'usa-pull-cord': UsaPullCordElement;
        'usa-date-picker': UsaDatePickerElement;
        'usa-color-picker': UsaColorPickerElement;
        'usa-file-drop': UsaFileDropElement;
        'usa-keyframe-editor': UsaKeyframeEditorElement;
        'usa-music-player': UsaMusicPlayerElement;
        'usa-volume-knob': UsaVolumeKnobElement;
        'usa-equalizer': UsaEqualizerElement;
        'usa-lyrics': UsaLyricsElement;
        'usa-bar-chart': UsaBarChartElement;
        'usa-gauge': UsaGaugeElement;
        'usa-sparkline': UsaSparklineElement;
        'usa-kpi': UsaKpiElement;
        'usa-add-to-cart': UsaAddToCartElement;
        'usa-cart-drawer': UsaCartDrawerElement;
        'usa-product-gallery': UsaProductGalleryElement;
        'usa-countdown': UsaCountdownElement;
        'usa-message-list': UsaMessageListElement;
        'usa-reactions': UsaReactionsElement;
        'usa-notification-bell': UsaNotificationBellElement;
        'usa-presence': UsaPresenceElement;
        'usa-leaderboard': UsaLeaderboardElement;
        'usa-xp-bar': UsaXpBarElement;
        'usa-badge-wall': UsaBadgeWallElement;
        'usa-prize-wheel': UsaPrizeWheelElement;
        'usa-globe': UsaGlobeElement;
        'usa-location-card': UsaLocationCardElement;
        'usa-field': UsaFieldElement;
        'usa-otp': UsaOtpElement;
        'usa-upload-progress': UsaUploadProgressElement;
        'usa-chat-composer': UsaChatComposerElement;
        'usa-suggestion-chips': UsaSuggestionChipsElement;
        'usa-voice-button': UsaVoiceButtonElement;
        'usa-command-palette': UsaCommandPaletteElement;
        'usa-shortcut': UsaShortcutElement;
        'usa-clock-control': UsaClockControlElement;
        'usa-hydrate': UsaHydrateElement;
        'usa-red-envelope': UsaRedEnvelopeElement;
        'usa-festival-banner': UsaFestivalBannerElement;
        'usa-terminal': UsaTerminalElement;
        'usa-retro-button': UsaRetroButtonElement;
        'usa-organic-card': UsaOrganicCardElement;
        'usa-liquid-nav': UsaLiquidNavElement;
        'usa-hud-panel': UsaHudPanelElement;
        'usa-radar': UsaRadarElement;
        'usa-sticky-wall': UsaStickyWallElement;
        'usa-sketch-chart': UsaSketchChartElement;
        'usa-theme-switcher': UsaThemeSwitcherElement;
        'usa-theme-surface': UsaThemeSurfaceElement;
        'usa-gyro-card': UsaGyroCardElement;
        'usa-gesture-sticker': UsaGestureStickerElement;
        'usa-panorama': UsaPanoramaElement;
        'usa-spatial-card': UsaSpatialCardElement;
        'usa-code-export': UsaCodeExportElement;
        'usa-prop-panel': UsaPropPanelElement;
        'usa-motion': UsaMotionElement;
        'usa-plugin-store': UsaPluginStoreElement;
        'usa-chapter-nav': UsaChapterNavElement;
        'usa-scene': UsaSceneElement;
        'usa-lottie': UsaLottieElement;
        'usa-lottie-icon': UsaLottieIconElement;
        'usa-gen-art': UsaGenArtElement;
        'usa-bg-generator': UsaBgGeneratorElement;
        'usa-video-card': UsaVideoCardElement;
        'usa-hero-video': UsaHeroVideoElement;
        'usa-motion-prefs': UsaMotionPrefsElement;
        'usa-pause-all': UsaPauseAllElement;
        'usa-perf-monitor': UsaPerfMonitorElement;
        'usa-worker-canvas': UsaWorkerCanvasElement;
        'usa-motion-spec': UsaMotionSpecElement;
        'usa-native-preview': UsaNativePreviewElement;
        'usa-plugin-card': UsaPluginCardElement;
        'usa-install-button': UsaInstallButtonElement;
        'usa-scroll-scene': UsaScrollSceneElement;
        'usa-motion-inspector': UsaMotionInspectorElement;
        'usa-route-transition': UsaRouteTransitionElement;
        'usa-text-splitter': UsaTextSplitterElement;
        'usa-scroll-ring': UsaScrollRingElement;
        'usa-parallax-layers': UsaParallaxLayersElement;
        'usa-smooth-scroll': UsaSmoothScrollElement;
        'usa-gl-scene': UsaGlSceneElement;
        'usa-gpu-particles': UsaGpuParticlesElement;
        'usa-shader-backdrop': UsaShaderBackdropElement;
        'usa-lottie-player': UsaLottiePlayerElement;
        'usa-rive': UsaRiveElement;
        'usa-token-editor': UsaTokenEditorElement;
        'usa-physics-playground': UsaPhysicsPlaygroundElement;
        'usa-motion-prompt': UsaMotionPromptElement;
    }
}

export { DEFAULT_STAGES as AGENT_STAGES, ALIGNMENTS, ARM_END, ARM_REST, ARM_START, ASCII_RAMP, ASCII_SCENES, BACKDROP_PRESETS, BUNNY_STATES, CAROUSEL_EFFECTS, DEFAULT_LEVELS as CELEBRATE_LEVELS, CONFETTI_COLORS, CUE_KINDS, DIAL_DIGITS, DIAL_GAP, DIAL_STOP, DIE_FACES, DITHER_COLORS, DITHER_SHAPES, DIVIDER_SHAPES, EMOJI, EMPTY_ICONS, EQ_PRESETS, FESTIVAL_THEMES, FLUFF_MOODS, FOLDER_PHOTOS, GEN_STAGES, GLANCE_CARDS, GLASS_DEMOS, GLASS_ICONS, GLOW_COLORS, GLOW_STATES, GRADIENT_KINDS, ICONS, ICON_CATEGORIES, ICON_GROUPS, ICON_MOTIONS, ICON_SVG_ATTRS, ICON_TRIGGERS, JOB_STATES, KEY_ROW, LIGHT_LOADERS, LIGHT_STUDIES, LIGHT_TINTS, LINE_LOOPS, LOADER_BREATH, LOOK_FAMILIES, LOOK_FEELS, LOOK_PALETTES, LOOK_TREATMENTS, LOOP_BREATH, LOTTIE_ICONS, MATERIALS, MATRIX_SCENES, MENU_EFFECTS, MODAL_EFFECTS, MOMENT_DARK, MOMENT_LIGHT, MOMENT_TILES, NAV_INDICATORS, ORB_STAGES, ORB_STATES, ORB_WORDS, PAD_KEYS, PARTICLE_DRAW_WGSL, PARTICLE_SIM_WGSL, PEEK_EDGES, PEEL_CORNERS, PHYSICS_PRESETS, PIP_CORNERS, PIXEL_STATES, POST_PASSES, PRESENCE_STATES, PRINT_TAIL_ROWS, PROGRESS_VARIANTS, RETRO_VARIANTS, RIVE_CDN, RIVE_PEER, RULER_MAX_STEPS, SCATTER_MAX_COLUMNS, SEGMENTED_VARIANTS, SHARE_TARGETS, SHEET_SIDES, SHOT_MOVES, SKELETON_VARIANTS, SPARK_VARIANTS, STRENGTH_WORDS, SWEEP_PALETTES, SWITCH_VARIANTS, SYNODIC, TAB_INDICATORS, TEAR_DISTANCE, TEAS, TIP_PLACEMENTS, TOAST_POSITIONS, TOGGLE_VARIANTS, TONE_PRESETS, WARM_MOMENTS, WEATHER_CONDITIONS, WIDGETS, WIDGET_TAGS, WORKER_SCENES, WORKER_SCENE_FNS, abacusDigits, abacusValue, adaptiveRadius, addTags, adoptLooks, formatSeconds as agentSeconds, seeded$3 as agentSeeded, stageAt as agentStageAt, parseStages as agentStages, totalSeconds as agentTotalSeconds, alignDigits, angleFrom, angleKind, angleTo, applyLook, arcDash, armAngle, armProgress, arrowTile, asciiFrame, asciiRows, audible, backgroundCss, badgeProgress, badgeText, bayerAt, bayerMatrix, beadTouch, beamPath, beamTilt, beatIn, beatMs, bellBadge, bellSwing, seeded$1 as benchSeeded, bitText, bitsOf, blinkGap, bodyAtRest, bpmAt, breathDepthOf, breathLap, breathShift, bubbleAt, bubbleDrift, bunnyState, burstPoints, cablePath, cairn, calcFormat, calcInit, calcKey, calcRun, calcStep, canSlide, cartTotal, burstPlan as celebrateBurstPlan, parseColors as celebrateColors, dotLook as celebrateDotLook, launchPiece as celebrateLaunchPiece, levelFor as celebrateLevelFor, parseLevels as celebrateLevels, pieceAlpha as celebratePieceAlpha, pieceDone as celebratePieceDone, rainPiece as celebrateRainPiece, seeded$2 as celebrateSeeded, stepPiece as celebrateStepPiece, clampSteps as celebrateSteps, clampValue as celebrateValue, cellMark, chainPath, changeCoins, changedSpan, charFor, chimeStep, circlePath, clampSplit, clampTo, clampWindow, cleanColor, cleanPathData, clearedShare, clipPeaks, clipTime, clipWindow, clockAngles, clockDigits, clockFace, clockLabel, pendulumAngle$1 as clockPendulumAngle, clockTime, clusterAtRest, clusterSeed, clusterStep, coast, codeChars, coinRotation, coinSide, colorAt, luminance$1 as colorLuminance, compactCount, compareKeys, composeTables, copyText, cornerParams, cornerPoint, cornerStep, counterText, coverRadius, crackPhase, cradleClicks, cradleLift, cradleSwing, createPop as createGlassPop, crossedTubes, cruise, curvePath, curveTable, dampedAt, dayNumber, dayText, dbText, dbToFader, dbToGain, deadZone, defineAbacus, defineActivityWall, defineAddToCart, defineAgentDesk, defineAgentRun, defineAiStream, defineAlignSwitch, defineAnalogStick, defineAnemometer, defineAnnouncementBar, defineAquarium, defineAsciiPrint, defineAudioMixer, defineBadgeWall, defineBalanceScale, defineBarChart, defineBarRace, defineBarometer, defineBellToggle, defineBento, defineBezierLab, defineBgGenerator, defineBinoculars, defineBloomToggle, defineBobbinWinder, defineBookshelf, defineBorderBeam, defineBounceButton, defineBreadcrumbs, defineBreathGuide, defineBreathOrb, defineBulgeVolume, defineBulletChart, defineBunnyState, defineButtonGauge, defineButtonSewing, defineCableConnect, defineCalculator, defineCalendarStrip, defineCampfire, defineCandle, defineCarousel, defineCartBadge, defineCartDrawer, defineCassetteTape, defineCelebrate, defineCenterBars, defineChapterNav, defineChatComposer, defineChatHead, defineChecklist, defineChemThermometer, defineChessClock, defineChipInput, defineCircularText, defineClipTrimmer, defineClockControl, defineClothesline, defineCodeExport, defineCodeShake, defineCodeTabs, defineCoffeeTimer, defineColorPicker, defineColorSwatches, defineCombinationLock, defineCombobox, defineCommandPalette, defineCommentThread, defineCompare, defineComparisonTable, defineCompass, defineConnectBeam, defineConsent, defineContactSheet, defineContentsIsland, defineContextMenu, defineContextualToolbar, defineContourRelief, defineCopyButton, defineCountdown, defineCtaPopup, defineCubeGallery, defineCutReveal, defineDataTable, defineDatePicker, defineDeliveryTracker, defineDesktopWindows, defineDiceRoll, defineDiffViewer, defineDipSwitch, defineDisclosure, defineDitherGradient, defineDock, defineDominoRow, defineDonutChart, defineDotMatrixGen, defineDotPlot, defineDownloadButton, defineDownloadGlow, defineDownloadMenu, defineDraftingCompass, defineDropControl, defineDrumPad, defineEclipseToggle, defineEdgeGlow, defineElasticAccordion, defineElasticFrame, defineElasticMesh, defineElasticScroll, defineElasticSlider, defineElasticString, defineElevatorPanel, defineEmbroideryHoop, defineEmojiPicker, defineEmptyState, defineEnlargerTimer, defineEnlargingEasel, defineEqualizer, defineExpandCards, defineFabricBolt, defineFanCarousel, defineFestivalBanner, defineField, defineFileDrop, defineFileTree, defineFilmAdvance, defineFilterChips, defineFireflyJar, defineFlashlightTabs, defineFlightStatus, defineFlingDial, defineFlingMarquee, defineFlingRuler, defineFlingTabs, defineFlipCoin, defineFloatBubbles, defineFlowEdge, defineFluffMascot, defineFluidOrb, defineFluidType, defineFlutedGlass, defineFollowEyes, defineFormStepper, defineFortuneCookie, defineFrankingMeter, defineFrostCard, defineFullscreenMenu, defineFunnelChart, defineGantt, defineGauge, defineGearTrain, defineGenArt, defineGenerationQueue, defineGestureSticker, defineGlScene, defineGlanceCard, defineGlassAccordion, defineGlassActionButton, defineGlassBadge, defineGlassButton, defineGlassButtonGroup, defineGlassCard, defineGlassCheckbox, defineGlassDateReel, defineGlassDialog, defineGlassDropdown, defineGlassFolder, defineGlassInput, defineGlassMenu, defineGlassPopover, defineGlassSearch, defineGlassSelect, defineGlassSlideConfirm, defineGlassSlider, defineGlassSweep, defineGlassSwitch, defineGlassTabs, defineGlassToaster, defineGlobe, defineGlucoseSparkline, defineGpuParticles, defineGradientEditor, defineGrainline, defineGravityWell, defineGrooveToggle, defineGyroCard, defineHaloSegmented, defineHaloSlider, defineHeartMonitor, defineHeatmap, defineHelpfulVote, defineHeroVideo, defineHoldAction, defineHorizontalScroll, defineHotspots, defineHourglass, defineHouseplant, defineHoverCard, defineHoverRevealList, defineHudPanel, defineHueOrbit, defineHydrate, defineIcon, defineIconPicker, defineImageTrail, defineImageTunnel, defineInfiniteScroll, defineInfinityLoop, defineInkFlow, defineInkSwitch, defineInlineEdit, defineInstallButton, defineIridescentSurface, defineIrisDiaphragm, defineJellyButton, defineJellyCube, defineJellySwitch, defineJsonViewer, defineKanban, defineKeyframeEditor, defineKite, defineKnittingCounter, defineKpi, defineLabelMaker, defineLantern, defineLavaLamp, defineLeaderboard, defineLeafTabs, defineLensAperture, defineLensStack, defineLetterOpener, defineLetterSwap, defineLightLoader, defineLightStudy, defineLightbox, defineLighthouse, defineLineChart, defineLineLoop, defineLiquidGlass, defineLiquidLens, defineLiquidMetal, defineLiquidNav, defineLocationCard, defineLottie, defineLottieIcon, defineLottiePlayer, defineLuminousSwitch, defineLyrics, defineMagnetLines, defineMagneticCluster, defineMagneticField, defineMailBag, defineMailSlot, defineMasonryFlow, defineMegaMenu, defineMentionInput, defineMenu, defineMenuToggle, defineMergeDrops, defineMessageList, defineMeteors, defineMeterCountdown, defineMetronome, defineMicro, defineMicroButton, defineMicroCheckbox, defineMicroInput, defineMicroSegmented, defineMicroSlider, defineMicroStepper, defineMicroSwitch, defineMilestones, defineMochiJump, defineModal, defineMomentGrid, defineMomentTile, defineMoonPhase, defineMorphCard, defineMotion, defineMotionInspector, defineMotionPrefs, defineMotionPrompt, defineMotionSpec, defineMultiSelect, defineMusicBox, defineMusicPlayer, defineNativePreview, defineNavFlyout, defineNavMorph, defineNegativeCarrier, defineNewtonCradle, defineNixieTube, defineNodeCanvas, defineNotchSlider, defineNotificationBell, defineNumberStepper, defineOdometer, defineOrbitGallery, defineOrbitPass, defineOrbitProgress, defineOrbitRings, defineOrganicCard, defineOtp, definePageFlip, definePagination, definePanorama, definePaperPlane, definePaperSafe, definePaperTrimmer, defineParallaxLayers, defineParcelTwine, defineParticleButton, defineParticleIcon, defineParticleOrb, definePassword, definePathMotion, definePauseAll, definePawRefresh, definePebbleRating, definePeekBuddy, definePeelButton, definePeelCard, definePegBoard, definePendulumClock, definePerfMonitor, definePhysicsPlayground, definePianoKeys, definePigeonholes, definePinchStage, definePinwheel, definePixelStatus, definePixelTransition, definePlanPicker, definePluginCard, definePluginStore, definePneumaticTube, definePoBox, definePolaroidPrint, definePostageScale, definePostmark, definePresence, definePricing, definePrizeWheel, defineProcessTrays, defineProductGallery, defineProductStage, defineProgressRing, defineProgressTabs, definePropPanel, defineProtractor, definePullCord, defineQuarterRing, defineRaceTelemetry, defineRadar, defineRadialBars, defineRadialMenu, defineRadioTuner, defineRainGauge, defineRangeSlider, defineRatingBars, defineReactionField, defineReactions, defineReadMore, defineRedEnvelope, defineRefractBar, defineRetroButton, defineRetroGrid, defineRevealFooter, defineRevisionReveal, defineRibbonPlayer, defineRideStatus, defineRippleGrid, defineRive, defineRockerSwitch, defineRotaryDial, defineRouteSparkline, defineRouteTransition, defineRubberStamp, defineSafelight, defineSandPlayer, defineSandRake, defineScatterField, defineScene, defineScoreboard, defineScratchCard, defineScrollBg, defineScrollCue, defineScrollRing, defineScrollScene, defineScrollVelocity, defineScrollZoom, defineScrollspy, defineScrubNumber, defineScrubWave, defineSeamGauge, defineSearchBar, defineSearchField, defineSegmented, defineSelect, defineSewingMachine, defineShaderBackdrop, defineShapeDivider, defineShareButton, defineSheet, defineShortcut, defineShuffleGrid, defineSidebar, defineSignaturePad, defineSixDotOrbit, defineSizeChart, defineSkeletonReveal, defineSketchChart, defineSlideConfirm, defineSlideRule, defineSlidingPuzzle, defineSlopeChart, defineSmoothScroll, defineSnowGlobe, defineSoftbodyPanel, defineSortableList, defineSparkline, defineSpatialCard, defineSpiritLevel, defineSplitFlap, defineSplitPane, defineSpringAccordion, defineSpringChain, defineSpringCode, defineSpringCollapse, defineSpringCopy, defineSpringCounter, defineSpringGrid, defineSpringIsland, defineSpringLab, defineSpringLike, defineSpringList, defineSpringPager, defineSpringPeek, defineSpringPip, defineSpringRating, defineSpringScrollbar, defineSpringSheet, defineSpringStack, defineSpringSwipe, defineSpringTags, defineSpringToasts, defineSquircle, defineSquishIndicator, defineSquishKey, defineSquishStepper, defineStackSlider, defineStampSheet, defineStarFinder, defineStarRating, defineStatusPill, defineSteamIron, defineStepTrack, defineStepWedge, defineStepper, defineStickyCta, defineStickyWall, defineStopwatch, defineStories, defineStoryboard, defineStrengthMeter, defineStretchDots, defineStudioRail, defineSubscribe, defineSuggestionChips, defineSunTimeline, defineSundial, defineSweepLines, defineSwingSign, defineSwipeDeck, defineSwitch, defineTabBar, defineTadaButton, defineTagCloud, defineTalkBuddy, defineTapeMeasure, defineTeaCup, defineTearPad, defineTerminal, defineTestStrip, defineTextLoupe, defineTextPressure, defineTextReveal, defineTextSplitter, defineTextarea, defineThemeSurface, defineThemeSwitcher, defineThermostat, defineThreadTension, defineThreeDotBounce, defineTicTacToe, defineTickGauge, defineTicketDispenser, defineTideProgress, defineTileRelay, defineTileToss, defineTimePicker, defineTip, defineTitleSequence, defineToastStack, defineToggleGroup, defineTokenEditor, defineToneCurve, defineTour, defineTrafficLight, defineTrailMap, defineTransferButton, defineTransitProgress, defineTreemap, defineTriplePulse, defineTristateCheck, defineTurntable, defineTwinTitle, defineUploadProgress, defineValidationSummary, defineVendingMachine, defineVernierCaliper, defineVideoCard, defineVirtualList, defineVitalWave, defineVoiceButton, defineVolumeKnob, defineWaffleChart, defineWarmMoment, defineWatchCrown, defineWaxSeal, defineWeatherCard, defineWheelPicker, defineWidgets, defineWifiSignal, defineWindChime, defineWorkerCanvas, defineWorkoutPlayer, defineXpBar, defineZipper, defineZoomLens, defineZoomSlider, describeComponent, detentAt, detentRotation, developLook, deviceTilt, dialAngle, dialDelta, dialGroups, dialHole, dialPick, dialPulses, dialRest, dialReturn, dialTravel, dialTurn, dieRoll, dieTarget, dieValue, diffLines, digitsOf, ditherPick, dividerPath, dominoDelay, dominoLean, dominoRest, donutArcs, dotGrow, downloadEase, drawMoment, dropFall, dropIndex$1 as dropIndex, dropPull, dropStretch, dropsMerge, drumVoice, ecgAt, edgeKey, edgeNumber, ejectAt, elasticPath, envelope, exportComponent, faderToDb, fanPose, fibSphere, fillLabel, fillText, filmStops, filterEmoji, fishStep, flakeStart, flakeStep, flameLean, flapSteps, flickSpeed, flip, fluffMood, fluteShade, fluteShift, folderFan, folderTone, formatBytes, formatDistance, formatTime, frameValues, fresnel, fromOklab, frontIndex, frostBranch, funnelRows, furStrokes, fuzzyMatch, gainToDb, ganttSpan, gearPath, gearPhase, gearRadius, gearRatios, glanceInfo, glanceName, fillMenu as glassFillMenu, formatReel as glassFormatReel, lensSample as glassLensSample, matchScore as glassMatchScore, parseOptions as glassOptions, parseReel as glassParseReel, placePanel as glassPlace, searchLayers as glassSearchLayers, stackLook as glassStackLook, swipeDismiss as glassSwipeDismiss, glassToast, glassify, globeFloor, globeShake, glowLook, grabWeights, gradientAt, gradientCss, gridMove, gridReorder, gridSlot, gridStep, grooveAlpha, groupState, guideAt, hash01, hashText, haversine, headRest, heartAlarm, beatMs$1 as heartBeatMs, heatLevel, hexRgb, hexToHsv, hour12, hourLabel, hourglassFlip, hsvToHex, hueColor, iceWord, iconCategory, iconCopyText, iconElement, iconNames, iconParts, iconSvg, indicatorAt, initials, inkOn, inlineParts, invertRect, isBlack, isEmail, isLevel, isTap, islandShape, jellyLeash, jellyStretch, jellyTransform, jsonPath, jumpHeight, keyLabels, keyLayout, labelAt, labelCut, labelFeed, labelText, lapMarks, lavaInit, lavaStep, leafDroop, leafTurn, lensOffset, lensSample$1 as lensSample, letterDelay, levelFollow, levelFor$1 as levelFor, lidAt, lightAt, glowFor as lightGlowFor, lightLoaderCaption, lightLoaderName, lightLoaderWires, lightOn, lightPhase, project as lightProject, lightTint, turn3 as lightTurn3, lightWords, lineLoopCaption, lineLoopMarkup, lineLoopName, lineLoopSvg, linePath, linesHeight, linkQuietBreath, linkSize, loadRiveRuntime, loaderFollowsBreath, lockMatch, lookAt, lookInfo, lookNames, lookRule, lookTokens, looksCss, loopDelay, loopPeriod, loupeSpot, luminance, magnetPull, makesCycle, markPoints, matchNames, matchSuggestions, matchesKeys, materialOf, matrixFrame, matrixScene, measure, mentionQuery, mergedRadius, meteorAt, meterStep, mixColor, mixMaterial, mixRgb, mixTables, mochiCharge, mochiHop, momentInfo, momentName, money, monotoneCurve, monthGrid, moonAge, moonLit, moonPhaseName, moonShadePath, mountGlassDemo, moveItem, nearestIndex, nestedRadius, nextLine, nextMoon, nextStation, nextStop, niceTicks, nixieCells, nixieRoll, normalizePoints, noteFreq, noteName, numbers, openSet, orbMotion, orbNoise, orbPoint, orbStage, orbitAngle, outlinePoints, padFall, padKey, padTear, pageAfter, pageBreath, pageWindow, panGains, panSums, panText, parseBreathPattern, parseChannels, parseChimes, parseChips, parseClock, parseClockTime, parseColorList, parseControl, parseCorner, parseCorners, parseDay, parseDeskTasks, parseDialOptions, parseFloors, parseSeries as parseFrostSeries, parseGlowState, parseGraph, parseHex, parseISODate, parseItems, parseLRC, parseLight, parseLines, parseMarkers, parseNote, parseOptions$1 as parseOptions, parsePads, parsePeaks, parsePlans, parsePoints, parseProjects, parseProps, parseQueue, parseRail, parseRamp, parseReactions, parseRgb, parseScorePoints, parseScrub, parseSeries$1 as parseSeries, parseShots, parseSide, parseSnaps, parseStations, parseStops, parseTags, parseTargets, parseTeeth, parseTimes, parseWeights, passwordScore, passwordStrength, peakStep, peekEdge, peekTransform, peelCorner, peelDrag, peelShapes, pegDecode, pegEncode, pegLine, pencilLoop, pendulumAngle, pendulumAtRest, pendulumStep, percentLabel, percentText, petalPose, pilePose, pinchDelta, pinsAt, pinsDecode, pinsEncode, pipCorner, pixelFrame, pixelLuma, pixelState, pixelWord, placeMenu, planeFlight, platterSpeed, platterStep, formatClock as playerClock, pluckBend, pointsText, precisionGain, pressParent, pressureAt, printHead, printState, project$1 as project, protractorAngle, provideRiveRuntime, isSolved as puzzleSolved, queueAhead, dropIndex as queueDropIndex, moveItem$1 as queueMove, queueSummary, quietBreathAt, quietBreathMode, quietSeeded, raceRanks, radialSpots, railKey, rakeAngle, rankRows, ratingAt, ratingSummary, readProgress, reelRadius, reelSpin, parseTabs as refractTabs, relativeChange, relayOrder, repelOffset, replyCount, revealPieces, ringDash, ringRadius, ringStep, rippleAt, riseProgress, rodBeads, rovingIndex, rowDiffers, rpmOf, rubberBand, rulerIndex, rulerRange, rulerRest, rulerValue, safeImageUrl, safeMediaUrl, sagAt, sandLevels, sandRings, sanitizeCode, scatterColumns, scatterTilt, clock as sceneClock, sceneLuma, scoreDigits, scoreLead, scratchRate, scrollForThumb, searchIcons, sectionAt, sectionInView, seeded, seriesAt, seriesPath, setGlassTempo, settleStep, settledText, shareUrl, sheetRest, shiftFor, shockKick, shotAt, shotMove, shotStart, shuffleBoard, shuffleOrder, signedNumbers, sipWord, slideFocus, slideOutcome, slide as slideTile, slosh, slotAt, slotAtPoint, slotStep, smoothPath, snapAngle, snapGrid, soilAfter, soilWord, solvedBoard, sortKey, sortStops, sparkPoints, spinDecay, spineLean, spineLook, splashes, splitChips, splitTime, spreadLabels, squarify, squash, squirclePath, stackLayout, stackPose, stackToast, stageAfter, stageLoop, stampPress, stampSpot, stampTilt, starFill, steamLevel, steepShade, stepDecimals, stepMs, stepRating, stepTime, stopsText, stopwatchFace, streamWords, strikeCount, stringFreq, stringPath, stringSwing, stripClips, strokeWidth, sweepColors, sweepFrom, sweepPage, sweepPolygon, swell, swingImpulse, swingPath, swingStep, swipeOpen, tagSize, tapeClock, tapeLength, tapeMarks, tapeRetract, teaTemp, tempIn, tempoName, thermoAngle, thermoDrift, thermoMode, thermoValue, thinFilm, thumbMetrics, tickLift, ticketLabel, tideLevel, tilesHome, timeParts, timecode, tinePoints, toHex, toOklab, toolbarSpot, tossRest, tossStart, tossStep, totalDuration, tourPlace, toyFace, trackOffset, trimRange, tttBest, tttTurn, tttWinner, tunerSignal, tunerSnap, tunnelPose, turnAngle, tween, twinShift, typedCount, valueOfBits, velocityAmount, vendCheck, viewOverflow, viewToContent, viewportHeight, virtualWindow, waffleCells, warmName, watchViewport, waveBars, wavePath, wavePeaks, waxAfter, weekStartOf, weightAt, wheelAngle, wheelDrag, wheelIndex, wheelStep, wheelTilt, wire, wrapIndex, wrapOffset, zipperGap, zipperSettle, zoomAbout, zoomAt, zoomText };
export type { AgentDeskTask, AgentStage, AiStreamState, Alignment, AsciiScene, BellNotice, BillingPeriod, BreadcrumbItem, BunnyState, CalcState, CartItem, Piece as CelebratePiece, PieceShape as CelebratePieceShape, ChatMessage, Body$1 as ClusterBody, CoinSide, CornerParams, Corners, CurvePoint, CutStyle, DiffLine, DividerShape, EmojiEntry, ExportFormat, ExportedNode, FanCard, Fish, Flake, FluffMood, FolderTone, ForceBody, FormChoice, FormIssue, FrameMark, GlassDemo, GlassHandle, GlassOption, GlassOpts, Pop as GlassPop, PopOpts as GlassPopOptions, ReelParts as GlassReelParts, SearchItem as GlassSearchItem, SweepOptions as GlassSweepOptions, Tempo as GlassTempo, GlassToastFn, GlassToastOptions, GlassToastType, GlobeMarker, GlowState, GradientKind, Stop as GradientStop, GraphEdge, GraphNode, GuidePhase, HeadSide, IconCategory, IconMotion, IconPart, IconTrigger, JobState, LavaBlob, LeaderRow, LightChar, LightLoaderName, LightStudyName, LineLoopName, LookFamily, LookInfo, LookPalette, MicroButtonState, MixChannel, MomentKind, MomentState, OrbStage, OrbState, PaletteCommand, PeekEdge, PeelCorner, PerfStats, PipCorner, PixelState, PlanOption, PlaneState, PresenceState, PropSpec, QueueItem, QueueJob, QuietBreath, RadarTarget, RailItem, RailProject, SearchProvider, SearchResult, Rgb as ShapeRgb, ShareTarget, Frame as SheetFrame, Shot, ShotMove, SortDirection, Pt as SpatialPoint, View as SpatialView, SpringToastOptions, StackToastOptions, Station, StickerState, Inline as StreamInline, Material$1 as SurfaceMaterial, TeaKind, TossTile, ToyFace, UsaAbacusElement, UsaActivityWallElement, UsaAddToCartElement, UsaAgentDeskElement, UsaAgentRunElement, UsaAiStreamElement, UsaAlignSwitchElement, UsaAnalogStickElement, UsaAnemometerElement, UsaAnnouncementBarElement, UsaAquariumElement, UsaAsciiPrintElement, UsaAudioMixerElement, UsaBadgeWallElement, UsaBalanceScaleElement, UsaBarChartElement, UsaBarRaceElement, UsaBarometerElement, UsaBellToggleElement, UsaBentoElement, UsaBezierLabElement, UsaBgGeneratorElement, UsaBinocularsElement, UsaBloomToggleElement, UsaBobbinWinderElement, UsaBookshelfElement, UsaBorderBeamElement, UsaBounceButtonElement, UsaBreadcrumbsElement, UsaBreathGuideElement, UsaBreathOrbElement, UsaBulgeVolumeElement, UsaBulletChartElement, UsaBunnyStateElement, UsaButtonGaugeElement, UsaButtonSewingElement, UsaCableConnectElement, UsaCalculatorElement, UsaCalendarStripElement, UsaCampfireElement, UsaCandleElement, UsaCarouselElement, UsaCartBadgeElement, UsaCartDrawerElement, UsaCassetteTapeElement, UsaCelebrateElement, UsaCenterBarsElement, UsaChapterNavElement, UsaChatComposerElement, UsaChatHeadElement, UsaChecklistElement, UsaChemThermometerElement, UsaChessClockElement, UsaChipInputElement, UsaCircularTextElement, UsaClipTrimmerElement, UsaClockControlElement, UsaClotheslineElement, UsaCodeExportElement, UsaCodeShakeElement, UsaCodeTabsElement, UsaCoffeeTimerElement, UsaColorPickerElement, UsaColorSwatchesElement, UsaCombinationLockElement, UsaComboboxElement, UsaCommandPaletteElement, UsaCommentThreadElement, UsaCompareElement, UsaComparisonTableElement, UsaCompassElement, UsaConnectBeamElement, UsaConsentElement, UsaContactSheetElement, UsaContentsIslandElement, UsaContextMenuElement, UsaContextualToolbarElement, UsaContourReliefElement, UsaCopyButtonElement, UsaCountdownElement, UsaCtaPopupElement, UsaCubeGalleryElement, UsaCutRevealElement, UsaDataTableElement, UsaDatePickerElement, UsaDeliveryTrackerElement, UsaDesktopWindowsElement, UsaDiceRollElement, UsaDiffViewerElement, UsaDipSwitchElement, UsaDisclosureElement, UsaDitherGradientElement, UsaDockElement, UsaDominoRowElement, UsaDonutChartElement, UsaDotMatrixGenElement, UsaDotPlotElement, UsaDownloadButtonElement, UsaDownloadGlowElement, UsaDraftingCompassElement, UsaDropControlElement, UsaDrumPadElement, UsaEclipseToggleElement, UsaEdgeGlowElement, UsaElasticAccordionElement, UsaElasticFrameElement, UsaElasticMeshElement, UsaElasticScrollElement, UsaElasticSliderElement, UsaElasticStringElement, UsaElevatorPanelElement, UsaEmbroideryHoopElement, UsaEmojiPickerElement, UsaEmptyStateElement, UsaEnlargerTimerElement, UsaEnlargingEaselElement, UsaEqualizerElement, UsaExpandCardsElement, UsaFabricBoltElement, UsaFanCarouselElement, UsaFestivalBannerElement, UsaFieldElement, UsaFileDropElement, UsaFilmAdvanceElement, UsaFilterChipsElement, UsaFireflyJarElement, UsaFlashlightTabsElement, UsaFlightStatusElement, UsaFlingDialElement, UsaFlingMarqueeElement, UsaFlingRulerElement, UsaFlingTabsElement, UsaFlipCoinElement, UsaFloatBubblesElement, UsaFlowEdgeElement, UsaFluffMascotElement, UsaFluidOrbElement, UsaFluidTypeElement, UsaFlutedGlassElement, UsaFollowEyesElement, UsaFormStepperElement, UsaFortuneCookieElement, UsaFrankingMeterElement, UsaFrostCardElement, UsaFullscreenMenuElement, UsaFunnelChartElement, UsaGanttElement, UsaGaugeElement, UsaGearTrainElement, UsaGenArtElement, UsaGenerationQueueElement, UsaGestureStickerElement, UsaGlSceneElement, UsaGlanceCardElement, UsaGlassAccordionElement, UsaGlassActionButtonElement, UsaGlassBadgeElement, UsaGlassButtonElement, UsaGlassButtonGroupElement, UsaGlassCardElement, UsaGlassCheckboxElement, UsaGlassDateReelElement, UsaGlassDialogElement, UsaGlassDropdownElement, UsaGlassFolderElement, UsaGlassInputElement, UsaGlassMenuElement, UsaGlassPopoverElement, UsaGlassSearchElement, UsaGlassSelectElement, UsaGlassSlideConfirmElement, UsaGlassSliderElement, UsaGlassSweepElement, UsaGlassSwitchElement, UsaGlassTabsElement, UsaGlassToasterElement, UsaGlobeElement, UsaGlucoseSparklineElement, UsaGpuParticlesElement, UsaGradientEditorElement, UsaGrainlineElement, UsaGravityWellElement, UsaGrooveToggleElement, UsaGyroCardElement, UsaHaloSegmentedElement, UsaHaloSliderElement, UsaHeartMonitorElement, UsaHeatmapElement, UsaHelpfulVoteElement, UsaHeroVideoElement, UsaHoldActionElement, UsaHorizontalScrollElement, UsaHotspotsElement, UsaHourglassElement, UsaHouseplantElement, UsaHoverCardElement, UsaHoverRevealListElement, UsaHudPanelElement, UsaHueOrbitElement, UsaHydrateElement, UsaIconElement, UsaIconPickerElement, UsaImageTrailElement, UsaImageTunnelElement, UsaInfiniteScrollElement, UsaInfinityLoopElement, UsaInkFlowElement, UsaInkSwitchElement, UsaInlineEditElement, UsaInstallButtonElement, UsaIridescentSurfaceElement, UsaIrisDiaphragmElement, UsaJellyButtonElement, UsaJellyCubeElement, UsaJellySwitchElement, UsaJsonViewerElement, UsaKanbanElement, UsaKeyframeEditorElement, UsaKiteElement, UsaKnittingCounterElement, UsaKpiElement, UsaLabelMakerElement, UsaLanternElement, UsaLavaLampElement, UsaLeaderboardElement, UsaLeafTabsElement, UsaLensApertureElement, UsaLensStackElement, UsaLetterOpenerElement, UsaLetterSwapElement, UsaLightLoaderElement, UsaLightStudyElement, UsaLightboxElement, UsaLighthouseElement, UsaLineChartElement, UsaLineLoopElement, UsaLiquidGlassElement, UsaLiquidLensElement, UsaLiquidMetalElement, UsaLiquidNavElement, UsaLocationCardElement, UsaLottieElement, UsaLottieIconElement, UsaLottiePlayerElement, UsaLuminousSwitchElement, UsaLyricsElement, UsaMagnetLinesElement, UsaMagneticClusterElement, UsaMagneticFieldElement, UsaMailBagElement, UsaMailSlotElement, UsaMasonryFlowElement, UsaMegaMenuElement, UsaMentionInputElement, UsaMenuElement, UsaMenuToggleElement, UsaMergeDropsElement, UsaMessageListElement, UsaMeteorsElement, UsaMeterCountdownElement, UsaMetronomeElement, UsaMicroButtonElement, UsaMicroCheckboxElement, UsaMicroElement, UsaMicroInputElement, UsaMicroSegmentedElement, UsaMicroSliderElement, UsaMicroStepperElement, UsaMicroSwitchElement, UsaMilestonesElement, UsaMochiJumpElement, UsaModalElement, UsaMomentGridElement, UsaMomentTileElement, UsaMoonPhaseElement, UsaMorphCardElement, UsaMotionElement, UsaMotionInspectorElement, UsaMotionPrefsElement, UsaMotionPromptElement, UsaMotionSpecElement, UsaMultiSelectElement, UsaMusicBoxElement, UsaMusicPlayerElement, UsaNativePreviewElement, UsaNavFlyoutElement, UsaNavMorphElement, UsaNegativeCarrierElement, UsaNewtonCradleElement, UsaNixieTubeElement, UsaNodeCanvasElement, UsaNotchSliderElement, UsaNotificationBellElement, UsaNumberStepperElement, UsaOdometerElement, UsaOrbitGalleryElement, UsaOrbitPassElement, UsaOrbitProgressElement, UsaOrbitRingsElement, UsaOrganicCardElement, UsaOtpElement, UsaPageFlipElement, UsaPaginationElement, UsaPanoramaElement, UsaPaperPlaneElement, UsaPaperSafeElement, UsaPaperTrimmerElement, UsaParallaxLayersElement, UsaParcelTwineElement, UsaParticleButtonElement, UsaParticleIconElement, UsaParticleOrbElement, UsaPasswordElement, UsaPathMotionElement, UsaPauseAllElement, UsaPawRefreshElement, UsaPebbleRatingElement, UsaPeekBuddyElement, UsaPeelButtonElement, UsaPeelCardElement, UsaPegBoardElement, UsaPendulumClockElement, UsaPerfMonitorElement, UsaPhysicsPlaygroundElement, UsaPianoKeysElement, UsaPigeonholesElement, UsaPinchStageElement, UsaPinwheelElement, UsaPixelStatusElement, UsaPixelTransitionElement, UsaPlanPickerElement, UsaPluginCardElement, UsaPluginStoreElement, UsaPneumaticTubeElement, UsaPoBoxElement, UsaPolaroidPrintElement, UsaPostageScaleElement, UsaPostmarkElement, UsaPresenceElement, UsaPricingElement, UsaPrizeWheelElement, UsaProcessTraysElement, UsaProductGalleryElement, UsaProductStageElement, UsaProgressRingElement, UsaProgressTabsElement, UsaPropPanelElement, UsaProtractorElement, UsaPullCordElement, UsaQuarterRingElement, UsaRaceTelemetryElement, UsaRadarElement, UsaRadialBarsElement, UsaRadialMenuElement, UsaRadioTunerElement, UsaRainGaugeElement, UsaRangeSliderElement, UsaRatingBarsElement, UsaReactionFieldElement, UsaReactionsElement, UsaReadMoreElement, UsaRedEnvelopeElement, UsaRefractBarElement, UsaRetroButtonElement, UsaRetroGridElement, UsaRevealFooterElement, UsaRevisionRevealElement, UsaRibbonPlayerElement, UsaRideStatusElement, UsaRippleGridElement, UsaRiveElement, UsaRockerSwitchElement, UsaRotaryDialElement, UsaRouteSparklineElement, UsaRouteTransitionElement, UsaRubberStampElement, UsaSafelightElement, UsaSandPlayerElement, UsaSandRakeElement, UsaScatterFieldElement, UsaSceneElement, UsaScoreboardElement, UsaScratchCardElement, UsaScrollBgElement, UsaScrollCueElement, UsaScrollRingElement, UsaScrollSceneElement, UsaScrollVelocityElement, UsaScrollZoomElement, UsaScrollspyElement, UsaScrubNumberElement, UsaScrubWaveElement, UsaSeamGaugeElement, UsaSearchBarElement, UsaSearchFieldElement, UsaSegmentedElement, UsaSelectElement, UsaSewingMachineElement, UsaShaderBackdropElement, UsaShapeDividerElement, UsaShareButtonElement, UsaSheetElement, UsaShortcutElement, UsaShuffleGridElement, UsaSidebarElement, UsaSignaturePadElement, UsaSixDotOrbitElement, UsaSizeChartElement, UsaSkeletonRevealElement, UsaSketchChartElement, UsaSlideConfirmElement, UsaSlideRuleElement, UsaSlidingPuzzleElement, UsaSlopeChartElement, UsaSmoothScrollElement, UsaSnowGlobeElement, UsaSoftbodyPanelElement, UsaSortableListElement, UsaSparklineElement, UsaSpatialCardElement, UsaSpiritLevelElement, UsaSplitFlapElement, UsaSplitPaneElement, UsaSpringAccordionElement, UsaSpringChainElement, UsaSpringCodeElement, UsaSpringCollapseElement, UsaSpringCopyElement, UsaSpringCounterElement, UsaSpringGridElement, UsaSpringIslandElement, UsaSpringLabElement, UsaSpringLikeElement, UsaSpringListElement, UsaSpringPagerElement, UsaSpringPeekElement, UsaSpringPipElement, UsaSpringRatingElement, UsaSpringScrollbarElement, UsaSpringSheetElement, UsaSpringStackElement, UsaSpringSwipeElement, UsaSpringTagsElement, UsaSpringToastsElement, UsaSquircleElement, UsaSquishIndicatorElement, UsaSquishKeyElement, UsaSquishStepperElement, UsaStackSliderElement, UsaStampSheetElement, UsaStarFinderElement, UsaStarRatingElement, UsaStatusPillElement, UsaSteamIronElement, UsaStepTrackElement, UsaStepWedgeElement, UsaStepperElement, UsaStickyCtaElement, UsaStickyWallElement, UsaStopwatchElement, UsaStoriesElement, UsaStoryboardElement, UsaStrengthMeterElement, UsaStretchDotsElement, UsaStudioRailElement, UsaSubscribeElement, UsaSuggestionChipsElement, UsaSunTimelineElement, UsaSundialElement, UsaSweepLinesElement, UsaSwingSignElement, UsaSwipeDeckElement, UsaSwitchElement, UsaTabBarElement, UsaTadaButtonElement, UsaTagCloudElement, UsaTalkBuddyElement, UsaTapeMeasureElement, UsaTeaCupElement, UsaTearPadElement, UsaTerminalElement, UsaTestStripElement, UsaTextLoupeElement, UsaTextPressureElement, UsaTextRevealElement, UsaTextSplitterElement, UsaTextareaElement, UsaThemeSurfaceElement, UsaThemeSwitcherElement, UsaThermostatElement, UsaThreadTensionElement, UsaThreeDotBounceElement, UsaTicTacToeElement, UsaTickGaugeElement, UsaTicketDispenserElement, UsaTideProgressElement, UsaTileRelayElement, UsaTileTossElement, UsaTimePickerElement, UsaTipElement, UsaToastStackElement, UsaToggleGroupElement, UsaTokenEditorElement, UsaToneCurveElement, UsaTourElement, UsaTrafficLightElement, UsaTrailMapElement, UsaTransferButtonElement, UsaTransitProgressElement, UsaTreemapElement, UsaTriplePulseElement, UsaTristateCheckElement, UsaTurntableElement, UsaTwinTitleElement, UsaUploadProgressElement, UsaValidationSummaryElement, UsaVendingMachineElement, UsaVernierCaliperElement, UsaVideoCardElement, UsaVirtualListElement, UsaVitalWaveElement, UsaVoiceButtonElement, UsaVolumeKnobElement, UsaWaffleChartElement, UsaWarmMomentElement, UsaWatchCrownElement, UsaWaxSealElement, UsaWeatherCardElement, UsaWheelPickerElement, UsaWifiSignalElement, UsaWindChimeElement, UsaWorkerCanvasElement, UsaWorkoutPlayerElement, UsaXpBarElement, UsaZipperElement, UsaZoomLensElement, UsaZoomSliderElement, VelocityMode, VendItem, WallBadge };
