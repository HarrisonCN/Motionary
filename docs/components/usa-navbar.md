# `<mo-navbar>` — Auto-hide navbar

> Element name `<mo-navbar>` (default since 17.3); the legacy name `<usa-navbar>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Hides while you scroll down, slides back on the first scroll up; shrink makes it compact once scrolled. This page’s demo scrolls an inner box.

- **Category:** ui · **since** 2.6 · **changed in** 6.6, 12.0, 13.1, 18.2
- **Import:** `import { defineNavbar } from 'motionary/components/ui'` then `defineNavbar();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/components.umd.js"></script>`
- **Attributes:** `target`, `threshold`
- **Events:** `usa:hide`, `usa:show`
- **Slots:** —
- **Methods:** `show()`
- **Source:** [src/components/ui/navbar.ts](../../src/components/ui/navbar.ts)

## Minimal example

```html
<usa-navbar shrink>
  <header>…</header>
</usa-navbar>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineNavbar } from 'motionary/components/ui';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineNavbar(); // registers <mo-navbar>

/* then use it in your HTML:
<mo-navbar shrink>
  <header>…</header>
</mo-navbar>
*/
```
