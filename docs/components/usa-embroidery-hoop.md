# `<mo-embroidery-hoop>` — Embroidery hoop

> Element name `<mo-embroidery-hoop>` (default since 17.3); the legacy name `<usa-embroidery-hoop>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Cross-stitch in an embroidery hoop: an 8 × 8 grid with the pattern marked faintly; stitch a cross on a square by click or keyboard (one tab stop). It counts the pattern done and the stitches off it, and says when the piece is finished.

- **Category:** ui · **since** 18.10
- **Import:** `import { defineEmbroideryHoop } from 'motionary/components/widgets'` then `defineEmbroideryHoop();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `pattern`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`, `usa:complete`
- **Slots:** —
- **Methods:** `stitch()`
- **Source:** [src/components/widgets/embroidery-hoop.ts](../../src/components/widgets/embroidery-hoop.ts)

## Minimal example

```html
<mo-embroidery-hoop></mo-embroidery-hoop>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineEmbroideryHoop } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineEmbroideryHoop(); // registers <mo-embroidery-hoop>

/* then use it in your HTML:
<mo-embroidery-hoop></mo-embroidery-hoop>
*/
```
