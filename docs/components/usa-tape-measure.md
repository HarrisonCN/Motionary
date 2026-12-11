# `<mo-tape-measure>` — Tape measure

> Element name `<mo-tape-measure>` (default since 17.3); the legacy name `<usa-tape-measure>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A pocket tape measure: pull the hook and the blade slides out, the reading in the case following it; let go and it winds back in and the case jolts as the hook hits it, unless you put the lock on. The hook is a slider.

- **Category:** ui · **since** 17.26
- **Import:** `import { defineTapeMeasure } from 'motionary/components/widgets'` then `defineTapeMeasure();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `max`, `step`, `scale`, `unit`, `value`, `label`, `lock-label`, `disabled`, `haptics`
- **Events:** `usa:retract`, `usa:change`, `usa:lock`, `usa:input`
- **Slots:** —
- **Methods:** `lock()`, `retract()`
- **Source:** [src/components/widgets/tape-measure.ts](../../src/components/widgets/tape-measure.ts)

## Minimal example

```html
<mo-tape-measure max="40" unit="cm" lock-label="锁" label="卷尺长度"></mo-tape-measure>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTapeMeasure } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTapeMeasure(); // registers <mo-tape-measure>

/* then use it in your HTML:
<mo-tape-measure max="40" unit="cm" lock-label="锁" label="卷尺长度"></mo-tape-measure>
*/
```
