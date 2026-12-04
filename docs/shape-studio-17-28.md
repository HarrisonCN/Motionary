# Shape & studio (17.28)

17.28 grows Motionary in all four directions at once: six new components for shape and creative tools, a pack of six field effects, twelve scroll-linked presets with their own engine, and bindings for those presets in React, Vue, Svelte, Solid, Lit and Angular. Everything here is an original Motionary design, so there is no `inspiration` credit on these Store cards.

## Components

Registered with `defineWidgets('17.28')`, or one at a time from `motionary/widgets/<name>`. Each element registers its `mo-*` name itself and the `usa-*` name stays available. They read the look from the shared `--mo-kit-*` tokens (a squircle's own fill and inner space are `--usa-sq-fill` and `--usa-sq-padding`: set those rather than `background` or `padding`, which would paint or pad the square box); the mixer desk and the contact sheet's film have their own (`--mo-mix-desk`, `--mo-mix-ink`, `--mo-sheet-film`, `--mo-sheet-edge`, `--mo-sheet-pencil`).

| Element | What it does | Key attributes | Events |
|---|---|---|---|
| `mo-squircle` | A surface with continuous-curvature corners. The outline is a real SVG path, so fill, hairline, shadow and the clipping of pictures follow the same shape. `radius="auto"` takes a share of the shorter side; `nested` takes the outer radius minus the gap, so the band between two nested surfaces stays even. Hover, focus and press change the radius on an interruptible spring. | `radius`, `smoothing`, `ratio`, `min`, `max`, `nested`, `border`, `hover-radius`, `press-radius`, `press` | `usa:shape` |
| `mo-gradient-editor` | A gradient fill panel. Drag stops, click the track to add one (its colour is mixed in OKLab at that point), pull a stop down off the track and it resists like a rubber band, then tears off. Linear, radial or conic, an angle dial, and the CSS to copy. | `stops`, `kind`, `angle`, `min-stops`, `max-stops` | `usa:input`, `usa:change` |
| `mo-tone-curve` | A photo editor's tone curve: a monotone spline that never overshoots, a master curve and one per channel, presets that morph on a spring. Applied as a real SVG `feComponentTransfer` lookup table to the picture inside and to the element named by `for`; a histogram for same-site pictures. | `points`, `points-r/g/b`, `channel`, `for`, `histogram`, `max-points` | `usa:input`, `usa:change` |
| `mo-audio-mixer` | A mixing desk: meters with ballistics and a held peak, pan knobs, faders scaled like hardware (unity three quarters up, fine moves when dragged slowly), mute and solo. `recall(scene)` moves every fader like motorised faders, critically damped. Meters show levels you pass in, the sound of a linked `<audio>`/`<video>`, or a labelled demo signal. | `channels`, `for`, `demo` | `usa:input`, `usa:change` |
| `mo-contact-sheet` | A photographer's contact sheet: film strips with sprocket holes and edge numbers, a grease-pencil loop round picks, crossed-out rejects, and a loupe that follows on a spring (press and hold on touch, L on the keyboard). | `frames`, `per-strip`, `start`, `loupe-size`, `zoom` | `usa:change`, `usa:open` |
| `mo-storyboard` | A storyboard that plays as an animatic: letterboxed viewer, camera moves per shot, dissolves, a timeline with proportional shot blocks, a draggable playhead and SMPTE-style timecode. | `shots`, `fps`, `aspect`, `move`, `fade`, `autoplay`, `loop` | `usa:shot`, `usa:play`, `usa:pause`, `usa:end` |

```html
<mo-squircle radius="auto" press-radius="28"><img src="cover.jpg" alt="Cover"></mo-squircle>
<mo-gradient-editor stops="#ff5f6d 0, #ffc371 100" kind="linear" angle="120"></mo-gradient-editor>
<mo-tone-curve points="0,0 0.25,0.18 0.75,0.84 1,1"><img src="photo.jpg" alt="Harbour"></mo-tone-curve>
<mo-audio-mixer channels='[{"name":"Vox"},{"name":"Gtr"},{"name":"Bass"},{"name":"Drums"}]' demo></mo-audio-mixer>
<mo-contact-sheet per-strip="6"><img src="1.jpg" alt="Pier"><img src="2.jpg" alt="Gulls"></mo-contact-sheet>
<mo-storyboard shots='[{"title":"Harbour, dawn","duration":4,"src":"1.jpg","move":"in"}]'></mo-storyboard>
```

Every control is reachable from the keyboard (stops, curve points, faders, pan knobs and the playhead are sliders that speak their value; the sheet is a list box), works with mouse, touch and pen through pointer events, and does not depend on hover. With reduced motion the springs jump to their end, the storyboard cuts instead of dissolving, and the mixer's demo signal stands still. In forced-colours mode the controls keep visible outlines.

The pure maths behind them is exported for your own use (`squirclePath`, `adaptiveRadius`, `nestedRadius`, `mixColor` in OKLab, `monotoneCurve`, `curveTable`, `faderToDb`, `meterStep`, `panGains`, `timecode`, …), from `motionary/widgets`.

## Field effects

A new pack, `motionary/fx/field` (also in `registerAllPlugins()`), used like any effect: `data-usa-effect="caustics"` or `applyEffect(el, 'caustics')`. The table says honestly how each one is drawn.

| Effect | Drawn with | What it does |
|---|---|---|
| `marbling` | Canvas 2D | Paper marbling with the real mathematics of ink on a liquid surface (each drop pushes the earlier ones outward; a drag combs them). Tap to drop ink, drag to comb; Enter drops, arrows comb. |
| `caustics` | **WebGL2 shader** (a real fragment shader) | Light bands from water, following the pointer. Falls back to a CSS gradient when WebGL2 is missing or the context is lost, and marks the element `data-usa-fx-fallback="css"`. |
| `moire-field` | CSS (an approximation, no shader) | Two sets of rings; the second follows the pointer and the interference shifts. Drifts slowly when idle. |
| `chromatic-split` | CSS `drop-shadow` (an approximation) | The colour channels split briefly with pointer speed or focus and settle on a spring. |
| `directional-hover` | CSS `clip-path` | A fill that enters from the edge the pointer came in by; focus fills from the bottom; on touch screens a press fills. |
| `surface-dent` | CSS gradients and a transform | The surface dents where it is pressed (centre for Enter / Space) and springs back, critically damped. |

Quality: canvas and shader effects take `quality` (`low`, `medium`, `high`, `ultra`, `auto`; the default `auto` reads Save-Data, CPU cores and device memory). Each level caps the pixel ratio (1 / 1.5 / 2 / 2.5) and the amount of detail. Every effect pauses off screen and in hidden tabs (`requestAnimationFrame` only while visible), cleans up all listeners and observers when removed, and with reduced motion draws a single still frame or does nothing. `FX_QUALITY`, `fxQualityLevel()` and `FIELD_TECH` are exported so you can show or choose the same thing in your own UI.

## Scroll presets

`motionary/scroll-presets`: scroll-linked animation presets that run forwards and backwards with the scroll, through a range you choose. They never take over scrolling: no scroll is prevented, delayed or smoothed.

```ts
import { scrollPreset, applyScrollPresets } from 'motionary/scroll-presets';
const handle = scrollPreset(document.querySelector('#features'), 'rise-stagger', { range: ['entry 0%', 'cover 45%'], stagger: 0.12 });
handle.engine; // 'native' | 'js' | 'static'
handle.destroy();

// or declaratively
// <section data-mo-scroll="tilt-in" data-mo-scroll-range="entry 0%, contain 30%"></section>
applyScrollPresets();
```

| Preset | What moves |
|---|---|
| `rise-stagger` | Children rise and fade in one after another. |
| `tilt-in` | A large picture straightens up from a backwards tilt. |
| `blur-focus` | From soft and slightly large to sharp. |
| `mask-wipe` | Uncovered by a straight edge (`direction`: left, right, up, down). |
| `fade-through` | On the way out the section steps back and dims. |
| `ripple-grid` | Grid tiles grow in ring by ring from the middle. |
| `fan-out` | Children deal out from a pile on the first one. |
| `drift-rows` | Rows slide sideways in opposite directions. |
| `counter-scale` | The frame settles while the picture inside pulls back. |
| `spin-in` | Children swing in from a slight angle. |
| `outline-draw` | Every SVG line inside is drawn with the scroll. |
| `sticky-stack` | Cards stick one after another; each shrinks back as the next slides over. |

Options: `range` (two edges, each `cover | contain | entry | exit` and a percentage, the same geometry as CSS view timelines), `map` (a CSS easing or a function), `stagger`, `intensity` (0–2), `spring` (the motion trails the scroll and settles), `once`, `engine` (`auto`, `native`, `js`), `reduced` (`fade`, `static`, `full`), `media` (overrides per media query, re-applied when the query changes), `onProgress`.

Engines: where the browser has `ViewTimeline`, the preset runs as a native scroll-driven animation (no script per frame). Elsewhere, or when you ask for something native timelines cannot do (`spring`, `once`, a `map` function, `onProgress`), a passive scroll listener sets the time of paused Web Animations once per frame. Both use the same keyframes, so they look the same. With reduced motion the default is a plain opacity fade; `static` shows the end state. Without animation support the content stays as written. `registerScrollPreset()` adds your own; the range maths (`edgeTop`, `rangeProgress`, `staggerFrames`) is exported.

## Framework bindings

`motionary/scroll-presets/bindings` puts the presets in each framework's own idiom. It imports no framework, adds no dependency, and does nothing until an element is mounted in the browser, so it is safe for server rendering.

| Framework | Binding |
|---|---|
| React | `const useScrollPreset = createScrollPresetHook(React)`, then `useScrollPreset(ref, 'tilt-in', options)`; restarts only when the options change by value |
| Vue | `app.directive('scroll-preset', vScrollPreset)` and `v-scroll-preset="{ preset: 'ripple-grid' }"`, or the composable `useScrollPresetVue({ onMounted, onBeforeUnmount, watch }, elRef, preset, options)` |
| Svelte | `use:scrollPresetAction={{ preset: 'fan-out' }}` |
| Solid | `use:scrollPreset={…}` with `const scrollPreset = scrollPresetDirective` |
| Lit | `new ScrollPresetController(this, () => this.renderRoot.querySelector('figure'), 'counter-scale')` |
| Angular and others | `attachScrollPreset(el, preset, options)` returns `update`, `refresh` and `destroy` |

## Dependencies

Nothing new to install. The components, the field effects and the presets use only the browser (Canvas 2D, WebGL2, SVG filters, Web Animations, view timelines where present, Web Audio for the mixer's `for`). Tier 0 for all of them.
