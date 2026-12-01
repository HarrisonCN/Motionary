# Toy motion after yuidot.net (17.24)

Eight toy-like widgets made after the interactions on [yuidot.net](https://yuidot.net/), the portfolio site of the motion designer yui. (yui540). They are registered with `defineWidgets('17.24')` (or one at a time from `motionary/widgets/<name>`); every element registers its `mo-*` name itself and the `usa-*` names stay available. Each one runs on the 17.16 spring core, reads the look tokens (`--mo-kit-*`) and `feel`, works by keyboard and screen reader, and holds still under reduced motion. No runtime dependency, network request, third-party code, font or image is bundled.

## Design references and scope

The site is full of small toy-like interactions. This release takes eight of the general ideas Motionary did not have yet (the hand-drawn signature it also shows already has a Motionary equivalent, `mo-handwriting`, and was skipped). Read on 2026-12-01:

| Source | Date read | What was taken |
|---|---|---|
| [yuidot.net](https://yuidot.net/) | 2026-12-01 | The ways things move on the home page and its sections: a character you tap that talks, figures peeking over cards, bubbles with something inside, sticker-like cards with lifting corners, icons that look tossed in, soft round shapes, section titles over an offset outline copy, eyes that look at the pointer |

These are original implementations of those general ideas, written against Motionary's element base, spring core and contract rules. The site states that its videos, images and text may not be reproduced, so nothing from it is included: no code, characters, illustrations, video, wording or screenshots. The buddy the parts draw is Motionary's own plain round shape, not one of the site's characters. The demo page (`showcase/yuidot.html`) credits the site under every demo and in a sources table; the home page Collections tab and the Store cards carry the same credit (`inspiration` in `showcase/catalog/yuidot.js`, shown by the site's name).

## Widgets

| Element | Idea | What it does | Attributes | Events |
|---|---|---|---|---|
| `mo-talk-buddy` | A character you tap that talks | A buddy you tap (a `button`): it squashes like a soft toy and wobbles back while a speech bubble pops up typing out its next line. A hint ("Tap me") fades once it has spoken; while it waits it blinks and its eyes follow the pointer. Each line is read out whole from a polite live region. `say(index?)` says a line. Size `--usa-buddy-size`; colours `--usa-toy-color`, `--usa-toy-eye`, `--usa-bubble-bg` | `lines` (split at `\|`), `greeting`, `hint`, `label`, `random`, `disabled`, `feel`, `haptics` | `usa:say` `{ index, text }` |
| `mo-peek-buddy` | A figure peeking over a card | A card (the element's own content) with a decorative buddy behind one edge: pointing at the card or moving focus into it makes the buddy rise over that edge, head out and eyes on the pointer, and duck back when you leave. `trigger="view"` peeks when the card scrolls into view, `"always"` stays out. `show()` / `hide()`. Size `--usa-buddy-size`; card `--usa-peek-card` | `edge` (top \| right \| bottom \| left), `at` (0–1), `trigger` (hover \| view \| always), `show` (0–1), `feel`, `haptics` | `usa:peek` `{ out }` |
| `mo-float-bubbles` | Bubbles with something inside | Soap bubbles each holding an emoji or a word, bobbing out of step. Tap one (a `button`) and it pops: the skin bursts into a ring, the content drops to the floor with a bounce, and after `reform` ms a new bubble forms around it. `pop(index)`, `reset()`, `popped`. Size `--usa-bubbles-height`, `--usa-bubble-size`; tint `--usa-bubble-tint` | `items`, `reform` (ms; 0 never), `label`, `pop-label` (`{item}`), `haptics` | `usa:pop` `{ index, item }` |
| `mo-peel-card` | A sticker-like card with lifting corners | The first child is the face, the second the back. The corner lifts a little on hover; drag it (or press it) and the card peels back along a 45° crease (`clip-path` shapes), the folded flap lying on the face and the back showing through. Past half it stays peeled, short of it it springs flat. The corner is a toggle `button` (`aria-pressed`); the back is `inert` until peeled. `toggle(force?)`, `peeled`. Colours `--usa-peel-front`, `--usa-peel-back`, `--usa-peel-back-ink`, `--usa-peel-flap` | `corner` (tl \| tr \| bl \| br), `depth` (0.1–1), `peeled`, `label`, `feel`, `haptics` | `usa:change` `{ peeled }` |
| `mo-tile-toss` | Icons that look tossed in | Icon tiles (`button`s) fall into a box one after another, bounce off the walls and floor, tumble and settle in a heap at whatever tilt they landed. Tapping a tile flicks it up; "Toss again" throws the set afresh. Starts in view (or at once with `trigger="load"`); `seed` repeats the same toss. `toss()`, `flick(index)`, `settled`. Size `--usa-toss-height`, `--usa-tile-size`; tile `--usa-tile-bg` | `items`, `seed`, `trigger` (view \| load), `label`, `again-label`, `haptics` | `usa:toss` `{ count }`, `usa:land` `{ count }`, `usa:flick` `{ index, item }` |
| `mo-mochi-jump` | A soft round shape | A mochi on a little stage (a `button`): press and hold and it squashes as it charges (a bar shows how much), let go and it jumps on a real parabola, stretched while it flies, then lands with a squash and a wobble; its shadow follows. A tap is a hop. Hold Space to charge, Enter to hop; `jump(power?)`. Size `--usa-mochi-size`; colour `--usa-mochi-color` | `max` (px), `charge` (ms), `label`, `disabled`, `haptics` | `usa:jump` `{ power, height }`, `usa:land` `{ height }` |
| `mo-twin-title` | A title over an offset outline copy | In view, the letters hop up into place one after another, then an outline twin slides out from under them and a spaced-out caption settles in. Pointing at it springs the twin back towards the letters. Read once, whole; `level` makes it a heading. `replay()`. Colours `--usa-twin-color`, `--usa-twin-outline`, `--usa-twin-stroke` | `text` (or its own text), `sub`, `level`, `offset`, `stagger`, `from` (start \| end \| center), `trigger` (view \| load), `feel` | `usa:reveal` `{ text }` |
| `mo-follow-eyes` | Eyes that look at the pointer | A pair (or row) of round eyes whose pupils follow the pointer anywhere on the page, each on its own so they converge on things close by; they blink now and then and open wide when the pointer comes near. Decorative unless given a `label` (then `role="img"`); `lazy` watches only over the eyes. `blink()`, `lookAt(x, y)`. Size `--usa-eye-size`; colours `--usa-eye-white`, `--usa-eye-ring`, `--usa-eye-pupil`, `--usa-eye-lid` | `count` (1–6), `label`, `lazy`, `feel` | `usa:blink` `{ auto }` |

```html
<mo-talk-buddy greeting="Hi!" lines="Welcome!|Have a look around.|I was just about to have a snack."></mo-talk-buddy>
<mo-peek-buddy edge="top" at="0.8"><p>Point at this card</p></mo-peek-buddy>
<mo-float-bubbles items="🍓|🧁|⭐|🎈"></mo-float-bubbles>

<mo-peel-card>
  <div>Front: drag the corner</div>
  <div>A surprise on the back</div>
</mo-peel-card>
<mo-tile-toss items="🎨|🎵|📷|✏️|🎬|💡"></mo-tile-toss>
<mo-mochi-jump label="Jump"></mo-mochi-jump>

<mo-twin-title text="WEB SITE" sub="Works" level="2"></mo-twin-title>
<mo-follow-eyes count="2"></mo-follow-eyes>
```

The pure helpers behind them are exported from `motionary/components/widgets`: `lookAt(dx, dy, reach)`, `lidAt(t, dur)`, `blinkGap(roll, min, max)`, `squash(p, max)`, `parseLines(list)`, `nextLine(i, n, random, roll)`, `typedCount(ms, len, cps)`, `peekEdge(v)`, `peekTransform(edge, out, size, show)`, `bubbleDrift(t, i, amp)`, `dropFall(t, h, g, bounce)`, `peelCorner(v)`, `peelShapes(corner, w, h, d)`, `peelDrag(corner, dx, dy)`, `tossStart(i, n, w, size, rnd)`, `tossStep(tile, dt, w, h, size, g)`, `tossRest(i, n, w, h, size)`, `mochiCharge(ms, full)`, `jumpHeight(power, max)`, `mochiHop(t, h, g)`, `letterDelay(i, n, stagger, from)` and `twinShift(p, offset)`, plus `toyFace()`, the round buddy that talk-buddy, peek-buddy and mochi-jump draw.

Demo page: `showcase/yuidot.html`, also the first tab of the home Collections section. Every demo there has a "</> Code" drawer and its credit, and each part is a Store card with HTML, ES module, React, Vue and desktop code.
