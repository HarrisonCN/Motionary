# `<mo-newton-cradle>` — Newton's cradle

> Element name `<mo-newton-cradle>` (default since 17.3); the legacy name `<usa-newton-cradle>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A row of steel balls on strings. Click it and the end ball swings in, the far one flies out and the swing passes back and forth, dying down with each knock. Drag an end ball out and let go to choose how hard.

- **Category:** ui · **since** 17.25
- **Import:** `import { defineNewtonCradle } from 'motionary/components/widgets'` then `defineNewtonCradle();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `count`, `amp`, `label`, `disabled`, `haptics`
- **Events:** `usa:swing`, `usa:settle`
- **Slots:** —
- **Methods:** `swing()`
- **Source:** [src/components/widgets/newton-cradle.ts](../../src/components/widgets/newton-cradle.ts)

## Minimal example

```html
<mo-newton-cradle count="5" label="摆一下"></mo-newton-cradle>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineNewtonCradle } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineNewtonCradle(); // registers <mo-newton-cradle>

/* then use it in your HTML:
<mo-newton-cradle count="5" label="摆一下"></mo-newton-cradle>
*/
```
