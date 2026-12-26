# `<mo-bobbin-winder>` — Bobbin winder

> Element name `<mo-bobbin-winder>` (default since 17.3); the legacy name `<usa-bobbin-winder>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A bobbin winder: hold Wind and thread winds on at a set rate until the bobbin is full, when it stops by itself; how much fits depends on the thread weight. A meter in metres.

- **Category:** ui · **since** 18.10
- **Import:** `import { defineBobbinWinder } from 'motionary/components/widgets'` then `defineBobbinWinder();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `weight`, `rate`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:full`, `usa:empty`
- **Slots:** —
- **Methods:** `wind()`, `empty()`
- **Source:** [src/components/widgets/bobbin-winder.ts](../../src/components/widgets/bobbin-winder.ts)

## Minimal example

```html
<mo-bobbin-winder weight="50"></mo-bobbin-winder>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineBobbinWinder } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineBobbinWinder(); // registers <mo-bobbin-winder>

/* then use it in your HTML:
<mo-bobbin-winder weight="50"></mo-bobbin-winder>
*/
```
