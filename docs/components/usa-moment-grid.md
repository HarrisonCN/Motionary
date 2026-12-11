# `<mo-moment-grid>` — Moment Grid

> Element name `<mo-moment-grid>` (default since 17.3); the legacy name `<usa-moment-grid>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

The whole wall: 36 moment tiles of one set with a soft light that drifts after the pointer. `set="dark"` for the glowing black wall.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineMomentGrid } from 'motionary/components/widgets'` then `defineMomentGrid();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `set`, `columns`, `haptics`
- **Events:** —
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/moment-tile.ts](../../src/components/widgets/moment-tile.ts)

## Minimal example

```html
<mo-moment-grid set="dark" columns="6"></mo-moment-grid>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineMomentGrid } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineMomentGrid(); // registers <mo-moment-grid>

/* then use it in your HTML:
<mo-moment-grid set="dark" columns="6"></mo-moment-grid>
*/
```
