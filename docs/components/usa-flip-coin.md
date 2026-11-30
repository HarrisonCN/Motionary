# `<mo-flip-coin>` — Flip coin

> Element name `<mo-flip-coin>` (default since 17.3); the legacy name `<usa-flip-coin>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A coin you toss: it flies up spinning, comes down, squashes a little as it lands and settles on heads or tails at random; the side is announced.

- **Category:** ui · **since** 17.22
- **Import:** `import { defineFlipCoin } from 'motionary/components/widgets'` then `defineFlipCoin();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `heads`, `tails`, `heads-label`, `tails-label`, `label`, `disabled`, `haptics`
- **Events:** `usa:flip`
- **Slots:** —
- **Methods:** `toss()`
- **Source:** [src/components/widgets/flip-coin.ts](../../src/components/widgets/flip-coin.ts)

## Minimal example

```html
<mo-flip-coin heads="正" tails="反" heads-label="正面" tails-label="反面" label="抛硬币"></mo-flip-coin>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineFlipCoin } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineFlipCoin(); // registers <mo-flip-coin>

/* then use it in your HTML:
<mo-flip-coin heads="正" tails="反" heads-label="正面" tails-label="反面" label="抛硬币"></mo-flip-coin>
*/
```
