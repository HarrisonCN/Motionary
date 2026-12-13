# Field kit (18.6)

Twelve outdoor instruments for a page: a compass, a barometer, a rain gauge, a cup anemometer, a sundial, a campfire, a
star finder (planisphere), a trail map, a lantern, a kite, a pair of binoculars and a firefly jar. They are registered
with `defineWidgets('18.6')` (or one at a time from `motionary/widgets/<name>`); every element registers its `mo-*` name
itself and the `usa-*` names stay available. Each one reads the look tokens (`--mo-kit-*`), works by pointer, touch,
keyboard and screen reader, and is still under reduced motion. No runtime dependency, network request, third-party
code, font, image or sound file is bundled.

## Scope

All twelve are original Motionary designs. No other library, site or post was used as a reference, so there is no
`inspiration` credit on these Store cards. Each one is a real control with its own arithmetic, not a picture of one, and
no two are the same control in another coat:

| Element | Control | What it works out |
|---|---|---|
| `<mo-compass>` | slider round a dial (0–359°) | the nearest of the eight points; snaps onto them within 3° |
| `<mo-barometer>` | dial slider + a Set button | the dial word (Stormy … Very dry) and the trend since the brass hand was set |
| `<mo-rain-gauge>` | meter + a hold-to-repeat button | the day's rain in forecaster's words; overflow at `max` |
| `<mo-anemometer>` | range + a Gust button | turns a minute of three cups on 7 cm arms, the Beaufort force by name, spin-up and coast-down inertia |
| `<mo-sundial>` | slider on the dial plate (6:00–18:00) | the hour lines of a horizontal dial for the latitude, tan θ = sin φ · tan 15°·(h − 12), and the shadow length |
| `<mo-campfire>` | toggle + a button | heat that burns down over `burn` minutes, logs of a third each, embers that cool in a minute |
| `<mo-star-finder>` | wheel slider + month buttons | local sidereal time and the bright constellations above 15° for that night and latitude |
| `<mo-trail-map>` | stepper (list of stops, Back / Next) | the walker's place along the path by length |
| `<mo-lantern>` | vertical dimmer slider, Enter toggles | the pool of light by the square root of the level |
| `<mo-kite>` | spinbutton with hold-to-repeat reel buttons | the kite's height from line and wind (no lift below 2 m/s, up to 60°) |
| `<mo-binoculars>` | focus ring slider (2 m to ∞, log scale) | the blur in dioptres, and the moment the subject is sharp |
| `<mo-firefly-jar>` | counter (press the jar, Let them go) | where each firefly sits and its own phase of the page breath |

## The 18 feel

They are built on the 18 rules ([MOTION.md](./MOTION.md)), through the shared helpers and not with private copies:

- **Press (rule 4).** Every button, and every dial while it is held, sinks a little (`pressFeel()`, 18.1) and lands on
  `spring.alive` when it is let go; a cancelled pointer does not land. The sliders take no Space / Enter press.
- **Moves, then still (rule 2).** A needle, a hand, a shadow, a water line, a walker, a kite and a blur follow their value
  on `spring.alive` (stiffness 140, damping 18: about 3 % overshoot) on the shared frame scheduler, then stand still.
  Nothing changes position at rest.
- **Light at rest (rules 1, 2, 3, 6, 7).** A part that gives off light breathes in light only (±3 %) with the one page
  breath, through `restFeel()` and the new rest family `glow`: the compass's luminous tip, the barometer's glass, the
  stars of the star finder, the lantern's flame while lit, the campfire's embers, the firefly jar. It does so on screen
  only, inside the page cap of 6, at half depth while the page rests, not at all while it sleeps, under reduced motion or
  on a `data-mo-era="17"` page. `getBreath().focus(el)` holds the others still.
- **What is alive.** Two things move on their own because they are running, like a bar that is still filling: a lit
  campfire's flames lick (they grow and shrink, never wander) and the anemometer's cups turn while there is wind. The
  fireflies in the jar blink on the jar's breath, each at its own phase, so the jar never flashes all at once. All of it
  stops under reduced motion; the cups park off screen.

`npx motionary doctor --breath` lists the twelve (press group `field`, rest family `glow` for the six that give off light).

## Use

```html
<script type="module">
  import { defineWidgets } from 'motionary/components/widgets';
  defineWidgets('18.6');
</script>
<mo-compass value="45" label="Bearing"></mo-compass>
<mo-barometer value="1008" set="1013"></mo-barometer>
<mo-trail-map stops="Car park, Bridge, Lake, Summit"></mo-trail-map>
```

Each element documents its attributes, events, properties and methods in [docs/components](./components/README.md). The
events carry plain objects: for example `usa:change` on the compass is `{ value, point }`, on the barometer
`{ value, word, trend }`, on the trail map `{ index, stop }`.

## Keyboard

| Element | Keys |
|---|---|
| compass | arrows 1° (Shift 10°), Page Up / Down to the next point, Home north |
| barometer, sundial, binoculars | arrows one step, Page Up / Down ten, Home / End |
| star finder | arrows 15 minutes, Page Up / Down an hour; the month buttons |
| trail map | arrows between the stops, Home / End; Back and Next |
| lantern | arrows 5 %, Page Up / Down 20 %, Home / End, Enter or Space off and back on |
| kite | on the reading: arrows 1 m, Page Up / Down 10 m, Home / End; hold Space or Enter on a reel button |
| rain gauge | hold Space or Enter on Shower |

## Demo

[showcase/field-kit.html](https://harrisoncn.github.io/Motionary/showcase/field-kit.html) runs all twelve with an
18 / 17 switch and an event log.
