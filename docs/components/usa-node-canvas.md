# `<mo-node-canvas>` — Node canvas

> Element name `<mo-node-canvas>` (default since 17.3); the legacy name `<usa-node-canvas>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A node editor for pipelines: drag nodes by their title, drag from an output to an input to wire them. Loops and self-links are refused with a shake and a spoken reason. Pan, pinch and Ctrl + scroll; fully keyboard operable.

- **Category:** ui · **since** 17.27
- **Import:** `import { defineNodeCanvas } from 'motionary/components/widgets'` then `defineNodeCanvas();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `graph`, `grid`, `label`, `fit-label`, `input-label`, `output-label`, `wire-label`, `invalid-label`, `self-label`, `duplicate-label`, `loop-label`, `connected-label`, `removed-label`, `cancelled-label`, `connecting-label`, `pick-label`
- **Events:** `usa:change`, `usa:reject`, `usa:connect`, `usa:disconnect`, `usa:move`
- **Slots:** —
- **Methods:** `connect()`, `disconnect()`, `fit()`
- **Source:** [src/components/widgets/node-canvas.ts](../../src/components/widgets/node-canvas.ts)

## Minimal example

```html
<mo-node-canvas fit-label="适应画布" loop-label="这样连会形成环" self-label="节点不能连到自己" label="生成流程" graph='{"nodes":[{"id":"prompt","title":"提示词","x":16,"y":24,"outputs":["文本"]},{"id":"model","title":"生成模型","x":196,"y":16,"inputs":["文本","风格"],"outputs":["图像"]},{"id":"style","title":"风格参考","x":16,"y":132,"outputs":["风格"]},{"id":"upscale","title":"放大","x":376,"y":60,"inputs":["图像"],"outputs":["图像"]}],"edges":[{"from":"prompt","out":"文本","to":"model","in":"文本"},{"from":"model","out":"图像","to":"upscale","in":"图像"}]}'></mo-node-canvas>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineNodeCanvas } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineNodeCanvas(); // registers <mo-node-canvas>

/* then use it in your HTML:
<mo-node-canvas fit-label="适应画布" loop-label="这样连会形成环" self-label="节点不能连到自己" label="生成流程" graph='{"nodes":[{"id":"prompt","title":"提示词","x":16,"y":24,"outputs":["文本"]},{"id":"model","title":"生成模型","x":196,"y":16,"inputs":["文本","风格"],"outputs":["图像"]},{"id":"style","title":"风格参考","x":16,"y":132,"outputs":["风格"]},{"id":"upscale","title":"放大","x":376,"y":60,"inputs":["图像"],"outputs":["图像"]}],"edges":[{"from":"prompt","out":"文本","to":"model","in":"文本"},{"from":"model","out":"图像","to":"upscale","in":"图像"}]}'></mo-node-canvas>
*/
```
