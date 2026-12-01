# `<mo-peek-buddy>` — Peek buddy

> Element name `<mo-peek-buddy>` (default since 17.3); the legacy name `<usa-peek-buddy>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A card with a little buddy hiding behind one edge: point at the card and it rises over that edge to have a look, eyes on the pointer, then ducks back down when you leave.

- **Category:** ui · **since** 17.24
- **Import:** `import { definePeekBuddy } from 'motionary/components/widgets'` then `definePeekBuddy();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `edge`, `at`, `trigger`, `show`, `feel`, `haptics`
- **Events:** `usa:peek`
- **Slots:** —
- **Methods:** `show()`, `hide()`
- **Source:** [src/components/widgets/peek-buddy.ts](../../src/components/widgets/peek-buddy.ts)

## Minimal example

```html
<mo-peek-buddy edge="top" at="0.75"><p style="margin:0;padding:18px 20px">把指针移到这张卡片上</p></mo-peek-buddy>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePeekBuddy } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePeekBuddy(); // registers <mo-peek-buddy>

/* then use it in your HTML:
<mo-peek-buddy edge="top" at="0.75"><p style="margin:0;padding:18px 20px">把指针移到这张卡片上</p></mo-peek-buddy>
*/
```
