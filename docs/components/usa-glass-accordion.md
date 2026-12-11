# `<mo-glass-accordion>` — Glass accordion

> Element name `<mo-glass-accordion>` (default since 17.3); the legacy name `<usa-glass-accordion>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass accordion from plain `<details>`: one glass card with rows, separate glass tiles, or a row of pills that grow into a card. Opening springs a little past its height and settles.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassAccordion } from 'motionary/components/widgets'` then `defineGlassAccordion();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `variant`, `multiple`, `collapsible`, `bounce`, `tempo`, `label`, `controls`, `backdrop`
- **Events:** `usa:toggle`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/glass-accordion.ts](../../src/components/widgets/glass-accordion.ts)

## Minimal example

```html
<mo-glass-accordion><details open><summary>What is it?</summary><p>A pane of glass for each answer.</p></details><details><summary>Does it work offline?</summary><p>Yes.</p></details></mo-glass-accordion>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassAccordion } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassAccordion(); // registers <mo-glass-accordion>

/* then use it in your HTML:
<mo-glass-accordion><details open><summary>What is it?</summary><p>A pane of glass for each answer.</p></details><details><summary>Does it work offline?</summary><p>Yes.</p></details></mo-glass-accordion>
*/
```
