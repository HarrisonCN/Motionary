# `<mo-vending-machine>` — Vending machine

> Element name `<mo-vending-machine>` (default since 17.3); the legacy name `<usa-vending-machine>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A vending machine: put coins in, then press a slot or type its code on the keypad. With enough money the item drops into the tray and the change falls into the cup; too little and the display says how much more; empty slots say Sold out.

- **Category:** ui · **since** 17.32
- **Import:** `import { defineVendingMachine } from 'motionary/components/widgets'` then `defineVendingMachine();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `items`, `cols`, `coins`, `currency`, `label`, `disabled`, `haptics`
- **Events:** `usa:credit`, `usa:refuse`, `usa:vend`, `usa:refund`, `usa:take`
- **Slots:** —
- **Methods:** `insert()`, `choose()`, `refund()`, `take()`
- **Source:** [src/components/widgets/vending-machine.ts](../../src/components/widgets/vending-machine.ts)

## Minimal example

```html
<mo-vending-machine items="水:1.5|可乐:2|果汁:2.5" currency="¥"></mo-vending-machine>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineVendingMachine } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineVendingMachine(); // registers <mo-vending-machine>

/* then use it in your HTML:
<mo-vending-machine items="水:1.5|可乐:2|果汁:2.5" currency="¥"></mo-vending-machine>
*/
```
