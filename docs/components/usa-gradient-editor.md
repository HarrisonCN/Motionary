# `<mo-gradient-editor>` — Gradient editor

> Element name `<mo-gradient-editor>` (default since 17.3); the legacy name `<usa-gradient-editor>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A gradient fill panel. Drag stops, click the track to add one (its colour is mixed in OKLab, so it never goes muddy), pull a stop down to tear it off against a rubber band. Linear, radial or conic, an angle dial, and the CSS to copy.

- **Category:** ui · **since** 17.28
- **Import:** `import { defineGradientEditor } from 'motionary/components/widgets'` then `defineGradientEditor();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `stops`, `kind`, `angle`, `min-stops`, `max-stops`, `label`, `kinds`, `stop-label`, `color-label`, `position-label`, `angle-label`, `add-label`, `remove-label`, `copy-label`, `copied-label`, `removed-label`, `added-label`
- **Events:** `usa:change`, `usa:input`
- **Slots:** —
- **Methods:** `setStops()`, `addStop()`, `removeStop()`
- **Source:** [src/components/widgets/gradient-editor.ts](../../src/components/widgets/gradient-editor.ts)

## Minimal example

```html
<mo-gradient-editor stops="#ff5f6d 0, #ffc371 60, #2ec4b6 100" kind="linear" angle="120" kinds="linear:线性,radial:径向,conic:锥形" add-label="添加" remove-label="删除" copy-label="复制 CSS" copied-label="已复制" label="渐变"></mo-gradient-editor>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGradientEditor } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGradientEditor(); // registers <mo-gradient-editor>

/* then use it in your HTML:
<mo-gradient-editor stops="#ff5f6d 0, #ffc371 60, #2ec4b6 100" kind="linear" angle="120" kinds="linear:线性,radial:径向,conic:锥形" add-label="添加" remove-label="删除" copy-label="复制 CSS" copied-label="已复制" label="渐变"></mo-gradient-editor>
*/
```
