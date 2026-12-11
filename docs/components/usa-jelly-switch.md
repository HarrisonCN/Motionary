# `<mo-jelly-switch>` — Jelly Switch

> Element name `<mo-jelly-switch>` (default since 17.3); the legacy name `<usa-jelly-switch>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A switch with a soft glossy knob that stretches as it travels, lands with a squash and settles in a few wobbles.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineJellySwitch } from 'motionary/components/widgets'` then `defineJellySwitch();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `checked`, `disabled`, `label`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/jelly-switch.ts](../../src/components/widgets/jelly-switch.ts)

## Minimal example

```html
<mo-jelly-switch label="Wi-Fi" checked></mo-jelly-switch>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineJellySwitch } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineJellySwitch(); // registers <mo-jelly-switch>

/* then use it in your HTML:
<mo-jelly-switch label="Wi-Fi" checked></mo-jelly-switch>
*/
```
