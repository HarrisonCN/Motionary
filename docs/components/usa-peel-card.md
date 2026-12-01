# `<mo-peel-card>` — Peel card

> Element name `<mo-peel-card>` (default since 17.3); the legacy name `<usa-peel-card>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A card like a sticker whose corner lifts when you point at it: drag the corner (or press it) and it peels back along a crease, the folded flap over the face and its back showing through.

- **Category:** ui · **since** 17.24
- **Import:** `import { definePeelCard } from 'motionary/components/widgets'` then `definePeelCard();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `corner`, `depth`, `peeled`, `label`, `feel`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** `toggle()`
- **Source:** [src/components/widgets/peel-card.ts](../../src/components/widgets/peel-card.ts)

## Minimal example

```html
<mo-peel-card label="翻开"><div style="padding:22px">正面：拖右下角</div><div style="padding:22px;display:grid;place-items:end">背面的小惊喜</div></mo-peel-card>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePeelCard } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePeelCard(); // registers <mo-peel-card>

/* then use it in your HTML:
<mo-peel-card label="翻开"><div style="padding:22px">正面：拖右下角</div><div style="padding:22px;display:grid;place-items:end">背面的小惊喜</div></mo-peel-card>
*/
```
