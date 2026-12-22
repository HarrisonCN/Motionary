# `<mo-mail-bag>` — Mail bag

> Element name `<mo-mail-bag>` (default since 17.3); the legacy name `<usa-mail-bag>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A mail bag on the sorting floor used as a meter: Add letter drops one in (hold for more), the contents rise on a spring and the weight shows; at its limit it says Full and takes no more. Empty tips it out.

- **Category:** ui · **since** 18.8
- **Import:** `import { defineMailBag } from 'motionary/components/widgets'` then `defineMailBag();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `weight`, `max`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`, `usa:full`, `usa:empty`
- **Slots:** —
- **Methods:** `add()`, `empty()`
- **Source:** [src/components/widgets/mail-bag.ts](../../src/components/widgets/mail-bag.ts)

## Minimal example

```html
<mo-mail-bag value="20" weight="50" max="5"></mo-mail-bag>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineMailBag } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineMailBag(); // registers <mo-mail-bag>

/* then use it in your HTML:
<mo-mail-bag value="20" weight="50" max="5"></mo-mail-bag>
*/
```
