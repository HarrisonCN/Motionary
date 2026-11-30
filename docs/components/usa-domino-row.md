# `<mo-domino-row>` — Domino row

> Element name `<mo-domino-row>` (default since 17.3); the legacy name `<usa-domino-row>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A button with a row of dominoes: press it and they knock each other down along the row until the last lies flat; press again and they stand back up.

- **Category:** ui · **since** 17.22
- **Import:** `import { defineDominoRow } from 'motionary/components/widgets'` then `defineDominoRow();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `pressed`, `count`, `label`, `done-label`, `disabled`, `feel`, `haptics`
- **Events:** `usa:complete`, `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/domino-row.ts](../../src/components/widgets/domino-row.ts)

## Minimal example

```html
<mo-domino-row label="Run" done-label="Done"></mo-domino-row>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineDominoRow } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineDominoRow(); // registers <mo-domino-row>

/* then use it in your HTML:
<mo-domino-row label="Run" done-label="Done"></mo-domino-row>
*/
```
