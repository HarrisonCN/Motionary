# `<mo-paper-trimmer>` — Paper trimmer

> Element name `<mo-paper-trimmer>` (default since 17.3); the legacy name `<usa-paper-trimmer>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A paper trimmer for cutting test strips: set the guide on the ruler to the strip width, Cut brings the arm down on a spring and back up and the sheet gets shorter. It will not cut a strip under 10 mm or wider than what is left.

- **Category:** ui · **since** 18.9
- **Import:** `import { definePaperTrimmer } from 'motionary/components/widgets'` then `definePaperTrimmer();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `length`, `value`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`, `usa:cut`, `usa:reset`
- **Slots:** —
- **Methods:** `cut()`, `reset()`
- **Source:** [src/components/widgets/paper-trimmer.ts](../../src/components/widgets/paper-trimmer.ts)

## Minimal example

```html
<mo-paper-trimmer length="254" value="40"></mo-paper-trimmer>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePaperTrimmer } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePaperTrimmer(); // registers <mo-paper-trimmer>

/* then use it in your HTML:
<mo-paper-trimmer length="254" value="40"></mo-paper-trimmer>
*/
```
