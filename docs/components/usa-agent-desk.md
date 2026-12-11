# `<mo-agent-desk>` — Agent Desk

> Element name `<mo-agent-desk>` (default since 17.3); the legacy name `<usa-agent-desk>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A small agents app in three panes that runs by itself: tasks on the left (the active one breathes), its stages in the middle, tool calls sliding in on the right. Optional soft ticks with `sound`.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineAgentDesk } from 'motionary/components/widgets'` then `defineAgentDesk();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `tasks`, `speed`, `sound`, `paused`
- **Events:** `usa:stage`, `usa:done`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/agent-desk.ts](../../src/components/widgets/agent-desk.ts)

## Minimal example

```html
<mo-agent-desk></mo-agent-desk>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineAgentDesk } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineAgentDesk(); // registers <mo-agent-desk>

/* then use it in your HTML:
<mo-agent-desk></mo-agent-desk>
*/
```
