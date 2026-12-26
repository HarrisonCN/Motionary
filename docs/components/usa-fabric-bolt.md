# `<mo-fabric-bolt>` — Fabric bolt

> Element name `<mo-fabric-bolt>` (default since 17.3); the legacy name `<usa-fabric-bolt>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A bolt of fabric on the cutting table: unroll what you need and the roll thins as the cloth runs out on a spring; it quotes the way a shop does, rounding up to the next 10 cm, with the price and the area.

- **Category:** ui · **since** 18.10
- **Import:** `import { defineFabricBolt } from 'motionary/components/widgets'` then `defineFabricBolt();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `bolt`, `width`, `price`, `currency`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/fabric-bolt.ts](../../src/components/widgets/fabric-bolt.ts)

## Minimal example

```html
<mo-fabric-bolt value="1.5" width="140" price="12"></mo-fabric-bolt>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineFabricBolt } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineFabricBolt(); // registers <mo-fabric-bolt>

/* then use it in your HTML:
<mo-fabric-bolt value="1.5" width="140" price="12"></mo-fabric-bolt>
*/
```
