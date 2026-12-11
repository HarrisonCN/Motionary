# `<mo-talk-buddy>` — Talk buddy

> Element name `<mo-talk-buddy>` (default since 17.3); the legacy name `<usa-talk-buddy>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A little buddy you tap: it squashes like a soft toy and wobbles back while a speech bubble pops up beside it typing out its next line. Its eyes follow the pointer and it blinks now and then.

- **Category:** ui · **since** 17.24
- **Import:** `import { defineTalkBuddy } from 'motionary/components/widgets'` then `defineTalkBuddy();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `lines`, `greeting`, `hint`, `label`, `random`, `disabled`, `feel`, `haptics`
- **Events:** `usa:say`
- **Slots:** —
- **Methods:** `say()`
- **Source:** [src/components/widgets/talk-buddy.ts](../../src/components/widgets/talk-buddy.ts)

## Minimal example

```html
<mo-talk-buddy greeting="你好呀" hint="点我" lines="欢迎来玩！|今天也辛苦啦。|随便看看吧。|我正准备吃点心呢。"></mo-talk-buddy>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTalkBuddy } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTalkBuddy(); // registers <mo-talk-buddy>

/* then use it in your HTML:
<mo-talk-buddy greeting="你好呀" hint="点我" lines="欢迎来玩！|今天也辛苦啦。|随便看看吧。|我正准备吃点心呢。"></mo-talk-buddy>
*/
```
