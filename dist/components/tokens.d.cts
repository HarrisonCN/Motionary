/**
 * 17.33 (18.0 "Life & breath"): the motion era of a page.
 *
 * Since 18.0 a page gets the 18 defaults (motion tokens, organic stagger, idle loops on the page breath, the alive
 * press); `<html data-mo-era="17">` pins the 17.x defaults so a page keeps its feel after upgrading to 18.0, and
 * `<html data-mo-era="18">` names the 18 era explicitly (in 17.33 to 17.34 it previewed 18.0).
 * Reading the attribute is all this module does: no `window` access at import, SSR-safe.
 */
type MotionEra = '17' | '18';
/** The attribute that sets the era (on `<html>`, or on any root passed to `motionEra()`). */
declare const MOTION_ERA_ATTR = "data-mo-era";
/** The era a page gets without the attribute: `'18'` since 18.0 (it was `'17'` through 17.x). */
declare const DEFAULT_MOTION_ERA: MotionEra;
/** `'17'` / `'18'` from a raw attribute value; anything else is the default era. */
declare function parseMotionEra(v: unknown): MotionEra;
/** The era of `root` (default `<html>`); the default era without a DOM. */
declare function motionEra(root?: Element | null): MotionEra;

/**
 * Motion design tokens 2.0 (10.6): the W3C Design Tokens Community Group
 * format (DTCG, stable 2025.10) — import with alias resolution and
 * validation, export in the stable or the earlier draft shape.
 *
 * - `resolveTokenAliases(json)` — replaces `{group.token}` references
 *   (whole values and inside composite values), detects cycles and
 *   unknown references;
 * - `validateDesignTokens(json)` — problems (unknown `$type`, malformed
 *   durations / cubic béziers, broken aliases) without throwing;
 * - `importDesignTokens(json)` — resolve + import into `MotionTokens`
 *   (durations, easings, `transition` composites, springs from
 *   `$extensions["org.motionary"]`);
 * - `exportDesignTokens(tokens, { format })` — `2025.10` writes durations
 *   as `{ value, unit: "ms" }`, `draft` as `"150ms"`; springs travel in
 *   `$extensions["org.motionary"].spring` (springs are not a DTCG type).
 */

/** Inherit `$type` from parent groups (DTCG) and resolve `{a.b}` aliases. Throws on cycles / missing targets. */
declare function resolveTokenAliases<T = any>(json: T): T;
/** Problems in a DTCG file (empty array = valid for motion purposes). */
declare function validateDesignTokens(json: unknown): string[];
/** Resolve aliases, then import (merged over `base`). Springs come from `$extensions["org.motionary"].spring`. */
declare function importDesignTokens(json: unknown, base?: MotionTokens): MotionTokens;
interface ExportOptions {
    /** '2025.10' (stable: durations as { value, unit }) or 'draft' ("150ms"). Default '2025.10'. */
    format?: '2025.10' | 'draft';
    /** Top-level group name (default 'motion'). */
    group?: string;
    /** Add `transition` composite tokens for these [name, durationToken, easingToken] triples. */
    transitions?: [string, string, string][];
}
/** Export motion tokens as a DTCG document. */
declare function exportDesignTokens(tokens?: MotionTokens, o?: ExportOptions): Record<string, unknown>;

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
 * The 17 scale (Material / Fluent-inspired), by name — the default through 17.x. Stays exactly as it is through 18.x, so
 * `applyMotionTokens(MOTION_TOKENS_17)` (or `<html data-mo-era="17">`, with `setMotionEra('17')` for the CSS custom
 * properties) keeps the 17 feel.
 */
declare const MOTION_TOKENS_17: MotionTokens;
/**
 * 17.33: the 18 scale ("Life & breath", docs/life-and-breath.md) — the default since 18.0 (`MOTION_TOKENS`).
 * Durations a little longer (the movement has time to settle), one page breath (`duration.breath`, 5.5 s),
 * `easing.standard` becomes the exhale (lets go fast, settles slowly), a soft sine `easing.inhale`, and
 * `spring.alive` (about 3 % overshoot — the emphasis spring in 18). Nothing is removed: every 17 name is still here.
 */
declare const MOTION_TOKENS_18: MotionTokens;
/**
 * The default motion scale. Since 18.0 this is the 18 scale (`MOTION_TOKENS_18`, "Life & breath"); the 17 scale is
 * `MOTION_TOKENS_17`. A page marked `<html data-mo-era="17">` gets the 17 scale from `motionToken()` and friends.
 */
