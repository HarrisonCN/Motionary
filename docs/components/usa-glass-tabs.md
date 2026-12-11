# `<mo-glass-tabs>` — Glass tabs

> Element name `<mo-glass-tabs>` (default since 17.3); the legacy name `<usa-glass-tabs>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Glass tabs: a lens of glass slides between the options, stretching on the way and magnifying the one it lands on. Drag it, press an option, or use the arrow keys.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassTabs } from 'motionary/components/widgets'` then `defineGlassTabs();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `options`, `icons`, `value`, `size`, `orientation`, `label`, `name`, `highlight`, `disabled`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/glass-tabs.ts](../../src/components/widgets/glass-tabs.ts)

## Minimal example

```html
<mo-glass-tabs options="home:Home|search:Search|library:Library" icons="grid|search|list" value="home"></mo-glass-tabs>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassTabs } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassTabs(); // registers <mo-glass-tabs>

/* then use it in your HTML:
<mo-glass-tabs options="home:Home|search:Search|library:Library" icons="grid|search|list" value="home"></mo-glass-tabs>
*/
```
