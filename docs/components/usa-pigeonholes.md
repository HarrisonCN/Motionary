# `<mo-pigeonholes>` — Pigeonholes

> Element name `<mo-pigeonholes>` (default since 17.3); the legacy name `<usa-pigeonholes>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A sorting frame of nine pigeonholes, A to J: the next letter waits in the tray; drop it in the hole its code starts with (arrow keys and Enter, or click). The right hole takes it and its stack grows; the wrong one hands it back.

- **Category:** ui · **since** 18.8
- **Import:** `import { definePigeonholes } from 'motionary/components/widgets'` then `definePigeonholes();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `letters`, `label`, `disabled`, `haptics`
- **Events:** `usa:sort`, `usa:done`
- **Slots:** —
- **Methods:** `drop()`
- **Source:** [src/components/widgets/pigeonholes.ts](../../src/components/widgets/pigeonholes.ts)

## Minimal example

```html
<mo-pigeonholes letters="A12, F3, C7, J1, B4"></mo-pigeonholes>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePigeonholes } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePigeonholes(); // registers <mo-pigeonholes>

/* then use it in your HTML:
<mo-pigeonholes letters="A12, F3, C7, J1, B4"></mo-pigeonholes>
*/
```
