# Celebrate · 庆祝彩纸 (`<mo-celebrate>`)

A Celebrate button with a confetti intensity row, added after 17.32 (it ships in the next release, registered with
`defineWidgets('17.33')`). Demo: [`showcase/celebrate.html`](../showcase/celebrate.html).

带强度条的“庆祝”按钮。演示页：`showcase/celebrate.html`。

## Source · 来源

| Post | Date | What it shows |
|---|---|---|
| 观默 (@guanmo_ai) — https://x.com/guanmo_ai/status/2130897799508029538 | 2026-12-10 | Shared as “非常有创意” (very creative), quoting the clip below. |
| ozkan (@ozkanhancioglu) — https://x.com/ozkanhancioglu/status/2127458134600147288 | — | The original clip: an Intensity row of dots that turn into confetti, a word from Subtle to Party, and a Celebrate button whose burst fills the screen at the top step. |

The part is an original implementation made from watching the clip: no code, art or wording was copied.
这是看视频后的原创实现，没有使用原作的代码、素材或文字。

## How it works · 怎么做的

- **The row** is a `role="slider"` of 20 dots (`steps`, 5–30). Filled dots turn into a strip, a square or a dot of
  confetti with a fixed colour and tilt per index, and pop in on a spring. The newest piece breathes on the 18 rhythm
  (5.5 s, a 40 % inhale, the rest a slow exhale). Drag or tap anywhere on the row; arrow keys step, Page keys move a
  quarter, Home and End go to the ends.
- **The word** comes from `levels` (`|`-separated, low to high; Subtle|Cheerful|Party|Wild|Maximum by default): the row
  is cut into equal bands, and the last word only shows at the top step.
- **The throw** (`burstPlan`) grows with the value: 10 pieces at step 1, about 480 at the top, thrown up from the button
  with more speed and spread; above 70 % of the row up to 1,100 more rain in from the top edge, so the last steps fill
  the screen. The card itself takes a small kick on a big throw.
- **The pieces** (`stepPiece`) are strips, squares, dots and curly ribbons. Gravity pulls them, air drag slows the climb
  and lets them settle at a paper-like fall, they flutter side to side, spin and flip over. All of them are drawn on one
  canvas laid over the page (`pointer-events: none`, created on the first throw and removed when the last piece lands),
  capped at 2,400 pieces.
- **Reduced motion:** the row does not pop or breathe, and nothing flies: a short sprinkle shows round the card and fades
  where it is.

## API

| | |
|---|---|
| Attributes | `value` (3), `steps` (20), `label` (Intensity), `button-label` (Celebrate), `levels`, `colors`, `disabled`, `haptics` |
| Events | `usa:input` `{ value, level }` while the row moves, `usa:change` `{ value, level }` when it settles, `usa:celebrate` `{ value, level, pieces }` |
| Properties | `value`, `level` |
| Method | `celebrate()` — throws for the current value, returns the number of pieces |
| Colours | `--usa-celebrate-ink`, `--usa-celebrate-paper`, `--usa-celebrate-tray`, `--usa-celebrate-button` |

The default confetti palette is multicoloured, as paper confetti is; for a page that follows the
[design spec](./design-spec.md)'s one-accent rule, pass `colors` from ice blue to cobalt (the demo page shows both).
