# `<mo-campfire>` — Campfire

> Element name `<mo-campfire>` (default since 17.3); the legacy name `<usa-campfire>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A campfire to keep going: light it and add logs, each about a third of a full fire; left alone it burns down and goes out by itself. Put it out and the embers glow on and cool over a minute. The flames grow and shrink, never wander.

- **Category:** ui · **since** 18.6
- **Import:** `import { defineCampfire } from 'motionary/components/widgets'` then `defineCampfire();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `lit`, `heat`, `burn`, `label`, `disabled`, `haptics`
- **Events:** `usa:light`, `usa:out`, `usa:log`
- **Slots:** —
- **Methods:** `light()`, `addLog()`, `putOut()`
- **Source:** [src/components/widgets/campfire.ts](../../src/components/widgets/campfire.ts)

## Minimal example

```html
<mo-campfire lit heat="0.6" burn="5"></mo-campfire>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineCampfire } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineCampfire(); // registers <mo-campfire>

/* then use it in your HTML:
<mo-campfire lit heat="0.6" burn="5"></mo-campfire>
*/
```
