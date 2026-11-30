# `<mo-edge-glow>` — Edge glow

> Element name `<mo-edge-glow>` (default since 17.3); the legacy name `<usa-edge-glow>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A soft rim of turning colours around a card, a chat box or the whole screen that shows what a voice assistant is doing: it breathes with the mic level while listening, spins while thinking and pulses while speaking.

- **Category:** ui · **since** 17.21
- **Import:** `import { defineEdgeGlow } from 'motionary/components/widgets'` then `defineEdgeGlow();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `state`, `level`, `colors`, `fixed`, `label`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/edge-glow.ts](../../src/components/widgets/edge-glow.ts)

## Minimal example

```html
<mo-edge-glow state="listening" level="0.4" label="Assistant" style="--usa-glow-radius:18px"><div style="padding:28px; border-radius:18px; background:#111; color:#fff">Ask me anything…</div></mo-edge-glow>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineEdgeGlow } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineEdgeGlow(); // registers <mo-edge-glow>

/* then use it in your HTML:
<mo-edge-glow state="listening" level="0.4" label="Assistant" style="--usa-glow-radius:18px"><div style="padding:28px; border-radius:18px; background:#111; color:#fff">Ask me anything…</div></mo-edge-glow>
*/
```
