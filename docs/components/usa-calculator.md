# `<mo-calculator>` — Calculator

> Element name `<mo-calculator>` (default since 17.3); the legacy name `<usa-calculator>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A pocket calculator that works like the one in a drawer: operations run left to right, = again repeats the last step, ÷ 0 shows Error, and % and ± do what they say. Keys work by press, touch and the computer keyboard; the display is read out.

- **Category:** ui · **since** 17.32
- **Import:** `import { defineCalculator } from 'motionary/components/widgets'` then `defineCalculator();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `label`, `sound`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:result`
- **Slots:** —
- **Methods:** `press()`, `clear()`
- **Source:** [src/components/widgets/calculator.ts](../../src/components/widgets/calculator.ts)

## Minimal example

```html
<mo-calculator label="计算器"></mo-calculator>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineCalculator } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineCalculator(); // registers <mo-calculator>

/* then use it in your HTML:
<mo-calculator label="计算器"></mo-calculator>
*/
```
