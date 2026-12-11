# `<mo-light-loader>` — Light Loader

> Element name `<mo-light-loader>` (default since 17.3); the legacy name `<usa-light-loader>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A wireframe solid turning slowly on a dark tile, lit by a warm light that drifts round it: the edges the light passes glow and the rim of the tile catches it. 36 shapes, from a cube to a Möbius strip.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineLightLoader } from 'motionary/components/widgets'` then `defineLightLoader();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `name`, `tint`, `label`, `size`, `speed`, `bare`
- **Events:** —
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/light-loader.ts](../../src/components/widgets/light-loader.ts)

## Minimal example

```html
<mo-light-loader name="torus" tint="amber"></mo-light-loader>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineLightLoader } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineLightLoader(); // registers <mo-light-loader>

/* then use it in your HTML:
<mo-light-loader name="torus" tint="amber"></mo-light-loader>
*/
```
