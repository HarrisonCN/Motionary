# `<mo-knitting-counter>` — Row counter

> Element name `<mo-knitting-counter>` (default since 17.3); the legacy name `<usa-knitting-counter>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A knitting row counter that knows the pattern repeat: press Row at the end of each row and it counts the rows, the row within the repeat and the repeats done. Undo takes one back.

- **Category:** ui · **since** 18.10
- **Import:** `import { defineKnittingCounter } from 'motionary/components/widgets'` then `defineKnittingCounter();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `repeat`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`, `usa:repeat`
- **Slots:** —
- **Methods:** `add()`, `undo()`
- **Source:** [src/components/widgets/knitting-counter.ts](../../src/components/widgets/knitting-counter.ts)

## Minimal example

```html
<mo-knitting-counter repeat="8" value="5"></mo-knitting-counter>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineKnittingCounter } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineKnittingCounter(); // registers <mo-knitting-counter>

/* then use it in your HTML:
<mo-knitting-counter repeat="8" value="5"></mo-knitting-counter>
*/
```
