# `<mo-paper-safe>` — Paper safe

> Element name `<mo-paper-safe>` (default since 17.3); the legacy name `<usa-paper-safe>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

The light-tight box photographic paper is kept in: the drawer is a disclosure button that slides out on a spring, and sheets only come out while it is open, until the box is empty.

- **Category:** ui · **since** 18.9
- **Import:** `import { definePaperSafe } from 'motionary/components/widgets'` then `definePaperSafe();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `open`, `label`, `disabled`, `haptics`
- **Events:** `usa:open`, `usa:close`, `usa:take`, `usa:empty`
- **Slots:** —
- **Methods:** `toggle()`, `take()`
- **Source:** [src/components/widgets/paper-safe.ts](../../src/components/widgets/paper-safe.ts)

## Minimal example

```html
<mo-paper-safe value="25"></mo-paper-safe>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePaperSafe } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePaperSafe(); // registers <mo-paper-safe>

/* then use it in your HTML:
<mo-paper-safe value="25"></mo-paper-safe>
*/
```
