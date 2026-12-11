# `<mo-tile-toss>` — Tile toss

> Element name `<mo-tile-toss>` (default since 17.3); the legacy name `<usa-tile-toss>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Icon tiles tossed into a box: they fall in one after another, bounce off the walls and the floor, tumble and settle in a heap. Tap a tile to flick it up; Toss again throws the set in afresh.

- **Category:** ui · **since** 17.24
- **Import:** `import { defineTileToss } from 'motionary/components/widgets'` then `defineTileToss();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `items`, `seed`, `trigger`, `label`, `again-label`, `haptics`
- **Events:** `usa:land`, `usa:toss`, `usa:flick`
- **Slots:** —
- **Methods:** `toss()`, `flick()`
- **Source:** [src/components/widgets/tile-toss.ts](../../src/components/widgets/tile-toss.ts)

## Minimal example

```html
<mo-tile-toss items="🎨|🎵|📷|✏️|🎬|💡" again-label="再抛一次"></mo-tile-toss>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTileToss } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTileToss(); // registers <mo-tile-toss>

/* then use it in your HTML:
<mo-tile-toss items="🎨|🎵|📷|✏️|🎬|💡" again-label="再抛一次"></mo-tile-toss>
*/
```
