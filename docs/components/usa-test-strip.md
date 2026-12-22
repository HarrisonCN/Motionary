# `<mo-test-strip>` — Test strip

> Element name `<mo-test-strip>` (default since 17.3); the legacy name `<usa-test-strip>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A test strip: bands of one strip given longer and longer exposures, half a stop apart or by the same step each time, each printed darker by the light it got. Pick the band that looks best (it is a radio group) and it gives you the time.

- **Category:** ui · **since** 18.9
- **Import:** `import { defineTestStrip } from 'motionary/components/widgets'` then `defineTestStrip();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `base`, `count`, `mode`, `value`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/test-strip.ts](../../src/components/widgets/test-strip.ts)

## Minimal example

```html
<mo-test-strip base="2" count="6"></mo-test-strip>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTestStrip } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTestStrip(); // registers <mo-test-strip>

/* then use it in your HTML:
<mo-test-strip base="2" count="6"></mo-test-strip>
*/
```
