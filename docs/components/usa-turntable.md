# `<mo-turntable>` — Turntable

> Element name `<mo-turntable>` (default since 17.3); the legacy name `<usa-turntable>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A record player that behaves like one: Start spins the platter up and swings the arm on; Stop lifts it and the platter coasts down. Set the arm down anywhere to jump, and scratch the record with a finger. With `src` the pitch follows the platter.

- **Category:** ui · **since** 17.27
- **Import:** `import { defineTurntable } from 'motionary/components/widgets'` then `defineTurntable();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `src`, `track`, `artist`, `cover`, `rpm`, `duration`, `label`, `start-label`, `stop-label`, `speed-label`, `arm-label`
- **Events:** `usa:end`, `usa:play`, `usa:pause`, `usa:seek`, `usa:scratch`
- **Slots:** —
- **Methods:** `start()`, `stop()`, `seek()`
- **Source:** [src/components/widgets/turntable.ts](../../src/components/widgets/turntable.ts)

## Minimal example

```html
<mo-turntable track="夜航" artist="未署名" duration="200" label="唱机" start-label="开始" stop-label="停止" speed-label="转速" arm-label="唱臂：在这一面中的位置"></mo-turntable>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTurntable } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTurntable(); // registers <mo-turntable>

/* then use it in your HTML:
<mo-turntable track="夜航" artist="未署名" duration="200" label="唱机" start-label="开始" stop-label="停止" speed-label="转速" arm-label="唱臂：在这一面中的位置"></mo-turntable>
*/
```
