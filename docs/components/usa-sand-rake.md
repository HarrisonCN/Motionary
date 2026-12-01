# `<mo-sand-rake>` — Zen sand rake

> Element name `<mo-sand-rake>` (default since 17.3); the legacy name `<usa-sand-rake>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A little zen garden: drag across the sand and a rake leaves parallel grooves that curve with your stroke (set `fade` to let the sand smooth itself over). A few stones sit in the tray. Arrow keys rake too, and Smooth levels the sand again.

- **Category:** ui · **since** 17.25
- **Import:** `import { defineSandRake } from 'motionary/components/widgets'` then `defineSandRake();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `tines`, `gap`, `stones`, `seed`, `fade`, `label`, `smooth-label`, `disabled`, `haptics`
- **Events:** `usa:rake`, `usa:smooth`
- **Slots:** —
- **Methods:** `smooth()`
- **Source:** [src/components/widgets/sand-rake.ts](../../src/components/widgets/sand-rake.ts)

## Minimal example

```html
<mo-sand-rake stones="3" fade="20" smooth-label="抹平"></mo-sand-rake>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSandRake } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSandRake(); // registers <mo-sand-rake>

/* then use it in your HTML:
<mo-sand-rake stones="3" fade="20" smooth-label="抹平"></mo-sand-rake>
*/
```
