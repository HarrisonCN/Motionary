# `<mo-squircle>` — Squircle

> Element name `<mo-squircle>` (default since 17.3); the legacy name `<usa-squircle>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A surface with continuous-curvature corners: the corners blend into the edges instead of meeting them at a visible seam. The outline is a real path that also clips pictures inside. Auto radius suits any size, nested squircles keep an even band, and press reshapes it on a spring.

- **Category:** ui · **since** 17.28
- **Import:** `import { defineSquircle } from 'motionary/components/widgets'` then `defineSquircle();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `radius`, `smoothing`, `ratio`, `min`, `max`, `nested`, `border`, `hover-radius`, `press-radius`, `press`, `label`
- **Events:** `usa:shape`
- **Slots:** —
- **Methods:** `morph()`
- **Source:** [src/components/widgets/squircle.ts](../../src/components/widgets/squircle.ts)

## Minimal example

```html
<mo-squircle radius="auto" press-radius="34" label="卡片" style="width:220px;height:140px;--usa-sq-padding:18px"><mo-squircle nested style="--usa-sq-fill:var(--mo-kit-accent-soft,#e7ecff)"></mo-squircle></mo-squircle>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSquircle } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSquircle(); // registers <mo-squircle>

/* then use it in your HTML:
<mo-squircle radius="auto" press-radius="34" label="卡片" style="width:220px;height:140px;--usa-sq-padding:18px"><mo-squircle nested style="--usa-sq-fill:var(--mo-kit-accent-soft,#e7ecff)"></mo-squircle></mo-squircle>
*/
```
