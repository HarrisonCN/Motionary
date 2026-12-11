# `<mo-lighthouse>` — Lighthouse

> Element name `<mo-lighthouse>` (default since 17.3); the legacy name `<usa-lighthouse>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A lighthouse that shows a real light characteristic from a sea chart: Fl(2) W 10s is two white flashes every ten seconds. Flashing, long-flashing, occulting, isophase and quick lights in four colours, spelled out in words. The light keeps its own rhythm; only the sea breathes.

- **Category:** ui · **since** 17.34
- **Import:** `import { defineLighthouse } from 'motionary/components/widgets'` then `defineLighthouse();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `light`, `presets`, `breath`, `label`, `disabled`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/lighthouse.ts](../../src/components/widgets/lighthouse.ts)

## Minimal example

```html
<mo-lighthouse light="Fl(2) W 10s"></mo-lighthouse>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineLighthouse } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineLighthouse(); // registers <mo-lighthouse>

/* then use it in your HTML:
<mo-lighthouse light="Fl(2) W 10s"></mo-lighthouse>
*/
```
