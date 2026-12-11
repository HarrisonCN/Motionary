# `<mo-tone-curve>` — Tone curve

> Element name `<mo-tone-curve>` (default since 17.3); the legacy name `<usa-tone-curve>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A photo editor's tone curve: drag points to bend it, click to add, drag a point away to remove it. A monotone spline per channel, applied as a real SVG lookup-table filter to the picture inside. Presets morph from the current curve on a spring.

- **Category:** ui · **since** 17.28
- **Import:** `import { defineToneCurve } from 'motionary/components/widgets'` then `defineToneCurve();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `points`, `points-r`, `points-g`, `points-b`, `channel`, `for`, `histogram`, `max-points`, `label`, `channels`, `presets`, `point-label`, `added-label`, `removed-label`, `preset-label`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** `setPoints()`, `preset()`, `reset()`
- **Source:** [src/components/widgets/tone-curve.ts](../../src/components/widgets/tone-curve.ts)

## Minimal example

```html
<mo-tone-curve points="0,0 0.25,0.18 0.75,0.86 1,1" presets="linear:线性,contrast:对比,fade:褪色,invert:反相" channels="rgb:全部,r:红,g:绿,b:蓝" label="曲线"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%20100%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%231d2b53%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23f4a259%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22160%22%20height%3D%22100%22%20fill%3D%22url(%23s)%22%2F%3E%3Ccircle%20cx%3D%2240%22%20cy%3D%2252%22%20r%3D%2211%22%20fill%3D%22%23ffd166%22%2F%3E%3Cpath%20d%3D%22M0%2070%20Q40%2048%2080%2066%20T160%2060%20V100%20H0Z%22%20fill%3D%22%235c6784%22%2F%3E%3Cpath%20d%3D%22M0%2084%20Q50%2066%20100%2082%20T160%2078%20V100%20H0Z%22%20fill%3D%22%232b2d42%22%2F%3E%3C%2Fsvg%3E" alt="港口清晨" width="320" height="200"></mo-tone-curve>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineToneCurve } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineToneCurve(); // registers <mo-tone-curve>

/* then use it in your HTML:
<mo-tone-curve points="0,0 0.25,0.18 0.75,0.86 1,1" presets="linear:线性,contrast:对比,fade:褪色,invert:反相" channels="rgb:全部,r:红,g:绿,b:蓝" label="曲线"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%20100%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%231d2b53%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23f4a259%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22160%22%20height%3D%22100%22%20fill%3D%22url(%23s)%22%2F%3E%3Ccircle%20cx%3D%2240%22%20cy%3D%2252%22%20r%3D%2211%22%20fill%3D%22%23ffd166%22%2F%3E%3Cpath%20d%3D%22M0%2070%20Q40%2048%2080%2066%20T160%2060%20V100%20H0Z%22%20fill%3D%22%235c6784%22%2F%3E%3Cpath%20d%3D%22M0%2084%20Q50%2066%20100%2082%20T160%2078%20V100%20H0Z%22%20fill%3D%22%232b2d42%22%2F%3E%3C%2Fsvg%3E" alt="港口清晨" width="320" height="200"></mo-tone-curve>
*/
```
