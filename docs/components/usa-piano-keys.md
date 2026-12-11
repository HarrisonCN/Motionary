# `<mo-piano-keys>` — Piano keys

> Element name `<mo-piano-keys>` (default since 17.3); the legacy name `<usa-piano-keys>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A small piano keyboard. Press a key and it goes down (with a soft tone when `sound` is set); slide a finger across the keys to play them in turn. On a computer the row A W S E D F T G… plays it like a piano, and several keys can be held at once.

- **Category:** ui · **since** 17.31
- **Import:** `import { definePianoKeys } from 'motionary/components/widgets'` then `definePianoKeys();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `from`, `keys`, `sound`, `label`, `disabled`, `haptics`
- **Events:** `usa:note`, `usa:release`
- **Slots:** —
- **Methods:** `play()`
- **Source:** [src/components/widgets/piano-keys.ts](../../src/components/widgets/piano-keys.ts)

## Minimal example

```html
<mo-piano-keys from="C4" keys="13" sound label="钢琴"></mo-piano-keys>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePianoKeys } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePianoKeys(); // registers <mo-piano-keys>

/* then use it in your HTML:
<mo-piano-keys from="C4" keys="13" sound label="钢琴"></mo-piano-keys>
*/
```
