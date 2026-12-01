# `<mo-polaroid-print>` — Instant camera

> Element name `<mo-polaroid-print>` (default since 17.3); the legacy name `<usa-polaroid-print>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Press the camera: it flashes and pushes a print out in small motor steps, and the picture slowly comes up through a grey-green fog, colour last. Wave the print to hurry it. Children are the picture; `caption` is written on the margin.

- **Category:** ui · **since** 17.26
- **Import:** `import { definePolaroidPrint } from 'motionary/components/widgets'` then `definePolaroidPrint();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `develop`, `caption`, `label`, `disabled`, `haptics`
- **Events:** `usa:developed`, `usa:snap`
- **Slots:** —
- **Methods:** `snap()`, `reset()`
- **Source:** [src/components/widgets/polaroid-print.ts](../../src/components/widgets/polaroid-print.ts)

## Minimal example

```html
<mo-polaroid-print caption="海边，傍晚" develop="5" label="拍一张"></mo-polaroid-print>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePolaroidPrint } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePolaroidPrint(); // registers <mo-polaroid-print>

/* then use it in your HTML:
<mo-polaroid-print caption="海边，傍晚" develop="5" label="拍一张"></mo-polaroid-print>
*/
```
