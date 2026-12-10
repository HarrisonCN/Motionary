# `<mo-glass-action-button>` — Glass action button

> Element name `<mo-glass-action-button>` (default since 17.3); the legacy name `<usa-glass-action-button>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass button for one async action: the arrow floats beside it as a droplet on a thin neck of glass; pressing melts it in, a spinner runs, then a check draws and the glass swells (or the droplet splits off and the body shakes on error). `sweep` turns the page with a colour wave when it lands.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassActionButton } from 'motionary/components/widgets'` then `defineGlassActionButton();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `pending-label`, `success-label`, `error-label`, `reset-after`, `icon`, `material`, `color`, `size`, `sweep`, `from`, `palette`, `duration`, `fail`, `disabled`
- **Events:** `usa:reset`, `usa:action`, `usa:success`, `usa:error`
- **Slots:** —
- **Methods:** `run()`, `reset()`
- **Source:** [src/components/widgets/glass-action-button.ts](../../src/components/widgets/glass-action-button.ts)

## Minimal example

```html
<mo-glass-action-button label="Deploy" pending-label="Deploying" success-label="Deployed" reset-after="2000"></mo-glass-action-button>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassActionButton } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassActionButton(); // registers <mo-glass-action-button>

/* then use it in your HTML:
<mo-glass-action-button label="Deploy" pending-label="Deploying" success-label="Deployed" reset-after="2000"></mo-glass-action-button>
*/
```
