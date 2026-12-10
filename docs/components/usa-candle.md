# `<mo-candle>` — Candle

> Element name `<mo-candle>` (default since 17.3); the legacy name `<usa-candle>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A candle in a dish. Press it to blow it out and a curl of smoke rises; press again to light it. The wax burns down in real time and it goes out when it is gone; a quick pointer pass is a draft that makes the flame lean away. The flicker follows the page breath.

- **Category:** ui · **since** 17.34
- **Import:** `import { defineCandle } from 'motionary/components/widgets'` then `defineCandle();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `out`, `burn`, `height`, `breath`, `label`, `disabled`, `haptics`
- **Events:** `usa:light`, `usa:out`
- **Slots:** —
- **Methods:** `light()`, `blowOut()`
- **Source:** [src/components/widgets/candle.ts](../../src/components/widgets/candle.ts)

## Minimal example

```html
<mo-candle burn="30" label="蜡烛"></mo-candle>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineCandle } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineCandle(); // registers <mo-candle>

/* then use it in your HTML:
<mo-candle burn="30" label="蜡烛"></mo-candle>
*/
```
