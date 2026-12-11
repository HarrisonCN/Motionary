# `<mo-moment-tile>` — Moment Tile

> Element name `<mo-moment-tile>` (default since 17.3); the legacy name `<usa-moment-tile>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

One of 72 small interactive icons from the two "36 interactions" walls: thin lines on paper or a soft glow on black. Some move all the time, some flip (a heart that fills and counts), some play a one-shot (upload, send). Every tile is a button.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineMomentTile } from 'motionary/components/widgets'` then `defineMomentTile();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `name`, `theme`, `pressed`, `label`, `size`, `bare`, `haptics`
- **Events:** `usa:change`, `usa:press`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/moment-tile.ts](../../src/components/widgets/moment-tile.ts)

## Minimal example

```html
<mo-moment-tile name="like"></mo-moment-tile>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineMomentTile } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineMomentTile(); // registers <mo-moment-tile>

/* then use it in your HTML:
<mo-moment-tile name="like"></mo-moment-tile>
*/
```
