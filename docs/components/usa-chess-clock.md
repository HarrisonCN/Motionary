# `<mo-chess-clock>` — Chess clock

> Element name `<mo-chess-clock>` (default since 17.3); the legacy name `<usa-chess-clock>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A two-sided game clock. Press your plunger when your move is done: your time stops, gains the increment, and the other side starts. A side that runs out shows its flag. Under ten seconds it shows tenths; it keeps time off screen too.

- **Category:** ui · **since** 17.31
- **Import:** `import { defineChessClock } from 'motionary/components/widgets'` then `defineChessClock();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `time`, `left-label`, `right-label`, `pause-label`, `reset-label`, `label`, `disabled`, `haptics`
- **Events:** `usa:flag`, `usa:switch`, `usa:pause`, `usa:reset`
- **Slots:** —
- **Methods:** `press()`, `pause()`, `reset()`
- **Source:** [src/components/widgets/chess-clock.ts](../../src/components/widgets/chess-clock.ts)

## Minimal example

```html
<mo-chess-clock time="3+2" left-label="白方" right-label="黑方" pause-label="暂停" reset-label="重置"></mo-chess-clock>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineChessClock } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineChessClock(); // registers <mo-chess-clock>

/* then use it in your HTML:
<mo-chess-clock time="3+2" left-label="白方" right-label="黑方" pause-label="暂停" reset-label="重置"></mo-chess-clock>
*/
```
