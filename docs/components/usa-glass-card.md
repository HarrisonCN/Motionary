# `<mo-glass-card>` — Glass card

> Element name `<mo-glass-card>` (default since 17.3); the legacy name `<usa-glass-card>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass card: whatever you put inside sits on a pane that bends what is behind it, with a light that follows the pointer across the rim. Clear, frosted or tinted.

- **Category:** cards · **since** 17.33
- **Import:** `import { defineGlassCard } from 'motionary/components/widgets'` then `defineGlassCard();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `material`, `tint`, `blur`, `radius`, `padding`, `strength`, `color`
- **Events:** —
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/glass-card.ts](../../src/components/widgets/glass-card.ts)

## Minimal example

```html
<mo-glass-card><h3>Weekly digest</h3><p>Three new stories are waiting.</p></mo-glass-card>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassCard } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassCard(); // registers <mo-glass-card>

/* then use it in your HTML:
<mo-glass-card><h3>Weekly digest</h3><p>Three new stories are waiting.</p></mo-glass-card>
*/
```
