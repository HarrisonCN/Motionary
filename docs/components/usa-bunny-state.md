# `<mo-bunny-state>` — Bunny State

> Element name `<mo-bunny-state>` (default since 17.3); the legacy name `<usa-bunny-state>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A grey line-art bunny for the in-between states: it hops while loading, droops under a rain cloud when something failed, looks around when empty and jumps when done.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineBunnyState } from 'motionary/components/widgets'` then `defineBunnyState();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `state`, `label`, `size`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/bunny-state.ts](../../src/components/widgets/bunny-state.ts)

## Minimal example

```html
<mo-bunny-state state="loading"></mo-bunny-state>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineBunnyState } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineBunnyState(); // registers <mo-bunny-state>

/* then use it in your HTML:
<mo-bunny-state state="loading"></mo-bunny-state>
*/
```
