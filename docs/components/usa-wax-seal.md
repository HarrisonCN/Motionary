# `<mo-wax-seal>` — Wax seal

> Element name `<mo-wax-seal>` (default since 17.3); the legacy name `<usa-wax-seal>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Sealing an envelope with wax: hold Press seal and the wax spreads under it until it sets and the mark shows; let go early and it waits. Break seal cracks it. The candle flame breathes in light with the page.

- **Category:** ui · **since** 18.8
- **Import:** `import { defineWaxSeal } from 'motionary/components/widgets'` then `defineWaxSeal();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `sealed`, `hold`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:seal`, `usa:break`
- **Slots:** —
- **Methods:** `seal()`, `break()`
- **Source:** [src/components/widgets/wax-seal.ts](../../src/components/widgets/wax-seal.ts)

## Minimal example

```html
<mo-wax-seal></mo-wax-seal>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineWaxSeal } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineWaxSeal(); // registers <mo-wax-seal>

/* then use it in your HTML:
<mo-wax-seal></mo-wax-seal>
*/
```
