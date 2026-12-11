# `<mo-glass-button-group>` — Glass button group

> Element name `<mo-glass-button-group>` (default since 17.3); the legacy name `<usa-glass-button-group>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

One pane of glass holding several buttons, like a toolbar or a map zoom control. With `reveal`, a button's label slides out of the glass on hover or focus; `data-menu` opens a glass menu from a button.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassButtonGroup } from 'motionary/components/widgets'` then `defineGlassButtonGroup();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `orientation`, `size`, `material`, `color`, `disabled`, `loop`, `demo`
- **Events:** `usa:select`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/glass-button-group.ts](../../src/components/widgets/glass-button-group.ts)

## Minimal example

```html
<mo-glass-button-group label="Text" reveal><button data-icon="type">Text</button><button data-icon="crop">Crop</button><button data-icon="copy">Copy</button><hr><button data-icon="share">Share</button></mo-glass-button-group>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassButtonGroup } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassButtonGroup(); // registers <mo-glass-button-group>

/* then use it in your HTML:
<mo-glass-button-group label="Text" reveal><button data-icon="type">Text</button><button data-icon="crop">Crop</button><button data-icon="copy">Copy</button><hr><button data-icon="share">Share</button></mo-glass-button-group>
*/
```
