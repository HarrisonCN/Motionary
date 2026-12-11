# `<mo-follow-eyes>` — Follow eyes

> Element name `<mo-follow-eyes>` (default since 17.3); the legacy name `<usa-follow-eyes>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Round eyes that watch the pointer wherever it goes on the page, each pupil turning on its own so they converge on things close by. They blink now and then and open wide when the pointer comes near.

- **Category:** ui · **since** 17.24
- **Import:** `import { defineFollowEyes } from 'motionary/components/widgets'` then `defineFollowEyes();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `count`, `label`, `lazy`, `feel`
- **Events:** `usa:blink`
- **Slots:** —
- **Methods:** `blink()`, `lookAt()`
- **Source:** [src/components/widgets/follow-eyes.ts](../../src/components/widgets/follow-eyes.ts)

## Minimal example

```html
<mo-follow-eyes count="2"></mo-follow-eyes>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineFollowEyes } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineFollowEyes(); // registers <mo-follow-eyes>

/* then use it in your HTML:
<mo-follow-eyes count="2"></mo-follow-eyes>
*/
```
