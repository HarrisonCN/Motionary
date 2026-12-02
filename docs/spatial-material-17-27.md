# Spatial & material (17.27)

Thirteen widgets about how an interface feels to touch and what it seems to be made of. They are registered with `defineWidgets('17.27')` (or one at a time from `motionary/widgets/<name>`); every element registers its `mo-*` name itself and the `usa-*` names stay available. Each one reads the look tokens (`--mo-kit-*`), works by pointer, touch, keyboard and screen reader, and drops its inertia, wobble and drift under reduced motion. No new dependency is added: the two WebGL renderers live in the existing `spatial-instruments` runtime module.

## Scope

All thirteen are original Motionary designs. No other library, site or post was used as a reference, so there is no `inspiration` credit on these Store cards. They come in three groups:

- **Gesture physics**: `mo-magnetic-cluster`, `mo-pinch-stage`, `mo-softbody-panel`.
- **Materials**: `mo-liquid-lens`, `mo-iridescent-surface`, `mo-product-stage`.
- **Product UI for AI and media tools**: `mo-fluid-orb`, `mo-ai-stream`, `mo-generation-queue`, `mo-node-canvas`, `mo-clip-trimmer`, `mo-contextual-toolbar`, `mo-turntable`.

Each is a component in its own right, with its own attributes, events, properties and methods, not a page section built from other parts.

## Widgets

