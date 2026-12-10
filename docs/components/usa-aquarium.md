# `<mo-aquarium>` — Aquarium

> Element name `<mo-aquarium>` (default since 17.3); the legacy name `<usa-aquarium>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A small aquarium: the fish wander and keep off the glass, Feed scatters flakes that sink and each fish goes for the nearest one, and a tap on the glass makes the fish nearby dart away. The weed and the light through the water move on the page breath.

- **Category:** ui · **since** 17.34
- **Import:** `import { defineAquarium } from 'motionary/components/widgets'` then `defineAquarium();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `fish`, `seed`, `colors`, `breath`, `label`, `disabled`, `haptics`
- **Events:** `usa:eat`, `usa:feed`, `usa:tap`
- **Slots:** —
- **Methods:** `feed()`, `tap()`
- **Source:** [src/components/widgets/aquarium.ts](../../src/components/widgets/aquarium.ts)

## Minimal example

```html
<mo-aquarium fish="6"></mo-aquarium>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineAquarium } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineAquarium(); // registers <mo-aquarium>

/* then use it in your HTML:
<mo-aquarium fish="6"></mo-aquarium>
*/
```
