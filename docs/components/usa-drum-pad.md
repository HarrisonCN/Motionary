# `<mo-drum-pad>` — Drum pad

> Element name `<mo-drum-pad>` (default since 17.3); the legacy name `<usa-drum-pad>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A grid of rubber drum pads that sound on the press, so they keep time. Play by finger, mouse or the computer keyboard (1 2 3 4 / Q W E R / A S D F / Z X C V); with `sound` each pad plays a drum synthesized on the spot.

- **Category:** ui · **since** 17.32
- **Import:** `import { defineDrumPad } from 'motionary/components/widgets'` then `defineDrumPad();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `pads`, `cols`, `label`, `sound`, `disabled`, `haptics`
- **Events:** `usa:hit`
- **Slots:** —
- **Methods:** `hit()`
- **Source:** [src/components/widgets/drum-pad.ts](../../src/components/widgets/drum-pad.ts)

## Minimal example

```html
<mo-drum-pad sound></mo-drum-pad>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineDrumPad } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineDrumPad(); // registers <mo-drum-pad>

/* then use it in your HTML:
<mo-drum-pad sound></mo-drum-pad>
*/
```
