# `<mo-protractor>` — Protractor

> Element name `<mo-protractor>` (default since 17.3); the legacy name `<usa-protractor>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A clear protractor with a swinging arm. Drag the arm round the centre and the swept angle fills in; the reading names the kind of angle (acute, right, obtuse, straight). It snaps to `step` degrees; the arm is a slider from 0 to 180.

- **Category:** ui · **since** 17.31
- **Import:** `import { defineProtractor } from 'motionary/components/widgets'` then `defineProtractor();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `step`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/protractor.ts](../../src/components/widgets/protractor.ts)

## Minimal example

```html
<mo-protractor value="60" step="1" label="角度"></mo-protractor>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineProtractor } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineProtractor(); // registers <mo-protractor>

/* then use it in your HTML:
<mo-protractor value="60" step="1" label="角度"></mo-protractor>
*/
```
