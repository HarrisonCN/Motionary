# What changes in 18.0.0 (announced in 17.33)

18.0 is the "Life & breath" release ([life-and-breath.md](./life-and-breath.md)): resting interfaces breathe slowly
and together, motion settles like something with weight, and nothing moves for no reason. **Nothing is removed in
18.0:** no API, import path or `usa-*` / `mo-*` name goes away. What changes is how the defaults feel. Every change
below has a switch that keeps the 17 behaviour, and the whole 17 feel can be pinned with one attribute:

```html
<html data-mo-era="17">   <!-- 18.0 keeps the 17 feel on this page -->
<html data-mo-era="18">   <!-- 17.33: preview 18.0 on this page -->
```

From script: `setMotionEra('17' | '18')` from `motionary/components/tokens` (sets the attribute and applies that era's
tokens; returns an undo function).

Find what code shows: `npx motionary doctor --v18` (exit 1 when anything is found). Keep the 17 feel page by page:
`npx motionary migrate --to 18` (dry run) then `--write` (adds `data-mo-era="17"` to `<html>` in `.html` pages, a `.bak`
of every changed file first; an existing backup is never overwritten). Guide: [migrating-to-v18.md](./migrating-to-v18.md).
The ids are exported as `DEPRECATIONS_V18` from the CLI module (`motionary/bin/motionary.mjs`).

17.33 prints no runtime warnings: nothing is going away, and a warning on every page load would be noise. The doctor
and these pages stand in for them. Lite (`motionary/components/lite`) is unchanged in 17.33.

| id | What 18.0 changes | Keep 17 | Found by |
|---|---|---|---|
| [`motion-tokens`](#motion-tokens) | the default motion tokens (durations, `easing.standard`, the emphasis spring) | `data-mo-era="17"`, `MOTION_TOKENS_17`, `motionTokenSetForEra('17')` | `doctor --v18` |
| [`idle-sync`](#idle-sync) | built-in idle loops follow one page breath | `duration="…"` on the element, `breath.configure({ sync: false })` | `doctor --v18` |
| [`rest-sleep`](#rest-sleep) | idle loops rest after 45 s and sleep after 3 min without input | `breath.configure({ rest: false })` | look at the page |
| [`stagger-variance`](#stagger-variance) | `staggerChildren()` varies gaps ±12 % and durations ±6 % | `variance: 0` | `doctor --v18` |
| [`press-feel`](#press-feel) | pressable components anticipate the press and settle on `spring.alive` | `data-mo-era="17"` | look at the page |
| [`one-breathes`](#one-breathes) | one element breathes at rest at a time | `breathe="on"` on the element | look at the page |

<a id="motion-tokens"></a>
## `motion-tokens` — the default scale

| token | 17 | 18 |
|---|---|---|
| `duration.fast` / `normal` / `slow` / `slower` / `slowest` | 150 / 300 / 600 / 900 / 1400 ms | 180 / 360 / 720 / 1100 / 2200 ms |
| `duration.breath` | — | 5500 ms (new) |
| `easing.standard` | `cubic-bezier(0.2, 0, 0, 1)` | `cubic-bezier(0.3, 0.2, 0.1, 1)` (the exhale: lets go fast, settles slowly) |
| `easing.inhale` / `easing.exhale` | — | `cubic-bezier(0.45, 0, 0.55, 1)` / `cubic-bezier(0.3, 0.2, 0.1, 1)` (new) |
| `spring.alive` | — | stiffness 140, damping 18, mass 1 — about 3 % overshoot (new) |
| Motion Tokens 2.0: `emphasis` spring | `{spring.bouncy}` | `{spring.alive}` |
| Motion Tokens 2.0: `enter` / `transition` easing | `{easing.decelerate}` / `{easing.standard}` | `{easing.exhale}` |

Every 17 name stays, with the same meaning; `bouncy`, `wobbly` and the rest keep their values. In 17.33 the 18 scale is
`MOTION_TOKENS_18` (and `MOTION_TOKENS_2_18` for Motion Tokens 2.0); `MOTION_TOKENS` and `MOTION_TOKENS_2` are still
the 17 scale. 18.0 swaps the defaults; `MOTION_TOKENS_17` stays.

`doctor --v18` lists code that reads the default scale: `MOTION_TOKENS`, `MOTION_TOKENS_2`, `motionToken()`,
`motionVar()`, `motionOptions()`, `motionKeyframes()`, `resolveSemantic()` and `--usa-duration-*` / `--usa-easing-*` /
`--usa-spring-*` in CSS. A line that already names an era (`MOTION_TOKENS_17`, `setMotionEra(…)`) is not listed.

```js
import { setMotionEra, applyMotionTokens, MOTION_TOKENS_17 } from 'motionary/components/tokens';
setMotionEra('17');                 // the whole page, attribute + tokens
applyMotionTokens(MOTION_TOKENS_17); // or only the tokens
```

<a id="idle-sync"></a>
## `idle-sync` — one breath for the page

The eight loaders (`sweep-lines`, `triple-pulse`, `breath-orb`, `quarter-ring`, `six-dot-orbit`, `infinity-loop`,
`three-dot-bounce`, `center-bars`, as `mo-*` or `usa-*`) loop on their own lap today, so several on one page drift out
of step. In 18.0 a loader without a `duration` attribute follows the page breath from
[`motionary/runtime/breath`](./runtime/breath.md) (5.5 s, or a whole fraction of it for fast loaders): it lines up once
with a negative `animation-delay`, nothing is written per frame. A loader with `duration="…"` keeps its own lap, as
does every loader after `getBreath().configure({ sync: false })`.

<a id="rest-sleep"></a>
## `rest-sleep` — rest when nobody is there

After 45 s without pointer, key, wheel or touch input the breath gets shallower (half the depth, same period, so
everything stays in step); after 3 minutes it stops at the bottom of the exhale. Any input wakes it with one soft
inhale; a hidden tab sleeps at once. The state is on `<html data-mo-breath="wake|rest|sleep|still">`.

What to check: tests and screenshots that wait on a loader moving after a long idle. Send an input first, or call
`getBreath().configure({ rest: false })` in the test setup.

<a id="stagger-variance"></a>
## `stagger-variance` — a row that arrives like something alive

`staggerChildren(container, { stagger })` gives every child exactly `stagger` ms more delay than the one before. In
18.0 each gap varies by up to ±12 % and each `duration` by up to ±6 %, deterministically (same `seed`, same rhythm;
the order never changes). Available now as `variance` (0–0.5) and `seed`; on a page with `data-mo-era="18"` the default
is already 0.12. `variance: 0` keeps the exact stagger after 18.0. Children added later (`observeChildren`) keep the
engine's own stagger.

<a id="press-feel"></a>
## `press-feel` — anticipation before the press

Pressable components (buttons, switches, cards with press feedback) sink a little before they release and settle on
`spring.alive`, about 3 % overshoot instead of `bouncy`'s. Visual only: events, timing of `click` and values are the
same. Pin `data-mo-era="17"` to keep the 17 press. Lands in 18.0 per component family; nothing changes in 17.33.

<a id="one-breathes"></a>
## `one-breathes` — one thing breathes at a time

At rest, a page with many breathing elements looks restless. In 18.0 only the focused element breathes
(`getBreath().focus(el)`; by default the element the user last used); the others stay still until they are used.
`breathe="on"` on an element opts it out. Nothing changes in 17.33.
