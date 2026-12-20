# `<mo-sand-player>` — Sand Player

> Element name `<mo-sand-player>` (default since 17.3); the legacy name `<usa-sand-player>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass player floating over a raked sand garden with two dark stones. Time, play and skip, volume and what comes next; while it plays, a slow swell runs out through the rings round each stone. It plays no sound itself and reports what the listener does.

- **Category:** ui · **since** 18.7
- **Import:** `import { defineSandPlayer } from 'motionary/components/widgets'` then `defineSandPlayer();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `track`, `artist`, `duration`, `time`, `volume`, `queue`, `playing`
- **Events:** `usa:ended`, `usa:seek`, `usa:skip`, `usa:volume`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/sand-player.ts](../../src/components/widgets/sand-player.ts)

## Minimal example

```html
<mo-sand-player track="Slow Rake" artist="Stillwater"></mo-sand-player>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSandPlayer } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSandPlayer(); // registers <mo-sand-player>

/* then use it in your HTML:
<mo-sand-player track="Slow Rake" artist="Stillwater"></mo-sand-player>
*/
```
