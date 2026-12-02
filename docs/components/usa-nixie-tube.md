# `<mo-nixie-tube>` — Nixie tubes

> Element name `<mo-nixie-tube>` (default since 17.3); the legacy name `<usa-nixie-tube>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A row of nixie tubes, every digit stacked behind the others in the glass and one lit in warm neon. When the number changes, each tube that changes flicks through the digits in between before it settles. `clock` shows the time.

- **Category:** ui · **since** 17.26
- **Import:** `import { defineNixieTube } from 'motionary/components/widgets'` then `defineNixieTube();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `clock`, `hide-seconds`, `hour12`, `label`, `roll`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/nixie-tube.ts](../../src/components/widgets/nixie-tube.ts)

## Minimal example

```html
<mo-nixie-tube clock label="现在时间"></mo-nixie-tube>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineNixieTube } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineNixieTube(); // registers <mo-nixie-tube>

/* then use it in your HTML:
<mo-nixie-tube clock label="现在时间"></mo-nixie-tube>
*/
```
