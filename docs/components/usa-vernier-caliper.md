# `<mo-vernier-caliper>` — Vernier caliper

> Element name `<mo-vernier-caliper>` (default since 17.3); the legacy name `<usa-vernier-caliper>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A length you measure with a vernier caliper. Slide the jaw open and it stays under your finger, runs on a little with a push and closes onto the fixed jaw with a small knock; roll the thumbwheel for 0.05 mm at a time. The millimetres read off the beam, the hundredths off the vernier: the one vernier line that stands on a beam line is lit in the accent colour, and as the jaw moves the light runs along the vernier from line to line. The lock screw holds the jaw. Steel, engraving and knurls are lit from the top left; the slider lifts a hair when held.

- **Category:** ui · **since** 18.11
- **Import:** `import { defineVernierCaliper } from 'motionary/components/widgets'` then `defineVernierCaliper();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `label`, `locked`, `disabled`, `haptics`
- **Events:** `usa:change`, `usa:input`, `usa:lock`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/vernier-caliper.ts](../../src/components/widgets/vernier-caliper.ts)

## Minimal example

```html
<mo-vernier-caliper value="23.45" label="Width"></mo-vernier-caliper>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineVernierCaliper } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineVernierCaliper(); // registers <mo-vernier-caliper>

/* then use it in your HTML:
<mo-vernier-caliper value="23.45" label="Width"></mo-vernier-caliper>
*/
```
