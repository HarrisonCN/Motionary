# `<mo-bell-toggle>` — Bell toggle

> Element name `<mo-bell-toggle>` (default since 17.3); the legacy name `<usa-bell-toggle>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A notifications switch shaped like a bell: on, it swings like a damped pendulum with the clapper lagging behind; off, a slash is drawn across it. A count badge pops in.

- **Category:** ui · **since** 17.23
- **Import:** `import { defineBellToggle } from 'motionary/components/widgets'` then `defineBellToggle();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `pressed`, `count`, `label`, `disabled`, `feel`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** `ring()`
- **Source:** [src/components/widgets/bell-toggle.ts](../../src/components/widgets/bell-toggle.ts)

## Minimal example

```html
<mo-bell-toggle count="3" label="通知"></mo-bell-toggle>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineBellToggle } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineBellToggle(); // registers <mo-bell-toggle>

/* then use it in your HTML:
<mo-bell-toggle count="3" label="通知"></mo-bell-toggle>
*/
```
