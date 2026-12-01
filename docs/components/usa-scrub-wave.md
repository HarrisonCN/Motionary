# `<mo-scrub-wave>` — Scrub wave

> Element name `<mo-scrub-wave>` (default since 17.3); the legacy name `<usa-scrub-wave>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A voice-note player whose waveform is the seek bar: it fills in as it plays, the bars under the pointer swell, and dragging seeks. Plays a linked audio or video.

- **Category:** ui · **since** 17.23
- **Import:** `import { defineScrubWave } from 'motionary/components/widgets'` then `defineScrubWave();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `for`, `duration`, `value`, `bars`, `peaks`, `seed`, `label`, `play-label`, `pause-label`, `disabled`, `feel`, `haptics`
- **Events:** `usa:seek`, `usa:ended`, `usa:play`
- **Slots:** —
- **Methods:** `play()`, `pause()`
- **Source:** [src/components/widgets/scrub-wave.ts](../../src/components/widgets/scrub-wave.ts)

## Minimal example

```html
<mo-scrub-wave duration="42" label="Voice note"></mo-scrub-wave>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineScrubWave } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineScrubWave(); // registers <mo-scrub-wave>

/* then use it in your HTML:
<mo-scrub-wave duration="42" label="Voice note"></mo-scrub-wave>
*/
```
