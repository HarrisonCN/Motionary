# `<mo-drafting-compass>` — Drafting compass

> Element name `<mo-drafting-compass>` (default since 17.3); the legacy name `<usa-drafting-compass>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A radius you set with a drafting compass, seen from above on drafting paper with a 5 mm grid. Pull the lead outwards or inwards and the legs open or close by the same millimetres; swing it round and the graphite circle is drawn under it, and once it closes the radius is set. The hinge stands higher the closer the legs are, so its shadow falls further; each leg's two facets are lit from the top left as the compass turns. The last circle stays as a faint construction line. The keys open the legs and swing the circle for you.

- **Category:** ui · **since** 18.11
- **Import:** `import { defineDraftingCompass } from 'motionary/components/widgets'` then `defineDraftingCompass();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `step`, `label`, `disabled`, `haptics`
- **Events:** `usa:circle`, `usa:change`, `usa:input`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/drafting-compass.ts](../../src/components/widgets/drafting-compass.ts)

## Minimal example

```html
<mo-drafting-compass value="24" label="Radius"></mo-drafting-compass>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineDraftingCompass } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineDraftingCompass(); // registers <mo-drafting-compass>

/* then use it in your HTML:
<mo-drafting-compass value="24" label="Radius"></mo-drafting-compass>
*/
```
