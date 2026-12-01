# `<mo-dice-roll>` — Dice roll

> Element name `<mo-dice-roll>` (default since 17.3); the legacy name `<usa-dice-roll>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

One to four 3D dice in a tray. Click to throw them: they hop and tumble across the tray, land on new faces and the total is read out. `seed` makes the throws repeatable.

- **Category:** ui · **since** 17.25
- **Import:** `import { defineDiceRoll } from 'motionary/components/widgets'` then `defineDiceRoll();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `count`, `value`, `seed`, `label`, `total-label`, `disabled`, `haptics`
- **Events:** `usa:roll`
- **Slots:** —
- **Methods:** `roll()`
- **Source:** [src/components/widgets/dice-roll.ts](../../src/components/widgets/dice-roll.ts)

## Minimal example

```html
<mo-dice-roll count="2" total-label="一共 {total} 点"></mo-dice-roll>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineDiceRoll } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineDiceRoll(); // registers <mo-dice-roll>

/* then use it in your HTML:
<mo-dice-roll count="2" total-label="一共 {total} 点"></mo-dice-roll>
*/
```
