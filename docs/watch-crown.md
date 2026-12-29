# Watch crown · 表冠调时 (18.11)

`<mo-watch-crown>` is a time picker you set the way you set a mechanical watch. It is the first piece made to
[The bar](./design-spec.md#the-bar--上线标准-from-1811) and is meant as the reference for the ones after it.

一句话：像调机械表一样设时间，拉出表冠、转动、按回。

```html
<mo-watch-crown value="10:10" label="Alarm"></mo-watch-crown>
<script type="module">
  import { defineWatchCrown } from 'motionary/widgets/watch-crown';
  defineWatchCrown();
  document.querySelector('mo-watch-crown').addEventListener('usa:change', (e) => console.log(e.detail)); // { value: '10:10', minutes: 610 }
</script>
```

Demo: [showcase/watch-crown.html](https://harrisoncn.github.io/Motionary/showcase/watch-crown.html).

## Using it

- **Crown:** press and hold the crown at 3 o'clock; it gives a little, then comes out. Roll up to go forward, down to go
  back. A flick runs on and slows on friction (two hours at most), then settles on the step.
- **Hands:** take hold anywhere on the dial and turn; the hands keep where you took hold, so nothing jumps, and a turn
  past 12 carries on into the next hour.
- **Wheel:** over the watch; the crown comes out while you scroll and seats a moment after.
- **Keys:** the dial is a slider (0–1439 minutes). Arrows ± `step`, Shift + arrow ± 10, Page Up / Down ± 1 hour, Home
  midnight, End the last step of the day, Enter pushes the crown home.
- `usa:input` `{ value, minutes }` while it is being set; `usa:change` `{ value, minutes }` once when the crown seats on a
  new time. Setting `value` or `minutes` from code turns the hands without an event.

| Attribute | Default | |
|---|---|---|
| `value` | `10:10` | "HH:MM", 24 h |
| `step` | `1` | minutes the time settles on (1–60) |
| `clock` | `12` | `12` reads 7:30 AM, `24` reads 07:30 |
| `label` | `Time` | the caption and the slider's name |
| `disabled`, `haptics` | | |

CSS: `--size` (the case, 220px; every part scales with it), `--usa-watch-accent`, `--usa-watch-dial`,
`--usa-watch-ink`, `--usa-watch-steel`.

## How it is made

- **Gear train.** One number, the minutes, drives everything: the minute hand turns 6° a minute, the hour hand 0.5° and
  the day-and-night disc behind the window at 6 o'clock 0.25°, so the sun is up at noon and the moon at midnight.
- **Springs.** The hands follow a turn on a tight spring (stiffness 260, damping 27: weight without wobble) and settle
  on `spring.alive` (about 3 % overshoot). The crown has its own quick spring; it starts with a small velocity the
  wrong way, which is the anticipation, and seats past home by a hair. Every move can be caught mid-flight.
- **Light.** One lamp at the top left. Each dauphine hand has two facets; the light on each is how far that facet faces
  the lamp, so the bright side changes over as the hand turns. The case, the lugs, the knurled crown and the crystal
  are lit from the same side, and the hands throw a soft shadow down and to the right.
- **States.** At rest nothing moves; only the reflection on the crystal breathes with the page (±3 %, 18 rest family
  `glow`). While setting, the crown is out and shows its cobalt ring, and the reading turns cobalt. When the crown
  seats, a glint runs across the crystal once. Reduced motion sets every part at once and leaves the glint out.

## Reworked before it shipped

The piece was looked at on its key poses (rest at 10:10, crown out at 3:00, a flick through the hours, 24-hour, a
black dial) at phone and desktop size, and reworked:

- the lugs were heavy bars; they are now thin wire lugs, so the case leads;
- the bezel was one flat band; it now has a bright and a dark chamfer line, and the dial sits lower in it;
- the cobalt on the crown was a stripe that was always visible; it is now a ring that only shows when the crown is out;
- the crystal's reflection made a white spot on a dark dial; the dial's own light now comes from its colour;
- the day disc was a saturated blue; it is a pale sky in a recessed window now;
- a flick could run on for three hours; it is capped at two and slows faster.

Original Motionary work; no code, art or wording from elsewhere.
