# `<mo-firefly-jar>` — Firefly jar

> Element name `<mo-firefly-jar>` (default since 17.3); the legacy name `<usa-firefly-jar>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A jar of fireflies used as a counter: press the jar to catch one more, Let them go opens the lid and they fly off. Each firefly keeps its place and only glows, at its own point of the page breath, so the jar never flashes all at once.

- **Category:** ui · **since** 18.6
- **Import:** `import { defineFireflyJar } from 'motionary/components/widgets'` then `defineFireflyJar();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `max`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`, `usa:release`
- **Slots:** —
- **Methods:** `catchOne()`, `release()`
- **Source:** [src/components/widgets/firefly-jar.ts](../../src/components/widgets/firefly-jar.ts)

## Minimal example

```html
<mo-firefly-jar value="5" max="12"></mo-firefly-jar>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineFireflyJar } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineFireflyJar(); // registers <mo-firefly-jar>

/* then use it in your HTML:
<mo-firefly-jar value="5" max="12"></mo-firefly-jar>
*/
```
