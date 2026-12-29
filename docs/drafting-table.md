# Drafting table · 制图桌 (18.11)

Three instruments from a drafting table, made to [The bar](./design-spec.md#the-bar--上线标准-from-1811) after
[`<mo-watch-crown>`](./watch-crown.md). Each is the real tool and its one move.

一句话各一件：游标卡尺量长度，圆规设半径，计算尺算乘法。

```html
<mo-vernier-caliper value="23.45" label="Width"></mo-vernier-caliper>
<mo-drafting-compass value="24" label="Radius"></mo-drafting-compass>
<mo-slide-rule a="2" b="3"></mo-slide-rule>
<script type="module">
  import { defineVernierCaliper } from 'motionary/widgets/vernier-caliper';
  import { defineDraftingCompass } from 'motionary/widgets/drafting-compass';
  import { defineSlideRule } from 'motionary/widgets/slide-rule';
  defineVernierCaliper(); defineDraftingCompass(); defineSlideRule();
</script>
```

Demo: [showcase/drafting-table.html](https://harrisoncn.github.io/Motionary/showcase/drafting-table.html).

## `<mo-vernier-caliper>` · 游标卡尺

"Measure a length the way an engineer does: slide the jaw open, roll the thumbwheel for the last hair, read where the
vernier lines up."

- **Jaw:** drag the slider; it stays under your finger, runs on a little with a push (30 mm at most) and settles on the
  0.05 mm. Closing, the jaws meet with a small knock rather than passing through each other.
- **Thumbwheel:** roll it up to open and down to close, 0.05 mm a notch.
- **Lock screw:** a tap holds the jaw; the jaw then gives a hair against the screw and comes back. `L` toggles it from
  the keys.
- **Keys:** the tool is a slider (0–100 mm). Arrows ± 0.05, Shift + arrow ± 1, Page Up / Down ± 10, Home 0, End 100.
- **Reading:** the millimetres off the beam, the hundredths off a long vernier (20 divisions over 39 mm). The vernier
  line that stands on a beam line is lit in the accent colour; as the jaw moves, that light runs along the vernier.
- `usa:input` `{ value }` while it moves, `usa:change` `{ value }` once it rests on a new reading, `usa:lock`
  `{ locked }`.

| Attribute | Default | |
|---|---|---|
| `value` | `25` | mm, 0–100, read to 0.05 |
| `label` | `Width` | the caption and the slider's name |
| `locked`, `disabled`, `haptics` | | |

CSS: `--size` (the tool's width, 440px), `--usa-caliper-accent`, `--usa-caliper-steel`, `--usa-caliper-ink`.

## `<mo-drafting-compass>` · 圆规

"Set a size the way a draughtsman does: open the legs, swing the pencil round, and the circle is the size."

- **Legs:** take hold anywhere on the sheet; the lead comes round to your finger lifted, then goes down. Pull outwards or
  inwards and the legs open or close by the same millimetres (only once it is clearly a pull, so a swing that wobbles
  does not change the size). Opening the legs lifts the lead.
- **Swing:** go round and the graphite line is drawn under the lead; going back over it does not undo it. A whole turn
  closes the circle (`usa:circle`).
- **Keys and wheel:** the sheet is a slider (5–60 mm). Arrows ± `step`, Shift + arrow ± 5, Page Up / Down ± 10, Home and
  End the ends, Enter or Space draws the circle again. After a key the legs open and the compass swings a circle for you.
- **Sheet:** drafting paper with a 5 mm grid, every fifth line stronger. The last circle stays as a faint construction
  line.
- `usa:input` `{ radius, diameter }` while the legs move, `usa:change` `{ radius, diameter }` when the lead lifts on a
  new radius, `usa:circle` `{ radius }` for each whole circle.

| Attribute | Default | |
|---|---|---|
| `value` | `24` | the radius, mm, 5–60 |
| `step` | `1` | mm the radius settles on (0.5–10) |
| `label` | `Radius` | the caption and the slider's name |
| `disabled`, `haptics` | | |

CSS: `--size` (the sheet, 300px), `--usa-compass-accent`, `--usa-compass-paper`, `--usa-compass-ink`.

## `<mo-slide-rule>` · 计算尺

"Multiply by adding lengths."

- **Slide:** drag the middle strip; set its index (the 1, or the 10 at the right end) over the first number on D.
- **Cursor:** drag the glass, or tap the rule and the hairline comes to your finger; set it over the second number on C.
  The product is on D under the hairline. When the answer would run off the end, the slide is set with its right index,
  as a slide rule is used.
- Each settles on the nearest mark you could read there: 0.01 below 2, 0.02 below 5, 0.05 above.
- **Keys:** the slide and the hairline are two sliders. Arrows step one readable mark, Shift or Page Up / Down ten; on the
  hairline Home and End go to the slide's ends.
- `usa:input` and `usa:change` `{ a, b, product }`; `b` and `product` are `null` while the hairline is off the slide.

| Attribute | Default | |
|---|---|---|
| `a`, `b` | `2`, `3` | the two numbers, 1–10 |
| `label` | `Multiply` | the group's name |
| `disabled`, `haptics` | | |

CSS: `--size` (the rule's width, 480px), `--usa-rule-accent`, `--usa-rule-face`, `--usa-rule-ink`.

## How they are made

- **One lamp, top left.** The caliper's steel, engraving and knurls; each compass leg's two facets (lit from the lamp
  as the compass turns, like the watch crown's hands); the slide rule's stocks, the shadow of the upper stock on the slide
  and the cursor glass. Each piece has a contact shadow and an ambient shadow.
- **Springs.** What a hand drags follows it on a tight spring (stiffness 300–320, damping 30); a push runs on and slows on
  friction; everything settles on `spring.alive` (about 3 % overshoot) on the nearest mark you could read. Every move can
  be caught mid-flight.
- **Weight at the ends.** The caliper's jaws and the slide rule's cursor stop against what they meet with a small knock
  instead of an overshoot through it. The compass hinge stands higher the closer the legs are (each leg is 72 mm), so its
  shadow falls further, and the head seems a little bigger.
- **One accent.** The lit vernier line, the reading of the compass while it is held, the hairline of the slide rule.
- **States.** At rest nothing moves; only one light on each piece breathes with the page (±3 %, 18 rest family `glow`):
  the polish on the caliper's beam, the light on the compass hinge, the reflection on the cursor glass. Held, the
  caliper's slider lifts a hair. Reduced motion sets every part at once.

## Reworked before it shipped

The three pieces were looked at on their key poses (rest, held mid-drag, released, locked; the compass mid-swing,
wide open and closed; the slide rule at 2 × 3, at 4 × 5 on the right index, held, and with the hairline off the slide;
the dark stage) at desktop and phone size, in the browser job's own pictures, and reworked:

- the compass was drawn straight from above: it read as a pin with a ball on it. It now stands on the paper seen a
  little from the front, so both legs, the hinge and the handle read, and the hinge visibly rises as the legs close;
- its shadow was drawn part by part, so where the parts overlapped it doubled into a dark blot; it is one shadow now;
- the slide rule's upper half was empty; it has its A and B scales (squares) as a slide rule does;
- the slide rule and the caliper ran past the edge of their card on a phone; all three now size to their container;
- the figures on both rules were too small on a phone; they are larger;
- the lit vernier line was a short tick that was easy to miss; lit, it runs up into the beam to its main-scale line,
  so the two read as one line;
- taking hold of a piece showed a large focus ring round the whole tool; the ring is for the keys only now;
- the caliper's scales started under the slider's upright, so the vernier's zero sat on the jaw; both scales start on
  the plate;
- the lock showed an English "locked" caption on a Chinese page; the screw's slot and the dimmed unit show it instead,
  and the slider's name says it to a screen reader.

Original Motionary work; no code, art or wording from elsewhere.
