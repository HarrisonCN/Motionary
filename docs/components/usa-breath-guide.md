# `<mo-breath-guide>` — Breathing guide

> Element name `<mo-breath-guide>` (default since 17.3); the legacy name `<usa-breath-guide>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A guided breath: pick box breathing, 4-7-8 or a calm 5.5-second breath and press Start. The disc fills as you breathe in, holds, and empties as you breathe out, with the seconds counted down and each step announced. Idle, it follows the page breath.

- **Category:** ui · **since** 17.34
- **Import:** `import { defineBreathGuide } from 'motionary/components/widgets'` then `defineBreathGuide();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `pattern`, `rounds`, `breath`, `label`, `disabled`, `haptics`
- **Events:** `usa:done`, `usa:phase`
- **Slots:** —
- **Methods:** `start()`, `stop()`
- **Source:** [src/components/widgets/breath-guide.ts](../../src/components/widgets/breath-guide.ts)

## Minimal example

```html
<mo-breath-guide pattern="box" rounds="4"></mo-breath-guide>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineBreathGuide } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineBreathGuide(); // registers <mo-breath-guide>

/* then use it in your HTML:
<mo-breath-guide pattern="box" rounds="4"></mo-breath-guide>
*/
```
