# `<mo-paw-refresh>` — Paw Refresh

> Element name `<mo-paw-refresh>` (default since 17.3); the legacy name `<usa-paw-refresh>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Pull a list down and a soft pink 3D cat paw reaches in, toe beans spreading; let go past the line and it pats the list while it refreshes.

- **Category:** ui · **since** 18.0
- **Import:** `import { definePawRefresh } from 'motionary/components/widgets'` then `definePawRefresh();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `threshold`, `duration`, `label`, `haptics`
- **Events:** `usa:done`, `usa:refresh`
- **Slots:** —
- **Methods:** `refresh()`, `done()`
- **Source:** [src/components/widgets/paw-refresh.ts](../../src/components/widgets/paw-refresh.ts)

## Minimal example

```html
<mo-paw-refresh><ul><li>Item</li></ul></mo-paw-refresh>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePawRefresh } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePawRefresh(); // registers <mo-paw-refresh>

/* then use it in your HTML:
<mo-paw-refresh><ul><li>Item</li></ul></mo-paw-refresh>
*/
```
