# `<mo-glass-search>` — Glass search

> Element name `<mo-glass-search>` (default since 17.3); the legacy name `<usa-glass-search>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Glass search: the rest of the best match is written faintly after what you type (Tab takes it), results grow out under the field grouped by layer, and when the field rests a moment up to four glass droplets fall out of it, one per layer, to narrow the search.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassSearch } from 'motionary/components/widgets'` then `defineGlassSearch();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `placeholder`, `label`, `layers-after`, `limit`, `width`, `name`, `arrive`, `tempo`, `empty`
- **Events:** `usa:input`, `usa:layer`, `usa:select`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/glass-search.ts](../../src/components/widgets/glass-search.ts)

## Minimal example

```html
<mo-glass-search placeholder="Search"><optgroup label="Apps" data-icon="grid"><option value="notes">Notes</option><option value="music">Music</option></optgroup><optgroup label="Files" data-icon="folder"><option value="plan">Plan.pdf</option></optgroup></mo-glass-search>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassSearch } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassSearch(); // registers <mo-glass-search>

/* then use it in your HTML:
<mo-glass-search placeholder="Search"><optgroup label="Apps" data-icon="grid"><option value="notes">Notes</option><option value="music">Music</option></optgroup><optgroup label="Files" data-icon="folder"><option value="plan">Plan.pdf</option></optgroup></mo-glass-search>
*/
```
