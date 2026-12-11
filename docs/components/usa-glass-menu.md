# `<mo-glass-menu>` — Glass menu

> Element name `<mo-glass-menu>` (default since 17.3); the legacy name `<usa-glass-menu>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass menu from a button, built from plain markup: items with icons and shortcuts, check items, radio groups, headings, dividers and submenus that pour out to the side. Full keyboard support.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassMenu } from 'motionary/components/widgets'` then `defineGlassMenu();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `icon`, `icon-only`, `side`, `align`, `offset`, `trigger`, `tempo`
- **Events:** `usa:select`, `usa:open`, `usa:close`
- **Slots:** —
- **Methods:** `openFrom()`, `close()`
- **Source:** [src/components/widgets/glass-menu.ts](../../src/components/widgets/glass-menu.ts)

## Minimal example

```html
<mo-glass-menu label="More" icon-only><button value="flag" data-icon="flag">Flag</button><details><summary data-icon="folder">Move to</summary><button value="inbox">Inbox</button><button value="archive">Archive</button></details><hr><button value="delete" data-icon="trash" data-destructive>Delete</button></mo-glass-menu>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassMenu } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassMenu(); // registers <mo-glass-menu>

/* then use it in your HTML:
<mo-glass-menu label="More" icon-only><button value="flag" data-icon="flag">Flag</button><details><summary data-icon="folder">Move to</summary><button value="inbox">Inbox</button><button value="archive">Archive</button></details><hr><button value="delete" data-icon="trash" data-destructive>Delete</button></mo-glass-menu>
*/
```
