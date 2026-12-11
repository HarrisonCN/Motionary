# `<mo-label-maker>` — Label maker

> Element name `<mo-label-maker>` (default since 17.3); the legacy name `<usa-label-maker>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

An embossing label maker: type a word and press Print, and the plastic strip feeds out a letter at a time, each squeezed up in raised white with a little chunk; then it is snipped and drops away with a slight curl.

- **Category:** ui · **since** 17.26
- **Import:** `import { defineLabelMaker } from 'motionary/components/widgets'` then `defineLabelMaker();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `text`, `max`, `label`, `print-label`, `placeholder`, `disabled`, `haptics`
- **Events:** `usa:cut`, `usa:print`
- **Slots:** —
- **Methods:** `print()`
- **Source:** [src/components/widgets/label-maker.ts](../../src/components/widgets/label-maker.ts)

## Minimal example

```html
<mo-label-maker text="CLAUDE" print-label="打印" label="标签文字"></mo-label-maker>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineLabelMaker } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineLabelMaker(); // registers <mo-label-maker>

/* then use it in your HTML:
<mo-label-maker text="CLAUDE" print-label="打印" label="标签文字"></mo-label-maker>
*/
```
