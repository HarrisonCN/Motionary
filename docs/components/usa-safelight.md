# `<mo-safelight>` — Safelight

> Element name `<mo-safelight>` (default since 17.3); the legacy name `<usa-safelight>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A darkroom safelight: a switch and a choice of amber or red filter; it says whether the filter is safe with the paper or film you are handling, from a simple guide. While it is on, the lamp breathes in light with the page.

- **Category:** ui · **since** 18.9
- **Import:** `import { defineSafelight } from 'motionary/components/widgets'` then `defineSafelight();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `on`, `filter`, `paper`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** `toggle()`
- **Source:** [src/components/widgets/safelight.ts](../../src/components/widgets/safelight.ts)

## Minimal example

```html
<mo-safelight on paper="vc"></mo-safelight>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSafelight } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSafelight(); // registers <mo-safelight>

/* then use it in your HTML:
<mo-safelight on paper="vc"></mo-safelight>
*/
```
