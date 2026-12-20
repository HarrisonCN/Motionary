# `<mo-studio-rail>` — Studio Rail

> Element name `<mo-studio-rail>` (default since 17.3); the legacy name `<usa-studio-rail>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

An app sidebar beside a slim white rail. The section you pick turns into a white tab that reaches out into the rail and slides to your next pick on a spring; projects with counts, storage with a ring and the person signed in below. Folds down to icons; arrow keys move between sections.

- **Category:** ui · **since** 18.7
- **Import:** `import { defineStudioRail } from 'motionary/components/widgets'` then `defineStudioRail();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `name`, `role`, `items`, `value`, `projects`, `storage`, `user`, `user-role`, `collapsed`, `backdrop`
- **Events:** `usa:select`, `usa:collapse`, `usa:action`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/studio-rail.ts](../../src/components/widgets/studio-rail.ts)

## Minimal example

```html
<mo-studio-rail value="shoots"></mo-studio-rail>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineStudioRail } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineStudioRail(); // registers <mo-studio-rail>

/* then use it in your HTML:
<mo-studio-rail value="shoots"></mo-studio-rail>
*/
```