| Element | What it does | Attributes | Events |
|---|---|---|---|
| `mo-magnetic-cluster` | A multi-select of magnetic chips. Picked chips are pulled into the core and huddle, the others drift to the rim; chips push each other apart and bounce off the walls. Tap (Enter / Space) to pick, or grab and fling a chip. Arrow keys move between chips. `value`, `select(item, on?)`, `clear()`, `scatter()`. Size `--usa-cluster-height` | `items`, `value`, `max` (0 for any), `label` (Options), `disabled`, `haptics` | `usa:change` `{ value, item, selected }`, `usa:limit` `{ item, max }` |
| `mo-pinch-stage` | A pan-and-zoom stage for a picture, map or diagram: drag to pan (a flick glides and rubber-bands at the edges), pinch to zoom about the fingers (and turn, with `rotate`), double-tap to zoom on a spot, Ctrl + scroll to zoom at the cursor. Plain scrolling still scrolls the page; links and buttons inside still take a tap. Keys `+` `-` arrows `[` `]` `0`. `view`, `zoomTo(scale, x?, y?)`, `rotateBy(deg)`, `reset()`. Size `--usa-pinch-height` | `min` (1), `max` (4), `rotate`, `label` (Zoomable view), `disabled`, `haptics` | `usa:transform` `{ x, y, scale, rotate }`, `usa:change` (same, at rest) |
| `mo-softbody-panel` | A panel with a jelly body: its outline is a ring of point masses on springs. Pull near the edge and it stretches after the finger, harder the further it goes; let go and it wobbles back. The content stays ordinary and selectable. `poke(strength?)`, `wobble()`. Colours `--usa-soft-fill`, `--usa-soft-edge` | `stretch` (px; 56), `grip` (px; 26), `radius` (px; 24), `stiffness` (80–600; 260), `damping` (2–30; 9), `label`, `haptics` | `usa:stretch` `{ distance }`, `usa:release` `{ distance }`, `usa:rest` |
| `mo-liquid-lens` | A drop of liquid glass that magnifies what it sits over, through an SVG displacement filter (the middle enlarges, the rim bends the picture back, the colours split slightly at the edge). Drag it (it trails on a spring and stretches along its path), move it with the arrow keys, or let it `follow` the mouse. The copy inside the lens is hidden from screen readers; without SVG filters it still magnifies. `x`, `y`, `moveTo(x, y)`. Colours `--usa-lens-rim`, `--usa-lens-tint` | `zoom` (1–4; 1.8), `size` (px; 150), `x`, `y` (move without a remount), `follow`, `aberration` (px 0–6; 1.5), `label` (Magnifier), `haptics` | `usa:move` `{ x, y }` |
| `mo-iridescent-surface` | A pearlescent sheet coloured by thin-film interference (the soap-bubble formula at 650 / 532 / 460 nm), with a specular glint and a Schlick-Fresnel rim. Tilt it with a pointer, a finger or the arrow keys and the colours slide; it drifts slowly while on screen and idle. The content sits on a solid backing and stays readable. `tiltX`, `tiltY`, `tiltTo(x, y)`. Colours `--usa-iris-base`, `--usa-iris-ink` | `thickness` (nm 200–1200; 420), `strength` (0–1; 0.7), `tilt` (deg 0–20; 8), `still`, `label` | `usa:tilt` `{ x, y }` |
| `mo-product-stage` | A product viewer with real materials. Drag to turn the object (a fling keeps it spinning), pinch or Ctrl + scroll to zoom, double-tap to reset; the swatches (a radio group) swap between brushed aluminium, anodized, glazed ceramic, silicone, pearl and glass, with colour, metalness, roughness, clearcoat, anisotropy, iridescence, sheen and transmission all blended on a spring. With the `spatial-instruments` runtime module it renders in WebGL through Three.js; without it, or without WebGL, a shaded CSS version (`data-renderer` says which). Keys ← → ↑ ↓ + − 0. `material`, `yaw`, `turnTo(deg)`, `zoomTo(z)`, `reset()` | `model` (vessel, puck, knob), `material`, `materials` (ids or `id:Name` pairs), `spin`, `label` (Product), `material-label`, `viewer-label`, `hint-label`, `haptics` | `usa:material` `{ material, name }`, `usa:rotate` `{ yaw, pitch }`, `usa:zoom` `{ zoom }` |
| `mo-fluid-orb` | A liquid orb for a voice or AI assistant, a real `button` (with `toggle`, `aria-pressed`). Idle, listening, thinking, speaking and error each move differently and every change is blended; a live `level` (0–1) is followed like a VU meter. The state is also written in a status line. WebGL through the runtime module, an SVG orb otherwise. `state`, `level`, `pressed` change without a re-render | `state`, `level`, `toggle`, `pressed`, `label` (Assistant), `size` (px 80–360; 160), `states` (five words), `haptics` | `usa:press` `{ pressed, state }` |
| `mo-ai-stream` | The answer panel of an AI assistant. `push(chunk)` as chunks arrive and it reveals them as a steady flow of words, catching up when it falls behind; thinking (with a timer), streaming (caret and Stop), done (Copy, Retry), stopped and error states. `code`, `**bold**`, `*italic*` and line breaks are formatted with `textContent` only. Screen readers hear finished sentences, then "Response complete". Text already inside is shown as a finished answer. `state`, `text`, `start()`, `push(chunk)`, `finish()`, `fail(message?)`, `stop()`, `reset()` | `speed` (words / s 5–200; 40; changes pace without a remount), `label`, `thinking-label`, `stop-label`, `copy-label`, `copied-label`, `retry-label`, `stopped-label`, `done-label`, `error-label` | `usa:state` `{ state }`, `usa:done` `{ text }`, `usa:stop` `{ text }`, `usa:copy` `{ text }`, `usa:retry` |
| `mo-generation-queue` | A queue of generation jobs with live progress; each row shows its state in words and colour. Drag a row by its handle (or ↑ ↓ Home End on the handle) to reorder; rows glide into place. Cancel, retry and remove per row (each event is cancelable). Jobs come from JSON and are cleaned. `jobs`, `addJob(job)`, `updateJob(id, patch)`, `removeJob(id)` | `jobs` (JSON), `label`, `states` (five words), `cancel-label`, `retry-label`, `remove-label`, `empty-label`, `progress-label`, `move-label`, `moved-label`, `removed-label`, `haptics` | `usa:cancel` / `usa:retry` / `usa:remove` `{ id }`, `usa:reorder` `{ order, id, from, to }`, `usa:change` `{ jobs }` |
| `mo-node-canvas` | A node editor for pipelines: drag a node by its title (it snaps to the grid), drag from an output port to an input port to wire them. Loops, self-links and duplicates are refused with a shake and a spoken reason; an input takes one wire. Pan, pinch and Ctrl + scroll; fully keyboard operable (Enter on an output, then on an input; Delete on a wire). Ids may use any script. `graph`, `connect(edge)`, `disconnect(edge)`, `fit()` | `graph` (JSON), `grid` (px; 16), `label` (Node editor), `fit-label`, `input-label`, `output-label`, `wire-label`, `invalid-label`, `self-label`, `duplicate-label`, `loop-label`, `connected-label`, `removed-label`, `cancelled-label`, `connecting-label`, `pick-label`, `haptics` | `usa:connect` `{ edge, replaced }`, `usa:disconnect` `{ edge }`, `usa:move` `{ id, x, y }`, `usa:reject` `{ reason, from, to }`, `usa:change` `{ graph }` |
| `mo-clip-trimmer` | A clip trimmer: a waveform with a selected range, a handle at each end, a playhead and play. Drag a handle or the whole range, tap to seek, zoom for fine cuts. The handles and the playhead are sliders that speak their times. Plays only the selection through a linked `<video>` / `<audio>` (`for`), or previews the playhead without one. `start`, `end`, `duration`, `currentTime`, `play()`, `pause()`, `setRange(start, end)` | `duration` (30), `start`, `end`, `min` (0.5), `peaks`, `for`, `loop`, `label` (Clip), `start-label`, `end-label`, `playhead-label`, `play-label`, `pause-label`, `zoom-in-label`, `zoom-out-label`, `haptics` | `usa:input` / `usa:trim` `{ start, end }`, `usa:seek` `{ time }`, `usa:play`, `usa:pause` |
| `mo-contextual-toolbar` | A toolbar (`role="toolbar"`) that appears over text selected inside it, follows the selection, flips below when there is no room and keeps the selection when pressed. Alt / Shift + F10 moves into it, Escape closes it. Copy is built in (cancel `usa:action` to skip it). `selectedText`, `close()` | `actions` (`id:Label` pairs; copy:Copy,quote:Quote,ask:Ask), `label` (Text actions), `copied-label`, `failed-label` | `usa:open` `{ text }`, `usa:close`, `usa:action` `{ action, text }` |
| `mo-turntable` | A record player: Start spins the platter up and swings the arm on; Stop lifts it and the platter coasts down; set the arm (a `slider`) down anywhere to jump; put a finger on the record to slow, stop or scratch it. With `src` its pitch follows the platter; without one it is a silent player of `duration`. URLs go through `safeMediaUrl`. `playing`, `currentTime`, `start()`, `stop()`, `seek(seconds)`. Colours `--usa-deck-body`, `--usa-deck-label` | `src`, `track`, `artist`, `cover`, `rpm` (33 / 45), `duration` (180), `label` (Record player), `start-label`, `stop-label`, `speed-label`, `arm-label`, `haptics` | `usa:play`, `usa:pause`, `usa:seek` `{ time }`, `usa:scratch` `{ rate }`, `usa:end` |

