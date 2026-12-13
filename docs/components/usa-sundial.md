# `<mo-sundial>` — Sundial

> Element name `<mo-sundial>` (default since 17.3); the legacy name `<usa-sundial>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A garden sundial worked out for its latitude: the shadow falls on the true hour lines, long in the morning and short at noon. Drag its tip or use the arrow keys to read any time from 6:00 to 18:00; with now it follows the clock.

- **Category:** ui · **since** 18.6
- **Import:** `import { defineSundial } from 'motionary/components/widgets'` then `defineSundial();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `lat`, `now`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/sundial.ts](../../src/components/widgets/sundial.ts)

## Minimal example

```html
<mo-sundial value="870" lat="52"></mo-sundial>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSundial } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSundial(); // registers <mo-sundial>

/* then use it in your HTML:
<mo-sundial value="870" lat="52"></mo-sundial>
*/
```
