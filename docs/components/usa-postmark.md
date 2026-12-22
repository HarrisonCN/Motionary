# `<mo-postmark>` — Postmark

> Element name `<mo-postmark>` (default since 17.3); the legacy name `<usa-postmark>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A postmark canceller: set the date on the daily wheel with the arrow keys (a day, or a week with Page Up and Down), press Cancel and the ring with the town and the date inks onto the stamp. It counts what it has cancelled.

- **Category:** ui · **since** 18.8
- **Import:** `import { definePostmark } from 'motionary/components/widgets'` then `definePostmark();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `town`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`, `usa:stamp`
- **Slots:** —
- **Methods:** `stamp()`
- **Source:** [src/components/widgets/postmark.ts](../../src/components/widgets/postmark.ts)

## Minimal example

```html
<mo-postmark value="2026-12-24" town="上海"></mo-postmark>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePostmark } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePostmark(); // registers <mo-postmark>

/* then use it in your HTML:
<mo-postmark value="2026-12-24" town="上海"></mo-postmark>
*/
```