declare const MOTION_TOKENS: MotionTokens;
type MotionTokenGroup = keyof MotionTokens;
type DeepPartialTokens = {
    [K in keyof MotionTokens]?: Partial<MotionTokens[K]>;
};
/** Merge partial tokens over a base (defaults: the built-in scale). */
declare function mergeMotionTokens(partial: DeepPartialTokens, base?: MotionTokens): MotionTokens;
/** The custom-property map: `{ '--usa-duration-fast': '150ms', … }`. */
declare function motionTokensToVars(tokens?: MotionTokens, prefix?: string): Record<string, string>;
/** A stylesheet string: `:root { --usa-duration-fast: 150ms; … }`. */
declare function motionTokensToCss(tokens?: MotionTokens, selector?: string, prefix?: string): string;
/** W3C Design Tokens (DTCG) JSON: `{ motion: { duration: { fast: { $type: 'duration', $value: '150ms' } } } }`. */
declare function motionTokensToJSON(tokens?: MotionTokens): Record<string, unknown>;
/** Parse `150ms`, `0.15s`, `150` → ms. */
declare function parseDuration(v: unknown): number | undefined;
/** Parse `[x1,y1,x2,y2]`, `'cubic-bezier(…)'`, `'0.2, 0, 0, 1'` or a keyword → CSS easing. */
declare function parseEasing(v: unknown): string | undefined;
/**
 * Import tokens from W3C DTCG JSON, Figma Tokens / Tokens Studio
 * (`{ value, type }`) or Style Dictionary (`{ value }`, nested) — anything
 * under a `duration` / `easing` / `spring` group (any depth, e.g.
 * `motion.duration.fast` or `global.animation.easing.out`), or typed leaves
 * (`duration`, `cubicBezier`, `transition`, `spring`). Unknown values are
 * skipped; the result is merged over the defaults.
 */
declare function importMotionTokens(json: unknown, base?: MotionTokens): MotionTokens;
/** The tokens currently applied (via `applyMotionTokens`), or the defaults. */
declare function getMotionTokens(): MotionTokens;
/**
 * Write tokens as CSS custom properties on `root` (default `<html>`) and make
 * them the active set for `motionToken()`. Returns an undo function.
 */
declare function applyMotionTokens(tokens?: DeepPartialTokens | MotionTokens, root?: HTMLElement, prefix?: string): () => void;
/** Look up a token: `motionToken('duration', 'fast')` → `150`; `motionToken('easing', 'emphasized')` → CSS easing. */
declare function motionToken(group: 'duration', name: string): number;
declare function motionToken(group: 'easing', name: string): string;
declare function motionToken(group: 'spring', name: string): SpringToken;
/** `var(--usa-duration-fast, 150ms)` — a CSS reference with the current value as fallback. */
declare function motionVar(group: MotionTokenGroup, name: string, prop?: 'stiffness' | 'damping' | 'mass', prefix?: string): string;
/** Resolve a duration that may be a token name (`'fast'`) or ms. */
declare function resolveDurationToken(v: number | string | undefined, fallback: number): number;
/** Resolve an easing that may be a token name (`'emphasized'`) or CSS. */
declare function resolveEasingToken(v: string | undefined, fallback: string): string;

/** The token scale of an era: `'17'` → `MOTION_TOKENS_17`, `'18'` → `MOTION_TOKENS_18` (a copy). */
declare function motionEraTokens(era: MotionEra): MotionTokens;
/**
 * Set the motion era on `root` (default `<html>`): writes `data-mo-era`, applies that era's tokens as CSS custom
 * properties and makes them the active set for `motionToken()`. Returns an undo function.
 * In 17.x `setMotionEra('18')` previews 18.0; after 18.0 `setMotionEra('17')` pins the old feel.
 */
declare function setMotionEra(era: MotionEra, root?: HTMLElement, prefix?: string): () => void;

export { DEFAULT_MOTION_ERA, MOTION_ERA_ATTR, MOTION_TOKENS, MOTION_TOKENS_17, MOTION_TOKENS_18, applyMotionTokens, exportDesignTokens, getMotionTokens, importDesignTokens, importMotionTokens, mergeMotionTokens, motionEra, motionEraTokens, motionToken, motionTokensToCss, motionTokensToJSON, motionTokensToVars, motionVar, parseDuration, parseEasing, parseMotionEra, resolveDurationToken, resolveEasingToken, resolveTokenAliases, setMotionEra, validateDesignTokens };
export type { DeepPartialTokens, MotionEra, MotionTokenGroup, MotionTokens, SpringToken };
