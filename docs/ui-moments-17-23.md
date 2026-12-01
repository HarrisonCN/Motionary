# More UI Moments by 观默 (17.23)

Eight more widgets rebuilt from interactions in 观默 (Guanmo, [@guanmo_ai](https://x.com/guanmo_ai))'s UI Moments gallery, which he shares on X and as a [live gallery](https://guanmo-ai.github.io/ui-moments/). They follow [17.22](./ui-moments-17-22.md) and are registered with `defineWidgets('17.23')` (or one at a time from `motionary/widgets/<name>`); every element registers its `mo-*` name itself and the `usa-*` names stay available. Each one runs on the 17.16 spring core, reads the look tokens (`--mo-kit-*`) and `feel`, works by keyboard and screen reader, and shows its end state under reduced motion. No runtime dependency, network request, third-party code, font or image is bundled.

## Design references and scope

This release picks gallery items Motionary did not have yet (items like Like Burst, Odometer, Stroke Checklist, Ripple Pad, Download Ring, Detent Dial and Snap Grid already have Motionary equivalents and were skipped). Read on 2026-12-01:

| Source | Date | What it is |
|---|---|---|
| [观默 on X: the UI Moments repository reworked](https://x.com/guanmo_ai/status/2127631023814868996) | 2026-12-01 | The gallery made smoother, with a screen recording; it now lists 325 live interaction studies |
| [观默 on X: the UI Moments gallery](https://x.com/guanmo_ai/status/2125078202989048229) | 2026-11-24 | The gallery of interaction studies (also the source of 17.22 and 17.9) |
| [UI Moments live gallery](https://guanmo-ai.github.io/ui-moments/) | — | The interactive gallery; its items include Elastic String, Merge Drops, Jelly Cube, Scrub Wave, Zoom Slider, Paper Plane Send, Bell Toggle and Tri-state Checkbox |

These are original implementations of the ideas the gallery's item names and categories describe, written against Motionary's element base, spring core and contract rules. No code, markup, art or wording from the gallery or its repository is included; the gallery and its works belong to their author. The demo page (`showcase/guanmo-more.html`) credits the gallery item and the posts under every demo; the home page Collections tab and the Store cards carry the same credit (`inspiration` and `gallery` in `showcase/catalog/guanmo-more.js`).

## Widgets

| Element | Gallery item | What it does | Attributes | Events |
|---|---|---|---|---|
| `mo-elastic-string` | Elastic String (弹性琴弦) | A string between two pins: held, it runs straight from each pin to the point you hold (more resistance past half of `max`); let go, it swings through its line under an exponential decay at a frequency that grows with the square root of `tension`. A focusable `button`; Enter / Space or `pluck(strength)` pluck it. Colour: `--usa-estring-color`, pins `--usa-estring-pin`; height `--usa-estring-height` | `label`, `tension` (0.2–3), `max`, `disabled`, `haptics` | `usa:pluck` `{ strength }` |
| `mo-merge-drops` | Merge Drops (融合水滴) | Two drops inside a blur-and-threshold SVG filter: drag the small one near and the big one leans in and a liquid bridge forms; let go close enough and they merge into one drop whose area is the sum. A toggle button (`aria-pressed`); tap, Enter or Space merges and splits. Colour: `--usa-merge-color`; width `--usa-merge-width` | `merged`, `label`, `disabled`, `feel`, `haptics` | `usa:change` `{ merged }` |
| `mo-jelly-cube` | Jelly Cube (果冻方块) | A jelly block on a rubber leash: it stretches along its velocity and thins across it (volume kept), wobbles home when let go and squashes on a tap. Arrow keys nudge it, Enter / Space or `poke()` squash it. Colour: `--usa-jelly-color`; size `--usa-jelly-size` | `label`, `room`, `disabled`, `feel`, `haptics` | `usa:poke` `{ x, y }` |
| `mo-scrub-wave` | Scrub Wave (音波拖动条) | A voice-note player: a play toggle button and a waveform that is a real `slider`. Played bars fill in, the bars under the pointer swell on a cosine bump, dragging seeks. `for` links an `<audio>` / `<video>` on the page; without one it runs a silent timer. `value` seeks in place. Colour: `--usa-scrub-color` | `for`, `duration`, `value`, `bars`, `peaks`, `seed`, `label`, `play-label`, `pause-label`, `disabled`, `feel`, `haptics` | `usa:seek` `{ time }`, `usa:play` `{ playing }`, `usa:ended` |
| `mo-zoom-slider` | Zoom Slider (缩放滑块) | A `slider` drawn as a row of ticks: the ticks by the handle stand up like icons in a dock (more while dragging), a bubble reads the value, and the handle springs to the nearest step on release; − and + buttons step it. `value` moves it in place. Colour: `--usa-zoom-color` | `min`, `max`, `step`, `value`, `unit`, `ticks`, `label`, `disabled`, `feel`, `haptics` | `usa:input` `{ value }`, `usa:change` `{ value }` |
| `mo-paper-plane` | Paper Plane Send (纸飞机发送) | A send button whose paper plane dips back, then climbs away on a curve, nose along the path; the button then shows Sent with a drawn tick and a new plane glides in after `reset` ms. `manual` waits on the sending label until `done()`. The state is read out in a live region. Colours: `--usa-plane-color`, `--usa-plane-ink` | `label`, `sending-label`, `sent-label`, `reset`, `manual`, `disabled`, `feel`, `haptics` | `usa:send`, `usa:sent` |
| `mo-bell-toggle` | Bell Toggle (铃铛开关) | A toggle button shaped like a bell: on, it rings as a damped pendulum with the clapper a quarter swing behind; off, a slash is drawn across it and it sags. A `count` badge pops in (99+ past 99) and is part of its name; `ring()` shakes it again. Colours: `--usa-bell-color`, `--usa-bell-badge`; size `--usa-bell-size` | `pressed` (on by default), `count`, `label`, `disabled`, `feel`, `haptics` | `usa:change` `{ pressed }` |
| `mo-tristate-check` | Tri-state Checkbox (全选复选框) | A select-all `checkbox` (`aria-checked="mixed"` when some are ticked) over a list of checkboxes. Its mark is one three-point line that bends from a bar into a tick; pressing it ticks every item in a ripple, or clears them all. | `items`, `checked`, `label`, `disabled`, `feel`, `haptics` | `usa:change` `{ checked, state }` |

```html
<mo-elastic-string label="Pluck me" tension="1.4"></mo-elastic-string>
<mo-merge-drops label="Merge"></mo-merge-drops>
<mo-jelly-cube label="Poke the jelly"></mo-jelly-cube>

<audio id="note" src="voice.m4a"></audio>
<mo-scrub-wave for="note" label="Voice note"></mo-scrub-wave>
<mo-zoom-slider value="100" min="25" max="200" step="5"></mo-zoom-slider>

<mo-paper-plane label="Send" sent-label="Sent"></mo-paper-plane>
<mo-bell-toggle count="3" label="Notifications"></mo-bell-toggle>
<mo-tristate-check label="Select all" items="Apples|Pears|Plums" checked="1"></mo-tristate-check>
```

The pure helpers behind them are exported from `motionary/components/widgets`: `pluckBend(pull, max)`, `stringPath(w, y, bend, at)`, `swingPath(w, y, amp)`, `stringSwing(amp, t, freq, decay)`, `stringFreq(tension)`, `mergedRadius(a, b)`, `dropPull(dist, a, b, reach)`, `dropsMerge(dist, big, small)`, `jellyStretch(vx, vy, max, per)`, `jellyTransform(x, y, stretch, press)`, `jellyLeash(dx, dy, room)`, `wavePeaks(n, seed)`, `parsePeaks(list)`, `clockTime(s)`, `swell(i, n, at, reach)`, `tickLift(i, n, f, reach)`, `zoomText(v, unit)`, `planeFlight(t, dist)`, `bellSwing(t, amp, freq, decay)`, `bellBadge(n)`, `groupState(checked)`, `pressParent(checked)` and `markPoints(m)`.

Demo page: `showcase/guanmo-more.html`, also the first tab of the home Collections section. Every demo there has a "</> Code" drawer and its credit, and each part is a Store card with HTML, ES module, React, Vue and desktop code.
