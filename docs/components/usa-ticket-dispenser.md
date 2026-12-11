# `<mo-ticket-dispenser>` — Ticket dispenser

> Element name `<mo-ticket-dispenser>` (default since 17.3); the legacy name `<usa-ticket-dispenser>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A take-a-number machine with its now-serving sign. Take a number and a paper ticket slides out of the slot, telling you how many are ahead; Call next moves the sign on with a chime. Numbers pad and wrap like a real roll.

- **Category:** ui · **since** 17.32
- **Import:** `import { defineTicketDispenser } from 'motionary/components/widgets'` then `defineTicketDispenser();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `prefix`, `digits`, `next`, `serving`, `per`, `take-label`, `call-label`, `label`, `sound`, `disabled`, `haptics`
- **Events:** `usa:take`, `usa:call`
- **Slots:** —
- **Methods:** `take()`, `call()`
- **Source:** [src/components/widgets/ticket-dispenser.ts](../../src/components/widgets/ticket-dispenser.ts)

## Minimal example

```html
<mo-ticket-dispenser prefix="A" next="24" serving="20"></mo-ticket-dispenser>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTicketDispenser } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTicketDispenser(); // registers <mo-ticket-dispenser>

/* then use it in your HTML:
<mo-ticket-dispenser prefix="A" next="24" serving="20"></mo-ticket-dispenser>
*/
```
