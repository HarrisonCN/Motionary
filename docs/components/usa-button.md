# `<mo-button>` — Button deformation

> Element name `<mo-button>` (default since 17.3); the legacy name `<usa-button>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Spring-driven button click deformation: squash & stretch, elastic border-radius wobble, gooey liquid droplets, and a dent toward the pressed point. Combine them with deform="squash wobble".

- **Category:** click · **since** 2.5 · **changed in** 18.0
- **Import:** `import { defineButton } from 'motionary/components/click'` then `defineButton();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/components.umd.js"></script>`
- **Attributes:** `deform`, `state`, `shape`, `disabled`, `morph`, `haptic`, `reset`
- **Events:** `usa:submit`, `usa:state`
- **Slots:** —
- **Methods:** `morphTo()`
- **Source:** [src/components/click/button.ts](../../src/components/click/button.ts)

## Minimal example

```html
<usa-button deform="squash">
  <button>Squash</button>
</usa-button>
<usa-button deform="gooey"><button>Gooey</button></usa-button>
<usa-button deform="dent"><button>Dent</button></usa-button>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineButton } from 'motionary/components/click';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineButton(); // registers <mo-button>

/* then use it in your HTML:
<mo-button deform="squash">
  <button>Squash</button>
</mo-button>
<mo-button deform="gooey"><button>Gooey</button></mo-button>
<mo-button deform="dent"><button>Dent</button></mo-button>
*/
```

## Variants

### Button deformation

Spring-driven button click deformation: squash & stretch, elastic border-radius wobble, gooey liquid droplets, and a dent toward the pressed point. Combine them with deform="squash wobble".

```html
<usa-button deform="squash">
  <button>Squash</button>
</usa-button>
<usa-button deform="gooey"><button>Gooey</button></usa-button>
<usa-button deform="dent"><button>Dent</button></usa-button>
```

### Shape morph

The button morphs between pill, circle and icon-only with a spring — label and icon cross-fade. Click to cycle.

```html
<usa-button shape="pill">
  <button><span data-icon>＋</span> <span data-label>New file</span></button>
</usa-button>
<script>btn.morphTo('icon');</script>
```

### Submit → loading → success

morph="submit": click shrinks the button into a spinner (aria-busy), then a drawn check (or a shake + cross on error) and back. Call event.detail.done(ok) from usa:submit.

```html
<usa-button morph="submit" deform="squash">
  <button>Pay $20</button>
</usa-button>
<script>
  btn.addEventListener('usa:submit', async (e) => e.detail.done(await pay()));
</script>
```
