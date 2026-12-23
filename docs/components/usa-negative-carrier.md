# `<mo-negative-carrier>` — Negative carrier

> Element name `<mo-negative-carrier>` (default since 17.3); the legacy name `<usa-negative-carrier>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

The frame that holds a negative in the enlarger: turn it a quarter left or right and flip it over to get the picture the right way round; it turns the shortest way on a spring and stands still. R, L and F on the keyboard.

- **Category:** ui · **since** 18.9
- **Import:** `import { defineNegativeCarrier } from 'motionary/components/widgets'` then `defineNegativeCarrier();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `rotate`, `flip`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** `turn()`, `flipOver()`
- **Source:** [src/components/widgets/negative-carrier.ts](../../src/components/widgets/negative-carrier.ts)

## Minimal example

```html
<mo-negative-carrier rotate="90"></mo-negative-carrier>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineNegativeCarrier } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineNegativeCarrier(); // registers <mo-negative-carrier>

/* then use it in your HTML:
<mo-negative-carrier rotate="90"></mo-negative-carrier>
*/
```
