# `<mo-hourglass>` — Hourglass timer

> Element name `<mo-hourglass>` (default since 17.3); the legacy name `<usa-hourglass>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

An hourglass you flip to start a timer. The sand drains from the top bulb into the bottom with a thin falling stream, and it says how long is left. Flip it again mid-way and it counts back from the sand that has fallen.

- **Category:** ui · **since** 17.25
- **Import:** `import { defineHourglass } from 'motionary/components/widgets'` then `defineHourglass();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `duration`, `autostart`, `label`, `disabled`, `feel`, `haptics`
- **Events:** `usa:done`, `usa:flip`
- **Slots:** —
- **Methods:** `flip()`, `reset()`
- **Source:** [src/components/widgets/hourglass.ts](../../src/components/widgets/hourglass.ts)

## Minimal example

```html
<mo-hourglass duration="30" label="翻转沙漏"></mo-hourglass>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineHourglass } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineHourglass(); // registers <mo-hourglass>

/* then use it in your HTML:
<mo-hourglass duration="30" label="翻转沙漏"></mo-hourglass>
*/
```
