# `<mo-float-bubbles>` — Float bubbles

> Element name `<mo-float-bubbles>` (default since 17.3); the legacy name `<usa-float-bubbles>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Soap bubbles with a little something inside each, bobbing and swaying. Tap one and it pops into a ring, what was inside drops to the floor with a bounce, and a fresh bubble forms around it.

- **Category:** ui · **since** 17.24
- **Import:** `import { defineFloatBubbles } from 'motionary/components/widgets'` then `defineFloatBubbles();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `items`, `reform`, `label`, `pop-label`, `haptics`
- **Events:** `usa:pop`
- **Slots:** —
- **Methods:** `pop()`, `reset()`
- **Source:** [src/components/widgets/float-bubbles.ts](../../src/components/widgets/float-bubbles.ts)

## Minimal example

```html
<mo-float-bubbles items="🍓|🧁|⭐|🎈|🍙" label="泡泡" pop-label="戳破 {item}"></mo-float-bubbles>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineFloatBubbles } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineFloatBubbles(); // registers <mo-float-bubbles>

/* then use it in your HTML:
<mo-float-bubbles items="🍓|🧁|⭐|🎈|🍙" label="泡泡" pop-label="戳破 {item}"></mo-float-bubbles>
*/
```
