# `<mo-steam-iron>` — Steam iron

> Element name `<mo-steam-iron>` (default since 17.3); the legacy name `<usa-steam-iron>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A steam iron: set the temperature and it gives the care-label dots it matches; steam only works from two dots up, and it says when the setting is too hot for the fabric. The soleplate warms on a spring and breathes in light while it is hot.

- **Category:** ui · **since** 18.10
- **Import:** `import { defineSteamIron } from 'motionary/components/widgets'` then `defineSteamIron();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `fabric`, `steam`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/steam-iron.ts](../../src/components/widgets/steam-iron.ts)

## Minimal example

```html
<mo-steam-iron value="150" fabric="wool"></mo-steam-iron>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSteamIron } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSteamIron(); // registers <mo-steam-iron>

/* then use it in your HTML:
<mo-steam-iron value="150" fabric="wool"></mo-steam-iron>
*/
```
