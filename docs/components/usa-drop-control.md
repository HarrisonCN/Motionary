# `<mo-drop-control>` — One Drop

> Element name `<mo-drop-control>` (default since 17.3); the legacy name `<usa-drop-control>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A round glass of water as a button: press it and one drop falls, splashes and the level rises a step; full, it drains. For water, habits or any small count.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineDropControl } from 'motionary/components/widgets'` then `defineDropControl();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `max`, `label`, `unit`, `sound`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/drop-control.ts](../../src/components/widgets/drop-control.ts)

## Minimal example

```html
<mo-drop-control value="3" max="8"></mo-drop-control>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineDropControl } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineDropControl(); // registers <mo-drop-control>

/* then use it in your HTML:
<mo-drop-control value="3" max="8"></mo-drop-control>
*/
```
