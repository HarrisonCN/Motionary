# `<mo-moon-phase>` — Moon phase

> Element name `<mo-moon-phase>` (default since 17.3); the legacy name `<usa-moon-phase>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

The moon tonight or on any night: it works out the moon's age from the lunar month, draws the lit part, and gives the phase, how much is lit and the next full and new moons. Drag across it or use the arrow keys to move through the days.

- **Category:** ui · **since** 17.34
- **Import:** `import { defineMoonPhase } from 'motionary/components/widgets'` then `defineMoonPhase();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `date`, `locale`, `breath`, `label`, `disabled`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/moon-phase.ts](../../src/components/widgets/moon-phase.ts)

## Minimal example

```html
<mo-moon-phase></mo-moon-phase>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineMoonPhase } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineMoonPhase(); // registers <mo-moon-phase>

/* then use it in your HTML:
<mo-moon-phase></mo-moon-phase>
*/
```
