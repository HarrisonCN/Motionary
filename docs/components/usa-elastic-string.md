# `<mo-elastic-string>` — Elastic string

> Element name `<mo-elastic-string>` (default since 17.3); the legacy name `<usa-elastic-string>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A string between two pins: pull it and it bends to the point you hold, resisting more the further you pull; let go and it swings through its line, dying away like a plucked string.

- **Category:** ui · **since** 17.23
- **Import:** `import { defineElasticString } from 'motionary/components/widgets'` then `defineElasticString();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `tension`, `max`, `disabled`, `haptics`
- **Events:** `usa:pluck`
- **Slots:** —
- **Methods:** `pluck()`
- **Source:** [src/components/widgets/elastic-string.ts](../../src/components/widgets/elastic-string.ts)

## Minimal example

```html
<mo-elastic-string label="Pluck me"></mo-elastic-string>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineElasticString } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineElasticString(); // registers <mo-elastic-string>

/* then use it in your HTML:
<mo-elastic-string label="Pluck me"></mo-elastic-string>
*/
```
