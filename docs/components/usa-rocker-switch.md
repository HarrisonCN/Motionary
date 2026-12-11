# `<mo-rocker-switch>` — Rocker switch

> Element name `<mo-rocker-switch>` (default since 17.3); the legacy name `<usa-rocker-switch>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A rocker like the power switch on a power strip: the paddle tips about its middle, the pressed half sinking in, and a small light comes on.

- **Category:** ui · **since** 17.22
- **Import:** `import { defineRockerSwitch } from 'motionary/components/widgets'` then `defineRockerSwitch();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `checked`, `on-label`, `off-label`, `label`, `hide-label`, `disabled`, `feel`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/rocker-switch.ts](../../src/components/widgets/rocker-switch.ts)

## Minimal example

```html
<mo-rocker-switch label="Power"></mo-rocker-switch>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineRockerSwitch } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineRockerSwitch(); // registers <mo-rocker-switch>

/* then use it in your HTML:
<mo-rocker-switch label="Power"></mo-rocker-switch>
*/
```
