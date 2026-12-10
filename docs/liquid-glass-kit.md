# Liquid Glass kit · 液态玻璃组件 (`<mo-glass-*>`)

Twenty-one glass interface parts, added after 17.32 (they ship in the next release, registered with
`defineWidgets('17.33')`, each also with its own entry `motionary/widgets/glass-<name>`). Demo:
[`showcase/glass.html`](../showcase/glass.html).

21 个液态玻璃界面部件。演示页：`showcase/glass.html`。

## Source · 来源

| Site | Date | What it shows |
|---|---|---|
| Liquid Glass docs — https://liquidglass.onemorethink.dev/docs | 2026-12-10 | Live demos of a React + Tailwind + WebGL glass kit by bilalgursen (MIT): buttons, an action button, a page sweep, tabs, a badge, slide to confirm, a card, a slider, a switch, a checkbox, a select, a button group, a dropdown, a popover, a menu, search, an input, a dialog, an accordion, toasts and a date reel. |

The kit is MIT licensed, which allows reuse with its notice. Motionary does not use it: every part here is an original
implementation as dependency-free Web Components, made from watching the demos' behaviour. No code, art or wording was
copied, and nothing from React, Tailwind or WebGL is needed.
原作是 MIT 许可（允许带版权声明复用）。这里没有用原作代码：每个部件都是看演示后用 Motionary 自己的代码写的 Web Components，不依赖 React、Tailwind 或 WebGL。

## How the glass works · 玻璃怎么做的

- **One material** (`glass-engine-33.ts`, `glass-33.css`): a pane with a rim light, a sheen that follows the pointer,
  and a press light where the finger lands. In Chromium clear glass really bends what is behind it: an SVG displacement
  map (built for each pane's size and corner, `glassify()`) goes into `backdrop-filter` along with a small blur and
  saturation. Other browsers get frosted glass with a stronger blur. `material` picks `clear`, `frosted` or `tinted`.
- **Springs, not timelines**: presses squash and lean the glass, knobs and lenses follow springs (`hostSprings`), and
  everything settles with a small overshoot. Pops (select, menu, dropdown, popover) live in the top layer and grow out
  of the control that opened them: a drop on a thin neck (`neck`), poured to the side (`pour`), or the button itself
  growing (`center`, `edge`).
- **Breathing**: the slide-to-confirm thumb nudges once per breath (5.5 s) on the 18 rhythm.
- **Keyboard and screen readers**: every part is a real control (`button`, `role="slider"`, `switch`, `checkbox`,
  `combobox` + `listbox`, `menu`, `dialog`, `toolbar`), with arrow keys, Home / End, typeahead and Escape where they
  belong. Forms get hidden inputs through `name`.
- **Reduced motion**: no lean, no lens swell, no spins or waves; values still change at once.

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
