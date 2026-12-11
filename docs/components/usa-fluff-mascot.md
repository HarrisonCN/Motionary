# `<mo-fluff-mascot>` — Fluff Mascot

> Element name `<mo-fluff-mascot>` (default since 17.3); the legacy name `<usa-fluff-mascot>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A fluffy coral puff with dot eyes that breathes and blinks, and shows a mood: happy, sad, thinking or cheering. `react()` shows one for a moment; made for quiz cards.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineFluffMascot } from 'motionary/components/widgets'` then `defineFluffMascot();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `mood`, `size`, `label`
- **Events:** `usa:mood`
- **Slots:** —
- **Methods:** `react()`
- **Source:** [src/components/widgets/fluff-mascot.ts](../../src/components/widgets/fluff-mascot.ts)

## Minimal example

```html
<mo-fluff-mascot mood="idle"></mo-fluff-mascot>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineFluffMascot } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineFluffMascot(); // registers <mo-fluff-mascot>

/* then use it in your HTML:
<mo-fluff-mascot mood="idle"></mo-fluff-mascot>
*/
```
