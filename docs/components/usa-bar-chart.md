# `<mo-bar-chart>` — Animated bar chart

> Element name `<mo-bar-chart>` (default since 17.3); the legacy name `<usa-bar-chart>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

7.2: bars grow from the baseline in a stagger on first view and new data glides every bar to its new height — bars that appear grow in, bars that leave shrink away. Data from values/labels, <data> children or the data property.

- **Category:** ui · **since** 7.2 · **changed in** 18.3
- **Import:** `import { defineBarChart } from 'motionary/components/widgets'` then `defineBarChart();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `horizontal`, `unit`, `max`, `values`, `labels`, `label`, `live`
- **Events:** —
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/bar-chart.ts](../../src/components/widgets/bar-chart.ts)

## Minimal example

```html
<usa-bar-chart values="12,19,8,15,22" labels="Mon,Tue,Wed,Thu,Fri" unit="k"></usa-bar-chart>
<script>addEventListener('DOMContentLoaded', () => { document.querySelector('usa-bar-chart').data = [{ label: 'Mon', value: 18 }, { label: 'Tue', value: 12 }, { label: 'Wed', value: 21 }]; });</script>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineBarChart } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineBarChart(); // registers <mo-bar-chart>

/* then use it in your HTML:
<mo-bar-chart values="12,19,8,15,22" labels="Mon,Tue,Wed,Thu,Fri" unit="k"></mo-bar-chart>
*/
```
