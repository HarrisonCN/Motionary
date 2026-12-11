# `<mo-spirit-level>` — Spirit level

> Element name `<mo-spirit-level>` (default since 17.3); the legacy name `<usa-spirit-level>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A spirit level. Tilt it by dragging an end or with the arrow keys and the bubble runs to the high end, lagging a little like liquid; between the lines it lights up and reads Level. With `sensor` it can follow the tilt of a phone.

- **Category:** ui · **since** 17.31
- **Import:** `import { defineSpiritLevel } from 'motionary/components/widgets'` then `defineSpiritLevel();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `step`, `range`, `tolerance`, `sensor`, `sensor-label`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:level`, `usa:sensor`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/spirit-level.ts](../../src/components/widgets/spirit-level.ts)

## Minimal example

```html
<mo-spirit-level value="3" label="水平仪"></mo-spirit-level>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSpiritLevel } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSpiritLevel(); // registers <mo-spirit-level>

/* then use it in your HTML:
<mo-spirit-level value="3" label="水平仪"></mo-spirit-level>
*/
```
