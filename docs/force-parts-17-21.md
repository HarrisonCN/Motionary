# Force parts (17.21)

`mo-scatter-field` is a grid of items that react to the pointer as if pushed by a force field, registered with `defineWidgets('17.21')` (or on its own from `motionary/widgets/scatter-field`):

- items within `radius` px of the pointer are pushed straight away from it. The push is hardest next to the pointer and fades smoothly to nothing at the edge of the radius;
- a tap sends a shock wave from where it lands that throws the items outward;
- every item is a small mass on its own damped spring. When the pointer leaves or the shock wave passes, the items settle back home with a soft overshoot and a slight tilt.

Each item keeps its content: links and buttons inside an item stay clickable, and the tap that clicks them also scatters the field. The field reads the look tokens (`--mo-kit-*`), pauses off screen, and keeps the items still under reduced motion. Original implementation; no third-party code or assets.

| Element | What it does | Attributes | Events |
|---|---|---|---|
| `mo-scatter-field` | A grid of items (each child element is one) that flee the pointer and burst outward from a tap, then spring back home. A focusable group: Enter or Space scatters it from the centre. Methods: `scatter(x, y)` sends a shock wave from a point of the field (default: its centre). Item size: `--usa-scatter-size` (56px), gap: `--usa-scatter-gap` (14px), padding: `--usa-scatter-pad` | `columns` (default: a near-square grid, at most 24), `radius` (px the pointer reaches, 0–400; 96), `strength` (0–3; 1), `plain` (no tile behind each item), `label` (Scatter field), `haptics` | `usa:scatter` `{ x, y }` (px from the field's top-left) |

```html
<mo-scatter-field columns="5" label="Apps">
  <span>✉️</span><span>🗺️</span><span>🎵</span><span>🖼️</span><span>📝</span>
  <span>⏰</span><span>📷</span><span>🎮</span><span>☁️</span><span>🛒</span>
</mo-scatter-field>

<mo-scatter-field plain radius="120" strength="1.6" label="Emoji">
  <span>😀</span><span>😎</span><span>🤩</span><span>🥳</span>
</mo-scatter-field>
```

Keyboard and screen readers: the field is a labelled `group` you can focus, and the items keep their own roles. The motion is decorative, so nothing is announced. Under reduced motion the items stay in place and `usa:scatter` still fires.

The pure helpers behind it are exported from `motionary/components/widgets`:

- `scatterColumns(count, columns)`
- `repelOffset(dx, dy, radius, strength)`: the displacement of an item `dx`, `dy` px from the pointer
- `shockKick(dx, dy, reach, power)`: the outward velocity a tap gives an item
- `settleStep(body, tx, ty, dt, stiffness, damping)`: a sub-stepped damped spring step for `{ x, y, vx, vy }`
- `bodyAtRest(body, tx, ty)`
- `scatterTilt(x)`
- `SCATTER_MAX_COLUMNS`

Demo page: `showcase/force.html`, linked from the home page. The part has a Store card with HTML, ES module, React, Vue and desktop code.
