# `<mo-anemometer>` — Anemometer

> Element name `<mo-anemometer>` (default since 17.3); the legacy name `<usa-anemometer>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A cup anemometer. Set the wind and the three cups spin up to it with real inertia and coast down when it drops; Gust sends one through that dies away in three seconds. Speed, turns a minute and the Beaufort force by name.

- **Category:** ui · **since** 18.6
- **Import:** `import { defineAnemometer } from 'motionary/components/widgets'` then `defineAnemometer();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `max`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:change`, `usa:gust`
- **Slots:** —
- **Methods:** `gust()`
- **Source:** [src/components/widgets/anemometer.ts](../../src/components/widgets/anemometer.ts)

## Minimal example

```html
<mo-anemometer value="6"></mo-anemometer>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineAnemometer } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineAnemometer(); // registers <mo-anemometer>

/* then use it in your HTML:
<mo-anemometer value="6"></mo-anemometer>
*/
```
