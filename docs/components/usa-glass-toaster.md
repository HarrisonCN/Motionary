# `<mo-glass-toaster>` — Glass toaster

> Element name `<mo-glass-toaster>` (default since 17.3); the legacy name `<usa-glass-toaster>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Glass toasts: `glassToast('Saved')` (also success, info, warning, error, loading and promise) drops a glass card into a stack that fans out on hover, pauses while you read, and swipes away.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassToaster } from 'motionary/components/widgets'` then `defineGlassToaster();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `side`, `align`, `position`, `max-visible`, `title`, `label`, `expanded`, `gather`, `offset`, `less-label`, `clear-label`, `demo`
- **Events:** `usa:show`, `usa:dismiss`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/glass-toaster.ts](../../src/components/widgets/glass-toaster.ts)

## Minimal example

```html
<mo-glass-toaster position="bottom-right"></mo-glass-toaster>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassToaster } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassToaster(); // registers <mo-glass-toaster>

/* then use it in your HTML:
<mo-glass-toaster position="bottom-right"></mo-glass-toaster>
*/
```
