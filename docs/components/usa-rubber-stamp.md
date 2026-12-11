# `<mo-rubber-stamp>` — Rubber stamp

> Element name `<mo-rubber-stamp>` (default since 17.3); the legacy name `<usa-rubber-stamp>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Click the paper and a rubber stamp drops down, squashes, and lifts away leaving an inked mark that is a little crooked each time. Keyboard presses stamp near the middle; `clear()` wipes the paper.

- **Category:** ui · **since** 17.25
- **Import:** `import { defineRubberStamp } from 'motionary/components/widgets'` then `defineRubberStamp();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `text`, `shape`, `max`, `label`, `disabled`, `haptics`
- **Events:** `usa:stamp`
- **Slots:** —
- **Methods:** `stamp()`, `clear()`
- **Source:** [src/components/widgets/rubber-stamp.ts](../../src/components/widgets/rubber-stamp.ts)

## Minimal example

```html
<mo-rubber-stamp text="已阅" shape="round"></mo-rubber-stamp>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineRubberStamp } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineRubberStamp(); // registers <mo-rubber-stamp>

/* then use it in your HTML:
<mo-rubber-stamp text="已阅" shape="round"></mo-rubber-stamp>
*/
```
