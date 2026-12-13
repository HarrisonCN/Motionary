# `<mo-kite>` — Kite

> Element name `<mo-kite>` (default since 17.3); the legacy name `<usa-kite>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A kite on a reel: hold Let out or Reel in and the line pays out faster the longer you hold. Its height comes from the line and the wind, no lift below 2 m/s, and it climbs or sinks to it on a spring, then hangs still.

- **Category:** ui · **since** 18.6
- **Import:** `import { defineKite } from 'motionary/components/widgets'` then `defineKite();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `max`, `wind`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/kite.ts](../../src/components/widgets/kite.ts)

## Minimal example

```html
<mo-kite value="40" wind="7"></mo-kite>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineKite } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineKite(); // registers <mo-kite>

/* then use it in your HTML:
<mo-kite value="40" wind="7"></mo-kite>
*/
```
