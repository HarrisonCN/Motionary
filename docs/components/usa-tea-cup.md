# `<mo-tea-cup>` — Cup of tea

> Element name `<mo-tea-cup>` (default since 17.3); the legacy name `<usa-tea-cup>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A cup of tea made properly: pick the tea and pour at its temperature, watch it colour as it steeps, then it cools toward the room the way a real cup does, the steam thinning as it goes. It tells you when it is just right to sip.

- **Category:** ui · **since** 17.34
- **Import:** `import { defineTeaCup } from 'motionary/components/widgets'` then `defineTeaCup();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `tea`, `room`, `speed`, `breath`, `label`, `disabled`, `haptics`
- **Events:** `usa:steeped`, `usa:cool`, `usa:pour`, `usa:sip`
- **Slots:** —
- **Methods:** `pour()`, `sip()`
- **Source:** [src/components/widgets/tea-cup.ts](../../src/components/widgets/tea-cup.ts)

## Minimal example

```html
<mo-tea-cup tea="green" speed="20"></mo-tea-cup>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTeaCup } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTeaCup(); // registers <mo-tea-cup>

/* then use it in your HTML:
<mo-tea-cup tea="green" speed="20"></mo-tea-cup>
*/
```
