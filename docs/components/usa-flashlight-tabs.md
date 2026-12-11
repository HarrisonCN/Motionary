# `<mo-flashlight-tabs>` — Flashlight tabs

> Element name `<mo-flashlight-tabs>` (default since 17.3); the legacy name `<usa-flashlight-tabs>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A dark tab bar lit by a flashlight that follows the pointer: the names stay dim until the light passes, the edge catches it, and it glides back to the chosen tab on a spring. A real tab list with arrow keys.

- **Category:** ui · **since** 17.21
- **Import:** `import { defineFlashlightTabs } from 'motionary/components/widgets'` then `defineFlashlightTabs();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `index`, `tabs`, `label`, `feel`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/flashlight-tabs.ts](../../src/components/widgets/flashlight-tabs.ts)

## Minimal example

```html
<mo-flashlight-tabs label="Sections"><div data-tab="Overview"><p>Move the pointer over the tabs.</p></div><div data-tab="Pricing"><p>The light follows it.</p></div><div data-tab="Changelog"><p>And glides back when it leaves.</p></div></mo-flashlight-tabs>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineFlashlightTabs } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineFlashlightTabs(); // registers <mo-flashlight-tabs>

/* then use it in your HTML:
<mo-flashlight-tabs label="Sections"><div data-tab="Overview"><p>Move the pointer over the tabs.</p></div><div data-tab="Pricing"><p>The light follows it.</p></div><div data-tab="Changelog"><p>And glides back when it leaves.</p></div></mo-flashlight-tabs>
*/
```
