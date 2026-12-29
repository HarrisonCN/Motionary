# `<mo-watch-crown>` — Watch crown

> Element name `<mo-watch-crown>` (default since 17.3); the legacy name `<usa-watch-crown>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A time picker you set like a mechanical watch. Take hold of the crown and it gives a little, then springs out; roll it up or down and the minute hand sweeps the dial while the hour hand follows at a twelfth of its speed and the day-and-night disc at 6 o'clock turns once a day, so AM and PM read off the dial. You can also turn the hands with a finger, use the wheel or the arrow keys. Let go and the time runs on a little with the flick, settles on the minute, and the crown seats with a click and a glint across the crystal. Each hand has two facets lit from the top left; the light moves between them as the hand turns.

- **Category:** ui · **since** 18.11
- **Import:** `import { defineWatchCrown } from 'motionary/components/widgets'` then `defineWatchCrown();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `step`, `clock`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/watch-crown.ts](../../src/components/widgets/watch-crown.ts)

## Minimal example

```html
<mo-watch-crown value="10:10" label="Alarm"></mo-watch-crown>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineWatchCrown } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineWatchCrown(); // registers <mo-watch-crown>

/* then use it in your HTML:
<mo-watch-crown value="10:10" label="Alarm"></mo-watch-crown>
*/
```
