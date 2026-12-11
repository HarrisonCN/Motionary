# `<mo-dip-switch>` — DIP switch

> Element name `<mo-dip-switch>` (default since 17.3); the legacy name `<usa-dip-switch>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A bank of DIP switches on a red block. Flick one with a tap or Space, or run a finger along the bank to set several at once, and the value is shown in binary, hex and decimal. Each rocker is a switch; switch 1 is the lowest bit.

- **Category:** ui · **since** 17.31
- **Import:** `import { defineDipSwitch } from 'motionary/components/widgets'` then `defineDipSwitch();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `bits`, `value`, `label`, `on-label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** `flip()`
- **Source:** [src/components/widgets/dip-switch.ts](../../src/components/widgets/dip-switch.ts)

## Minimal example

```html
<mo-dip-switch bits="8" value="42" label="地址"></mo-dip-switch>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineDipSwitch } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineDipSwitch(); // registers <mo-dip-switch>

/* then use it in your HTML:
<mo-dip-switch bits="8" value="42" label="地址"></mo-dip-switch>
*/
```
