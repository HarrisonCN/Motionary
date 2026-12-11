# `<mo-glass-dialog>` — Glass dialog

> Element name `<mo-glass-dialog>` (default since 17.3); the legacy name `<usa-glass-dialog>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass dialog that grows out of the control that opened it while the page dims and blurs, and shrinks back on close. `alert` waits for an answer; `inline` opens from a small glass card; `shortcut` opens it from anywhere.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassDialog } from 'motionary/components/widgets'` then `defineGlassDialog();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `icon`, `heading`, `text`, `dialog-icon`, `field`, `actions`, `primary`, `destructive`, `stack`, `variant`, `trigger`, `shortcut`, `dim`, `width`
- **Events:** `usa:open`, `usa:close`
- **Slots:** —
- **Methods:** `show()`, `hide()`, `ask()`
- **Source:** [src/components/widgets/glass-dialog.ts](../../src/components/widgets/glass-dialog.ts)

## Minimal example

```html
<mo-glass-dialog label="Delete file" variant="alert" heading="Delete this file?" text="You can't undo this."><button data-close value="cancel">Cancel</button><button data-close value="delete">Delete</button></mo-glass-dialog>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassDialog } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassDialog(); // registers <mo-glass-dialog>

/* then use it in your HTML:
<mo-glass-dialog label="Delete file" variant="alert" heading="Delete this file?" text="You can't undo this."><button data-close value="cancel">Cancel</button><button data-close value="delete">Delete</button></mo-glass-dialog>
*/
```
