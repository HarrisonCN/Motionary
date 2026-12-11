# `<mo-glass-input>` — Glass input

> Element name `<mo-glass-input>` (default since 17.3); the legacy name `<usa-glass-input>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A frosted glass text field with an optional joined button. A glass droplet clears the text; submitting an invalid value gives a short shake and a glass pill under the field says what is wrong.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassInput } from 'motionary/components/widgets'` then `defineGlassInput();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `placeholder`, `type`, `name`, `required`, `pattern`, `minlength`, `maxlength`, `autocomplete`, `start-icon`, `clearable`, `button`, `done-label`, `missing-message`, `invalid-message`, `hide-after`, `size`, `disabled`
- **Events:** `usa:input`, `usa:invalid`, `usa:submit`
- **Slots:** —
- **Methods:** `check()`
- **Source:** [src/components/widgets/glass-input.ts](../../src/components/widgets/glass-input.ts)

## Minimal example

```html
<mo-glass-input type="email" placeholder="you@example.com" button="Subscribe" required></mo-glass-input>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassInput } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassInput(); // registers <mo-glass-input>

/* then use it in your HTML:
<mo-glass-input type="email" placeholder="you@example.com" button="Subscribe" required></mo-glass-input>
*/
```
