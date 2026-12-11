# `<mo-wind-chime>` — Wind chime

> Element name `<mo-wind-chime>` (default since 17.3); the legacy name `<usa-wind-chime>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Metal tubes on a wooden bar, longest for the lowest note. Sweep across them and every tube you pass rings and swings, however fast; tap one or use the arrow keys and Enter to strike it alone. With `wind` a breeze rises and falls on the page breath. `sound` plays soft bells.

- **Category:** ui · **since** 17.34
- **Import:** `import { defineWindChime } from 'motionary/components/widgets'` then `defineWindChime();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `notes`, `wind`, `sound`, `breath`, `label`, `disabled`, `haptics`
- **Events:** `usa:ring`
- **Slots:** —
- **Methods:** `ring()`
- **Source:** [src/components/widgets/wind-chime.ts](../../src/components/widgets/wind-chime.ts)

## Minimal example

```html
<mo-wind-chime notes="C5 D5 E5 G5 A5" wind="0.4" sound></mo-wind-chime>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineWindChime } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineWindChime(); // registers <mo-wind-chime>

/* then use it in your HTML:
<mo-wind-chime notes="C5 D5 E5 G5 A5" wind="0.4" sound></mo-wind-chime>
*/
```
