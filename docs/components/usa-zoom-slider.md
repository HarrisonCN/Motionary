# `<mo-zoom-slider>` — Zoom slider

> Element name `<mo-zoom-slider>` (default since 17.3); the legacy name `<usa-zoom-slider>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A zoom control drawn as a row of ticks: the ticks near the handle stand up like icons in a dock, a bubble reads out the value, and the handle springs to the nearest step.

- **Category:** ui · **since** 17.23
- **Import:** `import { defineZoomSlider } from 'motionary/components/widgets'` then `defineZoomSlider();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `min`, `max`, `step`, `value`, `unit`, `ticks`, `label`, `disabled`, `feel`, `haptics`
- **Events:** `usa:change`, `usa:input`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/zoom-slider.ts](../../src/components/widgets/zoom-slider.ts)

## Minimal example

```html
<mo-zoom-slider value="100" min="25" max="200" step="5"></mo-zoom-slider>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineZoomSlider } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineZoomSlider(); // registers <mo-zoom-slider>

/* then use it in your HTML:
<mo-zoom-slider value="100" min="25" max="200" step="5"></mo-zoom-slider>
*/
```
