# `<mo-refract-bar>` — Refract Bar

> Element name `<mo-refract-bar>` (default since 17.3); the legacy name `<usa-refract-bar>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A floating frosted tab bar with a violet droplet that stretches toward the tab you pick, then pulls its tail in. Arrow keys work.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineRefractBar } from 'motionary/components/widgets'` then `defineRefractBar();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `tabs`, `value`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/refract-bar.ts](../../src/components/widgets/refract-bar.ts)

## Minimal example

```html
<mo-refract-bar></mo-refract-bar>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineRefractBar } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineRefractBar(); // registers <mo-refract-bar>

/* then use it in your HTML:
<mo-refract-bar></mo-refract-bar>
*/
```
