# `<mo-scatter-field>` — Scatter field

> Element name `<mo-scatter-field>` (default since 17.3); the legacy name `<usa-scatter-field>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A grid of icons that flee the pointer as it passes, like filings fleeing a magnet, and burst outward from a tap; every item springs back home with a soft overshoot. Enter or Space on the field scatters it from the centre.

- **Category:** ui · **since** 17.21
- **Import:** `import { defineScatterField } from 'motionary/components/widgets'` then `defineScatterField();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `columns`, `radius`, `strength`, `plain`, `label`, `haptics`
- **Events:** `usa:scatter`
- **Slots:** —
- **Methods:** `scatter()`
- **Source:** [src/components/widgets/scatter-field.ts](../../src/components/widgets/scatter-field.ts)

## Minimal example

```html
<mo-scatter-field columns="5" label="Apps"><span>✉️</span><span>🗺️</span><span>🎵</span><span>🖼️</span><span>📝</span><span>⏰</span><span>📷</span><span>🎮</span><span>☁️</span><span>🛒</span><span>📚</span><span>⚙️</span><span>💬</span><span>🎨</span><span>🧭</span></mo-scatter-field>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineScatterField } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineScatterField(); // registers <mo-scatter-field>

/* then use it in your HTML:
<mo-scatter-field columns="5" label="Apps"><span>✉️</span><span>🗺️</span><span>🎵</span><span>🖼️</span><span>📝</span><span>⏰</span><span>📷</span><span>🎮</span><span>☁️</span><span>🛒</span><span>📚</span><span>⚙️</span><span>💬</span><span>🎨</span><span>🧭</span></mo-scatter-field>
*/
```
