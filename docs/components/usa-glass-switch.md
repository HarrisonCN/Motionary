# `<mo-glass-switch>` — Glass switch

> Element name `<mo-glass-switch>` (default since 17.3); the legacy name `<usa-glass-switch>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass switch: the knob is a glass bead that swells into a lens as it crosses the track, bending the fill beneath it, then settles with a small overshoot. Drag it or press the row.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassSwitch } from 'motionary/components/widgets'` then `defineGlassSwitch();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `description`, `size`, `color`, `label-side`, `theme`, `name`, `lens-scale`, `refraction`, `knob-bounce`, `disabled`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/glass-switch.ts](../../src/components/widgets/glass-switch.ts)

## Minimal example

```html
<mo-glass-switch label="Wi-Fi" checked></mo-glass-switch>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassSwitch } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassSwitch(); // registers <mo-glass-switch>

/* then use it in your HTML:
<mo-glass-switch label="Wi-Fi" checked></mo-glass-switch>
*/
```
