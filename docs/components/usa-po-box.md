# `<mo-po-box>` — PO box

> Element name `<mo-po-box>` (default since 17.3); the legacy name `<usa-po-box>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A post office box door with a 40-number combination dial: turn the dial with the arrow keys or by dragging, press Set for each number; three right numbers open the box, a wrong one starts again.

- **Category:** ui · **since** 18.8
- **Import:** `import { definePoBox } from 'motionary/components/widgets'` then `definePoBox();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `code`, `value`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:fail`, `usa:open`
- **Slots:** —
- **Methods:** `enter()`, `close()`
- **Source:** [src/components/widgets/po-box.ts](../../src/components/widgets/po-box.ts)

## Minimal example

```html
<mo-po-box code="12-30-7"></mo-po-box>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePoBox } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePoBox(); // registers <mo-po-box>

/* then use it in your HTML:
<mo-po-box code="12-30-7"></mo-po-box>
*/
```
