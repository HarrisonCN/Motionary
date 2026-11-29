# `<mo-ascii-print>` — ASCII print

> Element name `<mo-ascii-print>` (default since 17.3); the legacy name `<usa-ascii-print>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

An image or a lit sphere drawn in characters, as an ASCII shader does, that prints itself in line by line behind a glowing print head, the freshest lines still flickering. Real text you can select and copy.

- **Category:** text · **since** 17.21
- **Import:** `import { defineAsciiPrint } from 'motionary/components/widgets'` then `defineAsciiPrint();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `src`, `scene`, `cols`, `rows`, `ramp`, `invert`, `duration`, `trigger`, `paused`, `label`
- **Events:** `usa:complete`
- **Slots:** —
- **Methods:** `print()`, `text()`
- **Source:** [src/components/widgets/ascii-print.ts](../../src/components/widgets/ascii-print.ts)

## Minimal example

```html
<mo-ascii-print scene="orb" cols="56" label="A lit sphere in ASCII"></mo-ascii-print>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineAsciiPrint } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineAsciiPrint(); // registers <mo-ascii-print>

/* then use it in your HTML:
<mo-ascii-print scene="orb" cols="56" label="A lit sphere in ASCII"></mo-ascii-print>
*/
```
