# `<mo-glass-date-reel>` — Glass date reel

> Element name `<mo-glass-date-reel>` (default since 17.3); the legacy name `<usa-glass-date-reel>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass date reel: drums of months, days, years, hours and minutes you spin like a watch crown, under a glass lens that magnifies the choice. Flick to spin, pull past an end to stretch, or use the quick picks.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassDateReel } from 'motionary/components/widgets'` then `defineGlassDateReel();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `mode`, `min`, `max`, `minute-step`, `hour-cycle`, `locale`, `quick`, `name`, `intro`, `disabled`, `readonly`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/glass-date-reel.ts](../../src/components/widgets/glass-date-reel.ts)

## Minimal example

```html
<mo-glass-date-reel label="Send at" value="2026-12-10T09:30"></mo-glass-date-reel>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassDateReel } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassDateReel(); // registers <mo-glass-date-reel>

/* then use it in your HTML:
<mo-glass-date-reel label="Send at" value="2026-12-10T09:30"></mo-glass-date-reel>
*/
```
