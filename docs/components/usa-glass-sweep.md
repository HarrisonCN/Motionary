# `<mo-glass-sweep>` — Glass sweep

> Element name `<mo-glass-sweep>` (default since 17.3); the legacy name `<usa-glass-sweep>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass button that turns the page behind a wave of colour: while the work runs the page leans in toward the button, then a wave front crosses the screen and uncovers the new page (View Transitions).

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassSweep } from 'motionary/components/widgets'` then `defineGlassSweep();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `from`, `palette`, `colors`, `duration`, `icon`, `size`, `material`, `color`, `disabled`
- **Events:** `usa:change`, `usa:sweep`
- **Slots:** —
- **Methods:** `sweep()`
- **Source:** [src/components/widgets/glass-sweep.ts](../../src/components/widgets/glass-sweep.ts)

## Minimal example

```html
<mo-glass-sweep label="Switch theme" from="button" palette="ocean"></mo-glass-sweep>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassSweep } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassSweep(); // registers <mo-glass-sweep>

/* then use it in your HTML:
<mo-glass-sweep label="Switch theme" from="button" palette="ocean"></mo-glass-sweep>
*/
```
