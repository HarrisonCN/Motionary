# `<mo-product-stage>` — Product stage

> Element name `<mo-product-stage>` (default since 17.3); the legacy name `<usa-product-stage>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A product viewer with real materials: drag to turn the object (a fling keeps it spinning), pinch to zoom, and swap between brushed metal, anodized, ceramic, silicone, pearl and glass with every property blended. WebGL with the spatial-instruments runtime, CSS otherwise.

- **Category:** ui · **since** 17.27
- **Import:** `import { defineProductStage } from 'motionary/components/widgets'` then `defineProductStage();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `model`, `material`, `materials`, `spin`, `label`, `material-label`, `viewer-label`, `hint-label`
- **Events:** `usa:rotate`, `usa:zoom`, `usa:material`, `usa:runtime-missing`
- **Slots:** —
- **Methods:** `turnTo()`, `zoomTo()`, `reset()`
- **Source:** [src/components/widgets/product-stage.ts](../../src/components/widgets/product-stage.ts)

## Minimal example

```html
<mo-product-stage model="vessel" material="ceramic" materials="brushed:拉丝铝,anodized:阳极氧化蓝,ceramic:釉面陶瓷,silicone:软硅胶,pearl:珍珠,glass:透明玻璃" material-label="材质" viewer-label="3D 预览" hint-label="{material}，转到 {deg} 度，缩放 {zoom} 倍。方向键转动和俯仰，加减号缩放，0 复原。" label="花瓶"></mo-product-stage>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineProductStage } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineProductStage(); // registers <mo-product-stage>

/* then use it in your HTML:
<mo-product-stage model="vessel" material="ceramic" materials="brushed:拉丝铝,anodized:阳极氧化蓝,ceramic:釉面陶瓷,silicone:软硅胶,pearl:珍珠,glass:透明玻璃" material-label="材质" viewer-label="3D 预览" hint-label="{material}，转到 {deg} 度，缩放 {zoom} 倍。方向键转动和俯仰，加减号缩放，0 复原。" label="花瓶"></mo-product-stage>
*/
```
