# `<mo-film-advance>` — Film advance

> Element name `<mo-film-advance>` (default since 17.3); the legacy name `<usa-film-advance>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A camera's film advance lever and frame counter: each press swings the lever out and back on a spring and winds on one frame, S before the first and E at the end of the roll, when the lever stops. Rewind starts again.

- **Category:** ui · **since** 18.9
- **Import:** `import { defineFilmAdvance } from 'motionary/components/widgets'` then `defineFilmAdvance();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `frames`, `label`, `disabled`, `haptics`
- **Events:** `usa:end`, `usa:advance`, `usa:rewind`
- **Slots:** —
- **Methods:** `advance()`, `rewind()`
- **Source:** [src/components/widgets/film-advance.ts](../../src/components/widgets/film-advance.ts)

## Minimal example

```html
<mo-film-advance value="8" frames="36"></mo-film-advance>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineFilmAdvance } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineFilmAdvance(); // registers <mo-film-advance>

/* then use it in your HTML:
<mo-film-advance value="8" frames="36"></mo-film-advance>
*/
```
