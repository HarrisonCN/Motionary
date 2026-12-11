# `<mo-mochi-jump>` — Mochi jump

> Element name `<mo-mochi-jump>` (default since 17.3); the legacy name `<usa-mochi-jump>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A soft round mochi that jumps: press and hold and it squashes down as it charges, let go and it springs up stretched tall, then lands with a squash and a wobble. A quick tap is a small hop.

- **Category:** ui · **since** 17.24
- **Import:** `import { defineMochiJump } from 'motionary/components/widgets'` then `defineMochiJump();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `max`, `charge`, `label`, `disabled`, `haptics`
- **Events:** `usa:jump`, `usa:land`
- **Slots:** —
- **Methods:** `jump()`
- **Source:** [src/components/widgets/mochi-jump.ts](../../src/components/widgets/mochi-jump.ts)

## Minimal example

```html
<mo-mochi-jump label="跳"></mo-mochi-jump>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineMochiJump } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineMochiJump(); // registers <mo-mochi-jump>

/* then use it in your HTML:
<mo-mochi-jump label="跳"></mo-mochi-jump>
*/
```
