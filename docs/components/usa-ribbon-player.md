# `<mo-ribbon-player>` — Ribbon Player

> Element name `<mo-ribbon-player>` (default since 17.3); the legacy name `<usa-ribbon-player>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A frosted music player over a slow ribbon of colour: title, artist, a scrubber, play and skip. It plays no sound; it reports what the listener does.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineRibbonPlayer } from 'motionary/components/widgets'` then `defineRibbonPlayer();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `track`, `artist`, `duration`, `time`, `playing`
- **Events:** `usa:ended`, `usa:seek`, `usa:skip`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/ribbon-player.ts](../../src/components/widgets/ribbon-player.ts)

## Minimal example

```html
<mo-ribbon-player track="Glass Hours" artist="Lumen"></mo-ribbon-player>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineRibbonPlayer } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineRibbonPlayer(); // registers <mo-ribbon-player>

/* then use it in your HTML:
<mo-ribbon-player track="Glass Hours" artist="Lumen"></mo-ribbon-player>
*/
```
