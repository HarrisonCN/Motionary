# `<mo-pixel-status>` — Pixel Status

> Element name `<mo-pixel-status>` (default since 17.3); the legacy name `<usa-pixel-status>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

An agent status label: a 7 × 7 pixel glyph that animates for the state, the word with a light running across it and three blinking dots. 12 states, Thinking to Done.

- **Category:** ui · **since** 18.0
- **Import:** `import { definePixelStatus } from 'motionary/components/widgets'` then `definePixelStatus();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `state`, `label`, `pixel`, `bare`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/pixel-status.ts](../../src/components/widgets/pixel-status.ts)

## Minimal example

```html
<mo-pixel-status state="searching"></mo-pixel-status>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePixelStatus } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePixelStatus(); // registers <mo-pixel-status>

/* then use it in your HTML:
<mo-pixel-status state="searching"></mo-pixel-status>
*/
```
