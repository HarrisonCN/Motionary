# `<mo-scoreboard>` — Scoreboard

> Element name `<mo-scoreboard>` (default since 17.3); the legacy name `<usa-scoreboard>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A two-team scoreboard with flip-card digits: a button for each point value (+1 +2 +3 for basketball) and a minus to take one back, a period counter, and the leading side marked. Each score is read out when it changes.

- **Category:** ui · **since** 17.32
- **Import:** `import { defineScoreboard } from 'motionary/components/widgets'` then `defineScoreboard();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `home-label`, `away-label`, `home-score`, `away-score`, `points`, `period`, `periods`, `width`, `label`, `disabled`, `haptics`
- **Events:** `usa:score`, `usa:period`
- **Slots:** —
- **Methods:** `add()`, `setScore()`, `nextPeriod()`, `reset()`
- **Source:** [src/components/widgets/scoreboard.ts](../../src/components/widgets/scoreboard.ts)

## Minimal example

```html
<mo-scoreboard home-label="主队" away-label="客队" points="1 2 3"></mo-scoreboard>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineScoreboard } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineScoreboard(); // registers <mo-scoreboard>

/* then use it in your HTML:
<mo-scoreboard home-label="主队" away-label="客队" points="1 2 3"></mo-scoreboard>
*/
```
