# `<mo-bloom-toggle>` — Bloom toggle

> Element name `<mo-bloom-toggle>` (default since 17.3); the legacy name `<usa-bloom-toggle>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A toggle shaped like a bud whose petals unfold one after another round the centre and take on their colour, then fold back into a green bud.

- **Category:** ui · **since** 17.22
- **Import:** `import { defineBloomToggle } from 'motionary/components/widgets'` then `defineBloomToggle();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `checked`, `petals`, `label`, `hide-label`, `disabled`, `feel`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/bloom-toggle.ts](../../src/components/widgets/bloom-toggle.ts)

## Minimal example

```html
<mo-bloom-toggle label="Bloom"></mo-bloom-toggle>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineBloomToggle } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineBloomToggle(); // registers <mo-bloom-toggle>

/* then use it in your HTML:
<mo-bloom-toggle label="Bloom"></mo-bloom-toggle>
*/
```
