# `<mo-button-sewing>` — Sewing on a button

> Element name `<mo-button-sewing>` (default since 17.3); the legacy name `<usa-button-sewing>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Sewing on a four-hole button: pick two holes for each pass; two different pairs make a cross or two parallel bars, and once each pair has its passes the button is on. A pair that would leave a hole unused is refused.

- **Category:** ui · **since** 18.10
- **Import:** `import { defineButtonSewing } from 'motionary/components/widgets'` then `defineButtonSewing();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `passes`, `label`, `disabled`, `haptics`
- **Events:** `usa:stitch`, `usa:done`, `usa:reset`
- **Slots:** —
- **Methods:** `stitch()`, `reset()`
- **Source:** [src/components/widgets/button-sewing.ts](../../src/components/widgets/button-sewing.ts)

## Minimal example

```html
<mo-button-sewing passes="3"></mo-button-sewing>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineButtonSewing } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineButtonSewing(); // registers <mo-button-sewing>

/* then use it in your HTML:
<mo-button-sewing passes="3"></mo-button-sewing>
*/
```
