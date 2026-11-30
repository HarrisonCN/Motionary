# `<mo-dither-gradient>` — Dither gradient

> Element name `<mo-dither-gradient>` (default since 17.3); the legacy name `<usa-dither-gradient>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A gradient in only the colours you list, blended by an ordered (Bayer) dither of chunky pixels like 1-bit game art, drifting slowly. A background for cards and heroes; its children sit on top.

- **Category:** background · **since** 17.21
- **Import:** `import { defineDitherGradient } from 'motionary/components/widgets'` then `defineDitherGradient();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `colors`, `shape`, `angle`, `pixel`, `matrix`, `speed`, `paused`, `label`
- **Events:** —
- **Slots:** —
- **Methods:** `redraw()`
- **Source:** [src/components/widgets/dither-gradient.ts](../../src/components/widgets/dither-gradient.ts)

## Minimal example

```html
<mo-dither-gradient colors="#0d0b1f, #4b2bd6, #ff6a3d, #ffd9a0" angle="160" pixel="5" style="height:180px; display:grid; place-items:center; color:#fff"><strong>Dithered</strong></mo-dither-gradient>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineDitherGradient } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineDitherGradient(); // registers <mo-dither-gradient>

/* then use it in your HTML:
<mo-dither-gradient colors="#0d0b1f, #4b2bd6, #ff6a3d, #ffd9a0" angle="160" pixel="5" style="height:180px; display:grid; place-items:center; color:#fff"><strong>Dithered</strong></mo-dither-gradient>
*/
```
