# `<mo-dot-matrix-gen>` — Dot Matrix Generate

> Element name `<mo-dot-matrix-gen>` (default since 17.3); the legacy name `<usa-dot-matrix-gen>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

An image-generation pill: a round 8 × 8 LED matrix flickers as noise, drifts toward a picture and settles into it while the stage word changes, Imagining to Upscaling, then Done. Press it to run again.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineDotMatrixGen } from 'motionary/components/widgets'` then `defineDotMatrixGen();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `scene`, `stages`, `duration`, `autoplay`, `loop`, `done-label`, `idle-label`, `dot`
- **Events:** `usa:stage`, `usa:done`
- **Slots:** —
- **Methods:** `generate()`
- **Source:** [src/components/widgets/dot-matrix-gen.ts](../../src/components/widgets/dot-matrix-gen.ts)

## Minimal example

```html
<mo-dot-matrix-gen scene="heart" autoplay></mo-dot-matrix-gen>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineDotMatrixGen } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineDotMatrixGen(); // registers <mo-dot-matrix-gen>

/* then use it in your HTML:
<mo-dot-matrix-gen scene="heart" autoplay></mo-dot-matrix-gen>
*/
```
