# `<mo-tide-progress>` — Tide progress

> Element name `<mo-tide-progress>` (default since 17.3); the legacy name `<usa-tide-progress>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A progress flask filled with water: the level rises on a spring, the surface rolls in two waves and a quick jump makes it slosh. A real progressbar; a bar shape too.

- **Category:** ui · **since** 17.22
- **Import:** `import { defineTideProgress } from 'motionary/components/widgets'` then `defineTideProgress();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `max`, `shape`, `label`, `hide-value`
- **Events:** `usa:complete`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/tide-progress.ts](../../src/components/widgets/tide-progress.ts)

## Minimal example

```html
<mo-tide-progress value="62" label="Upload"></mo-tide-progress>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTideProgress } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTideProgress(); // registers <mo-tide-progress>

/* then use it in your HTML:
<mo-tide-progress value="62" label="Upload"></mo-tide-progress>
*/
```
