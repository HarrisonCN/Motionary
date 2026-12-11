# `<mo-metronome>` — Metronome

> Element name `<mo-metronome>` (default since 17.3); the legacy name `<usa-metronome>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A wind-up metronome: the pendulum swings to an end on every beat, a row of lights counts the bar with the first beat accented, and with `sound` it clicks. Slide the weight up the rod to slow it down; the tempo and its Italian name are shown.

- **Category:** ui · **since** 17.26
- **Import:** `import { defineMetronome } from 'motionary/components/widgets'` then `defineMetronome();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `bpm`, `beats`, `min`, `max`, `sound`, `label`, `start-label`, `stop-label`, `disabled`, `haptics`
- **Events:** `usa:beat`, `usa:start`, `usa:stop`, `usa:change`
- **Slots:** —
- **Methods:** `start()`, `stop()`, `toggle()`
- **Source:** [src/components/widgets/metronome.ts](../../src/components/widgets/metronome.ts)

## Minimal example

```html
<mo-metronome bpm="96" beats="4" sound start-label="开始" stop-label="停止" label="速度"></mo-metronome>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineMetronome } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineMetronome(); // registers <mo-metronome>

/* then use it in your HTML:
<mo-metronome bpm="96" beats="4" sound start-label="开始" stop-label="停止" label="速度"></mo-metronome>
*/
```
