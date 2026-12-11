# `<mo-zipper>` — Zip

> Element name `<mo-zipper>` (default since 17.3); the legacy name `<usa-zipper>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A zip that opens onto its content. Pull the tab down and the teeth part above it in a V; let go past `commit` and it runs to the bottom and the flaps fall open, otherwise it zips back up. The children are the content.

- **Category:** ui · **since** 17.31
- **Import:** `import { defineZipper } from 'motionary/components/widgets'` then `defineZipper();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `teeth`, `commit`, `open`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:close`
- **Slots:** —
- **Methods:** `open()`, `close()`
- **Source:** [src/components/widgets/zipper.ts](../../src/components/widgets/zipper.ts)

## Minimal example

```html
<mo-zipper teeth="18" label="拉链"><p>拉开了！里面是今天的待办。</p></mo-zipper>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineZipper } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineZipper(); // registers <mo-zipper>

/* then use it in your HTML:
<mo-zipper teeth="18" label="拉链"><p>拉开了！里面是今天的待办。</p></mo-zipper>
*/
```
