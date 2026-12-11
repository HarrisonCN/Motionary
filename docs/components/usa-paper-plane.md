# `<mo-paper-plane>` — Paper plane send

> Element name `<mo-paper-plane>` (default since 17.3); the legacy name `<usa-paper-plane>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A send button whose paper plane takes off: it dips back, climbs away up and to the right and the button turns to Sent with a tick; a new plane then glides in.

- **Category:** ui · **since** 17.23
- **Import:** `import { definePaperPlane } from 'motionary/components/widgets'` then `definePaperPlane();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `sending-label`, `sent-label`, `reset`, `manual`, `disabled`, `feel`, `haptics`
- **Events:** `usa:sent`, `usa:send`
- **Slots:** —
- **Methods:** `send()`, `done()`, `reset()`
- **Source:** [src/components/widgets/paper-plane.ts](../../src/components/widgets/paper-plane.ts)

## Minimal example

```html
<mo-paper-plane label="发送" sending-label="发送中…" sent-label="已发送"></mo-paper-plane>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePaperPlane } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePaperPlane(); // registers <mo-paper-plane>

/* then use it in your HTML:
<mo-paper-plane label="发送" sending-label="发送中…" sent-label="已发送"></mo-paper-plane>
*/
```
