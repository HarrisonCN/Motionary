# UI Moments by 观默 (17.22)

Eight widgets rebuilt from interactions in 观默 (Guanmo, [@guanmo_ai](https://x.com/guanmo_ai))'s UI Moments gallery, which he shares on X and as a [live gallery](https://guanmo-ai.github.io/ui-moments/). They are registered with `defineWidgets('17.22')` (or one at a time from `motionary/widgets/<name>`); every element registers its `mo-*` name itself and the `usa-*` names stay available. Each one runs on the 17.16 spring core, reads the look tokens (`--mo-kit-*`) and `feel`, works by keyboard and screen reader, and shows its end state under reduced motion. No runtime dependency, network request, third-party code, font or image is bundled.

## Design references and scope

Motionary 17.9 (Moments, [moments-tactile.md](./moments-tactile.md)) already came from the first UI Moments post. This release picks the gallery items Motionary did not have yet. Read on 2026-11-30:

| Source | Date | What it is |
|---|---|---|
| [观默 on X: UI Moments episode 4](https://x.com/guanmo_ai/status/2124714808779972850) | 2026-11-23 | A 6×6 video of 36 interactive micro-animations |
| [观默 on X: the UI Moments gallery](https://x.com/guanmo_ai/status/2125078202989048229) | 2026-11-24 | The gallery of interaction studies (also the source of 17.9) |
| [UI Moments live gallery](https://guanmo-ai.github.io/ui-moments/) | — | The interactive gallery; its items include Ink Switch, Bloom Toggle, Rocker Switch, Leaf Tabs, Tide Progress, Pebble Rating, Domino Row and Flip Coin |

These are original implementations of the ideas the gallery's item names and categories describe, written against Motionary's element base, spring core and contract rules. No code, markup, art or wording from the gallery or its repository is included; the gallery and its works belong to their author. The demo page (`showcase/guanmo.html`) credits the gallery item and the posts under every demo; the home page Collections tab and the Store cards carry the same credit (`inspiration` and `gallery` in `showcase/catalog/guanmo.js`).

## Widgets

| Element | Gallery item | What it does | Attributes | Events |
|---|---|---|---|---|
| `mo-ink-switch` | Ink Switch (墨滴开关) | A switch whose track fills with ink: a `clip-path` circle spreads from the thumb as it slides across, with droplets flicked out behind; off, the ink drains back. A native button with `role="switch"`. Ink colour: `--usa-inksw-ink`; size: `--usa-inksw-width`, `--usa-inksw-height` | `checked`, `label`, `hide-label`, `disabled`, `feel`, `haptics` | `usa:change` `{ checked }` |
| `mo-bloom-toggle` | Bloom Toggle (花朵开关) | A bud whose petals unfold one after another round the centre and take on their colour (the spring's overshoot is their bounce); off, they fold back into a green bud. `role="switch"`. Petal colour: `--usa-bloom-color`; size: `--usa-bloom-size` | `checked`, `petals` (5–8), `label`, `hide-label`, `disabled`, `feel`, `haptics` | `usa:change` `{ checked }` |
| `mo-rocker-switch` | Rocker Switch (翘板开关) | A rocker that tips about its middle on a spring, the pressed half sinking in, with a light beside it; a press on the half already down only nudges it. `role="switch"`. Light colour: `--usa-rocker-on` | `checked`, `on-label`, `off-label`, `label`, `hide-label`, `disabled`, `feel`, `haptics` | `usa:change` `{ checked }` |
| `mo-leaf-tabs` | Leaf Tabs (翻页标签) | Tabs whose panels turn like book pages: forward folds the page away to the left and swings the next one down; back turns the other way. The `data-tab` children are the panels and stay in place. A `tablist` with arrows, Home and End | `index`, `label`, `duration`, `haptics` | `usa:change` `{ index, label }` |
| `mo-tide-progress` | Tide Progress (潮汐进度) | A `progressbar` filled with water: the level moves on a spring, two SVG waves roll across the surface and a fast change sloshes; round, or `shape="bar"`. `value` / `max` update it in place; the waves run only on screen. Colour: `--usa-tide-color` | `value`, `max`, `shape`, `label`, `hide-value` | `usa:complete` `{ value }` |
| `mo-pebble-rating` | Pebble Rating (石子评分) | A rating built as a cairn: stones up to the chosen level drop onto the stack one after another on springs, a lower level lifts the top ones off. A `slider` (arrows, Home, End, digits); a tap on a stone picks its level. Stone colour: `--usa-pebble-color` | `value`, `max` (3–8), `label`, `readonly`, `disabled`, `show-value`, `feel`, `haptics` | `usa:change` `{ value }` |
| `mo-domino-row` | Domino Row (多米诺) | A toggle button with a row of dominoes that knock each other down, faster each time, each resting against the next at `asin(gap / height)`, the last lying flat; pressed again, they stand back up last first. `aria-pressed` | `pressed`, `count` (4–16), `label`, `done-label`, `disabled`, `feel`, `haptics` | `usa:change` `{ pressed }`, `usa:complete` `{ pressed }` |
| `mo-flip-coin` | Flip Coin (抛硬币) | A coin tossed on a parabola while it spins down to heads or tails at random, squashing as it lands, its shadow shrinking and growing; the side is announced. `toss(side)` decides it | `value`, `heads`, `tails`, `heads-label`, `tails-label`, `label`, `disabled`, `haptics` | `usa:flip` `{ value }` |

```html
<mo-ink-switch label="Dark ink"></mo-ink-switch>
<mo-bloom-toggle label="Bloom" petals="6"></mo-bloom-toggle>
<mo-rocker-switch label="Power" on-label="I" off-label="O"></mo-rocker-switch>

<mo-leaf-tabs label="Chapters">
  <div data-tab="One">…</div>
  <div data-tab="Two">…</div>
</mo-leaf-tabs>

<mo-tide-progress value="62" label="Upload"></mo-tide-progress>
<mo-pebble-rating value="3" label="Calm" show-value></mo-pebble-rating>
<mo-domino-row label="Run" done-label="Done"></mo-domino-row>
<mo-flip-coin label="Toss a coin"></mo-flip-coin>
```

The pure helpers behind them are exported from `motionary/components/widgets`: `coverRadius(cx, cy, w, h)`, `splashes(n, seed)`, `petalPose(i, n, open, stagger)`, `leafTurn(from, to)`, `tideLevel(value, max)`, `wavePath(level, amp, phase, w, h, waves, steps)`, `slosh(speed, max)`, `cairn(max, base, height)`, `stepRating(v, max)`, `dominoLean(spacing, height)`, `dominoRest(count, spacing, height)`, `dominoDelay(i, step)`, `coinRotation(current, side, spins)`, `coinSide(rotation)` and `parseSide(v)`.

Demo page: `showcase/guanmo.html`, also the first tab of the home Collections section. Every demo there has a "</> Code" drawer and its credit, and each part is a Store card with HTML, ES module, React, Vue and desktop code.
