# `<mo-thread-tension>` — Thread tension

> Element name `<mo-thread-tension>` (default since 17.3); the legacy name `<usa-thread-tension>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

The upper-thread tension dial with a cut through the seam: turn it and the place where the two threads lock moves on a spring, in the middle of the cloth when it suits the fabric, pulled up when too tight, hanging below when too loose.

- **Category:** ui · **since** 18.10
- **Import:** `import { defineThreadTension } from 'motionary/components/widgets'` then `defineThreadTension();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `fabric`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/thread-tension.ts](../../src/components/widgets/thread-tension.ts)

## Minimal example

```html
<mo-thread-tension value="4.5" fabric="medium"></mo-thread-tension>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineThreadTension } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineThreadTension(); // registers <mo-thread-tension>

/* then use it in your HTML:
<mo-thread-tension value="4.5" fabric="medium"></mo-thread-tension>
*/
```
