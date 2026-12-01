# `<mo-fortune-cookie>` — Fortune cookie

> Element name `<mo-fortune-cookie>` (default since 17.3); the legacy name `<usa-fortune-cookie>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A fortune cookie that wobbles, cracks in two and lets a paper slip slide out with a short message. Another cookie puts it back together for the next fortune.

- **Category:** ui · **since** 17.25
- **Import:** `import { defineFortuneCookie } from 'motionary/components/widgets'` then `defineFortuneCookie();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `fortunes`, `random`, `label`, `again-label`, `disabled`, `haptics`
- **Events:** `usa:crack`, `usa:mend`
- **Slots:** —
- **Methods:** `crack()`, `mend()`
- **Source:** [src/components/widgets/fortune-cookie.ts](../../src/components/widgets/fortune-cookie.ts)

## Minimal example

```html
<mo-fortune-cookie fortunes="今天适合早点下班。|好消息在路上。|先喝口水再说。" again-label="再来一块"></mo-fortune-cookie>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineFortuneCookie } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineFortuneCookie(); // registers <mo-fortune-cookie>

/* then use it in your HTML:
<mo-fortune-cookie fortunes="今天适合早点下班。|好消息在路上。|先喝口水再说。" again-label="再来一块"></mo-fortune-cookie>
*/
```
