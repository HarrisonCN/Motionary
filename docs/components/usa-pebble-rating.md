# `<mo-pebble-rating>` — Pebble rating

> Element name `<mo-pebble-rating>` (default since 17.3); the legacy name `<usa-pebble-rating>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A rating built as a cairn: the stones up to the level you pick drop onto the stack one after another and settle; a lower level lifts the top ones off. A slider.

- **Category:** ui · **since** 17.22
- **Import:** `import { definePebbleRating } from 'motionary/components/widgets'` then `definePebbleRating();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `max`, `label`, `readonly`, `disabled`, `show-value`, `feel`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/pebble-rating.ts](../../src/components/widgets/pebble-rating.ts)

## Minimal example

```html
<mo-pebble-rating value="3" label="Calm" show-value></mo-pebble-rating>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePebbleRating } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePebbleRating(); // registers <mo-pebble-rating>

/* then use it in your HTML:
<mo-pebble-rating value="3" label="Calm" show-value></mo-pebble-rating>
*/
```
