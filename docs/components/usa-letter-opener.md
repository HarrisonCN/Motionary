# `<mo-letter-opener>` — Letter opener

> Element name `<mo-letter-opener>` (default since 17.3); the legacy name `<usa-letter-opener>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A letter opener: run the blade along the top of the envelope by dragging or with the arrow keys. It only cuts forwards; once the slit reaches the far end the letter rises out on a spring and stands still. New letter starts over.

- **Category:** ui · **since** 18.8
- **Import:** `import { defineLetterOpener } from 'motionary/components/widgets'` then `defineLetterOpener();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:open`, `usa:reset`
- **Slots:** —
- **Methods:** `reset()`
- **Source:** [src/components/widgets/letter-opener.ts](../../src/components/widgets/letter-opener.ts)

## Minimal example

```html
<mo-letter-opener></mo-letter-opener>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineLetterOpener } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineLetterOpener(); // registers <mo-letter-opener>

/* then use it in your HTML:
<mo-letter-opener></mo-letter-opener>
*/
```
