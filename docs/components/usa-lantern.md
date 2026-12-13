# `<mo-lantern>` — Lantern

> Element name `<mo-lantern>` (default since 17.3); the legacy name `<usa-lantern>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A hurricane lantern used as a dimmer: drag it up and down or use the arrow keys to turn the wick, Enter turns it off and back on to where it was. The pool of light widens with the square root of the level. The lit flame breathes in light.

- **Category:** ui · **since** 18.6
- **Import:** `import { defineLantern } from 'motionary/components/widgets'` then `defineLantern();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:change`
- **Slots:** —
- **Methods:** `toggle()`
- **Source:** [src/components/widgets/lantern.ts](../../src/components/widgets/lantern.ts)

## Minimal example

```html
<mo-lantern value="60"></mo-lantern>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineLantern } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineLantern(); // registers <mo-lantern>

/* then use it in your HTML:
<mo-lantern value="60"></mo-lantern>
*/
```
