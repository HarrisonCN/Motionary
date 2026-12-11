# `<mo-light-study>` — Light Study

> Element name `<mo-light-study>` (default since 17.3); the legacy name `<usa-light-study>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Five small studies of light moving on black: neon capsules with a light running round each rim, a toolbar whose edge catches a circling light, a route, scanning type and a waveform.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineLightStudy } from 'motionary/components/widgets'` then `defineLightStudy();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `name`, `text`, `caption`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** `mount()`, `tickFn()`, `tickFn()`, `defineMoName()`
- **Source:** [src/components/widgets/light-study.ts](../../src/components/widgets/light-study.ts)

## Minimal example

```html
<mo-light-study name="toolbar"></mo-light-study>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineLightStudy } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineLightStudy(); // registers <mo-light-study>

/* then use it in your HTML:
<mo-light-study name="toolbar"></mo-light-study>
*/
```
