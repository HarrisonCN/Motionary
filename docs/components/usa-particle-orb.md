# `<mo-particle-orb>` — Particle Orb

> Element name `<mo-particle-orb>` (default since 17.3); the legacy name `<usa-particle-orb>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

An AI working orb made of a few hundred points. They turn slowly and flow from shape to shape as the work moves on: rings while it reads, a cloud while it searches, a sphere while it weighs, a core while it shapes, a ribbon while it writes, a swelling sphere while it listens. Status chips light up around it; the dots below jump to any stage.

- **Category:** ui · **since** 18.7
- **Import:** `import { defineParticleOrb } from 'motionary/components/widgets'` then `defineParticleOrb();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `stage`, `autoplay`, `period`, `points`, `chips`
- **Events:** `usa:stage`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/particle-orb.ts](../../src/components/widgets/particle-orb.ts)

## Minimal example

```html
<mo-particle-orb autoplay></mo-particle-orb>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineParticleOrb } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineParticleOrb(); // registers <mo-particle-orb>

/* then use it in your HTML:
<mo-particle-orb autoplay></mo-particle-orb>
*/
```
