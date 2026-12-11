# `<mo-agent-run>` — Agent Run

> Element name `<mo-agent-run>` (default since 17.3); the legacy name `<usa-agent-run>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

An AI run as a short timeline: the prompt in a chip, then each stage with a looping line icon and a running time; finished stages get a check and the line fills down, and a Done pill with the total springs in at the end.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineAgentRun } from 'motionary/components/widgets'` then `defineAgentRun();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `prompt`, `stages`, `autoplay`, `loop`, `speed`, `done-label`
- **Events:** `usa:stage`, `usa:done`
- **Slots:** —
- **Methods:** `start()`, `reset()`
- **Source:** [src/components/widgets/agent-run.ts](../../src/components/widgets/agent-run.ts)

## Minimal example

```html
<mo-agent-run prompt="帮我规划京都三日游" autoplay loop></mo-agent-run>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineAgentRun } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineAgentRun(); // registers <mo-agent-run>

/* then use it in your HTML:
<mo-agent-run prompt="帮我规划京都三日游" autoplay loop></mo-agent-run>
*/
```
