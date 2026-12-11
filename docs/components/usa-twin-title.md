# `<mo-twin-title>` — Twin title

> Element name `<mo-twin-title>` (default since 17.3); the legacy name `<usa-twin-title>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A title with an outline twin: the letters hop up into place one by one, then the outline slides out from under them and a spaced-out caption settles in. Pointing at it pulls the twin back.

- **Category:** text · **since** 17.24
- **Import:** `import { defineTwinTitle } from 'motionary/components/widgets'` then `defineTwinTitle();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `text`, `sub`, `level`, `offset`, `stagger`, `from`, `trigger`, `feel`
- **Events:** `usa:reveal`
- **Slots:** —
- **Methods:** `replay()`
- **Source:** [src/components/widgets/twin-title.ts](../../src/components/widgets/twin-title.ts)

## Minimal example

```html
<mo-twin-title text="WEB SITE" sub="作品" style="font:800 44px/1.1 system-ui"></mo-twin-title>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTwinTitle } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTwinTitle(); // registers <mo-twin-title>

/* then use it in your HTML:
<mo-twin-title text="WEB SITE" sub="作品" style="font:800 44px/1.1 system-ui"></mo-twin-title>
*/
```
