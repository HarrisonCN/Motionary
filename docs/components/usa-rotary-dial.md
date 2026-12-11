# `<mo-rotary-dial>` — Rotary dial

> Element name `<mo-rotary-dial>` (default since 17.3); the legacy name `<usa-rotary-dial>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A rotary telephone dial. Put a finger in a hole and wind the wheel to the finger stop; let go and it runs back at its own pace, a lamp blinking once per pulse, and the digit joins the number. Tap a hole to dial it, or type digits.

- **Category:** ui · **since** 17.26
- **Import:** `import { defineRotaryDial } from 'motionary/components/widgets'` then `defineRotaryDial();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `max`, `label`, `clear-label`, `disabled`, `haptics`
- **Events:** `usa:dial`, `usa:clear`, `usa:erase`
- **Slots:** —
- **Methods:** `dial()`, `clear()`
- **Source:** [src/components/widgets/rotary-dial.ts](../../src/components/widgets/rotary-dial.ts)

## Minimal example

```html
<mo-rotary-dial max="11" label="拨号" clear-label="清除"></mo-rotary-dial>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineRotaryDial } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineRotaryDial(); // registers <mo-rotary-dial>

/* then use it in your HTML:
<mo-rotary-dial max="11" label="拨号" clear-label="清除"></mo-rotary-dial>
*/
```
