# `<mo-glass-slider>` — Glass slider

> Element name `<mo-glass-slider>` (default since 17.3); the legacy name `<usa-glass-slider>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass slider: the thumb is a small glass pill that opens into a lens magnifying the fill while you hold it, and stretches a little when dragged past an end. Optional icons at either end step down or up.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassSlider } from 'motionary/components/widgets'` then `defineGlassSlider();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `min`, `max`, `step`, `size`, `color`, `start-icon`, `end-icon`, `show-value`, `theme`, `name`, `rest-frost`, `lens-scale`, `refraction`, `dispersion`, `magnification`
- **Events:** `usa:input`, `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/glass-slider.ts](../../src/components/widgets/glass-slider.ts)

## Minimal example

```html
<mo-glass-slider label="Brightness" value="60" start-icon="moon" end-icon="sun"></mo-glass-slider>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassSlider } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassSlider(); // registers <mo-glass-slider>

/* then use it in your HTML:
<mo-glass-slider label="Brightness" value="60" start-icon="moon" end-icon="sun"></mo-glass-slider>
*/
```
