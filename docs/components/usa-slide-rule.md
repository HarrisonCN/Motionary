# `<mo-slide-rule>` — Slide rule

> Element name `<mo-slide-rule>` (default since 17.3); the legacy name `<usa-slide-rule>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Multiplication on a slide rule, by adding lengths. Slide the C scale so its index stands over the first number on D, move the cursor's hairline to the second number on C, and read the product on D under the hairline; when the answer would run off the end the slide is set with its right index, as a slide rule is used. The slide and the cursor each settle on the nearest mark you could read there, and both are sliders for the keys. The only accent is the hairline; at rest only the reflection on the cursor glass breathes.

- **Category:** ui · **since** 18.11
- **Import:** `import { defineSlideRule } from 'motionary/components/widgets'` then `defineSlideRule();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `a`, `b`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`, `usa:input`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/slide-rule.ts](../../src/components/widgets/slide-rule.ts)

## Minimal example

```html
<mo-slide-rule a="2" b="3"></mo-slide-rule>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSlideRule } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSlideRule(); // registers <mo-slide-rule>

/* then use it in your HTML:
<mo-slide-rule a="2" b="3"></mo-slide-rule>
*/
```
