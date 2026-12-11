# `<mo-flow-edge>` — Flow Edge

> Element name `<mo-flow-edge>` (default since 17.3); the legacy name `<usa-flow-edge>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Wrap any panel and a thin band of iridescent light runs round its edge with a soft bloom outside, the way an app shows that it is working there.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineFlowEdge } from 'motionary/components/widgets'` then `defineFlowEdge();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `idle`, `radius`, `width`, `glow`, `colors`
- **Events:** —
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/flow-edge.ts](../../src/components/widgets/flow-edge.ts)

## Minimal example

```html
<mo-flow-edge><div style="padding:24px">First Cut</div></mo-flow-edge>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineFlowEdge } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineFlowEdge(); // registers <mo-flow-edge>

/* then use it in your HTML:
<mo-flow-edge><div style="padding:24px">First Cut</div></mo-flow-edge>
*/
```
