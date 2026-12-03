# `<mo-liquid-lens>` — Liquid lens

> Element name `<mo-liquid-lens>` (default since 17.3); the legacy name `<usa-liquid-lens>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A drop of liquid glass that magnifies what it sits over: the middle enlarges, the rim bends the picture back and the colours split slightly at the edge. Drag it and it trails on a spring, stretching like a moving droplet. The content below stays usable.

- **Category:** ui · **since** 17.27
- **Import:** `import { defineLiquidLens } from 'motionary/components/widgets'` then `defineLiquidLens();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `zoom`, `size`, `follow`, `aberration`, `label`, `x`, `y`
- **Events:** `usa:move`
- **Slots:** —
- **Methods:** `moveTo()`
- **Source:** [src/components/widgets/liquid-lens.ts](../../src/components/widgets/liquid-lens.ts)

## Minimal example

```html
<mo-liquid-lens zoom="2" label="放大镜"><p style="font-size:14px;line-height:1.7;margin:0">液态玻璃会放大它下面的任何内容。把这滴玻璃拖到文字上看看：中间被放大，边缘把画面弯回来，颜色在边上轻轻分开。</p></mo-liquid-lens>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineLiquidLens } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineLiquidLens(); // registers <mo-liquid-lens>

/* then use it in your HTML:
<mo-liquid-lens zoom="2" label="放大镜"><p style="font-size:14px;line-height:1.7;margin:0">液态玻璃会放大它下面的任何内容。把这滴玻璃拖到文字上看看：中间被放大，边缘把画面弯回来，颜色在边上轻轻分开。</p></mo-liquid-lens>
*/
```
