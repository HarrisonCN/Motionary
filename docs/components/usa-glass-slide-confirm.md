# `<mo-glass-slide-confirm>` — Glass slide to confirm

> Element name `<mo-glass-slide-confirm>` (default since 17.3); the legacy name `<usa-glass-slide-confirm>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Slide to confirm, in glass: drag the glass thumb to the end; let go early and it springs back, reach the threshold and it confirms with a spinner, then a check. At rest the thumb nudges once per breath (5.5 s) as a hint.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassSlideConfirm } from 'motionary/components/widgets'` then `defineGlassSlideConfirm();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `pending-label`, `success-label`, `error-label`, `threshold`, `reset-after`, `hint`, `shimmer`, `icon`, `size`, `fill`, `color`, `mirror`, `duration`, `fail`, `disabled`
- **Events:** `usa:reset`, `usa:confirm`, `usa:success`, `usa:error`, `usa:input`
- **Slots:** —
- **Methods:** `confirm()`, `reset()`
- **Source:** [src/components/widgets/glass-slide-confirm.ts](../../src/components/widgets/glass-slide-confirm.ts)

## Minimal example

```html
<mo-glass-slide-confirm label="Slide to pay" success-label="Paid" reset-after="2400"></mo-glass-slide-confirm>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassSlideConfirm } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassSlideConfirm(); // registers <mo-glass-slide-confirm>

/* then use it in your HTML:
<mo-glass-slide-confirm label="Slide to pay" success-label="Paid" reset-after="2400"></mo-glass-slide-confirm>
*/
```
