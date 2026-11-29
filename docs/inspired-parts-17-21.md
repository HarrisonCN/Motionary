# Inspired on 𝕏 (17.21)

Six widgets rebuilt from interaction ideas that designers and graphics developers posted on X, registered with `defineWidgets('17.21')` (or one at a time from `motionary/widgets/<name>`). Every new element registers its `mo-*` name itself; the `usa-*` names stay available. Each reads the look tokens (`--mo-kit-*`), works by keyboard and screen reader, pauses its per-frame work off screen and shows its end state under reduced motion. No runtime dependency, network request (other than an image you give `mo-ascii-print`), third-party code, font or image is bundled.

## Design references and scope

The ideas came from public X posts read on 2026-11-29. The demo page (`showcase/inspired.html`) credits the post under every demo and lists them all in a sources table; the home page Collections tab and the Store cards carry the same credit (`inspiration` in `showcase/catalog/inspired.js`).

| Part | Post | What we took from it |
|---|---|---|
| `mo-ascii-print` | [Acerola (@Acerola_t), 2024-06-18](https://x.com/Acerola_t/status/1803039624677527926) | A transition for an ASCII shader that makes the picture look as if it is being printed. |
| `mo-ascii-print` | [Manoela Ilic (@crnacura), 2024-11-13](https://x.com/crnacura/status/1856663696841252989) | Shared a step-by-step guide to a first ASCII art animation; the idea of a small built-in scene to show off the effect. |
| `mo-dither-gradient` | [Leon Lin (@LexnLin), 2026-03-15](https://x.com/LexnLin/status/2033314487034417384) | Gradient textures with dithering as page backgrounds. |
| `mo-flashlight-tabs` | [rauno (@raunofreiberg), 2022-12-30](https://x.com/raunofreiberg/status/1608799574684225544) | "Flashlight Tabs", the first prototype in his interaction playground. |
| `mo-edge-glow` | [Parker Ortolani (@ParkerOrtolani), 2024-06-04](https://x.com/ParkerOrtolani/status/1797817769725190194) | A mockup of a voice-assistant animation with new colours and a glow around the border. |
| `mo-edge-glow` | [jhey (@jh3yy), 2023-10-18](https://x.com/jh3yy/status/1714711273345065131) | Animating a gradient border by typing its angle with `@property`. |
| `mo-contents-island` | [jhey (@jh3yy), 2024-10-29](https://x.com/jh3yy/status/1851104419770708075) | A "contents island" whose reading percentage comes from a CSS scroll-driven animation. |
| `mo-stretch-dots` | [jhey (@jh3yy), 2024-01-24](https://x.com/jh3yy/status/1749988654418985070) | Scroll indicators that expand with scroll-driven animations and flex. |

These are original implementations of the ideas, written against Motionary's element base, spring core, frame scheduler and contract rules. No code, markup, art or wording from the posts or their demos is included; the posts and the work in them belong to their authors. The edge glow uses its own palette and is not meant to look like any operating system's assistant.

## Widgets

| Element | What it does | Attributes | Events |
|---|---|---|---|
| `mo-ascii-print` | An image (`src`, same origin or served with CORS) or a built-in scene (`orb`: a sphere with a light circling it; `waves`: two ripples) drawn in characters picked by brightness from `ramp`, printed in line by line: a glowing head lays the characters down, the last two lines still flicker, then settle. The scene moves slowly while in view. The characters are real text in a `<pre>`; the element is `role="img"` named by `label`. Methods `print()` and `text()`. Colours: `--usa-ascii-ground`, `--usa-ascii-ink` | `src`, `scene`, `cols`, `rows`, `ramp`, `invert`, `duration`, `trigger` (view, load, manual), `paused`, `label` | `usa:complete` `{ cols, rows }` |
| `mo-dither-gradient` | A gradient in only the listed colours, blended by an ordered (Bayer 2×2, 4×4 or 8×8) dither of chunky pixels and drifting slowly; a background whose children sit on top. Drawn on a small canvas scaled up with crisp pixels (at most 320 × 320 dither pixels); without canvas it falls back to a smooth CSS gradient. Decorative unless it has a `label`. Method `redraw()`. Radius: `--usa-dither-radius` | `colors`, `shape` (linear, radial, conic), `angle`, `pixel`, `matrix`, `speed`, `paused`, `label` | — |
| `mo-flashlight-tabs` | A dark tab list lit by a flashlight that follows the pointer: the names are clipped to a radial light, the edge catches it, a pill rests under the chosen tab, and the light glides back on a spring when the pointer leaves (focus moves it too). Children with `data-tab="Name"` are the panels and stay where they are; without panels `tabs` names the tabs. Arrows, Home and End. Colours: `--usa-flash-ground`, `--usa-flash-light` | `index`, `tabs`, `label`, `feel`, `haptics` | `usa:change` `{ index, label }` |
| `mo-edge-glow` | A rim of turning colours around its content (or, with `fixed`, the viewport) for a voice assistant's state: `idle` (hidden), `listening` (breathes with `level`, which rises fast and falls slowly like a meter), `thinking` (turns fast and shimmers), `speaking` (pulses with `level`, or on its own). Three conic-gradient layers turn on one registered custom property, so only the level envelope uses script. Setting `state` / `level` updates it in place. Thickness: `--usa-glow-thickness`, radius: `--usa-glow-radius` | `state`, `level`, `colors`, `fixed`, `label` | `usa:change` `{ state }` |
| `mo-contents-island` | A floating island over long content (`for`, else the parent) with the section being read (the last heading matching `selector` above `offset`), a ring that fills and the percentage read. A tap grows it on a spring into the table of contents; picking a section scrolls to it, focuses its heading and shrinks the island. Escape or a press outside closes it. Sticks to the top of its scrolling box, or with `fixed` to the viewport (`placement="bottom"` for the bottom). Methods `toggle(force)`, `refresh()`. Colours: `--usa-island-ground`, `--usa-island-light`, `--usa-island-accent` | `for`, `selector`, `label`, `expanded`, `fixed`, `placement`, `offset`, `feel`, `haptics` | `usa:toggle` `{ expanded }`, `usa:section` `{ index, title }` |
| `mo-stretch-dots` | Scroll indicators that stretch continuously with the scroll: the dot of the slide in view grows into a pill while its neighbours shrink. Each child is a slide in a snapping horizontal scroller (the same nodes, moved in and back out), or `for` points at a scroller you already have. Each dot is a button that scrolls to its slide. Method `go(index)`. Sizes: `--usa-sdots-size`, `--usa-sdots-gap`, `--usa-sdots-dot` | `for`, `stretch`, `label`, `dot-label`, `haptics` | `usa:change` `{ index }` |

```html
<mo-ascii-print scene="orb" cols="56" label="A lit sphere in ASCII"></mo-ascii-print>

<mo-dither-gradient colors="#0d0b1f, #4b2bd6, #ff6a3d, #ffd9a0" angle="160" pixel="5" style="height:200px">
  <h2>Dithered</h2>
</mo-dither-gradient>

<mo-flashlight-tabs label="Sections">
  <div data-tab="Overview">…</div>
  <div data-tab="Pricing">…</div>
</mo-flashlight-tabs>

<mo-edge-glow state="listening" label="Assistant"><div class="chat">…</div></mo-edge-glow>
<script>document.querySelector('mo-edge-glow').level = 0.6; // from your microphone meter</script>

<article id="post" style="height:70vh; overflow:auto">
  <mo-contents-island for="#post"></mo-contents-island>
  <h2>Getting started</h2> …
</article>

<mo-stretch-dots label="Gallery"><img src="a.jpg" alt="…"><img src="b.jpg" alt="…"><img src="c.jpg" alt="…"></mo-stretch-dots>
```

Keyboard and screen readers: the ASCII print is an image named by `label` (its characters are hidden from screen readers but selectable); the dither gradient is decorative unless labelled; the flashlight tabs are a `tablist` with roving focus whose panels are `tabpanel`s (hidden ones are `hidden`); the edge glow is hidden from assistive technology and, with a `label`, announces its state in a polite live region; the contents island is a button (`aria-expanded`) that opens a labelled `nav` whose current section has `aria-current="location"`; the stretch dots are a labelled group of buttons named by `dot-label` with `aria-current` on the slide in view, next to a focusable, labelled carousel region. Under reduced motion the print appears at once, the scene, gradient and glow stand still, and the tabs, island and dots move without springs or smooth scrolling.

The pure helpers behind them are exported from `motionary/components/widgets`: `ASCII_RAMP`, `ASCII_SCENES`, `PRINT_TAIL_ROWS`, `parseRamp(text)`, `charFor(luma, ramp)`, `asciiRows(cols, aspect, cell)`, `hash01(n)`, `sceneLuma(scene, u, v, t)`, `printState(row, col, progress, rows, cols)`, `printHead(progress, rows)`, `asciiFrame(sample, cols, rows, ramp, progress, seed, invert)`, `pixelLuma(r, g, b, a)`, `bayerMatrix(size)`, `bayerAt(x, y, size)`, `ditherPick(t, count, threshold)`, `DITHER_COLORS`, `DITHER_SHAPES`, `parseColorList(text, fallback)`, `parseRgb(color)`, `gradientAt(shape, x, y, w, h, angle, phase)`, `GLOW_STATES`, `GLOW_COLORS`, `parseGlowState(v)`, `envelope(current, target, dt, attack, release)`, `glowLook(state, level)`, `readProgress(top, height, view)`, `sectionInView(tops, y, offset, progress)`, `percentText(p)`, `slideFocus(center, viewCenter, size)`, `dotGrow(focus, stretch)`, `nearestIndex(centers, viewCenter)` and `fillLabel(template, n, total)`.

Demo page: `showcase/inspired.html`, also the first tab of the home Collections section. Every demo there has a "</> Code" drawer and its inspiration credit, and each part is a Store card with HTML, ES module, React, Vue and desktop code.
