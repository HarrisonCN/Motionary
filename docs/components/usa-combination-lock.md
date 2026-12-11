# `<mo-combination-lock>` — Combination lock

> Element name `<mo-combination-lock>` (default since 17.3); the legacy name `<usa-combination-lock>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A luggage lock with number wheels. Roll a wheel by dragging, the mouse wheel or the arrow keys and it clicks from number to number; when the wheels show `code` the shackle springs up. Without `code` it is simply a code entry.

- **Category:** ui · **since** 17.31
- **Import:** `import { defineCombinationLock } from 'motionary/components/widgets'` then `defineCombinationLock();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `wheels`, `value`, `code`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** `lock()`
- **Source:** [src/components/widgets/combination-lock.ts](../../src/components/widgets/combination-lock.ts)

## Minimal example

```html
<mo-combination-lock wheels="4" value="1234" code="2468" label="密码锁"></mo-combination-lock>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineCombinationLock } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineCombinationLock(); // registers <mo-combination-lock>

/* then use it in your HTML:
<mo-combination-lock wheels="4" value="1234" code="2468" label="密码锁"></mo-combination-lock>
*/
```
