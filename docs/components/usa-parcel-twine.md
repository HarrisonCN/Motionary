# `<mo-parcel-twine>` — Parcel twine

> Element name `<mo-parcel-twine>` (default since 17.3); the legacy name `<usa-parcel-twine>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Tying up a parcel: Wrap takes the twine round the box, twice along and twice across, and once it has gone round four times Tie pulls up the knot on a spring. Untie takes it all off.

- **Category:** ui · **since** 18.8
- **Import:** `import { defineParcelTwine } from 'motionary/components/widgets'` then `defineParcelTwine();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `wraps`, `tied`, `label`, `disabled`, `haptics`
- **Events:** `usa:wrap`, `usa:tie`, `usa:untie`
- **Slots:** —
- **Methods:** `wrap()`, `tie()`, `untie()`
- **Source:** [src/components/widgets/parcel-twine.ts](../../src/components/widgets/parcel-twine.ts)

## Minimal example

```html
<mo-parcel-twine wraps="2"></mo-parcel-twine>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineParcelTwine } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineParcelTwine(); // registers <mo-parcel-twine>

/* then use it in your HTML:
<mo-parcel-twine wraps="2"></mo-parcel-twine>
*/
```