```html
<mo-magnetic-cluster items="Design,Motion,Front end,3D,Sound,AI" value="Motion,AI"></mo-magnetic-cluster>
<mo-pinch-stage max="5"><img src="plan.svg" alt="Floor plan"></mo-pinch-stage>
<mo-softbody-panel><h3>Pull the edge</h3></mo-softbody-panel>
<mo-liquid-lens zoom="2"><p>Anything under the drop is magnified.</p></mo-liquid-lens>
<mo-iridescent-surface thickness="460"><h3>Pearl</h3></mo-iridescent-surface>
<mo-product-stage model="vessel" material="ceramic"></mo-product-stage>

<mo-fluid-orb state="listening" toggle></mo-fluid-orb>
<mo-ai-stream id="answer"></mo-ai-stream>
<mo-generation-queue jobs='[{"id":"a","title":"Poster","state":"running","progress":0.4}]'></mo-generation-queue>
<mo-node-canvas graph='{"nodes":[{"id":"a","title":"Prompt","outputs":["text"]},{"id":"b","title":"Model","x":200,"inputs":["text"]}],"edges":[{"from":"a","out":"text","to":"b","in":"text"}]}'></mo-node-canvas>
<mo-clip-trimmer duration="42" start="6" end="21"></mo-clip-trimmer>
<mo-contextual-toolbar actions="copy:Copy,ask:Ask AI"><p>Select some of this text.</p></mo-contextual-toolbar>
<mo-turntable track="Night flight" duration="200"></mo-turntable>

<script type="module">
  const answer = document.getElementById('answer');
  answer.start();
  for await (const chunk of stream) answer.push(chunk); // any async source of text
  answer.finish();
</script>
```

### Words in another language

Every word these widgets show or speak can be replaced with an attribute, as in the earlier `*-label` attributes. Phrases with a `{name}` slot are filled in with `fillText`, so a whole sentence can be translated rather than pieced together:

```html
<mo-generation-queue states="排队中,生成中,已完成,失败,已取消" cancel-label="取消" moved-label="{title} 移到第 {n} 位，共 {total} 个"></mo-generation-queue>
```

## WebGL and the runtime

