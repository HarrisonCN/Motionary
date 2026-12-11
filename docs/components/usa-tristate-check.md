# `<mo-tristate-check>` — Tri-state checkbox

> Element name `<mo-tristate-check>` (default since 17.3); the legacy name `<usa-tristate-check>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A select-all box over a list: with some items ticked it shows a bar, and the bar bends into a tick when all are; pressing it ticks every item in a ripple.

- **Category:** ui · **since** 17.23
- **Import:** `import { defineTristateCheck } from 'motionary/components/widgets'` then `defineTristateCheck();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `items`, `checked`, `label`, `disabled`, `feel`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/tristate-check.ts](../../src/components/widgets/tristate-check.ts)

## Minimal example

```html
<mo-tristate-check label="全选" items="苹果|梨|李子|桃" checked="1|3"></mo-tristate-check>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTristateCheck } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTristateCheck(); // registers <mo-tristate-check>

/* then use it in your HTML:
<mo-tristate-check label="全选" items="苹果|梨|李子|桃" checked="1|3"></mo-tristate-check>
*/
```
