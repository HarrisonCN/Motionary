# `<mo-binoculars>` — Binoculars

> Element name `<mo-binoculars>` (default since 17.3); the legacy name `<usa-binoculars>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Binoculars with a focus ring: drag the ring or use the arrow keys from 2 m to infinity. The view is out of focus by dioptres, as a lens is, so the last metres matter most; when the bird comes sharp it ticks once and says so.

- **Category:** ui · **since** 18.6
- **Import:** `import { defineBinoculars } from 'motionary/components/widgets'` then `defineBinoculars();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `target`, `label`, `disabled`, `haptics`
- **Events:** `usa:sharp`, `usa:input`, `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/binoculars.ts](../../src/components/widgets/binoculars.ts)

## Minimal example

```html
<mo-binoculars value="8" target="40"></mo-binoculars>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineBinoculars } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineBinoculars(); // registers <mo-binoculars>

/* then use it in your HTML:
<mo-binoculars value="8" target="40"></mo-binoculars>
*/
```
