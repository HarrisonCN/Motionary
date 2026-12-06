# `<mo-thermostat>` — Thermostat

> Element name `<mo-thermostat>` (default since 17.3); the legacy name `<usa-thermostat>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A round wall thermostat. Turn the ring to set the target (drag round it or use the arrow keys); the room drifts toward it, and the ring glows warm while heating and cool while cooling. A button switches °C and °F.

- **Category:** ui · **since** 17.32
- **Import:** `import { defineThermostat } from 'motionary/components/widgets'` then `defineThermostat();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `room`, `min`, `max`, `step`, `rate`, `unit`, `label`, `disabled`, `haptics`
- **Events:** `usa:mode`, `usa:change`, `usa:input`
- **Slots:** —
- **Methods:** `setUnit()`
- **Source:** [src/components/widgets/thermostat.ts](../../src/components/widgets/thermostat.ts)

## Minimal example

```html
<mo-thermostat value="21" room="18"></mo-thermostat>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineThermostat } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineThermostat(); // registers <mo-thermostat>

/* then use it in your HTML:
<mo-thermostat value="21" room="18"></mo-thermostat>
*/
```
