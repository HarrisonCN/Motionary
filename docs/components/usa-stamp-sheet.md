# `<mo-stamp-sheet>` — Stamp sheet

> Element name `<mo-stamp-sheet>` (default since 17.3); the legacy name `<usa-stamp-sheet>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A sheet of stamps on perforated paper used as a counter: Tear one off takes them from the bottom right corner, the way a sheet is used, with the next one outlined; New sheet puts them all back.

- **Category:** ui · **since** 18.8
- **Import:** `import { defineStampSheet } from 'motionary/components/widgets'` then `defineStampSheet();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `rows`, `cols`, `face`, `label`, `disabled`, `haptics`
- **Events:** `usa:tear`, `usa:empty`, `usa:refill`
- **Slots:** —
- **Methods:** `tear()`, `refill()`
- **Source:** [src/components/widgets/stamp-sheet.ts](../../src/components/widgets/stamp-sheet.ts)

## Minimal example

```html
<mo-stamp-sheet rows="3" cols="4" face="1.20"></mo-stamp-sheet>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineStampSheet } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineStampSheet(); // registers <mo-stamp-sheet>

/* then use it in your HTML:
<mo-stamp-sheet rows="3" cols="4" face="1.20"></mo-stamp-sheet>
*/
```
