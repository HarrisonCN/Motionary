# `<mo-chem-thermometer>` — Developer thermometer

> Element name `<mo-chem-thermometer>` (default since 17.3); the legacy name `<usa-chem-thermometer>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A darkroom thermometer that works out the developing time: set the developer's temperature by dragging or with the arrow keys and the column settles on a spring; it gives the time from the time at 20 °C, about 8 % shorter a degree warmer, and warns outside 18 to 24 °C.

- **Category:** ui · **since** 18.9
- **Import:** `import { defineChemThermometer } from 'motionary/components/widgets'` then `defineChemThermometer();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `time`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/chem-thermometer.ts](../../src/components/widgets/chem-thermometer.ts)

## Minimal example

```html
<mo-chem-thermometer value="21" time="540"></mo-chem-thermometer>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineChemThermometer } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineChemThermometer(); // registers <mo-chem-thermometer>

/* then use it in your HTML:
<mo-chem-thermometer value="21" time="540"></mo-chem-thermometer>
*/
```
