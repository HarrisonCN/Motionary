# `<mo-glass-popover>` — Glass popover

> Element name `<mo-glass-popover>` (default since 17.3); the legacy name `<usa-glass-popover>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass popover: the button's letters drift out and its glass grows in place into a pane holding your content, then shrinks back on close. Escape, a press outside or anything with `data-close` closes it.

- **Category:** ui · **since** 17.33
- **Import:** `import { defineGlassPopover } from 'motionary/components/widgets'` then `defineGlassPopover();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `icon`, `heading`, `description`, `options`, `icons`, `variant`, `show-choice`, `from`, `over`, `width`, `tempo`
- **Events:** `usa:open`, `usa:close`
- **Slots:** —
- **Methods:** `show()`, `hide()`
- **Source:** [src/components/widgets/glass-popover.ts](../../src/components/widgets/glass-popover.ts)

## Minimal example

```html
<mo-glass-popover label="Share" icon="share" heading="Share this page"><p>Anyone with the link can view.</p><button data-close value="copy">Copy link</button></mo-glass-popover>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGlassPopover } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGlassPopover(); // registers <mo-glass-popover>

/* then use it in your HTML:
<mo-glass-popover label="Share" icon="share" heading="Share this page"><p>Anyone with the link can view.</p><button data-close value="copy">Copy link</button></mo-glass-popover>
*/
```
