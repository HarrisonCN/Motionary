# `<mo-peg-board>` — Peg board

> Element name `<mo-peg-board>` (default since 17.3); the legacy name `<usa-peg-board>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A peg board for little pictures: pick a colour, then tap holes or draw across them (a quick stroke still fills every hole it crosses); starting on a peg of the same colour pulls pegs out. Works from the keyboard too, and the picture is plain text.

- **Category:** ui · **since** 17.32
- **Import:** `import { definePegBoard } from 'motionary/components/widgets'` then `definePegBoard();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `cols`, `rows`, `colors`, `value`, `label`, `clear-label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** `pick()`, `clear()`
- **Source:** [src/components/widgets/peg-board.ts](../../src/components/widgets/peg-board.ts)

## Minimal example

```html
<mo-peg-board cols="12" rows="8"></mo-peg-board>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePegBoard } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePegBoard(); // registers <mo-peg-board>

/* then use it in your HTML:
<mo-peg-board cols="12" rows="8"></mo-peg-board>
*/
```
