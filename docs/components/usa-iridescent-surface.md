# `<mo-iridescent-surface>` — Iridescent surface

> Element name `<mo-iridescent-surface>` (default since 17.3); the legacy name `<usa-iridescent-surface>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A pearlescent sheet coloured by thin-film optics, like a soap bubble: the film thickness and the viewing angle decide the colours. Tilt it with the pointer, a finger or the arrow keys and the hues slide, with a specular glint and a Fresnel rim.

- **Category:** ui · **since** 17.27
- **Import:** `import { defineIridescentSurface } from 'motionary/components/widgets'` then `defineIridescentSurface();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `thickness`, `strength`, `tilt`, `still`, `label`
- **Events:** `usa:tilt`
- **Slots:** —
- **Methods:** `tiltTo()`
- **Source:** [src/components/widgets/iridescent-surface.ts](../../src/components/widgets/iridescent-surface.ts)

## Minimal example

```html
<mo-iridescent-surface thickness="460" label="珠光卡片"><h3>Pearl</h3><p>薄膜厚度 460 nm</p></mo-iridescent-surface>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineIridescentSurface } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineIridescentSurface(); // registers <mo-iridescent-surface>

/* then use it in your HTML:
<mo-iridescent-surface thickness="460" label="珠光卡片"><h3>Pearl</h3><p>薄膜厚度 460 nm</p></mo-iridescent-surface>
*/
```
