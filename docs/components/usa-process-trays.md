# `<mo-process-trays>` — Processing trays

> Element name `<mo-process-trays>` (default since 17.3); the legacy name `<usa-process-trays>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A line of processing trays, developer, stop and fixer: the print waits out each tray's time before it can move on, and the picture comes up in the developer, quick at first and then slower. The clock runs ten times real time; bring your own baths and times.

- **Category:** ui · **since** 18.9
- **Import:** `import { defineProcessTrays } from 'motionary/components/widgets'` then `defineProcessTrays();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `trays`, `speed`, `label`, `disabled`, `haptics`
- **Events:** `usa:ready`, `usa:finish`, `usa:move`, `usa:reset`
- **Slots:** —
- **Methods:** `move()`, `reset()`
- **Source:** [src/components/widgets/process-trays.ts](../../src/components/widgets/process-trays.ts)

## Minimal example

```html
<mo-process-trays trays="显影:60, 停显:15, 定影:120"></mo-process-trays>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineProcessTrays } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineProcessTrays(); // registers <mo-process-trays>

/* then use it in your HTML:
<mo-process-trays trays="显影:60, 停显:15, 定影:120"></mo-process-trays>
*/
```
