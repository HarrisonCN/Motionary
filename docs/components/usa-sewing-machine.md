# `<mo-sewing-machine>` — Sewing machine

> Element name `<mo-sewing-machine>` (default since 17.3); the legacy name `<usa-sewing-machine>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A sewing machine: two dials set the stitch length and the zigzag width, and holding Sew sews a stitch every tenth of a second; it adds up the seam, gives the stitches per inch and shows the last stitches on the cloth. Its lamp breathes in light with the page.

- **Category:** ui · **since** 18.10
- **Import:** `import { defineSewingMachine } from 'motionary/components/widgets'` then `defineSewingMachine();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `length`, `width`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`, `usa:sew`, `usa:cut`
- **Slots:** —
- **Methods:** `sew()`, `cut()`
- **Source:** [src/components/widgets/sewing-machine.ts](../../src/components/widgets/sewing-machine.ts)

## Minimal example

```html
<mo-sewing-machine length="2.5"></mo-sewing-machine>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSewingMachine } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSewingMachine(); // registers <mo-sewing-machine>

/* then use it in your HTML:
<mo-sewing-machine length="2.5"></mo-sewing-machine>
*/
```
