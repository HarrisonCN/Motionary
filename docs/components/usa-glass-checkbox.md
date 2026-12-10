# `<mo-glass-checkbox>` — Glass checkbox

> Element name `<mo-glass-checkbox>` (default since 17.3); the legacy name `<usa-glass-checkbox>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass checkbox: when ticked the glass cap swells and fills with colour while the check draws itself in. Rounded or circle; indeterminate shows a bar.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassCheckbox } from 'motionary/components/widgets'` then `defineGlassCheckbox();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `description`, `shape`, `size`, `color`, `name`, `value`, `disabled`, `indeterminate`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/glass-checkbox.ts](../../src/components/widgets/glass-checkbox.ts)

## Minimal example

```html
<mo-glass-checkbox label="Email me updates" checked></mo-glass-checkbox>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassCheckbox } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassCheckbox(); // registers <mo-glass-checkbox>

/* then use it in your HTML:
<mo-glass-checkbox label="Email me updates" checked></mo-glass-checkbox>
*/
```
