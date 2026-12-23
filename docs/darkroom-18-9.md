# Darkroom (18.9)

Twelve pieces from a photographic darkroom: an enlarger timer that counts in f-stops, a safelight, a line of processing
trays, a camera's film advance lever, a step wedge with a densitometer probe, a negative carrier, a test strip, the
aperture ring of an enlarging lens, a developer thermometer, an enlarging easel, a paper trimmer and a paper safe. They
are registered with `defineWidgets('18.9')` (or one at a time from `motionary/widgets/<name>`); every element registers
its `mo-*` name itself and the `usa-*` names stay available. Each one reads the look tokens (`--mo-kit-*`), works by
pointer, touch, keyboard and screen reader, and is still under reduced motion. No runtime dependency, network request,
third-party code, font, image or sound file is bundled.

## Scope

All twelve are original Motionary designs. No other library, site or post was used as a reference, so there is no
`inspiration` credit on these Store cards. Each one is a real control with its own arithmetic, not a picture of one, and
no two are the same control in another coat. Motionary already has a contact sheet with a grease pencil and a loupe
(17.28), binoculars that focus (18.6) and a clothesline of pegged photos (17.11), so this set leaves those out.

| Element | Control | What it works out |
|---|---|---|
| `<mo-enlarger-timer>` | spinbutton in thirds of a stop + Expose / Stop | f-stop timing: base × 2^(thirds ÷ 3), to 0.1 s; the countdown, its end and the count of exposures |
| `<mo-safelight>` | switch + a radio group of two filters | whether the filter is safe with the material (`paper`: vc, graded or ortho), from a simple guide |
| `<mo-process-trays>` | stepper that waits for each tray's time | the bath clock at `speed` × real time, when each tray is done, and how far the picture has come up |
| `<mo-film-advance>` | button (the lever) + Rewind | the frame counter: S, 1 to `frames`, then E, when the lever stops |
| `<mo-step-wedge>` | slider over the steps (the probe) | each step's density (`increment` apart) and the light it lets through: D = log10(1 ÷ transmission) |
| `<mo-negative-carrier>` | Turn left / Turn right / Flip (and R, L, F) | the orientation in quarter turns, the shortest way round, and whether it is flipped |
| `<mo-test-strip>` | radio group of bands | each band's time, half a stop apart (`mode="stops"`) or by one step (`mode="linear"`), and its print shade |
| `<mo-lens-aperture>` | spinbutton of whole stops + Open up / Stop down | the time that keeps the exposure: `time` at `value` × 2^(stops moved) |
| `<mo-chem-thermometer>` | vertical slider, half a degree a step | the developing time at that temperature from the time at 20 °C (about 8 % shorter a degree warmer) and the 18–24 °C warning |
| `<mo-enlarging-easel>` | two sliders (the blades) + a corner drag | the picture size on the paper and the border each side, never under `min-border` |
| `<mo-paper-trimmer>` | slider (the guide) + Cut / New sheet | what is left of the sheet after each strip, refusing strips under 10 mm or wider than what is left |
| `<mo-paper-safe>` | disclosure (the drawer) + Take a sheet | the sheets left; a sheet only comes out while the drawer is open |

The safelight's table is a simplified guide (amber for paper, red for graded paper and ortho film) and the thermometer's
rule is the usual rule of thumb; your paper's or developer's data sheet decides. Bring your own baths and times to the
trays with `trays="Developer:60, Stop:15, Fixer:120"`.

## The 18 feel

They are built on the 18 rules ([MOTION.md](./MOTION.md)), through the shared helpers and not with private copies; the kit
reuses the 18.6 field helpers through `dark-kit-18.ts`:

- **Press (rule 4).** Every button, the film advance lever, the safelight switch, the step wedge's probe, the
  thermometer and the easel's blades while they are held sink a little (`pressFeel()`, 18.1) and land on `spring.alive`
  when they are let go. The sliders take no Space / Enter press.
- **Moves, then still (rule 2).** The safelight's switch knob, the picture coming up in the developer, the advance lever
  and its counter wheel, the probe, the negative's turn and flip, the aperture ring and iris, the thermometer's column,
  the easel's blades, the trimmer's arm and sheet and the paper safe's drawer follow their value on `spring.alive`
  (stiffness 140, damping 18: about 3 % overshoot) on the shared frame scheduler, then stand still. Nothing changes
  position at rest.
- **Light at rest (rules 1, 2, 3, 6, 7).** A part that gives off light breathes in light only (±3 %) with the one page
  breath, through `restFeel()` and the rest family `glow`: the enlarger timer's display, the safelight's lamp while it
  is on, and the light box under the step wedge. On screen only, inside the page cap of 6, at half depth while the page
  rests, not at all while it sleeps, under reduced motion or on a `data-mo-era="17"` page.
- **Reduced motion.** The lever and the trimmer's arm do not swing, the picture comes up in quarters, everything else is
  set at once; every value, event and read-out is the same. The timer and the trays are clocks, so they keep their time.

`npx motionary doctor --breath` lists the twelve (press group `darkroom`, rest family `glow` for the three that give off
light).

## Use

```html
<script type="module">
  import { defineWidgets } from 'motionary/components/widgets';
  defineWidgets('18.9');
</script>
<mo-enlarger-timer value="12"></mo-enlarger-timer>
<mo-test-strip base="2" count="6"></mo-test-strip>
<mo-process-trays trays="Developer:60, Stop:15, Fixer:120" speed="10"></mo-process-trays>
```

Each element documents its attributes, events, properties and methods in [docs/components](./components/README.md). The
events carry plain objects: for example `usa:change` on the enlarger timer is `{ value, thirds }`, `usa:change` on the
step wedge `{ step, density, transmission }`, `usa:cut` on the trimmer `{ width, left, count }`.

## Keyboard

| Element | Keys |
|---|---|
| enlarger timer | on the display: arrows a third of a stop, Page Up / Down a stop, Home the base time |
| safelight | Space or Enter on the switch; arrows between the filters |
| step wedge | on the probe: arrows a step, Page Up / Down five, Home / End |
| negative carrier | on the negative: R turns right, L turns left, F flips |
| test strip | arrows between the bands (they wrap), Home / End |
| lens aperture | on the ring: arrows a stop, Home wide open, End closed down |
| chemistry thermometer | on the tube: arrows half a degree, Page Up / Down two degrees |
| enlarging easel | on a blade: arrows a millimetre, Page Up / Down a centimetre |
| paper trimmer | on the guide: arrows a millimetre, Page Up / Down a centimetre |

## Demo

[showcase/darkroom.html](https://harrisoncn.github.io/Motionary/showcase/darkroom.html) runs all twelve with an 18 / 17
switch and an event log.
