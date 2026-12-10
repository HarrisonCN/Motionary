# `<mo-houseplant>` — Houseplant

> Element name `<mo-houseplant>` (default since 17.3); the legacy name `<usa-houseplant>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A potted plant that needs you now and then: the soil dries out, the leaves hang and dull when it is thirsty and perk up after you water it; too much and it says it is soggy. A meter shows the moisture. The leaves sway on the page breath.

- **Category:** ui · **since** 17.34
- **Import:** `import { defineHouseplant } from 'motionary/components/widgets'` then `defineHouseplant();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `moisture`, `dry-hours`, `speed`, `leaves`, `name`, `breath`, `disabled`, `haptics`
- **Events:** `usa:thirsty`, `usa:water`
- **Slots:** —
- **Methods:** `water()`
- **Source:** [src/components/widgets/houseplant.ts](../../src/components/widgets/houseplant.ts)

## Minimal example

```html
<mo-houseplant moisture="0.5" speed="2000" name="绿萝"></mo-houseplant>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineHouseplant } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineHouseplant(); // registers <mo-houseplant>

/* then use it in your HTML:
<mo-houseplant moisture="0.5" speed="2000" name="绿萝"></mo-houseplant>
*/
```
