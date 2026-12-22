# Post office (18.8)

Twelve pieces from a post office counter: a postage scale, a wax seal, a postmark canceller, a sorting frame of
pigeonholes, a PO box with a combination dial, a sheet of stamps, a franking meter, a pneumatic tube, parcel twine, a
letter opener, a mail bag and a letterbox flap. They are registered with `defineWidgets('18.8')` (or one at a time from
`motionary/widgets/<name>`); every element registers its `mo-*` name itself and the `usa-*` names stay available. Each one
reads the look tokens (`--mo-kit-*`), works by pointer, touch, keyboard and screen reader, and is still under reduced
motion. No runtime dependency, network request, third-party code, font, image or sound file is bundled.

## Scope

All twelve are original Motionary designs. No other library, site or post was used as a reference, so there is no
`inspiration` credit on these Store cards. Each one is a real control with its own arithmetic, not a picture of one, and
no two are the same control in another coat:

| Element | Control | What it works out |
|---|---|---|
| `<mo-postage-scale>` | slider on the pan (0 to `max` grams) | the postage band and price from a table (`rates="20:0.85, 100:1.35"`); over the last band it says so |
| `<mo-wax-seal>` | hold-to-confirm button + Break | the share of `hold` ms pressed so far; the seal sets at 100 % and waits where it is when let go early |
| `<mo-postmark>` | date spinbutton + a Cancel button | the next or previous day or week (dates kept at noon UTC, so no time zone moves the day) and the count of cancels |
| `<mo-pigeonholes>` | 3 × 3 grid of buttons (roving focus) | the hole a code belongs in (its first letter; I reads as J); right holes take the letter, wrong ones hand it back |
| `<mo-po-box>` | dial slider (0–39) + Set / Clear | whether the numbers dialled so far still fit the three-number code; the shortest way round for the dial |
| `<mo-stamp-sheet>` | counter (Tear one off, New sheet) | which stamp goes next: from the bottom right corner, the way a sheet is used |
| `<mo-franking-meter>` | four spinbutton wheels + Print | the postage in cents from the wheels; each wheel wraps 9 → 0 on its own, like a mechanical one |
| `<mo-pneumatic-tube>` | radio group of stations + Send | the travel time, 600 ms plus 350 ms a stop, and where the capsule stands |
| `<mo-parcel-twine>` | stepper (Wrap × 4, Tie, Untie) | when the knot can be tied: twice along and twice across first |
| `<mo-letter-opener>` | slider that only moves forwards | the slit, which never closes again; past 96 % the envelope is open |
| `<mo-mail-bag>` | meter + a hold-to-repeat button | how many letters of `weight` grams fit in `max` kilograms, and the weight in the bag |
| `<mo-mail-slot>` | button (the flap) | the count of letters through the door |

## The 18 feel

They are built on the 18 rules ([MOTION.md](./MOTION.md)), through the shared helpers and not with private copies; the kit
reuses the 18.6 field helpers through `post-kit-18.ts`:

- **Press (rule 4).** Every button, the scale's pan and the PO box dial while it is held sink a little (`pressFeel()`,
  18.1) and land on `spring.alive` when they are let go. The sliders take no Space / Enter press.
- **Moves, then still (rule 2).** The scale's needle and pan, the wax, the postmark's ink, the stacks in the pigeonholes,
  the PO box dial, the franking strip, the tube's capsule, the knot, the letter and the mail in the bag follow their
  value on `spring.alive` (stiffness 140, damping 18: about 3 % overshoot) on the shared frame scheduler, then stand
  still. The letterbox flap swings in and falls back shut on the same spring. Nothing changes position at rest.
- **Light at rest (rules 1, 2, 3, 6, 7).** A part that gives off light breathes in light only (±3 %) with the one page
  breath, through `restFeel()` and the rest family `glow`: the candle flame by the wax seal, the franking meter's display
  and the lit lamp of the station that holds the tube's capsule (one lamp at a time). On screen only, inside the page cap
  of 6, at half depth while the page rests, not at all while it sleeps, under reduced motion or on a
  `data-mo-era="17"` page.
- **Reduced motion.** The wax shows in quarters with no spread, the capsule arrives at once, the flap does not swing;
  every value, event and read-out is the same.

`npx motionary doctor --breath` lists the twelve (press group `post`, rest family `glow` for the three that give off
light).

## Use

```html
<script type="module">
  import { defineWidgets } from 'motionary/components/widgets';
  defineWidgets('18.8');
</script>
<mo-postage-scale value="85" rates="20:0.85, 100:1.35, 250:2.75"></mo-postage-scale>
<mo-pigeonholes letters="A12, F3, C7, J1, B4"></mo-pigeonholes>
<mo-pneumatic-tube stations="Counter, Sorting, Office, Vault"></mo-pneumatic-tube>
```

Each element documents its attributes, events, properties and methods in [docs/components](./components/README.md). The
events carry plain objects: for example `usa:change` on the postage scale is `{ value, band, price }`, `usa:sort` on the
pigeonholes `{ code, hole, correct }`, `usa:arrive` on the tube `{ at, station }`.

## Keyboard

| Element | Keys |
|---|---|
| postage scale | on the pan: arrows 5 g (Shift 50 g), Page Up / Down 100 g, Home empty, End full scale |
| wax seal | hold Space or Enter on Press seal |
| postmark | on the date: arrows a day, Page Up / Down a week |
| pigeonholes | arrows between the holes, Home / End; Enter or Space drops the letter |
| PO box | on the dial: arrows one number (Shift five), Enter takes it |
| franking meter | up and down turn the focused wheel, left and right move between wheels |
| pneumatic tube | arrows between the stations; Send |
| letter opener | on the blade: arrows 5 %, Page Up / Down 25 %, End all the way |
| mail bag | hold Space or Enter on Add letter |

## Demo

[showcase/post-office.html](https://harrisoncn.github.io/Motionary/showcase/post-office.html) runs all twelve with an
18 / 17 switch and an event log.
