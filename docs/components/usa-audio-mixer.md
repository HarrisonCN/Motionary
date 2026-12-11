# `<mo-audio-mixer>` — Audio mixer

> Element name `<mo-audio-mixer>` (default since 17.3); the legacy name `<usa-audio-mixer>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A mixing desk: meters with a quick rise, a slow fall and a held peak, pan knobs, faders scaled like hardware with fine control on slow drags, mute and solo. Recall a scene and every fader moves together like motorised faders, settling without overshoot.

- **Category:** ui · **since** 17.28
- **Import:** `import { defineAudioMixer } from 'motionary/components/widgets'` then `defineAudioMixer();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `channels`, `master`, `for`, `demo`, `label`, `master-label`, `mute-label`, `solo-label`, `fader-label`, `pan-label`, `demo-label`, `mute-name`, `solo-name`, `pan-words`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** `recall()`, `setLevels()`
- **Source:** [src/components/widgets/audio-mixer.ts](../../src/components/widgets/audio-mixer.ts)

## Minimal example

```html
<mo-audio-mixer demo channels='[{"name":"人声"},{"name":"吉他"},{"name":"贝斯"},{"name":"鼓"}]' master-label="总输出" demo-label="演示信号" label="调音台"></mo-audio-mixer>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineAudioMixer } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineAudioMixer(); // registers <mo-audio-mixer>

/* then use it in your HTML:
<mo-audio-mixer demo channels='[{"name":"人声"},{"name":"吉他"},{"name":"贝斯"},{"name":"鼓"}]' master-label="总输出" demo-label="演示信号" label="调音台"></mo-audio-mixer>
*/
```
