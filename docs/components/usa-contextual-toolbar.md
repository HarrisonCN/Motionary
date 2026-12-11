# `<mo-contextual-toolbar>` — Contextual toolbar

> Element name `<mo-contextual-toolbar>` (default since 17.3); the legacy name `<usa-contextual-toolbar>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A small toolbar that appears over selected text, with actions like Copy, Quote and Ask. It follows the selection, flips below when there is no room above, and keeps the selection when pressed. Alt + F10 moves into it, Escape closes it.

- **Category:** ui · **since** 17.27
- **Import:** `import { defineContextualToolbar } from 'motionary/components/widgets'` then `defineContextualToolbar();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `actions`, `label`, `copied-label`, `failed-label`
- **Events:** `usa:open`, `usa:close`, `usa:action`
- **Slots:** —
- **Methods:** `close()`
- **Source:** [src/components/widgets/contextual-toolbar.ts](../../src/components/widgets/contextual-toolbar.ts)

## Minimal example

```html
<mo-contextual-toolbar copied-label="已复制" failed-label="复制失败" actions="copy:复制,quote:引用,ask:问 AI" label="文字操作"><p>选中这段文字中的任意几个字，工具栏就会出现在选区上方。</p></mo-contextual-toolbar>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineContextualToolbar } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineContextualToolbar(); // registers <mo-contextual-toolbar>

/* then use it in your HTML:
<mo-contextual-toolbar copied-label="已复制" failed-label="复制失败" actions="copy:复制,quote:引用,ask:问 AI" label="文字操作"><p>选中这段文字中的任意几个字，工具栏就会出现在选区上方。</p></mo-contextual-toolbar>
*/
```
