# `<mo-ink-switch>` — Ink switch

> Element name `<mo-ink-switch>` (default since 17.3); the legacy name `<usa-ink-switch>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A switch that fills with ink: a drop lands where the thumb goes and spreads across the track, flicking droplets out behind it; turned off, the ink drains back into the thumb.

- **Category:** ui · **since** 17.22
- **Import:** `import { defineInkSwitch } from 'motionary/components/widgets'` then `defineInkSwitch();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `checked`, `label`, `hide-label`, `disabled`, `feel`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/ink-switch.ts](../../src/components/widgets/ink-switch.ts)

## Minimal example

```html
<mo-ink-switch label="Dark ink"></mo-ink-switch>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineInkSwitch } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineInkSwitch(); // registers <mo-ink-switch>

/* then use it in your HTML:
<mo-ink-switch label="Dark ink"></mo-ink-switch>
*/
```
