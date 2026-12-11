# `<mo-celebrate>` — Celebrate

> Element name `<mo-celebrate>` (default since 17.3); the legacy name `<usa-celebrate>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A Celebrate button with an intensity row: each step you fill turns a grey dot into a piece of confetti with a little pop, and the word at the right names the level, Subtle to Maximum. Celebrate throws confetti up from the button, a few pieces at the low end and a storm further up; the top steps also rain it over the whole screen. The newest piece breathes slowly. Drag, tap or use the arrow keys.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineCelebrate } from 'motionary/components/widgets'` then `defineCelebrate();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `steps`, `label`, `button-label`, `levels`, `colors`, `disabled`, `haptics`
- **Events:** `usa:input`, `usa:change`, `usa:celebrate`
- **Slots:** —
- **Methods:** `celebrate()`
- **Source:** [src/components/widgets/celebrate.ts](../../src/components/widgets/celebrate.ts)

## Minimal example

```html
<mo-celebrate value="4" levels="轻轻|开心|派对|狂欢|拉满" label="强度" button-label="庆祝"></mo-celebrate>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineCelebrate } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineCelebrate(); // registers <mo-celebrate>

/* then use it in your HTML:
<mo-celebrate value="4" levels="轻轻|开心|派对|狂欢|拉满" label="强度" button-label="庆祝"></mo-celebrate>
*/
```
