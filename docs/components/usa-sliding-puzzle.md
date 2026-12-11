# `<mo-sliding-puzzle>` — Sliding puzzle

> Element name `<mo-sliding-puzzle>` (default since 17.3); the legacy name `<usa-sliding-puzzle>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A sliding tile puzzle. Tap or swipe a tile next to the gap and it slides across; the arrow keys push tiles into the gap. Shuffle only makes legal moves from the solved board, so it can always be solved, and the first board comes from `seed`.

- **Category:** ui · **since** 17.31
- **Import:** `import { defineSlidingPuzzle } from 'motionary/components/widgets'` then `defineSlidingPuzzle();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `size`, `label`, `shuffle-label`, `moves`, `seed`, `solved`, `disabled`, `haptics`
- **Events:** `usa:move`, `usa:solve`, `usa:shuffle`
- **Slots:** —
- **Methods:** `shuffle()`, `move()`
- **Source:** [src/components/widgets/sliding-puzzle.ts](../../src/components/widgets/sliding-puzzle.ts)

## Minimal example

```html
<mo-sliding-puzzle size="3" seed="7" label="华容道" shuffle-label="打乱"></mo-sliding-puzzle>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSlidingPuzzle } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSlidingPuzzle(); // registers <mo-sliding-puzzle>

/* then use it in your HTML:
<mo-sliding-puzzle size="3" seed="7" label="华容道" shuffle-label="打乱"></mo-sliding-puzzle>
*/
```
