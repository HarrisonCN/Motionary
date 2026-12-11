# `<mo-tic-tac-toe>` — Tic-tac-toe

> Element name `<mo-tic-tac-toe>` (default since 17.3); the legacy name `<usa-tic-tac-toe>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Noughts and crosses on a chalk grid, for two people or against the computer, which plays perfectly (the best you can do is draw). Tap a square or move with the arrow keys; three in a row light up and a tally keeps score.

- **Category:** ui · **since** 17.32
- **Import:** `import { defineTicTacToe } from 'motionary/components/widgets'` then `defineTicTacToe();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `computer`, `think-ms`, `label`, `restart-label`, `disabled`, `haptics`
- **Events:** `usa:end`, `usa:move`
- **Slots:** —
- **Methods:** `play()`, `restart()`
- **Source:** [src/components/widgets/tic-tac-toe.ts](../../src/components/widgets/tic-tac-toe.ts)

## Minimal example

```html
<mo-tic-tac-toe computer="o"></mo-tic-tac-toe>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTicTacToe } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTicTacToe(); // registers <mo-tic-tac-toe>

/* then use it in your HTML:
<mo-tic-tac-toe computer="o"></mo-tic-tac-toe>
*/
```
