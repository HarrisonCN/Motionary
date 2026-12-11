# `<mo-heart-monitor>` — Heart monitor

> Element name `<mo-heart-monitor>` (default since 17.3); the legacy name `<usa-heart-monitor>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A bedside monitor: a green trace sweeps across at the set rate with the heart beating beside it. Change the rate with the spin button; outside the alarm limits it turns red and blinks LOW or HIGH. With `sound` every beat beeps. The baseline wanders with the page breath.

- **Category:** ui · **since** 17.34
- **Import:** `import { defineHeartMonitor } from 'motionary/components/widgets'` then `defineHeartMonitor();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `bpm`, `low`, `high`, `sound`, `breath`, `label`, `disabled`, `haptics`
- **Events:** `usa:beat`, `usa:change`, `usa:alarm`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/heart-monitor.ts](../../src/components/widgets/heart-monitor.ts)

## Minimal example

```html
<mo-heart-monitor bpm="72" low="50" high="120"></mo-heart-monitor>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineHeartMonitor } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineHeartMonitor(); // registers <mo-heart-monitor>

/* then use it in your HTML:
<mo-heart-monitor bpm="72" low="50" high="120"></mo-heart-monitor>
*/
```
