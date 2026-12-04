# Press actions (17.30)

17.30 adds `motionary/fx/actions`: forty effects that answer a press with a picture of what the press did. A copy button shows a copy lifting off, a bell rings, a ticket tears on its perforation. Thirty-seven are one-shot click effects; three are direct-manipulation behaviours (hold to confirm, swipe to dismiss, pull and let go). Everything here is an original Motionary design, and all forty are CSS: Web Animations on transform, opacity and clip-path, plus a few styled layers. `ACTIONS_TECH` says so per effect.

Demo: [`showcase/press-actions.html`](https://harrisoncn.github.io/Motionary/showcase/press-actions.html).

```ts
import { bindEffect } from 'motionary/fx';
import { registerActionsPack } from 'motionary/fx/actions';

registerActionsPack(); // idempotent
bindEffect(copyButton, 'copy-stack');               // click, tap, Enter and Space all play it
bindEffect(bellButton, 'bell-ring', { badge: true });

const off = bindEffect(confirm, 'hold-fill', { trigger: 'load', duration: 1200 });
confirm.addEventListener('usa-hold-complete', () => deleteAccount());
off(); // removes every listener and layer and restores inline styles

// one effect only: every effect has its own entry
import { registerSendOff } from 'motionary/effects/send-off';
```

The pack is also in `registerAllPlugins()` (as the `actions` plugin) and at `motionary/components/fx-actions`.

## How they behave

- **Every input.** One-shot effects play on `click`, so mouse, pen, touch, Enter and Space all work, and nothing depends on hover. Effects that start at a point (`share-fan`, `link-chain`, `edge-tilt`, `recoil`) use the press point; a keyboard click has no point, so they use the centre of the element.
- **Icons.** Effects that move "the icon" use `[data-icon]` inside the element, else its first `svg`, else its first `img`, else the element itself.
- **Nothing left behind.** Added layers are `aria-hidden`; copies used for ghosts are `inert`, with no `id`, `name`, `tabindex` or `autofocus`, and without iframes, media or scripts. When an effect ends, is fired again or its binding is cleaned up, its animations are cancelled, its layers removed and every inline style it touched is put back. The element itself is never hidden, so it keeps keyboard focus.
- **Reduced motion.** With `prefers-reduced-motion: reduce`, a one-shot effect only dims the element briefly (opacity 1 → 0.55 → 1, 260 ms) so the press is still acknowledged. `hold-fill` still shows its progress, because the progress is the information. `swipe-dismiss` and `pull-stretch` still follow the pointer but return without flying off or bouncing.
- **Common options.** `duration` (ms) scales each effect; effects with a colour take `color` (any CSS colour; an invalid one falls back to the default).

## One-shot effects

### Clipboard

| Effect | What you see |
|---|---|
| `copy-stack` | A copy lifts off the element and slides up and away, leaving the original in place. |
| `paste-drop` | A copy drops in from above and merges into the element, which gives a little under it. |
| `cut-snip` | A dashed cut line runs corner to corner; the cut-off corner lifts away from a faint gap and drops back. |

### Send and store

| Effect | What you see |
|---|---|
| `send-off` | The icon launches up and away like a paper plane, then slides back in from below. |
| `archive-box` | The element sinks into a slot along its bottom edge and rises back out. |
| `trash-drop` | The element tips, shrinks and falls away as if into a bin, then fades back in place. |
| `undo-rewind` | The element swings back along an arc trailing two fading copies (`direction: "forward"` for redo). |
| `refresh-spin` | The icon spins once, a little past the turn, and settles back. |
| `download-dip` | The icon dips while a bar fills along the bottom edge. |

### Mark and toggle

| Effect | What you see |
|---|---|
| `bookmark-fold` | A ribbon tab drops from the top edge with a little bounce, hangs and fades. |
| `star-fill` | A filled star turns into place over the icon with five short rays (default colour `#ffb300`). |
| `toggle-knob` | For switches: after your click handler has changed the state, the knob (`[data-knob]` or the first child) travels from where it was to where your styles now put it, stretching on the way. |
| `lock-shut` | The icon drops shut with a short tight shake (`open: true` lifts it open). |
| `mute-wave` | Three sound arcs leave the icon, then a slash draws across it. |
| `expand-corners` | Four corner brackets push outward and the element grows a touch (`collapse: true` pulls them in). |
| `blink` | The icon closes and opens like an eyelid, for show / hide toggles. |

### Lists

| Effect | What you see |
|---|---|
| `sort-shuffle` | The children swap into reverse order and back, as if being re-sorted. |
| `filter-funnel` | The children are drawn toward a point under the middle and spread back out one after another (`stagger` ms). |
| `add-item` | A faint copy grows out below the element where the new item will go. |
| `remove-strike` | A line strikes through the element, which slips aside and comes back. |
| `share-fan` | Three lines fan out of the press point with a dot on each end, then pull back. |

### Status

| Effect | What you see |
|---|---|
| `bell-ring` | The icon swings from its top like a bell and a badge dot pops on the corner (`badge: false` leaves it out). |
| `search-sweep` | A magnifying-glass ring sweeps across the element along a gentle wave. |
| `timer-wedge` | A pie wedge sweeps once around the icon with a clock hand. |
| `buzz` | Two quick bursts of fine jitter, like a phone vibrating on a table. |
| `zip-close` | A zipper pull runs across the element, closing a row of teeth behind it. |
| `link-chain` | Two chain links slide together at the press point and hook into each other. |

### Physical

| Effect | What you see |
|---|---|
| `ticket-tear` | A perforation appears near the right edge (`at`, a share of the width) and the stub tears down on it, then swings back. |
| `stamp-press` | The element lifts like a rubber stamp, comes down hard and an impact ring spreads from its edge. |
| `edge-tilt` | The element tips in 3D under the press, as if that spot were pushed in (`depth` in degrees). |
| `recoil` | The element jolts away from the press point and rocks back. |
| `coin-toss` | The element hops and turns over once, landing with a small squash. |
| `nod` | A small forward nod and back: the "yes" to `shake`'s "no". |
| `drawer-pull` | A part of the element (`[data-drawer]` or the last child) slides out like a drawer and closes. |
| `pick-up` | The element is picked up off the page, carried a little with its shadow left behind, and set down. |
| `grid-snap` | A faint grid appears and the element moves across it in snapped steps (`step` px) and back. |
| `wave-hand` | The icon waves from its lower edge, a few quick strokes. |

## Direct manipulation

These three are persistent: bind them once with `trigger: 'load'`. They handle pointer, touch and keyboard themselves and return a cleanup.

| Effect | Input | Event |
|---|---|---|
| `hold-fill` | Press and hold (pointer, finger, Enter or Space) and the element fills from the left; letting go early drains it three times as fast. `duration` (ms), `color`. | `usa-hold-complete` |
| `swipe-dismiss` | Drag sideways and it follows, fading; past `threshold` (share of the width, default 0.4) it flies off, short of it springs back. Delete or Backspace on the focused element dismisses to the left. `restore: false` leaves it hidden after. A drag never also fires a click. | `usa-dismiss`, `detail.direction` is `'left'` or `'right'` |
| `pull-stretch` | Drag and it stretches after the pointer against rubber-band resistance (`reach` px), then springs back with a damped wobble. Arrow keys give it a nudge. | — |

Vertical page scrolling is never prevented: these elements get `touch-action: pan-y`, and on touch `pull-stretch` only stretches sideways.

## Helpers

`ACTIONS_FX` (the definitions), `ACTIONS_GROUPS` (the groups above), `ACTIONS_TECH` and these pure functions are exported for tests and your own effects: `clampNum`, `pressPoint`, `tiltFor`, `recoilVector`, `shuffleOrder`, `rubberBand`, `springBack`, `holdProgress`, `starPoints`.

## What is not counted twice

Effects that are a mirror or a parameter of another are options, not entries: redo is `undo-rewind` with `direction: "forward"`, unlock is `lock-shut` with `open: true`, collapse is `expand-corners` with `collapse: true`. Press feedback that already existed (`jelly`, `heartbeat`, `shake`, `ripple`, `burst` and the rest of the click pack) was left alone.
