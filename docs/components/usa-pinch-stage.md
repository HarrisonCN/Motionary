# `<mo-pinch-stage>` — Pinch stage

> Element name `<mo-pinch-stage>` (default since 17.3); the legacy name `<usa-pinch-stage>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A pan-and-zoom stage for a picture, map or diagram. Drag to pan with a gliding flick and rubber-band edges, pinch to zoom about your fingers, double-tap to zoom on a spot, Ctrl + scroll to zoom at the cursor. Keys: + − arrows 0.

- **Category:** ui · **since** 17.27
- **Import:** `import { definePinchStage } from 'motionary/components/widgets'` then `definePinchStage();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `min`, `max`, `rotate`, `label`, `disabled`
- **Events:** `usa:transform`, `usa:change`
- **Slots:** —
- **Methods:** `zoomTo()`, `rotateBy()`, `reset()`
- **Source:** [src/components/widgets/pinch-stage.ts](../../src/components/widgets/pinch-stage.ts)

## Minimal example

```html
<mo-pinch-stage max="5" label="平面图"><svg viewBox="0 0 400 260" width="400" height="260"><rect x="20" y="20" width="360" height="220" rx="12" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 120h160v120M180 20v60M260 120h120M260 120v120" stroke="currentColor" stroke-width="3" fill="none"/></svg></mo-pinch-stage>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePinchStage } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePinchStage(); // registers <mo-pinch-stage>

/* then use it in your HTML:
<mo-pinch-stage max="5" label="平面图"><svg viewBox="0 0 400 260" width="400" height="260"><rect x="20" y="20" width="360" height="220" rx="12" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 120h160v120M180 20v60M260 120h120M260 120v120" stroke="currentColor" stroke-width="3" fill="none"/></svg></mo-pinch-stage>
*/
```
