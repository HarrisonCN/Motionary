# `<mo-glass-select>` — Glass select

> Element name `<mo-glass-select>` (default since 17.3); the legacy name `<usa-glass-select>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass select: opening it, a drop of glass stretches out of the field on a thin neck, pinches off and swells into the list. Arrows, typing, Enter and Escape all work, and on the closed field the arrows change the choice in place.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassSelect } from 'motionary/components/widgets'` then `defineGlassSelect();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `options`, `label`, `placeholder`, `name`, `size`, `side`, `width`, `tempo`, `disabled`
- **Events:** `usa:change`, `usa:open`, `usa:close`
- **Slots:** —
- **Methods:** `open()`, `close()`
- **Source:** [src/components/widgets/glass-select.ts](../../src/components/widgets/glass-select.ts)

## Minimal example

```html
<mo-glass-select label="Shipping" value="standard"><option value="standard" data-description="3 to 5 days">Standard</option><option value="express" data-description="Tomorrow">Express</option><option value="pickup">Pick up</option></mo-glass-select>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassSelect } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassSelect(); // registers <mo-glass-select>

/* then use it in your HTML:
<mo-glass-select label="Shipping" value="standard"><option value="standard" data-description="3 to 5 days">Standard</option><option value="express" data-description="Tomorrow">Express</option><option value="pickup">Pick up</option></mo-glass-select>
*/
```
