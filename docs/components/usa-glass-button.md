# `<mo-glass-button>` — Glass button

> Element name `<mo-glass-button>` (default since 17.3); the legacy name `<usa-glass-button>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A liquid glass button. Clear glass bends the page behind it (Chromium) or frosts it; tinted glass takes a colour. A press squashes the glass, lights it where the finger lands and lets it lean toward the pointer before it springs home. Give it an async `action` and it shows a spinner until the work settles.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassButton } from 'motionary/components/widgets'` then `defineGlassButton();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `material`, `size`, `icon`, `icon-position`, `tint`, `color`, `ink`, `pull`, `tempo`, `type`, `disabled`, `href`
- **Events:** `usa:press`
- **Slots:** —
- **Methods:** `press()`, `setLabel()`
- **Source:** [src/components/widgets/glass-button.ts](../../src/components/widgets/glass-button.ts)

## Minimal example

```html
<mo-glass-button label="Play" icon="play"></mo-glass-button> <mo-glass-button material="tinted" label="Continue" icon="arrow" icon-position="end"></mo-glass-button>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassButton } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassButton(); // registers <mo-glass-button>

/* then use it in your HTML:
<mo-glass-button label="Play" icon="play"></mo-glass-button> <mo-glass-button material="tinted" label="Continue" icon="arrow" icon-position="end"></mo-glass-button>
*/
```
