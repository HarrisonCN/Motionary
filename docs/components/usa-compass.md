# `<mo-compass>` — Compass

> Element name `<mo-compass>` (default since 17.3); the legacy name `<usa-compass>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A compass rose for setting a bearing. Drag round the dial or use the arrow keys; the needle swings over on a spring, overshoots a little and settles, and snaps onto the eight points with a tick. The luminous tip breathes in light with the page.

- **Category:** ui · **since** 18.6
- **Import:** `import { defineCompass } from 'motionary/components/widgets'` then `defineCompass();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `label`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/compass.ts](../../src/components/widgets/compass.ts)

## Minimal example

```html
<mo-compass value="45" label="方位"></mo-compass>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineCompass } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineCompass(); // registers <mo-compass>

/* then use it in your HTML:
<mo-compass value="45" label="方位"></mo-compass>
*/
```
