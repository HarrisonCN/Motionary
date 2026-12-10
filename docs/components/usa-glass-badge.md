# `<mo-glass-badge>` — Glass badge

> Element name `<mo-glass-badge>` (default since 17.3); the legacy name `<usa-glass-badge>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A small glass badge whose word flows through it in a loop, bent by the rim as each letter enters and leaves; hovering the card it sits on speeds it up.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassBadge } from 'motionary/components/widgets'` then `defineGlassBadge();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `text`, `dot-color`, `speed`, `tint`, `color`, `width`
- **Events:** —
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/glass-badge.ts](../../src/components/widgets/glass-badge.ts)

## Minimal example

```html
<mo-glass-badge text="New"></mo-glass-badge>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassBadge } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassBadge(); // registers <mo-glass-badge>

/* then use it in your HTML:
<mo-glass-badge text="New"></mo-glass-badge>
*/
```
