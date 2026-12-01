# Desk toys (17.25)

Eight small widgets after the things people keep on a desk and fiddle with between tasks. They are registered with `defineWidgets('17.25')` (or one at a time from `motionary/widgets/<name>`); every element registers its `mo-*` name itself and the `usa-*` names stay available. Each one reads the look tokens (`--mo-kit-*`) and, where it springs, `feel`; each works by pointer, keyboard and screen reader, and shows its end state at once under reduced motion. No runtime dependency, network request, third-party code, font or image is bundled.

## Scope

All eight are original Motionary designs after everyday objects (a Newton's cradle, a snow globe, a rubber stamp, an hourglass, dice, a fortune cookie, a zen sand tray and a tear-off pad). No other library, site or post was used as a reference, so there is no `inspiration` credit on these Store cards. Each one is also useful as a real control: the hourglass is a timer, the dice give random numbers, the pad is a step list and the stamp is a confirmation.

## Widgets

| Element | What it does | Attributes | Events |
|---|---|---|---|
| `mo-newton-cradle` | A row of balls on strings (a `button`). Click it and the end ball swings in, the knock passes through and the far ball flies out and back, each swing lower until it is still. Drag an end ball out and let go to choose how hard (up to 50°). `swing(amp?)`, `swinging`. Size `--usa-cradle-ball`, `--usa-cradle-len`; colours `--usa-cradle-color`, `--usa-desk-metal` | `count` (3–7), `amp` (degrees), `label`, `disabled`, `haptics` | `usa:swing` `{ amp }`, `usa:settle` `{ clicks }` |
| `mo-snow-globe` | A glass dome (a `button`) around the element's own children. Click it or drag it side to side to shake: the snow whirls up, drifts down slowly through the water and settles on the floor. `shake(power?)`, `settled`. Size `--usa-globe-size`; colours `--usa-globe-water`, `--usa-snow`, `--usa-globe-base` | `flakes` (6–120), `seed`, `label`, `disabled`, `feel`, `haptics` | `usa:shake` `{ power }`, `usa:settle` `{ flakes }` |
| `mo-rubber-stamp` | A sheet of paper (a `button`). Click anywhere and a stamp drops, squashes and lifts, leaving an inked mark a little crooked each time; Enter or Space stamps near the middle. The oldest mark goes once there are `max`. `stamp(x?, y?)`, `clear()`, `count`. Size `--usa-stamp-height`, `--usa-stamp-size`; colours `--usa-stamp-ink`, `--usa-stamp-paper`, `--usa-stamp-handle` | `text` (Approved), `shape` (rect \| round), `max` (1–40), `label`, `disabled`, `haptics` | `usa:stamp` `{ x, y, count }` |
| `mo-hourglass` | An hourglass timer (a `button`). Flip it to start: the sand runs from the top bulb into the bottom and the time left is shown (and described to screen readers). Flip it mid-way and the sand that ran is on top again. The run ends on a timer, so it keeps time off screen too. `flip()`, `reset()`, `remaining` (ms), `running`. Size `--usa-hour-size`; colours `--usa-hour-sand`, `--usa-hour-glass`, `--usa-hour-frame` | `duration` (seconds; 60), `autostart`, `label`, `disabled`, `feel`, `haptics` | `usa:flip` `{ remaining }`, `usa:done` `{ duration }` (ms) |
| `mo-dice-roll` | One to four CSS 3D dice in a tray (a `button`). Click to throw: they hop and tumble, land on new faces and the total is read out from a live region. `seed` makes the throws repeatable. `roll(values?)`, `values`, `rolling`. Size `--usa-die-size`; colours `--usa-die-color`, `--usa-die-pip`, `--usa-die-one`, `--usa-dice-felt` | `count` (1–4), `value` (comma list), `seed`, `label`, `total-label` (`{total}`, `{values}`), `disabled`, `haptics` | `usa:roll` `{ values, total }` |
| `mo-fortune-cookie` | A cookie (a `button`) that wobbles, cracks in two and lets a paper slip slide out; the message is read out. "Another cookie" closes it for the next one. `crack(index?)`, `mend()`, `open`, `index`. Size `--usa-cookie-size`; colours `--usa-cookie-color`, `--usa-cookie-slip` | `fortunes` (split at `\|`), `random`, `label`, `again-label`, `disabled`, `haptics` | `usa:crack` `{ index, text }`, `usa:mend` `{ index }` |
| `mo-sand-rake` | A zen sand tray (focusable, `role="img"`) drawn on a canvas. Drag across it and a rake leaves parallel grooves that turn with the stroke; arrow keys rake too (Shift for longer strokes). With `fade` the sand smooths itself over that many seconds; Smooth clears it at once. `smooth()`, `strokes`. Size `--usa-rake-height`; colours `--usa-rake-sand`, `--usa-rake-frame` | `tines` (1–9), `gap` (px), `stones` (0–5), `seed`, `fade` (seconds; 0 never), `label`, `smooth-label`, `disabled`, `haptics` | `usa:rake` `{ strokes }`, `usa:smooth` `{ strokes }` |
| `mo-tear-pad` | A tear-off pad: each child is a sheet (or `items` gives the text). Pull the top sheet down or sideways past 45% of its height and it rips off and falls away; the button tears one, and once the pad is empty it restacks it. Only the top sheet is readable and focusable. `tear(dir?)`, `restack()`, `index`, `left`. Size `--usa-pad-width`, `--usa-pad-height`; colours `--usa-pad-paper`, `--usa-pad-binding` | `items`, `label` (Tear off), `again-label`, `empty-label`, `disabled`, `feel`, `haptics` | `usa:tear` `{ index, left }`, `usa:restack` `{ count }` |

```html
<mo-newton-cradle count="5"></mo-newton-cradle>
<mo-snow-globe flakes="60">🏠</mo-snow-globe>
<mo-rubber-stamp text="Approved" shape="round"></mo-rubber-stamp>
<mo-hourglass duration="25"></mo-hourglass>

<mo-dice-roll count="2" total-label="Total {total}"></mo-dice-roll>
<mo-fortune-cookie fortunes="Good news is on its way.|Have a glass of water first."></mo-fortune-cookie>
<mo-sand-rake stones="3" fade="20"></mo-sand-rake>
<mo-tear-pad items="Mon|Tue|Wed|Thu|Fri"></mo-tear-pad>
```

The pure helpers behind them are exported from `motionary/components/widgets`: `cradleSwing(t, amp, period, decay)`, `cradleClicks(t, period)`, `cradleLift(dx, len, max)`, `globeFloor(h, base)`, `flakeStart(i, n, w, h, rnd)`, `globeShake(flake, power, rnd)`, `flakeStep(flake, dt, w, h)`, `stampPress(t, dur, lift)`, `stampTilt(roll, max)`, `stampSpot(x, y, w, h, size)`, `sandLevels(p)`, `hourglassFlip(elapsed, dur)`, `clockLabel(ms)`, `DIE_FACES`, `dieValue(roll)`, `dieTarget(value, from, spins)`, `dieRoll(t, from, to, dur, hop)`, `crackPhase(t)`, `tinePoints(x, y, angle, tines, gap)`, `rakeAngle(dx, dy, prev)`, `grooveAlpha(age, fade)`, `padTear(dx, dy, h)` and `padFall(t, dir)`.

Demo page: `showcase/desk-toys.html`, also the first tab of the home Collections section. Every demo there has a "</> Code" drawer, and each part is a Store card with HTML, ES module, React, Vue and desktop code.
