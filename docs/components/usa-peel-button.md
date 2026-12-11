# `<mo-peel-button>` — Peel Button

> Element name `<mo-peel-button>` (default since 17.3); the legacy name `<usa-peel-button>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A button still in its protective film: drag the lifted corner or press it and the film curls off; then it works as a normal button and says Saved.

- **Category:** ui · **since** 18.0
- **Import:** `import { definePeelButton } from 'motionary/components/widgets'` then `definePeelButton();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `done-label`, `peeled`, `haptics`
- **Events:** `usa:peel`, `usa:press`
- **Slots:** —
- **Methods:** `reset()`
- **Source:** [src/components/widgets/peel-button.ts](../../src/components/widgets/peel-button.ts)

## Minimal example

```html
<mo-peel-button label="Save"></mo-peel-button>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePeelButton } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePeelButton(); // registers <mo-peel-button>

/* then use it in your HTML:
<mo-peel-button label="Save"></mo-peel-button>
*/
```
