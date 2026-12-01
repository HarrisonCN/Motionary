# `<mo-jelly-cube>` — Jelly cube

> Element name `<mo-jelly-cube>` (default since 17.3); the legacy name `<usa-jelly-cube>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A block of jelly in a tray: drag it on a rubber leash and it stretches along the way it moves; let go and it wobbles home. A tap squashes it flat.

- **Category:** ui · **since** 17.23
- **Import:** `import { defineJellyCube } from 'motionary/components/widgets'` then `defineJellyCube();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `room`, `disabled`, `feel`, `haptics`
- **Events:** `usa:poke`
- **Slots:** —
- **Methods:** `poke()`
- **Source:** [src/components/widgets/jelly-cube.ts](../../src/components/widgets/jelly-cube.ts)

## Minimal example

```html
<mo-jelly-cube label="Poke the jelly"></mo-jelly-cube>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineJellyCube } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineJellyCube(); // registers <mo-jelly-cube>

/* then use it in your HTML:
<mo-jelly-cube label="Poke the jelly"></mo-jelly-cube>
*/
```
