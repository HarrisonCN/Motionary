# `<mo-pendulum-clock>` — Pendulum clock

> Element name `<mo-pendulum-clock>` (default since 17.3); the legacy name `<usa-pendulum-clock>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A wall clock with a seconds pendulum that has to be wound. It keeps your time, swings once a second in step with the seconds hand, and strikes the hours and the half hour; as the spring runs down the swing shrinks, and then it stops. Wind it to start again.

- **Category:** ui · **since** 17.34
- **Import:** `import { definePendulumClock } from 'motionary/components/widgets'` then `definePendulumClock();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `time`, `run`, `wound`, `sound`, `breath`, `label`, `disabled`, `haptics`
- **Events:** `usa:strike`, `usa:stop`, `usa:wind`
- **Slots:** —
- **Methods:** `wind()`, `set()`
- **Source:** [src/components/widgets/pendulum-clock.ts](../../src/components/widgets/pendulum-clock.ts)

## Minimal example

```html
<mo-pendulum-clock run="30" sound></mo-pendulum-clock>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePendulumClock } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePendulumClock(); // registers <mo-pendulum-clock>

/* then use it in your HTML:
<mo-pendulum-clock run="30" sound></mo-pendulum-clock>
*/
```
