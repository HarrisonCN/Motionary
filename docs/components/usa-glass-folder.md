# `<mo-glass-folder>` — Glass Folder

> Element name `<mo-glass-folder>` (default since 17.3); the legacy name `<usa-glass-folder>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A pocket of frosted glass with papers tucked in behind it. Point at it and the papers lift and fan out like a hand of cards; press it to keep them open. Light, frosted and night tones, and a locked folder that shakes instead of opening.

- **Category:** ui · **since** 18.7
- **Import:** `import { defineGlassFolder } from 'motionary/components/widgets'` then `defineGlassFolder();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `count`, `tone`, `papers`, `open`, `locked`
- **Events:** `usa:locked`, `usa:toggle`, `usa:action`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/glass-folder.ts](../../src/components/widgets/glass-folder.ts)

## Minimal example

```html
<mo-glass-folder label="Field notes" count="4"></mo-glass-folder>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassFolder } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassFolder(); // registers <mo-glass-folder>

/* then use it in your HTML:
<mo-glass-folder label="Field notes" count="4"></mo-glass-folder>
*/
```
