# `<mo-radio-tuner>` — Radio tuner

> Element name `<mo-radio-tuner>` (default since 17.3); the legacy name `<usa-radio-tuner>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

An old radio's tuning dial: drag the needle along the glass and the hiss thins out near a station, the signal bars fill and its name lights up; let go close by and it eases onto it. A slider: arrows tune, Page Up / Down seek.

- **Category:** ui · **since** 17.26
- **Import:** `import { defineRadioTuner } from 'motionary/components/widgets'` then `defineRadioTuner();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `stations`, `min`, `max`, `step`, `value`, `unit`, `label`, `disabled`, `feel`, `haptics`
- **Events:** `usa:change`, `usa:tune`, `usa:input`
- **Slots:** —
- **Methods:** `seek()`
- **Source:** [src/components/widgets/radio-tuner.ts](../../src/components/widgets/radio-tuner.ts)

## Minimal example

```html
<mo-radio-tuner stations="88.1 爵士|93.6 新闻|97.4 古典|101.7 流行|105.2 交通" value="93.6" label="调台"></mo-radio-tuner>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineRadioTuner } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineRadioTuner(); // registers <mo-radio-tuner>

/* then use it in your HTML:
<mo-radio-tuner stations="88.1 爵士|93.6 新闻|97.4 古典|101.7 流行|105.2 交通" value="93.6" label="调台"></mo-radio-tuner>
*/
```
