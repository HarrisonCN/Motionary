# `<mo-clip-trimmer>` — Clip trimmer

> Element name `<mo-clip-trimmer>` (default since 17.3); the legacy name `<usa-clip-trimmer>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A clip trimmer from a video or voice-memo editor: a waveform with a selected range, a handle at each end, a playhead and play. Drag the handles or the range, zoom for fine cuts. The handles and the playhead are sliders that speak their times.

- **Category:** ui · **since** 17.27
- **Import:** `import { defineClipTrimmer } from 'motionary/components/widgets'` then `defineClipTrimmer();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `duration`, `start`, `end`, `min`, `peaks`, `for`, `loop`, `label`, `start-label`, `end-label`, `playhead-label`, `play-label`, `pause-label`, `zoom-in-label`, `zoom-out-label`
- **Events:** `usa:trim`, `usa:input`, `usa:seek`, `usa:play`, `usa:pause`
- **Slots:** —
- **Methods:** `play()`, `pause()`, `setRange()`
- **Source:** [src/components/widgets/clip-trimmer.ts](../../src/components/widgets/clip-trimmer.ts)

## Minimal example

```html
<mo-clip-trimmer start-label="起点" end-label="终点" playhead-label="播放头" play-label="播放选区" pause-label="暂停" zoom-in-label="放大" zoom-out-label="缩小" duration="42" start="6" end="21" label="片段"></mo-clip-trimmer>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineClipTrimmer } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineClipTrimmer(); // registers <mo-clip-trimmer>

/* then use it in your HTML:
<mo-clip-trimmer start-label="起点" end-label="终点" playhead-label="播放头" play-label="播放选区" pause-label="暂停" zoom-in-label="放大" zoom-out-label="缩小" duration="42" start="6" end="21" label="片段"></mo-clip-trimmer>
*/
```
