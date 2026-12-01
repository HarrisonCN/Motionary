# `<mo-leaf-tabs>` — Leaf tabs

> Element name `<mo-leaf-tabs>` (default since 17.3); the legacy name `<usa-leaf-tabs>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Tabs whose panels turn like book pages: a later tab folds the current page away to the left before the next swings down, an earlier one turns back.

- **Category:** ui · **since** 17.22
- **Import:** `import { defineLeafTabs } from 'motionary/components/widgets'` then `defineLeafTabs();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `index`, `label`, `duration`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/leaf-tabs.ts](../../src/components/widgets/leaf-tabs.ts)

## Minimal example

```html
<mo-leaf-tabs label="Chapters"><div data-tab="One"><p>The first page.</p></div><div data-tab="Two"><p>Turned like a leaf.</p></div><div data-tab="Three"><p>And back again.</p></div></mo-leaf-tabs>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineLeafTabs } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineLeafTabs(); // registers <mo-leaf-tabs>

/* then use it in your HTML:
<mo-leaf-tabs label="Chapters"><div data-tab="One"><p>The first page.</p></div><div data-tab="Two"><p>Turned like a leaf.</p></div><div data-tab="Three"><p>And back again.</p></div></mo-leaf-tabs>
*/
```
