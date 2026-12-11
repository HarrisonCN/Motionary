# `<mo-bookshelf>` — Bookshelf

> Element name `<mo-bookshelf>` (default since 17.3); the legacy name `<usa-bookshelf>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A shelf of books, one for each child. Every spine takes its height, thickness and colour from its title; tap one and it slides up and tips out while its neighbours lean into the gap, and its content opens below the shelf.

- **Category:** ui · **since** 17.31
- **Import:** `import { defineBookshelf } from 'motionary/components/widgets'` then `defineBookshelf();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `open`, `label`, `haptics`
- **Events:** `usa:close`, `usa:open`
- **Slots:** —
- **Methods:** `show()`, `close()`
- **Source:** [src/components/widgets/bookshelf.ts](../../src/components/widgets/bookshelf.ts)

## Minimal example

```html
<mo-bookshelf label="书架"><div title="设计笔记">关于留白、对齐和节奏的笔记。</div><div title="旅行手册">京都七日的路线。</div><div title="菜谱">番茄牛腩的做法。</div></mo-bookshelf>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineBookshelf } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineBookshelf(); // registers <mo-bookshelf>

/* then use it in your HTML:
<mo-bookshelf label="书架"><div title="设计笔记">关于留白、对齐和节奏的笔记。</div><div title="旅行手册">京都七日的路线。</div><div title="菜谱">番茄牛腩的做法。</div></mo-bookshelf>
*/
```
