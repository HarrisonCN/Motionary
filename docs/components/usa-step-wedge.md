# `<mo-step-wedge>` — Step wedge

> Element name `<mo-step-wedge>` (default since 17.3); the legacy name `<usa-step-wedge>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A step wedge on a light box with a densitometer probe: move the probe along the steps by dragging or with the arrow keys and it reads each step's density and the share of light it lets through. The light box breathes in light with the page.

- **Category:** ui · **since** 18.9
- **Import:** `import { defineStepWedge } from 'motionary/components/widgets'` then `defineStepWedge();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `steps`, `increment`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/step-wedge.ts](../../src/components/widgets/step-wedge.ts)

## Minimal example

```html
<mo-step-wedge value="4"></mo-step-wedge>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineStepWedge } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineStepWedge(); // registers <mo-step-wedge>

/* then use it in your HTML:
<mo-step-wedge value="4"></mo-step-wedge>
*/
```
