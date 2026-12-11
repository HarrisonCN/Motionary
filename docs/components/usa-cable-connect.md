# `<mo-cable-connect>` — Cable Connect

> Element name `<mo-cable-connect>` (default since 17.3); the legacy name `<usa-cable-connect>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A plug on a soft sagging cable: drag it into the socket and it clicks in and lights up; pull it out the same way. Enter or Space works too.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineCableConnect } from 'motionary/components/widgets'` then `defineCableConnect();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `connected`, `label`, `idle-label`, `sound`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/cable-connect.ts](../../src/components/widgets/cable-connect.ts)

## Minimal example

```html
<mo-cable-connect sound></mo-cable-connect>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineCableConnect } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineCableConnect(); // registers <mo-cable-connect>

/* then use it in your HTML:
<mo-cable-connect sound></mo-cable-connect>
*/
```
