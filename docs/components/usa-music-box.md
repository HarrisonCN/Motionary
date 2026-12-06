# `<mo-music-box>` — Music box

> Element name `<mo-music-box>` (default since 17.3); the legacy name `<usa-music-box>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A hand-cranked music box you can write tunes for: set pins on the drum, then turn the crank (drag it round or use the arrow keys) and every pin under the comb rings; Play turns it for you and loops. The tune is plain text.

- **Category:** ui · **since** 17.32
- **Import:** `import { defineMusicBox } from 'motionary/components/widgets'` then `defineMusicBox();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `notes`, `steps`, `pins`, `tempo`, `label`, `sound`, `disabled`, `haptics`
- **Events:** `usa:step`, `usa:play`, `usa:stop`, `usa:change`
- **Slots:** —
- **Methods:** `play()`, `stop()`, `turn()`, `toggle()`
- **Source:** [src/components/widgets/music-box.ts](../../src/components/widgets/music-box.ts)

## Minimal example

```html
<mo-music-box sound tempo="100"></mo-music-box>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineMusicBox } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineMusicBox(); // registers <mo-music-box>

/* then use it in your HTML:
<mo-music-box sound tempo="100"></mo-music-box>
*/
```
