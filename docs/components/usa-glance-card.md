# `<mo-glance-card>` — Glance Card

> Element name `<mo-glance-card>` (default since 17.3); the legacy name `<usa-glance-card>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

One of 20 black and orange watch glances: a label, one big number and a small moving figure, heart rate to moon phase.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineGlanceCard } from 'motionary/components/widgets'` then `defineGlanceCard();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `name`, `value`, `label`, `unit`, `progress`, `size`
- **Events:** —
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/glance-card.ts](../../src/components/widgets/glance-card.ts)

## Minimal example

```html
<mo-glance-card name="heart"></mo-glance-card>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlanceCard } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlanceCard(); // registers <mo-glance-card>

/* then use it in your HTML:
<mo-glance-card name="heart"></mo-glance-card>
*/
```
