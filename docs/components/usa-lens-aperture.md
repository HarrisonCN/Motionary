# `<mo-lens-aperture>` — Lens aperture

> Element name `<mo-lens-aperture>` (default since 17.3); the legacy name `<usa-lens-aperture>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

The aperture ring of an enlarging lens, a whole stop at a time: the iris opens or closes and the ring turns to the mark on a spring, then both stand still. Give it a time at one stop and it keeps the exposure, halving or doubling the time each stop.

- **Category:** ui · **since** 18.9
- **Import:** `import { defineLensAperture } from 'motionary/components/widgets'` then `defineLensAperture();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `time`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/lens-aperture.ts](../../src/components/widgets/lens-aperture.ts)

## Minimal example

```html
<mo-lens-aperture value="8" time="12"></mo-lens-aperture>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineLensAperture } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineLensAperture(); // registers <mo-lens-aperture>

/* then use it in your HTML:
<mo-lens-aperture value="8" time="12"></mo-lens-aperture>
*/
```
