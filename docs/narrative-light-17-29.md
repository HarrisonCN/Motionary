# Narrative & light (17.29)

17.29 adds two packs and two framework bindings: 41 scroll presets for telling a story down a page (`motionary/scroll-presets/narrative`), 16 background effects that are real WebGL2 fragment shaders (`motionary/fx/aura`), and the scroll presets in Alpine and Stimulus. Everything here is an original Motionary design.

Demo: [`showcase/narrative-light.html`](https://harrisoncn.github.io/Motionary/showcase/narrative-light.html).

## Narrative scroll presets

The presets plug into the 17.28 engine (`motionary/scroll-presets`), so they share its options (`range`, `map`, `stagger`, `intensity`, `spring`, `once`, `engine`, `reduced`, `media`, `onProgress`), its two engines (native `ViewTimeline`, or paused Web Animations driven by a passive scroll listener) and its promise: scrolling is never prevented, delayed or smoothed, and every preset runs backwards when you scroll back.

```ts
import { scrollPreset, applyScrollPresets } from 'motionary/scroll-presets';
import { registerNarrativePresets } from 'motionary/scroll-presets/narrative';

registerNarrativePresets(); // idempotent; returns the 41 names
scrollPreset(document.querySelector('.intro p'), 'word-light');

// or declaratively
// <div data-mo-scroll="bars-grow"><svg>…</svg></div>
applyScrollPresets();
```

Presets that change the markup (splitting text into words or letters, the count-up counter, the progress bar, the mosaic tiles) do it in their setup and put the page back exactly as it was on `destroy()`: no leftover spans, classes or empty `style` attributes. Split text keeps its words readable to screen readers. With reduced motion, setup does not run: text is not split, nothing is stacked or turned in 3D, and the preset falls back to a plain fade (or the end state with `reduced: 'static'`).

### Text

| Preset | What moves |
|---|---|
| `word-light` | Every word starts dim and lights up in reading order as the passage crosses the middle of the screen. |
| `letter-cascade` | Letters drop in one after another with a slight turn and settle on the baseline. |
| `line-unmask` | Each line slides up out of its own mask, line by line, like film titles. |
| `word-focus` | Words come out of a blur one at a time, as if the camera pulled focus across the sentence. |
| `marker-sweep` | `mark`, `em` and `strong` get a highlighter stroke drawn under them (`color`, a CSS colour). |
| `tracking-settle` | A headline arrives widely spaced and tightens to its letter-spacing. |
| `weight-ramp` | With a variable font, the text grows from hairline to bold (`from`, `to`; default 100 → 800). |
| `outline-fill` | Large outlined type fills with colour from left to right. |

Long passages are staggered in buckets (at most 40 steps for words, 60 for letters), so the last word does not arrive after the section has left the screen.

### Grids and lists

| Preset | What moves |
|---|---|
| `zigzag-in` | Items come in from alternate sides, like a timeline being laid down. |
| `column-wave` | The grid fills column by column; a column rises together. |
| `row-sweep` | The grid fills row by row, each row sliding in from the side. |
| `diagonal-wave` | Tiles appear in a diagonal wave from the top-left. |
| `orbit-gather` | Items start spread round a circle outside the group and gather in. |
| `center-burst` | Items start collapsed at the middle of the group and burst out to their places. |
| `scatter-gather` | Items begin scattered and turned at random (the same spots every time) and gather. |
| `domino-fall` | Items stand up from lying flat, hinged on their bottom edge, one after another. |

Column, row and diagonal orders are measured from the real layout, so they follow your grid whatever its column count.

### Layout

| Preset | What moves |
|---|---|
| `horizontal-pan` | Vertical scroll moves a wide row sideways by exactly its overflow. The first child (or `[data-mo-track]`) is the track; give the section height (e.g. `240vh`) and a sticky inner frame. |
| `rounded-expand` | A rounded, inset card opens out to full width, its corners straightening. |
| `split-columns` | Columns drift past each other in opposite directions. |
| `progress-rule` | A thin sticky bar fills across the top of an article as you read (`color`, `top`; set through style setters, so options cannot add other CSS). |
| `count-up` | Numbers marked `data-mo-count="1280"` count up from zero and back down (`data-mo-count-prefix` / `-suffix`). Uses a registered `@property`; the written number stays in the page for screen readers. Without `CSS.registerProperty` the number fades in. |
| `fly-through` | On the way out the section grows past you and fades. |
| `curtain-lift` | The first child lifts away upward and uncovers what is under it. |
| `crossfade-sequence` | Stacked children hand over one to the next through the section; with reduced motion they stay one under another. |

### SVG and charts

| Preset | What moves |
|---|---|
| `draw-then-fill` | The drawing is traced in outline, then its shapes fill. |
| `path-follow` | A marker (`[data-follow]`) travels along the first path (CSS `offset-path`; fades in where unsupported). |
| `dash-flow` | Dashed lines march along their length, faster when you scroll faster. |
| `bars-grow` | Bars (`rect` or `[data-bar]`) grow from the baseline, left to right. |
| `donut-sweep` | Donut segments (stroked `circle`s, `stroke-dasharray` as their share) sweep round one after another. |
| `points-pop` | Chart points (unstroked `circle`s or `[data-point]`) pop up from left to right. |
| `rotate-assemble` | The parts of a logo turn into place around their own centres. |

### 3D

| Preset | What moves |
|---|---|
| `layer-explode` | Stacked layers separate in depth, then settle back. |
| `cube-roll` | Two faces turn like the sides of a cube. |
| `page-turn` | Pages turn over on their left edge, shading as they turn. |
| `pass-tilt` | The element turns slowly on its vertical axis while it passes. |
| `carousel-ring` | Cards stand round a ring (the first child) that turns with the scroll. |
| `two-face-flip` | A card flips from its front to its back (second child). |

### Pictures

| Preset | What moves |
|---|---|
| `inner-parallax` | The picture moves more slowly than its frame. |
| `frame-zoom` | The frame opens from a narrow window while the picture settles from close up. |
| `before-after` | The second picture wipes across the first. |
| `mosaic-assemble` | The picture is cut into `cols` × `rows` tiles (default 4 × 3, at most 12 × 12) that fly in and assemble; the tiles are `aria-hidden` and the `<img>` keeps its `alt`. |

`NARRATIVE_PRESETS` (the definitions), `NARRATIVE_GROUPS` (the names by group) and the ordering helpers `rankOrder`, `scatter` and `bucket` are exported.

## Shader backgrounds

`motionary/fx/aura` (also in `registerAllPlugins()`) adds sixteen background effects. Every one is a **WebGL2 shader** (a real fragment shader). Without WebGL2, or when the context is lost, each falls back to a CSS gradient approximation, marked `data-usa-fx-fallback="css"`; the element says which is running in `data-usa-backend` (`webgl2` or `css`). `AURA_TECH` lists them all as `shader`.

| Effect | What it shows |
|---|---|
| `plasma` | Interfering sine fields in your palette, one centred on the pointer. |
| `glitter-glint` | Tiny tilted flakes; those facing the light glint. |
| `stone-veins` | Polished stone with thin veins and a sheen under the pointer. |
| `ripple-pool` | A lit water surface; a tap, Enter or Space drops a ring of ripples. |
| `kinetic-dots` | A dot grid carried by a wave and pushed aside round the pointer. |
| `sdf-morph` | One shape morphing circle → squircle → soft star, from signed distance fields. |
| `light-leaks` | Warm film light leaks with fine grain. |
| `ocean-swell` | Open sea with summed waves and sun glitter; rendered at a lower resolution. |
| `grid-tunnel` | Flying down a tunnel of grid lines that bends toward the pointer. |
| `silk-folds` | Folds of silk lit from the pointer. |
| `woven-sheen` | Woven threads with a sheen that turns with the light. |
| `hex-pulse` | A honeycomb pulsing in rings from the pointer; a tap sends one bright ring. |
| `cloud-sky` | Drifting clouds lit from the sun's side. |
| `nebula` | Turning clouds of coloured gas with twinkling stars. |
| `prism-bands` | A beam split into a spectrum; its angle follows the pointer. |
| `terrain-flight` | Flying low over ray-marched hills into haze; rendered at a lower resolution. |

```ts
import { bindEffect } from 'motionary/fx';
import { registerAuraPack } from 'motionary/fx/aura';
registerAuraPack();
const stop = bindEffect(hero, 'ocean-swell', { trigger: 'loop', quality: 'auto', colors: '#0b132b #3a86ff #8ecae6' });
```

Options: `colors` (three colours, a string or an array; invalid entries keep the default), `speed` (0–4), `scale` (0.25–4), `quality` (`low`, `medium`, `high`, `ultra`, `auto`). Quality caps the device pixel ratio (1 / 1.5 / 2 / 2.5) and the noise detail; expensive shaders (`ocean-swell`, `terrain-flight`) draw at a further reduced resolution, and `auto` lowers the resolution again if frames run slow.

Input: the light follows a mouse, pen or finger; with the keyboard it moves to the focused element inside, and Enter or Space taps where `ripple-pool` and `hex-pulse` react. Nothing depends on hover: without a pointer the light drifts on its own. Each effect draws only while on screen and in a visible tab, stops its loop, observers and listeners and releases the WebGL context on cleanup, and restores the element's own styles exactly. With reduced motion it draws a still frame and adds no listeners.

Browsers cap the number of live WebGL contexts, so on a page with many of these, run the ones on screen (they already pause off screen) or, like the demo page, one at a time.

## Alpine and Stimulus

`motionary/scroll-presets/bindings` gains two more frameworks, still with no framework import and nothing done on the server.

```js
// Alpine
import { scrollPresetAlpine } from 'motionary/scroll-presets/bindings';
Alpine.plugin(scrollPresetAlpine);
// <p x-scroll-preset="'word-light'"></p>
// <div x-scroll-preset.once="{ preset: 'bars-grow', stagger: 0.08 }"></div>

// Stimulus
import { createScrollPresetStimulus } from 'motionary/scroll-presets/bindings';
application.register('scroll-preset', createScrollPresetStimulus(Controller));
// <section data-controller="scroll-preset" data-scroll-preset-preset-value="count-up"
//          data-scroll-preset-options-value='{"range":["entry 20%","cover 50%"]}'></section>
```

The Alpine directive re-applies when its expression changes and cleans up with the element; `.once` plays once. The Stimulus controller starts on `connect`, stops on `disconnect`, restarts when the `preset` or `options` value changes, and exposes `refresh()`.

## Dependencies

Nothing new to install. The presets use Web Animations, view timelines where present and `@property` for the counter; the backgrounds use WebGL2 with a CSS fallback.
