# `<mo-postage-scale>` — Postage scale

> Element name `<mo-postage-scale>` (default since 17.3); the legacy name `<usa-postage-scale>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A letter scale with a postage table: put weight on the pan with the arrow keys and the needle swings over on a spring and settles; the read out gives the band and the price, and turns red past the last band. Bring your own rates.

- **Category:** ui · **since** 18.8
- **Import:** `import { definePostageScale } from 'motionary/components/widgets'` then `definePostageScale();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `max`, `rates`, `currency`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:change`
- **Slots:** —
- **Methods:** `weigh()`
- **Source:** [src/components/widgets/postage-scale.ts](../../src/components/widgets/postage-scale.ts)

## Minimal example

```html
<mo-postage-scale value="85" currency="¥"></mo-postage-scale>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePostageScale } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePostageScale(); // registers <mo-postage-scale>

/* then use it in your HTML:
<mo-postage-scale value="85" currency="¥"></mo-postage-scale>
*/
```
