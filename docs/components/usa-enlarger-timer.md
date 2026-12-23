# `<mo-enlarger-timer>` — Enlarger timer

> Element name `<mo-enlarger-timer>` (default since 17.3); the legacy name `<usa-enlarger-timer>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

An enlarger timer that counts in f-stops: the arrow keys set the time a third of a stop at a time from a base (Page Up and Down a whole stop), Expose counts down to zero with the lamp on, Stop cuts it short. Its display breathes in light with the page.

- **Category:** ui · **since** 18.9
- **Import:** `import { defineEnlargerTimer } from 'motionary/components/widgets'` then `defineEnlargerTimer();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`, `usa:done`, `usa:start`, `usa:cancel`
- **Slots:** —
- **Methods:** `expose()`, `stop()`
- **Source:** [src/components/widgets/enlarger-timer.ts](../../src/components/widgets/enlarger-timer.ts)

## Minimal example

```html
<mo-enlarger-timer value="12"></mo-enlarger-timer>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineEnlargerTimer } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineEnlargerTimer(); // registers <mo-enlarger-timer>

/* then use it in your HTML:
<mo-enlarger-timer value="12"></mo-enlarger-timer>
*/
```
