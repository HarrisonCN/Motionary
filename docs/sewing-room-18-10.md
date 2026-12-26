# Sewing room (18.10)

Twelve pieces from a sewing room: a sewing machine, its upper-thread tension dial, a steam iron, a bobbin winder, a
seam gauge, a pattern size chart, a bolt of fabric on the cutting table, cross-stitch in an embroidery hoop, a knitting
row counter, a button gauge card, laying a pattern piece on the grain and sewing on a four-hole button. They are
registered with `defineWidgets('18.10')` (or one at a time from `motionary/widgets/<name>`); every element registers its
`mo-*` name itself and the `usa-*` names stay available. Each one reads the look tokens (`--mo-kit-*`), works by
pointer, touch, keyboard and screen reader, and is still under reduced motion. No runtime dependency, network request,
third-party code, font, image or sound file is bundled.

## Scope

All twelve are original Motionary designs. No other library, site or post was used as a reference, so there is no
`inspiration` credit on these Store cards. Each one is a real control with its own arithmetic, not a picture of one, and
no two are the same control in another coat. Motionary already has a tape measure and a zipper, so this set leaves
those out.

| Element | Control | What it works out |
|---|---|---|
| `<mo-sewing-machine>` | two spinbuttons (length, width) + a held Sew + Cut thread | the seam stitch by stitch, stitches per inch (25.4 ÷ length), straight or zigzag |
| `<mo-thread-tension>` | dial slider, 0–9 | where the threads lock for the fabric weight: balanced, too tight or too loose |
| `<mo-steam-iron>` | temperature slider + a steam switch | the care-label dots, whether it can steam (two dots up) and whether it is too hot for the fabric |
| `<mo-bobbin-winder>` | meter + a held Wind + Empty | metres wound at `rate` a second and what the bobbin holds by thread weight; it stops when full |
| `<mo-seam-gauge>` | slider that snaps to the usual allowances | millimetres and inches to the nearest eighth, and what the allowance is for |
| `<mo-size-chart>` | three spinbuttons (bust, waist, hip) | the size to cut, the largest any measurement needs, and which one decided it |
| `<mo-fabric-bolt>` | slider (the cloth's end) | the length rounded up to 10 cm, its price at `price` a metre and the area for the bolt's width |
| `<mo-embroidery-hoop>` | 8 × 8 grid of toggle buttons (one tab stop) | pattern squares stitched, stitches off the pattern, and when the piece is done |
| `<mo-knitting-counter>` | Row / Undo | the rows, the row within the `repeat` and the repeats finished |
| `<mo-button-gauge>` | radio group of sizes in lignes | the diameter in mm (one ligne is 0.635 mm) and the buttonhole (diameter plus thickness) |
| `<mo-grainline>` | slider of the angle, 0–90° | the grain it snaps to (straight, bias, cross) and about how much a woven cloth stretches cut that way |
| `<mo-button-sewing>` | four hole buttons + Start over | the pattern two pairs of holes make (a cross or parallel bars) and the passes each pair has |

The size chart is a made-up table; bring your own with `sizes="S:84/66/90, M:88/70/94"` (name:bust/waist/hip in cm).
The tension settings, the bobbin capacity and the stretch on the bias are rules of thumb; your machine, thread and
cloth decide.

## The 18 feel

They are built on the 18 rules ([MOTION.md](./MOTION.md)), through the shared helpers and not with private copies; the kit
reuses the 18.6 field helpers through `sew-kit-18.ts`:

- **Press (rule 4).** Every button, the dials, the sliders, the grid's squares and the button's holes while they are held
  sink a little (`pressFeel()`, 18.1) and land on `spring.alive` when they are let go. The sliders take no Space /
  Enter press.
- **Moves, then still (rule 2).** The tension pointer and the lock, the iron's warmth and steam switch, the thread on the
  bobbin, the gauge's marker, the fabric roll and its cloth, the row count and the pattern piece follow their value on
  `spring.alive` (stiffness 140, damping 18: about 3 % overshoot) on the shared frame scheduler, then stand still. The
  sewing machine's needle moves only while it sews. Nothing changes position at rest.
- **Light at rest (rules 1, 2, 3, 6, 7).** A part that gives off light breathes in light only (±3 %) with the one page
  breath, through `restFeel()` and the rest family `glow`: the sewing machine's lamp and the iron's soleplate while it is
  hot. On screen only, inside the page cap of 6, at half depth while the page rests, not at all while it sleeps, under
  reduced motion or on a `data-mo-era="17"` page.
- **Reduced motion.** The needle does not move and the row count does not dip; everything else is set at once. Every
  value, event and read-out is the same.

`npx motionary doctor --breath` lists the twelve (press group `sewing`, rest family `glow` for the two that give off
light).

## Use

```html
<script type="module">
  import { defineWidgets } from 'motionary/components/widgets';
  defineWidgets('18.10');
</script>
<mo-sewing-machine length="2.5"></mo-sewing-machine>
<mo-size-chart bust="90" waist="72" hip="99"></mo-size-chart>
<mo-fabric-bolt value="1.5" width="140" price="12"></mo-fabric-bolt>
```

Each element documents its attributes, events, properties and methods in [docs/components](./components/README.md). The
events carry plain objects: for example `usa:change` on the steam iron is `{ temp, dots, steam, safe }`, `usa:change`
on the size chart `{ bust, waist, hip, size, by }`, `usa:done` on the button `{ pattern }`.

## Keyboard

| Element | Keys |
|---|---|
| sewing machine | on a dial: arrows half a millimetre, Home / End; hold Space or Enter on Sew |
| thread tension | on the dial: arrows half a step, Page Up / Down two, Home / End |
| steam iron | on the temperature: arrows 10 °C, Page Up / Down 50 °C, Home off; Space on the steam switch |
| bobbin winder | hold Space or Enter on Wind |
| seam gauge | on the marker: arrows a millimetre (they step past a snap), Page Up / Down five |
| size chart | on each measurement: arrows a centimetre, Page Up / Down five |
| fabric bolt | on the cloth's end: arrows 10 cm, Page Up / Down a metre, Home / End |
| embroidery hoop | arrows between the squares, Space or Enter stitches or unpicks |
| button gauge | arrows between the sizes (they wrap), Home / End |
| grainline | on the cloth: arrows a degree (they step out of a snap), Page Up / Down 15° |
| sewing on a button | Tab between the holes, Space picks; Escape lets go of a picked hole |

## Demo

[showcase/sewing-room.html](https://harrisoncn.github.io/Motionary/showcase/sewing-room.html) runs all twelve with an
18 / 17 switch and an event log.
