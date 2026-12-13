# `<mo-trail-map>` — Trail map

> Element name `<mo-trail-map>` (default since 17.3); the legacy name `<usa-trail-map>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A trail map that works as a stepper: a walker moves from stop to stop along the path itself, not in a straight line, then stands still; the walked part is drawn solid. Next, Back, any stop directly, or the arrow keys.

- **Category:** ui · **since** 18.6
- **Import:** `import { defineTrailMap } from 'motionary/components/widgets'` then `defineTrailMap();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `stops`, `value`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`, `usa:arrive`
- **Slots:** —
- **Methods:** `next()`, `back()`
- **Source:** [src/components/widgets/trail-map.ts](../../src/components/widgets/trail-map.ts)

## Minimal example

```html
<mo-trail-map stops="停车场, 小桥, 湖边, 山顶"></mo-trail-map>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTrailMap } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTrailMap(); // registers <mo-trail-map>

/* then use it in your HTML:
<mo-trail-map stops="停车场, 小桥, 湖边, 山顶"></mo-trail-map>
*/
```
