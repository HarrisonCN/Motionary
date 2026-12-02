# `<mo-magnetic-cluster>` — Magnetic cluster

> Element name `<mo-magnetic-cluster>` (default since 17.3); the legacy name `<usa-magnetic-cluster>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A multi-select made of magnetic chips. Picked chips are pulled into the core and huddle, the rest drift to the rim; chips push each other apart and bounce off the walls. Tap to pick, or grab one and fling it. Arrow keys move between chips.

- **Category:** ui · **since** 17.27
- **Import:** `import { defineMagneticCluster } from 'motionary/components/widgets'` then `defineMagneticCluster();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `items`, `value`, `max`, `label`, `disabled`
- **Events:** `usa:limit`, `usa:change`
- **Slots:** —
- **Methods:** `select()`, `clear()`, `scatter()`
- **Source:** [src/components/widgets/magnetic-cluster.ts](../../src/components/widgets/magnetic-cluster.ts)

## Minimal example

```html
<mo-magnetic-cluster items="设计,动效,前端,三维,声音,AI,无障碍" value="动效,AI" label="兴趣"></mo-magnetic-cluster>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineMagneticCluster } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineMagneticCluster(); // registers <mo-magnetic-cluster>

/* then use it in your HTML:
<mo-magnetic-cluster items="设计,动效,前端,三维,声音,AI,无障碍" value="动效,AI" label="兴趣"></mo-magnetic-cluster>
*/
```