`mo-product-stage` and `mo-fluid-orb` use the `spatial-instruments` runtime module when it is registered, and draw in CSS / SVG when it is not, without the "missing module" notice that runtime-only widgets show. The module gains two scene factories next to `createInstrument`:

- `createStage(canvas, model)` returns `{ resize(w, h, ratio?), setMaterial(material), render(yaw, pitch, zoom), restore(), dispose() }`: a lathe or cylinder model with `MeshPhysicalMaterial` (metalness, roughness, clearcoat, anisotropy, iridescence, sheen, transmission) under a `RoomEnvironment` prefiltered with `PMREMGenerator`, and a soft contact shadow.
- `createOrb(canvas)` returns the same shape with `render({ time, amp, speed, swirl, hue })`: an icosphere displaced in a vertex shader by three-sine noise, shaded with a Fresnel rim and a thin-film tint.

Both widgets render only while on screen, render on demand (only when something changed), lower the pixel ratio to 1 while a slow device drags, and listen for `webglcontextlost` / `webglcontextrestored`: on a loss they show the CSS / SVG version, and on restore they rebuild the scene through `restore()`. The module still bundles Three.js 0.187; its size budget is raised from 136501 to 163840 bytes gzipped for the new geometry, materials and environment. The number of runtime modules stays 21.

```js
import { use } from 'motionary/runtime';
import { spatialInstruments } from 'motionary/runtime/spatial-instruments';
import { defineWidgets } from 'motionary/components/widgets';
use(spatialInstruments); // before the widgets mount; leave it out for the CSS / SVG versions
defineWidgets('17.27');
```

## Quality notes

- **Frame rate.** Every animation steps by the real frame time (`onFrame` gives `dt`), and springs, decay and the platter motor use `e^(−dt/τ)`, so a 120 Hz screen and a throttled tab move the same. Loops stop when nothing moves and pause off screen.
- **Gestures.** Pointer capture is taken only once a drag has really started (so a plain tap still clicks in Firefox); `pointercancel`, `lostpointercapture` and window `blur` end a drag cleanly; taps and drags are told apart by distance and time (`isTap`).
- **Untrusted input.** `jobs` and `graph` are parsed defensively (bad items are dropped, numbers are clamped, NaN never reaches a style), titles and stream text are only ever set as text, ids are limited to letters, digits, `_` and `-`, and `src` / `cover` URLs must be http(s), blob, relative or `data:audio` / `data:image` (`safeMediaUrl`).
- **Remounts.** Every widget cleans up its listeners, frames, observers and timers, and puts light-DOM content back on disconnect, so it can be moved or re-rendered by a framework.
- **Accessibility.** Real buttons, sliders, radio groups and toolbars with names and values; state never shown by colour or motion alone; polite live regions; forced-colors styles; RTL-aware arrow keys on the swatches.

The pure helpers behind them are exported from `motionary/components/widgets`: `pinchDelta`, `viewToContent`, `zoomAbout`, `viewOverflow`, `coast`, `isTap`, `clusterStep`, `clusterAtRest`, `clusterSeed`, `outlinePoints`, `smoothPath`, `ringStep`, `grabWeights`, `MATERIALS`, `materialOf`, `hexRgb`, `mixRgb`, `mixMaterial`, `fresnel`, `thinFilm`, `filmStops`, `ORB_STATES`, `orbMotion`, `orbNoise`, `levelFollow`, `lensSample`, `dropStretch`, `inlineParts`, `streamWords`, `settledText`, `JOB_STATES`, `queueMove`, `queueDropIndex`, `queueSummary`, `parseGraph`, `edgeKey`, `makesCycle`, `wire`, `snapGrid`, `clipTime`, `trimRange`, `clipPeaks`, `clipWindow`, `toolbarSpot`, `ARM_REST`, `ARM_START`, `ARM_END`, `armAngle`, `armProgress`, `platterSpeed`, `platterStep`, `scratchRate`, `safeMediaUrl` and `fillText`, plus the `SpatialPoint`, `SpatialView`, `ClusterBody`, `SurfaceMaterial`, `OrbState`, `StreamInline`, `JobState`, `GraphNode`, `GraphEdge`, `QueueJob` and `AiStreamState` types.

Demo page: `showcase/spatial-material.html`, also the first tab of the home Collections section. Every demo there has a "</> Code" drawer, and each part is a Store card with HTML, ES module, React, Vue and desktop code.
