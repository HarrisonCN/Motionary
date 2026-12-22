# `<mo-mail-slot>` — Letterbox

> Element name `<mo-mail-slot>` (default since 17.3); the legacy name `<usa-mail-slot>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A letterbox in a front door used as a counter: post a letter and the brass flap swings in on a spring, overshoots a little and falls back shut, and the count behind the door goes up. Under reduced motion the flap stays put.

- **Category:** ui · **since** 18.8
- **Import:** `import { defineMailSlot } from 'motionary/components/widgets'` then `defineMailSlot();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `label`, `disabled`, `haptics`
- **Events:** `usa:post`
- **Slots:** —
- **Methods:** `post()`
- **Source:** [src/components/widgets/mail-slot.ts](../../src/components/widgets/mail-slot.ts)

## Minimal example

```html
<mo-mail-slot value="3"></mo-mail-slot>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineMailSlot } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineMailSlot(); // registers <mo-mail-slot>

/* then use it in your HTML:
<mo-mail-slot value="3"></mo-mail-slot>
*/
```
