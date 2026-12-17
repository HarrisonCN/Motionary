# `<mo-barometer>` — Barometer

> Element name `<mo-barometer>` (default since 17.3); the legacy name `<usa-barometer>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

An aneroid barometer: turn the black hand from 950 to 1050 hPa against Stormy, Rain, Change, Fair and Very dry. Press Set and the brass hand moves onto it; from then on it says whether the pressure is rising or falling since.

- **Category:** ui · **since** 18.6
- **Import:** `import { defineBarometer } from 'motionary/components/widgets'` then `defineBarometer();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `set`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:change`, `usa:set`
- **Slots:** —
- **Methods:** `setHand()`
- **Source:** [src/components/widgets/barometer.ts](../../src/components/widgets/barometer.ts)

## Minimal example

```html
<mo-barometer value="1008" set="1013"></mo-barometer>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineBarometer } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineBarometer(); // registers <mo-barometer>

/* then use it in your HTML:
<mo-barometer value="1008" set="1013"></mo-barometer>
*/
```
