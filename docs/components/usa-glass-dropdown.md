# `<mo-glass-dropdown>` — Glass dropdown

> Element name `<mo-glass-dropdown>` (default since 17.3); the legacy name `<usa-glass-dropdown>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass dropdown menu where the button itself becomes the menu: the glass grows out of the button's own shape, over it or from the edge facing the list. Rows support icons, shortcuts, checks, radios, dividers and submenus.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassDropdown } from 'motionary/components/widgets'` then `defineGlassDropdown();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `icon`, `chevron`, `over`, `from`, `align`, `offset`, `tempo`
- **Events:** `usa:select`, `usa:open`, `usa:close`
- **Slots:** —
- **Methods:** `close()`
- **Source:** [src/components/widgets/glass-dropdown.ts](../../src/components/widgets/glass-dropdown.ts)

## Minimal example

```html
<mo-glass-dropdown label="Options"><button value="edit" data-icon="edit" data-shortcut="Mod+E">Edit</button><button value="share" data-icon="share">Share</button><hr><button value="delete" data-icon="trash" data-destructive>Delete</button></mo-glass-dropdown>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassDropdown } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassDropdown(); // registers <mo-glass-dropdown>

/* then use it in your HTML:
<mo-glass-dropdown label="Options"><button value="edit" data-icon="edit" data-shortcut="Mod+E">Edit</button><button value="share" data-icon="share">Share</button><hr><button value="delete" data-icon="trash" data-destructive>Delete</button></mo-glass-dropdown>
*/
```
