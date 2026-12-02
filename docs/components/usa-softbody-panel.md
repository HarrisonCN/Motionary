# `<mo-softbody-panel>` — Soft-body panel

> Element name `<mo-softbody-panel>` (default since 17.3); the legacy name `<usa-softbody-panel>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A panel with a jelly body: its outline is a ring of point masses on springs. Pull near the edge and it stretches after your finger, harder the further it goes; let go and it wobbles back. The content stays ordinary and clickable.

- **Category:** ui · **since** 17.27
- **Import:** `import { defineSoftbodyPanel } from 'motionary/components/widgets'` then `defineSoftbodyPanel();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `stretch`, `grip`, `radius`, `stiffness`, `damping`, `label`
- **Events:** `usa:rest`, `usa:stretch`, `usa:release`
- **Slots:** —
- **Methods:** `poke()`, `wobble()`
- **Source:** [src/components/widgets/softbody-panel.ts](../../src/components/widgets/softbody-panel.ts)

## Minimal example

```html
<mo-softbody-panel label="果冻卡片"><h3>拉一拉边缘</h3><p>松手后它会弹回来。</p></mo-softbody-panel>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSoftbodyPanel } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSoftbodyPanel(); // registers <mo-softbody-panel>

/* then use it in your HTML:
<mo-softbody-panel label="果冻卡片"><h3>拉一拉边缘</h3><p>松手后它会弹回来。</p></mo-softbody-panel>
*/
```
