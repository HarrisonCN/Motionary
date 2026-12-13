# `<mo-star-finder>` — Star finder

> Element name `<mo-star-finder>` (default since 17.3); the legacy name `<usa-star-finder>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A planisphere: turn the star wheel to the hour and pick the month, and the bright constellations that are up for that night and latitude light up and are named, highest first, worked out from local sidereal time.

- **Category:** ui · **since** 18.6
- **Import:** `import { defineStarFinder } from 'motionary/components/widgets'` then `defineStarFinder();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `month`, `day`, `lat`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/star-finder.ts](../../src/components/widgets/star-finder.ts)

## Minimal example

```html
<mo-star-finder value="1320" month="1" lat="50"></mo-star-finder>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineStarFinder } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineStarFinder(); // registers <mo-star-finder>

/* then use it in your HTML:
<mo-star-finder value="1320" month="1" lat="50"></mo-star-finder>
*/
```
