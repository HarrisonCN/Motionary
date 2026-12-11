# Liquid Glass kit · 液态玻璃组件 (`<mo-glass-*>`)

Twenty-one glass interface parts, added after 17.32 (they ship in the next release, registered with
`defineWidgets('17.33')`, each also with its own entry `motionary/widgets/glass-<name>`). Demo:
[`showcase/glass.html`](../showcase/glass.html).

21 个液态玻璃界面部件。演示页：`showcase/glass.html`。

## Source · 来源

| Site | Date | What it shows |
|---|---|---|
| Liquid Glass docs — https://liquidglass.onemorethink.dev/docs | 2026-12-10 | Live demos of a React + Tailwind + WebGL glass kit by bilalgursen (MIT): buttons, an action button, a page sweep, tabs, a badge, slide to confirm, a card, a slider, a switch, a checkbox, a select, a button group, a dropdown, a popover, a menu, search, an input, a dialog, an accordion, toasts and a date reel. |

The kit is MIT licensed (© 2026 Bilal Abdullah Gürşen). These parts are ported from its source, so they look and
move as the original does: the same WebGL glass (one shared context draws every pane), the same springs, sizes and
Tailwind classes (kept in `lg/lg.css`, every class behind the `mo:` prefix), rewritten as plain DOM without React.
The icons the demos use are Hugeicons free icons (MIT). Both notices are at the [end of this page](#licenses--许可) and in
[`src/components/widgets/lg/LICENSE`](../src/components/widgets/lg/LICENSE).
原作是 MIT 许可（© 2026 Bilal Abdullah Gürşen）。这些部件从原作源码移植，外观和动效与原作一致：同样的 WebGL 玻璃、弹簧、尺寸和
Tailwind 类名（在 `lg/lg.css`，全部加 `mo:` 前缀），去掉 React，改写成普通 DOM。演示用的图标是 Hugeicons 免费图标（MIT）。
两份许可声明都在 `src/components/widgets/lg/LICENSE`。

## Every docs demo · 文档里的全部演示

All 54 demos from the docs pages are here, built from the original demos. `GLASS_DEMOS` names them (the docs file
names without `glass-`, such as `button-clear`, `range-slider`, `menu-sides`, `toast-custom`), and `mountGlassDemo`
puts one into any element and gives back a function that removes it. The demo page
[`showcase/glass.html`](../showcase/glass.html) is laid out as the docs are, one page per part.
文档 54 个演示全部搬入。`mountGlassDemo(元素, 名字)` 把任一演示放进页面，返回的函数把它移除。

```js
import { defineWidgets, mountGlassDemo } from 'motionary/components/widgets';
defineWidgets('17.33');
const off = mountGlassDemo(document.querySelector('#stage'), 'button-clear');
```

## How the glass works · 玻璃怎么做的

- **The original glass** (`lg/engine.ts`): a GLSL lens with tinted glass, a 1 px rim and a frosted resting state. One
  WebGL2 context draws every pane and copies each into its own canvas, so a page full of glass never runs out of
  contexts. The loop runs only while something moves. Without WebGL2 the panes fall back to frosted CSS glass.
- **Liquid**: drops melt into the glass they leave on a gooey bridge (`lg/engine.ts`), the page leans in where a
  toast lands (`lg/glass-gather.ts`), and the action button's sweep turns the page behind a colour wave.
- **Keyboard and screen readers**: every part is a real control (`button`, `role="slider"`, `switch`, `checkbox`,
  `combobox` + `listbox`, `menu`, `dialog`, `toolbar`), with arrow keys, Home / End, typeahead and Escape where they
  belong. Forms get hidden inputs through `name`.
- **Reduced motion**: no springs or waves; values still change at once.

## The parts · 部件

| Element | What it is | Events |
|---|---|---|
| `<mo-glass-button>` | Clear or tinted glass button; `action` (a Promise) shows a spinner | `usa:press` `{ label }` |
| `<mo-glass-action-button>` | Async button: droplet on a neck, spinner, check or shake; `sweep` turns the page | `usa:action`, `usa:success`, `usa:error` `{ error }`, `usa:reset` |
| `<mo-glass-sweep>` | Turns the page behind a colour wave (View Transitions); change the page in `usa:change` | `usa:sweep` / `usa:change` `{ waved }` |
| `<mo-glass-tabs>` | Segmented tabs with a sliding glass lens | `usa:change` `{ value, index }` |
| `<mo-glass-badge>` | A word flowing through a small glass badge | — |
| `<mo-glass-slide-confirm>` | Slide to confirm with a glass thumb | `usa:input` `{ progress }`, `usa:confirm`, `usa:success`, `usa:error`, `usa:reset` |
| `<mo-glass-card>` | A glass pane for any content | — |
| `<mo-glass-slider>` | Slider whose thumb opens into a lens | `usa:input` / `usa:change` `{ value }` |
| `<mo-glass-switch>` | Switch with a glass bead knob | `usa:change` `{ checked }` |
| `<mo-glass-checkbox>` | Checkbox with a glass cap | `usa:change` `{ checked }` |
| `<mo-glass-select>` | Select whose list grows out on a glass neck | `usa:change` `{ value, label }`, `usa:open`, `usa:close` |
| `<mo-glass-button-group>` | Toolbar of buttons on one pane; `reveal` labels | `usa:select` `{ value, label }` |
| `<mo-glass-dropdown>` | The button grows into its menu | `usa:select` `{ value, label }` |
| `<mo-glass-popover>` | The button grows into a pane of content | `usa:open`, `usa:close` `{ reason, value }` |
| `<mo-glass-menu>` | Menu with checks, radios, headings and submenus | `usa:select` `{ value, label, checked?, group? }` |
| `<mo-glass-search>` | Search with inline completion, grouped results and layer droplets | `usa:input` `{ query }`, `usa:select`, `usa:layer` |
| `<mo-glass-input>` | Frosted field with a joined button and a validation pill | `usa:input`, `usa:submit` `{ value }`, `usa:invalid` `{ value, message }` |
| `<mo-glass-dialog>` | Dialog that grows from its trigger; `alert`, `inline`, `shortcut` | `usa:open`, `usa:close` `{ value }` |
| `<mo-glass-accordion>` | Accordion from `<details>`: list, tiles or pills | `usa:toggle` `{ index, open }` |
| `<mo-glass-toaster>` | Toast stack; show toasts with `glassToast()` or the element's `toast` | `usa:show` `{ id }`, `usa:dismiss` `{ id, reason }` |
| `<mo-glass-date-reel>` | Date and time drums under a glass lens, with quick picks | `usa:input` `{ value }`, `usa:change` `{ value, date }` |

Every attribute is listed on the element's page in [docs/components](./components/README.md).

```html
<mo-glass-select label="Shipping">
  <option value="standard" data-description="3 to 5 days">Standard</option>
  <option value="express">Express</option>
</mo-glass-select>
<mo-glass-toaster></mo-glass-toaster>
<script type="module">
  import { defineWidgets, glassToast } from 'motionary/components/widgets';
  defineWidgets('17.33');
  glassToast.success('Saved', { description: 'All changes are synced' });
</script>
```

## Colours · 颜色

The parts follow the kit looks (`--mo-kit-ink`, `--mo-kit-paper`, `--mo-kit-accent`); `--usa-glass-ink`,
`--usa-glass-paper` and `--usa-glass-accent` override them for the glass parts alone, and `color` sets one part's
accent. The defaults keep to the [design spec](./design-spec.md)'s cobalt accent.

## Breathing glass (18.0 preview) · 会呼吸的玻璃（18.0 预览）

A Motionary addition, not in the original kit, and off by default: without `data-mo-era="18"` on `<html>` and without
`breath="page"` on a glass element, every part looks and moves exactly as the original does.

On a page in the 18 era (`<html data-mo-era="18">`), the glass follows the "Life & breath" rules
([life-and-breath.md](./life-and-breath.md)):

- **One at a time:** of all the glass on the page, one part breathes: the one the page breath names with
  `breath.focus(el)` (`motionary/runtime/breath`), else the first with `breath="page"`, else the first glass card.
  `breath="off"` keeps a part out of it. `breath="page"` also works in the 17 era, for that one part.
- **Only volume and light:** at rest the part swells by 0.6 % and catches about 3 % more light, on the page's breath
  (5.5 s, 40 % inhale). With the breath runtime it lines up with `align()`; without it, with the same maths.
- **Rest and sleep:** `<html data-mo-breath="rest">` halves the depth; `sleep` and `still` stop it.
- **Reduced motion:** nothing breathes.

It is a CSS animation on the element (`[data-mo-lg-breathe]`), so nothing runs per frame and the WebGL glass is not
redrawn for it. Parts whose popup opens inside them (dialog, popover, select, dropdown, menu, search) and the toaster
and sweep never breathe.

在 `<html data-mo-era="18">` 的页面上，玻璃遵循“生命与呼吸”：同一时间只有一块玻璃呼吸（页面呼吸 `focus()` 指定的那块，
否则第一个 `breath="page"`，否则第一张玻璃卡片），静止时只有体积和光变化（放大 0.6 %，光约 3 %），跟着页面的 5.5 秒呼吸；
休息时减半，睡眠和减少动态效果时完全静止。不加这些属性时，与原版完全一样。

```html
<html data-mo-era="18">
  <mo-glass-card>Breathes with the page</mo-glass-card>
  <mo-glass-button breath="off" label="Never breathes"></mo-glass-button>
</html>
```

## Licenses · 许可
