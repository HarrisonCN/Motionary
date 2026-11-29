# `<mo-stretch-dots>` — Stretch dots

> Element name `<mo-stretch-dots>` (default since 17.3); the legacy name `<usa-stretch-dots>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Scroll indicators that stretch with the scroll: the dot of the slide in view grows into a pill while its neighbours shrink, continuously, so the dots move with your finger. Dots are buttons that scroll to their slide.

- **Category:** ui · **since** 17.21
- **Import:** `import { defineStretchDots } from 'motionary/components/widgets'` then `defineStretchDots();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `for`, `stretch`, `label`, `dot-label`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** `go()`
- **Source:** [src/components/widgets/stretch-dots.ts](../../src/components/widgets/stretch-dots.ts)

## Minimal example

```html
<mo-stretch-dots label="Gallery"><div style="height:140px; border-radius:16px; background:#c7d2fe"></div><div style="height:140px; border-radius:16px; background:#fbcfe8"></div><div style="height:140px; border-radius:16px; background:#bbf7d0"></div><div style="height:140px; border-radius:16px; background:#fde68a"></div><div style="height:140px; border-radius:16px; background:#bae6fd"></div></mo-stretch-dots>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineStretchDots } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineStretchDots(); // registers <mo-stretch-dots>

/* then use it in your HTML:
<mo-stretch-dots label="Gallery"><div style="height:140px; border-radius:16px; background:#c7d2fe"></div><div style="height:140px; border-radius:16px; background:#fbcfe8"></div><div style="height:140px; border-radius:16px; background:#bbf7d0"></div><div style="height:140px; border-radius:16px; background:#fde68a"></div><div style="height:140px; border-radius:16px; background:#bae6fd"></div></mo-stretch-dots>
*/
```
