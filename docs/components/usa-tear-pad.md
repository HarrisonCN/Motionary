# `<mo-tear-pad>` — Tear-off pad

> Element name `<mo-tear-pad>` (default since 17.3); the legacy name `<usa-tear-pad>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A tear-off pad: pull the top sheet down or sideways and it rips off its binding and drops away, showing the next one. Children are the sheets, or `items` gives the text; Start again restacks the pad.

- **Category:** ui · **since** 17.25
- **Import:** `import { defineTearPad } from 'motionary/components/widgets'` then `defineTearPad();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `items`, `label`, `again-label`, `empty-label`, `disabled`, `feel`, `haptics`
- **Events:** `usa:tear`, `usa:restack`
- **Slots:** —
- **Methods:** `tear()`, `restack()`
- **Source:** [src/components/widgets/tear-pad.ts](../../src/components/widgets/tear-pad.ts)

## Minimal example

```html
<mo-tear-pad items="周一|周二|周三|周四|周五" label="撕一页" again-label="重新开始"></mo-tear-pad>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTearPad } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTearPad(); // registers <mo-tear-pad>

/* then use it in your HTML:
<mo-tear-pad items="周一|周二|周三|周四|周五" label="撕一页" again-label="重新开始"></mo-tear-pad>
*/
```
