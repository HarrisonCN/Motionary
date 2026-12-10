# `<mo-pinwheel>` — Pinwheel

> Element name `<mo-pinwheel>` (default since 17.3); the legacy name `<usa-pinwheel>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A paper pinwheel on a stick. Drag it round and let go, or flick it, and it keeps the spin and coasts down on air drag; hold Blow (or Space on it) to speed it up. The turns a minute are shown. Left alone, a breeze rocks it on the page breath.

- **Category:** ui · **since** 17.34
- **Import:** `import { definePinwheel } from 'motionary/components/widgets'` then `definePinwheel();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `blades`, `friction`, `colors`, `breath`, `label`, `disabled`, `haptics`
- **Events:** `usa:stop`, `usa:spin`
- **Slots:** —
- **Methods:** `spin()`
- **Source:** [src/components/widgets/pinwheel.ts](../../src/components/widgets/pinwheel.ts)

## Minimal example

```html
<mo-pinwheel blades="4"></mo-pinwheel>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePinwheel } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePinwheel(); // registers <mo-pinwheel>

/* then use it in your HTML:
<mo-pinwheel blades="4"></mo-pinwheel>
*/
```
