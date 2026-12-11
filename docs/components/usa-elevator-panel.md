# `<mo-elevator-panel>` — Elevator panel

> Element name `<mo-elevator-panel>` (default since 17.3); the legacy name `<usa-elevator-panel>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

An elevator: the button panel beside a shaft that shows the car. Press floors in any order and each lights until the car stops there; the car keeps its direction while there are calls ahead, then turns round, and opens its doors at every stop.

- **Category:** ui · **since** 17.32
- **Import:** `import { defineElevatorPanel } from 'motionary/components/widgets'` then `defineElevatorPanel();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `floors`, `floor`, `travel-ms`, `door-ms`, `label`, `sound`, `disabled`, `haptics`
- **Events:** `usa:door`, `usa:arrive`, `usa:call`
- **Slots:** —
- **Methods:** `call()`, `openDoor()`, `closeDoor()`
- **Source:** [src/components/widgets/elevator-panel.ts](../../src/components/widgets/elevator-panel.ts)

## Minimal example

```html
<mo-elevator-panel floors="B1 1 2 3 4 5" floor="1"></mo-elevator-panel>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineElevatorPanel } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineElevatorPanel(); // registers <mo-elevator-panel>

/* then use it in your HTML:
<mo-elevator-panel floors="B1 1 2 3 4 5" floor="1"></mo-elevator-panel>
*/
```
