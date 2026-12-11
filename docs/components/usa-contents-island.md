# `<mo-contents-island>` — Contents island

> Element name `<mo-contents-island>` (default since 17.3); the legacy name `<usa-contents-island>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A floating island over long content with the section you are reading, a ring that fills as you read and the percentage. Tap it and it grows on a spring into the table of contents.

- **Category:** ui · **since** 17.21
- **Import:** `import { defineContentsIsland } from 'motionary/components/widgets'` then `defineContentsIsland();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `for`, `selector`, `label`, `expanded`, `fixed`, `placement`, `offset`, `feel`, `haptics`
- **Events:** `usa:section`, `usa:toggle`
- **Slots:** —
- **Methods:** `toggle()`, `refresh()`
- **Source:** [src/components/widgets/contents-island.ts](../../src/components/widgets/contents-island.ts)

## Minimal example

```html
<div id="island-demo" style="height:260px; overflow:auto; padding:0 16px; border-radius:16px; background:#f6f5f1"><mo-contents-island for="#island-demo" label="Contents"></mo-contents-island><h2 style="padding-top:64px">Getting started</h2><p style="height:220px">Scroll this box.</p><h2>Configuration</h2><p style="height:220px">The island shows the section.</p><h2>Deploying</h2><p style="height:220px">Tap it for the contents.</p></div>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineContentsIsland } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineContentsIsland(); // registers <mo-contents-island>

/* then use it in your HTML:
<div id="island-demo" style="height:260px; overflow:auto; padding:0 16px; border-radius:16px; background:#f6f5f1"><mo-contents-island for="#island-demo" label="Contents"></mo-contents-island><h2 style="padding-top:64px">Getting started</h2><p style="height:220px">Scroll this box.</p><h2>Configuration</h2><p style="height:220px">The island shows the section.</p><h2>Deploying</h2><p style="height:220px">Tap it for the contents.</p></div>
*/
```
