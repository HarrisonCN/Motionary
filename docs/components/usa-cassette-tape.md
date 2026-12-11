# `<mo-cassette-tape>` — Cassette tape

> Element name `<mo-cassette-tape>` (default since 17.3); the legacy name `<usa-cassette-tape>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A cassette whose reels trade tape as it plays: the full reel turns slowly, the bare one fast, and they swap sizes over the run. Play, pause and rewind; with `for` it drives an audio element and follows its time.

- **Category:** ui · **since** 17.26
- **Import:** `import { defineCassetteTape } from 'motionary/components/widgets'` then `defineCassetteTape();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `duration`, `for`, `text`, `side`, `label`, `play-label`, `rewind-label`, `disabled`, `haptics`
- **Events:** `usa:end`, `usa:play`, `usa:pause`, `usa:rewind`
- **Slots:** —
- **Methods:** `play()`, `pause()`, `rewind()`
- **Source:** [src/components/widgets/cassette-tape.ts](../../src/components/widgets/cassette-tape.ts)

## Minimal example

```html
<mo-cassette-tape duration="90" text="周末混音" play-label="播放" rewind-label="倒带"></mo-cassette-tape>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineCassetteTape } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineCassetteTape(); // registers <mo-cassette-tape>

/* then use it in your HTML:
<mo-cassette-tape duration="90" text="周末混音" play-label="播放" rewind-label="倒带"></mo-cassette-tape>
*/
```
