---
name: motionary
description: Add animation, micro-interactions and animated UI widgets to a web page with Motionary, the zero-dependency, accessible-by-default library of <mo-*> Web Components and scroll presets. Use when the user asks for scroll reveals, hover or press effects, springy or tactile controls, loading indicators, animated toggles, sliders, copy buttons, page transitions, or names Motionary, usa-* or mo-* elements.
---

# Motionary

Motionary ships animation as HTML: `<mo-*>` custom elements (rendered into the light DOM, so real text and links stay
crawlable) plus a small scroll-animation core. Every element honours `prefers-reduced-motion`, works from the keyboard and
builds on native controls. No framework is required; React, Vue, Svelte, Solid and Angular types are included.

## 1. Install and register

```bash
npm i motionary
```

Each element is registered once by its define function. Per-component entries keep bundles small:

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineReveal } from 'motionary/components/reveal';
import { defineCopyButton } from 'motionary/widgets/copy-button';

defineMoAliases();   // turns on the mo-* names for the older usa-* components
defineReveal();
defineCopyButton();  // 17.3+ widgets register their mo-* name themselves
```

No build step? Load the bundles from a CDN; they register every element under its `mo-*` name:

```html
<script src="https://unpkg.com/motionary@18/dist/components.umd.js"></script>
<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>
```

Some 3D and physics widgets need a runtime prerequisite first (for example `use(spatialInstruments)` from
`motionary/runtime/spatial-instruments`). The component's doc page names it under "Requires".

## 2. Find the right component

Prefer looking up over guessing. In order:

1. The MCP server, if the user has it: `claude mcp add motionary -- npx -y -p motionary motionary-mcp`, then
   `search_components`, `get_component`, `scaffold_snippet` and `validate_snippet`.
2. `node_modules/motionary/docs/components/usa-<name>.md`: attributes, events, keyboard and an example for each tag.
3. `node_modules/motionary/dist/manifest.json` (or the site's `components.json` and `llms.txt`): every tag with its
   attributes, events and prerequisites.

A few starting points:

| Need | Element |
| --- | --- |
| Reveal on scroll | `<mo-reveal effect="fade-up">`, `<mo-stagger>` |
| Press / hover feedback | `<mo-press>`, `<mo-ripple>`, `<mo-magnetic release="spring">`, `<mo-tilt>` |
| Tactile controls | `<mo-squish-key>`, `<mo-squish-stepper>`, `<mo-analog-stick>`, `<mo-transfer-button>` |
| Small moments | `<mo-eclipse-toggle>`, `<mo-hue-orbit>`, `<mo-notch-slider>`, `<mo-bulge-volume>`, `<mo-copy-button>`, `<mo-text-reveal>`, `<mo-cart-badge>`, `<mo-chip-input>`, `<mo-code-shake>`, `<mo-elastic-accordion>` |
| Loading | `<mo-tile-relay>`, `<mo-six-dot-orbit>`, `<mo-three-dot-bounce>`, `<mo-sweep-lines>`, `<mo-spinner>`, `<mo-skeleton>` |
| Forms | `<mo-select>`, `<mo-combobox>`, `<mo-number-stepper>`, `<mo-range-slider>`, `<mo-password>` |
| Page blocks | `<mo-sidebar>`, `<mo-scrollspy>`, `<mo-pricing>`, `<mo-announcement-bar>`, `<mo-sticky-cta>`, `<mo-bento>`, `<mo-empty-state>` |
| Data and media | `<mo-data-table>`, `<mo-filter-chips>`, `<mo-json-viewer>`, `<mo-lightbox>`, `<mo-hotspots>`, `<mo-fan-carousel>`, `<mo-expand-cards>` |
| Scroll and cursor motion | `<mo-scroll-velocity>`, `<mo-horizontal-scroll>`, `<mo-path-motion>`, `<mo-cut-reveal>`, `<mo-image-trail>`, `<mo-hover-reveal-list>`, `<mo-liquid-glass>` |
| Page furniture | `<mo-search-bar>`, `<mo-subscribe>`, `<mo-download-button>`, `<mo-reveal-footer>`, `<mo-shape-divider>`, `<mo-scroll-cue>` |
| App parts | `<mo-virtual-list>`, `<mo-infinite-scroll>`, `<mo-context-menu>`, `<mo-split-pane>`, `<mo-desktop-windows>`, `<mo-stack-slider>`, `<mo-morph-card>` |
| Depth and scroll scenes | `<mo-scroll-zoom>`, `<mo-scroll-bg>`, `<mo-image-tunnel>`, `<mo-orbit-gallery>`, `<mo-clothesline>`, `<mo-elastic-frame>`, `<mo-border-beam>` |
| Small UI parts | `<mo-progress-tabs>`, `<mo-code-tabs>`, `<mo-helpful-vote>`, `<mo-share-button>`, `<mo-inline-edit>`, `<mo-tag-cloud>` |
| Data and interaction | `<mo-heatmap>`, `<mo-donut-chart>`, `<mo-sortable-list>`, `<mo-zoom-lens>`, `<mo-rating-bars>`, `<mo-checklist>` |
| Decorative motion | `<mo-meteors>`, `<mo-connect-beam>`, `<mo-retro-grid>`, `<mo-orbit-rings>`, `<mo-letter-swap>`, `<mo-ripple-grid>` |
| Collaboration and input | `<mo-tour>`, `<mo-signature-pad>`, `<mo-wheel-picker>`, `<mo-mention-input>`, `<mo-emoji-picker>`, `<mo-comment-thread>`, `<mo-diff-viewer>` |
| Charts | `<mo-line-chart>`, `<mo-funnel-chart>`, `<mo-treemap>`, `<mo-gantt>`, `<mo-waffle-chart>` |
| Playful motion | `<mo-split-flap>`, `<mo-scratch-card>`, `<mo-page-flip>`, `<mo-circular-text>`, `<mo-pixel-transition>`, `<mo-magnet-lines>`, `<mo-text-pressure>`, `<mo-shuffle-grid>` |
| Everyday UI parts | `<mo-radial-menu>`, `<mo-hover-card>`, `<mo-toggle-group>`, `<mo-time-picker>`, `<mo-color-swatches>`, `<mo-calendar-strip>`, `<mo-comparison-table>` |
| More charts | `<mo-radial-bars>`, `<mo-bar-race>`, `<mo-bullet-chart>`, `<mo-slope-chart>`, `<mo-dot-plot>` |
| Spring micro-interactions | `<mo-micro fx="press hover lift">` around any content (also `magnetic`, `tilt`, `glow`, `squish`, `drag`, `focus`; `feedback="shake"` plays an impulse), `<mo-micro-switch>`, `<mo-micro-checkbox>`, `<mo-micro-input>`, `<mo-micro-button>`, `<mo-micro-slider>`, `<mo-micro-segmented>`, `<mo-micro-stepper>`; `feel="crisp|snappy|smooth|bouncy|playful|calm|heavy"` or `data-mo-feel` on a parent |
| Spring parts | `<mo-spring-like count="12">`, `<mo-spring-rating value="4">`, `<mo-spring-copy text="…">`, `<mo-spring-tags value="a,b">`, `<mo-spring-code length="6">` (`accept()` / `reject()`), `<mo-spring-list items="a|b|c">`, `<mo-spring-swipe actions="Archive|Delete:danger">`, `<mo-spring-toasts>` (`show(text, { tone })`), `<mo-spring-accordion open="0">`, `<mo-spring-counter value="1280" group=",">`; all take `feel` and the looks |
| Damped expand and sliding | `<mo-spring-collapse label="…">`, `<mo-read-more lines="3">`, `<mo-spring-sheet snaps="0.5, 0.92">` (children with `data-sheet` go in the sheet), `<mo-spring-pager>` (each child a page), `<mo-elastic-scroll height="320px">` (`usa:edge` for pull-to-refresh), `<mo-spring-stack>` (each child a card); `springExpand(el)` / `springAllDetails()` from `motionary/components/interaction` give any box or `<details>` the same damped open |
| Fling and settle | `<mo-spring-pip>` (the `data-pip` child is the floating window), `<mo-spring-island>` (`data-compact` child is the pill), `<mo-spring-peek>` (`data-peek` child is the held preview), `<mo-spring-scrollbar height="320px">` (`data-label` children or h2/h3 name the sections), `<mo-slide-confirm label="Slide to pay">`, `<mo-spring-chain links="14">`, `<mo-fling-marquee speed="60">`; register with `defineWidgets('17.19')` |
| Force fields | `<mo-scatter-field columns="5" radius="96" strength="1">` (each child element is one item; `plain` drops the tile behind each item); `scatter(x, y)` sends a shock wave; event `usa:scatter` `{ x, y }` |
| Snap and swing | `<mo-fling-ruler min="30" max="150" step="0.5" unit="kg">`, `<mo-fling-dial options="S, M, L">`, `<mo-spring-grid columns="4">` (each child a tile, `data-key` names it), `<mo-chat-head count="3">` (the `data-head` child is the avatar), `<mo-fling-tabs>` (children with `data-tab="Name"` are the panels), `<mo-swing-sign>` (the `data-back` child is the back face); register with `defineWidgets('17.20')` |
| Inspired on X | `<mo-ascii-print scene="orb" cols="56">` (or `src="img.png"`; `print()`), `<mo-dither-gradient colors="#000, #4b2bd6, #ffd9a0" pixel="4">` (children sit on top), `<mo-flashlight-tabs>` (children with `data-tab="Name"` are the panels), `<mo-edge-glow state="listening">` (set `.level` 0–1 from a mic meter; `fixed` for the screen edge), `<mo-contents-island for="#article">` (first child of the scrolling box), `<mo-stretch-dots>` (each child a slide); register with `defineWidgets('17.21')` |
| Everyday machines | `<mo-calculator>` (`press(key)`, `clear()`, `.value`; event `usa:result` `{ value, display, expression }`), `<mo-ticket-dispenser prefix="A" next="24" serving="20">` (`take()`, `call()`; events `usa:take` `{ number, label, ahead }`, `usa:call`), `<mo-scoreboard home-label="Lions" away-label="Bears" points="1 2 3">` (`add('home'\|'away', points)`, `nextPeriod()`; event `usa:score`), `<mo-stopwatch>` (`start()`, `stop()`, `lap()`, `reset()`; event `usa:lap` `{ lap, time, split }`), `<mo-elevator-panel floors="B1 1 2 3 4 5" floor="1">` (`call(floor)`; events `usa:arrive`, `usa:door`), `<mo-vending-machine items="Water:1.5\|Cola:2:0" coins="0.5 1 2" currency="$">` (`insert(coin)`, `choose('A1')`, `refund()`; events `usa:vend` `{ code, name, change }`, `usa:refuse` `{ reason, need }`), `<mo-traffic-light times="8 2 6" auto>` (`request()`; event `usa:change` `{ phase, walk }`), `<mo-thermostat value="21" room="18">` (`.value`, `setUnit('F')`; event `usa:mode`), `<mo-tic-tac-toe computer="o">` (`play(cell)`, `restart()`; event `usa:end` `{ winner, line }`), `<mo-peg-board cols="12" rows="8">` (`.value` text, `pick(color)`; event `usa:change`), `<mo-drum-pad sound>` (`hit(pad)`; event `usa:hit`), `<mo-music-box sound tempo="100">` (`play()`, `stop()`, `.pins` text; event `usa:step` `{ step, notes }`); register with `defineWidgets('17.32')` |
| guanmo 18.0 moments | `<mo-line-loop name="brewing">` (42 line loops), `<mo-light-loader name="torus" tint="amber">` (36 lit wireframes), `<mo-pixel-status state="searching">`, `<mo-agent-run prompt="…" stages="Name:sec\|…" autoplay>` (`start()`, events `usa:stage` / `usa:done`), `<mo-dot-matrix-gen scene="heart" autoplay>` (`generate()`), `<mo-agent-desk>`, `<mo-moment-tile name="like">` and `<mo-moment-grid set="dark">` (72 interaction tiles), `<mo-light-study name="toolbar">`; demo `showcase/guanmo-18.html`; register with `defineWidgets('18.0')` |
| Celebrate | `<mo-celebrate value="4" levels="Subtle\|Cheerful\|Party\|Wild\|Maximum">`: an intensity row whose filled dots turn into confetti, and a Celebrate button that throws confetti (the top steps fill the screen); `.value`, `.level`, `celebrate()`; events `usa:change` `{ value, level }`, `usa:celebrate` `{ value, level, pieces }`; `colors` sets the palette; register with `defineWidgets('17.33')` |
| Liquid glass | `<mo-glass-button label="Play" icon="play">` (`material="tinted"`, `action` returns a Promise), `<mo-glass-action-button label="Deploy" success-label="Done">`, `<mo-glass-slide-confirm label="Slide to pay">`, `<mo-glass-tabs options="a:A\|b:B">`, `<mo-glass-slider value="40" start-icon="moon" end-icon="sun">`, `<mo-glass-switch label="Wi-Fi" checked>`, `<mo-glass-checkbox>`, `<mo-glass-select>` / `<mo-glass-search>` / `<mo-glass-dropdown>` / `<mo-glass-menu>` (rows are plain `<option>` / `<button>` children; event `usa:change` or `usa:select`), `<mo-glass-popover>` / `<mo-glass-dialog>` (`data-close` children close them), `<mo-glass-input button="Subscribe" required>`, `<mo-glass-accordion>` (from `<details>`), `<mo-glass-card>`, `<mo-glass-date-reel value="2026-12-10T09:30">`, and `<mo-glass-toaster>` with `glassToast.success('Saved')`; register with `defineWidgets('17.33')` |
| Watch crown (18.11) | `<mo-watch-crown value="10:10" step="1" clock="12" label="Alarm">`: a time picker set like a mechanical watch (pull the crown, roll it, push it home; the hands go through a gear train and a day-and-night disc shows AM/PM); `.value` ("HH:MM"), `.minutes`; events `usa:input` / `usa:change` `{ value, minutes }`; import `defineWatchCrown` from `motionary/widgets/watch-crown` |
| Drafting table (18.11) | `<mo-vernier-caliper value="23.45" label="Width">` (a length: drag the jaw or roll the thumbwheel, 0.05 mm; `.value`, `.locked`; `usa:input` / `usa:change` `{ value }`, `usa:lock` `{ locked }`), `<mo-drafting-compass value="24" step="1" label="Radius">` (a radius: pull the lead to open the legs, swing a circle; `.value`; `usa:input` / `usa:change` `{ radius, diameter }`, `usa:circle` `{ radius }`), `<mo-slide-rule a="2" b="3">` (a × b on C and D scales; `.a`, `.b`, `.product`; `usa:input` / `usa:change` `{ a, b, product }`); import `defineVernierCaliper`, `defineDraftingCompass`, `defineSlideRule` from `motionary/widgets/<name>` |
| Sewing room (18.10) | `<mo-sewing-machine length="2.5">` (`sew(n)`, `cut()`), `<mo-thread-tension fabric="medium">`, `<mo-steam-iron fabric="wool">`, `<mo-bobbin-winder weight="50">` (`wind(ms)`, `empty()`), `<mo-seam-gauge>`, `<mo-size-chart sizes="S:84/66/90, M:88/70/94">` (`measure(part, cm)`), `<mo-fabric-bolt width="140" price="12">`, `<mo-embroidery-hoop>` (`stitch(i)`), `<mo-knitting-counter repeat="8">` (`add()`, `undo()`), `<mo-button-gauge>`, `<mo-grainline>`, `<mo-button-sewing passes="3">` (`stitch(a, b)`, `reset()`); every piece presses (18.1), the machine's lamp and the hot iron rest in light (`glow`); register them with `defineWidgets('18.10')` |
| Darkroom (18.9) | `<mo-enlarger-timer value="12">` (`expose()`, `stop()`), `<mo-safelight on paper="vc">` (`toggle()`), `<mo-process-trays trays="Developer:60, Stop:15, Fixer:120">` (`move()`, `reset()`), `<mo-film-advance frames="36">` (`advance()`, `rewind()`), `<mo-step-wedge>`, `<mo-negative-carrier>` (`turn(dir)`, `flipOver()`), `<mo-test-strip base="2" count="6">`, `<mo-lens-aperture value="8" time="12">`, `<mo-chem-thermometer time="540">`, `<mo-enlarging-easel paper="8x10">`, `<mo-paper-trimmer length="254">` (`cut()`, `reset()`), `<mo-paper-safe>` (`toggle()`, `take()`); every piece presses (18.1), the timer display, the safelight and the light box rest in light (`glow`); register them with `defineWidgets('18.9')` |
| Post office (18.8) | `<mo-postage-scale value="85" rates="20:0.85, 100:1.35">` (`weigh(g)`), `<mo-wax-seal>` (`seal()`, `break()`), `<mo-postmark value="2026-12-24" town="…">` (`stamp()`), `<mo-pigeonholes letters="A12, F3">` (`drop(i)`), `<mo-po-box code="12-30-7">` (`enter()`, `close()`), `<mo-stamp-sheet rows="3" cols="4">` (`tear()`, `refill()`), `<mo-franking-meter value="1.35">` (`print()`), `<mo-pneumatic-tube stations="A, B, C">` (`send(i)`), `<mo-parcel-twine>` (`wrap()`, `tie()`, `untie()`), `<mo-letter-opener>` (`reset()`), `<mo-mail-bag max="5">` (`add(n)`, `empty()`), `<mo-mail-slot>` (`post()`); every piece presses (18.1), the candle, the meter display and the tube lamp rest in light (`glow`); register them with `defineWidgets('18.8')` |
| Six scenes (18.7) | `<mo-glass-folder label="Field notes" count="4">` (`tone="frost\|dark"`, `locked`, `.open`; events `usa:toggle`, `usa:action`), `<mo-sand-player track="…" queue="Title\|3:42;…">` (`.playing`, `.time`; events `usa:play`, `usa:pause`, `usa:seek`, `usa:volume`), `<mo-frost-card temp="-4" series="-6,-5,-3,0,2" start="6">` (event `usa:scrub` `{ hour, temp, ice }`), `<mo-studio-rail items="overview:Overview\|invoices:Invoices:2" value="overview">` (`.value`, `collapsed`; events `usa:select`, `usa:collapse`), `<mo-fluted-glass src="photo.jpg" flutes="22" bend="0.6">`, `<mo-particle-orb stage="weighing" autoplay>` (`.stage`; event `usa:stage`). Register with `defineWidgets('18.7')`; after a clip by Dario (@dariosolenne), original code. |
| Field kit (18.6) | `<mo-compass value="45">`, `<mo-barometer value="1008" set="1013">` (`setHand()`), `<mo-rain-gauge max="50">` (`rain(mm)`, `empty()`), `<mo-anemometer value="6">` (`gust()`), `<mo-sundial lat="52" now>`, `<mo-campfire lit>` (`light()`, `addLog()`, `putOut()`), `<mo-star-finder month="1" lat="50">`, `<mo-trail-map stops="Car park, Bridge, Lake, Summit">` (`next()`, `back()`), `<mo-lantern value="60">` (`toggle()`), `<mo-kite wind="7">`, `<mo-binoculars target="40">`, `<mo-firefly-jar max="12">` (`catchOne()`, `release()`): outdoor instruments on the 18 feel: pressable parts sink and land on `spring.alive`, needles and shadows follow their value on the same spring then stand still, parts that give off light breathe in light (rest family `glow`); `doctor --breath` lists them (press group `field`); register with `defineWidgets('18.6')` |
| A quiet room (17.34) | `<mo-candle>`, `<mo-lava-lamp>`, `<mo-breath-guide pattern="box">`, `<mo-heart-monitor bpm="72">`, `<mo-houseplant>`, `<mo-wind-chime notes="C5 D5 E5 G5 A5">`, `<mo-lighthouse light="Fl(2) W 10s">`, `<mo-tea-cup tea="green">`, `<mo-pendulum-clock>`, `<mo-aquarium>`, `<mo-moon-phase>`, `<mo-pinwheel>`: calm pieces whose idle loops follow the shared page breath (`motionary/runtime/breath`) on a page with `data-mo-era="18"` or `breath="page"`, and their own pace otherwise; still under reduced motion; register with `defineWidgets('17.34')` |
| Workbench | `<mo-piano-keys from="C4" keys="13" sound>` (`play(note, ms?)`, `.held`; events `usa:note` `{ note, midi, freq }`, `usa:release`), `<mo-abacus rods="5" value="2026">` (`.value`, `clear()`; event `usa:change` `{ value, digits }`), `<mo-combination-lock wheels="4" code="2468">` (`.value`, `.open`, `lock()`; events `usa:unlock`, `usa:lock`), `<mo-balance-scale weights="1\|2\|5" mystery="7">` (`place(i, 'left'\|'right'\|'tray')`, `reset()`; events `usa:change` `{ left, right, tilt, balanced }`, `usa:balance`), `<mo-gear-train teeth="24 12 36" rpm="0">` (`turn(deg)`, `.ratios`), `<mo-dip-switch bits="8" value="42">` (`flip(i)`, `.bits`), `<mo-sliding-puzzle size="4" seed="1">` (`shuffle()`, `move(tile)`, `.board`; event `usa:solve`), `<mo-protractor value="45" step="1">` (event `usa:change` `{ angle, kind }`), `<mo-zipper commit="0.85">content</mo-zipper>` (`open()`, `close()`), `<mo-bookshelf><div title="…">…</div></mo-bookshelf>` (`show(i)`, `close()`; event `usa:open` `{ index, title }`), `<mo-chess-clock time="5+3">` (`press('left'\|'right')`, `pause()`, `reset()`; events `usa:switch`, `usa:flag`), `<mo-spirit-level value="3" sensor>` (event `usa:level`); register with `defineWidgets('17.31')` |
| Press actions | `registerActionsPack()` from `motionary/fx/actions`, then `bindEffect(button, 'send-off')` (40 click effects: `copy-stack`, `archive-box`, `undo-rewind` with `direction`, `bookmark-fold`, `toggle-knob` (FLIP after your handler flips `aria-checked`), `lock-shut` with `open`, `bell-ring` with `badge`, `sort-shuffle`, `ticket-tear`, `stamp-press`, `edge-tilt`, …). Persistent: `bindEffect(el, 'hold-fill', { trigger: 'load' })` → `usa-hold-complete`; `swipe-dismiss` → `usa-dismiss` (`detail.direction`); `pull-stretch`. All CSS (`ACTIONS_TECH`) |
| Narrative & light | `registerNarrativePresets()` from `motionary/scroll-presets/narrative`, then `scrollPreset(el, 'word-light')` or `data-mo-scroll="bars-grow"` (41 presets: text `word-light`, `line-unmask`, `marker-sweep`, …; grids `column-wave`, `center-burst`, …; layout `horizontal-pan`, `count-up` with `data-mo-count`, `progress-rule`, `crossfade-sequence`, …; SVG `draw-then-fill`, `bars-grow`, `donut-sweep`, `path-follow` with `[data-follow]`, …; 3D `page-turn`, `carousel-ring`, …; pictures `before-after`, `mosaic-assemble`, …). Shader backgrounds: `registerAuraPack()` from `motionary/fx/aura`, then `bindEffect(el, 'ocean-swell', { trigger: 'loop', quality: 'auto', colors: '#0b132b #3a86ff #8ecae6' })` (16 real WebGL2 shaders, CSS fallback marked `data-usa-fx-fallback="css"`). Alpine `Alpine.plugin(scrollPresetAlpine)` → `x-scroll-preset`; Stimulus `createScrollPresetStimulus(Controller)` |
| Shape & studio | `<mo-squircle radius="auto" press-radius="28">` (`nested` inside another squircle; event `usa:shape`), `<mo-gradient-editor stops="#ff5f6d 0, #ffc371 100" kind="linear" angle="90">` (`.value` is the CSS; events `usa:input`, `usa:change` `{ css, stops, kind, angle }`), `<mo-tone-curve points="0,0 0.25,0.2 1,1" for="photo-id">` (children `<img>` are filtered too; `preset(name)`, `.filter`), `<mo-audio-mixer channels='[{"name":"Vox"}]' for="audio-id">` (or `demo`; `recall([dB, …])`, `setLevels()`), `<mo-contact-sheet frames='[{"src":"a.jpg","alt":"…"}]'>` (events `usa:change` `{ picks, rejects }`, `usa:open`), `<mo-storyboard shots='[{"title":"…","duration":3,"src":"1.jpg","move":"in"}]'>` (`play()`, `seek(s)`); register with `defineWidgets('17.28')`. Field effects from `motionary/fx/field` (`registerFieldPack()`; `caustics` is a WebGL2 shader with a CSS fallback). Scroll-linked presets: `scrollPreset(el, 'rise-stagger', { range: ['entry 0%', 'cover 45%'] })` from `motionary/scroll-presets`; React / Vue / Svelte / Solid / Lit bindings in `motionary/scroll-presets/bindings` |
| Spatial & material | `<mo-magnetic-cluster items="A,B,C" value="A" max="3">` (`.value`, `select(item, on?)`; event `usa:change` `{ value, item, selected }`), `<mo-pinch-stage max="5" rotate>`content`</mo-pinch-stage>` (`zoomTo()`, `reset()`), `<mo-softbody-panel>`content`</mo-softbody-panel>` (`poke()`), `<mo-liquid-lens zoom="2">`content`</mo-liquid-lens>` (`moveTo(x, y)`), `<mo-iridescent-surface thickness="460">`, `<mo-product-stage model="vessel" material="ceramic">` (WebGL after `use(spatialInstruments)`, CSS otherwise; `turnTo()`, `zoomTo()`, event `usa:material`), `<mo-fluid-orb state="listening" toggle>` (`.state`, `.level` 0–1 without a re-render), `<mo-ai-stream>` (`start()`, `push(chunk)`, `finish()`, `fail(msg)`, `stop()`; events `usa:done`, `usa:retry`), `<mo-generation-queue jobs='[…]'>` (`addJob()`, `updateJob(id, patch)`; events `usa:cancel`, `usa:retry`, `usa:reorder`), `<mo-node-canvas graph='{"nodes":[…],"edges":[…]}'>` (`connect()`, `fit()`; events `usa:connect`, `usa:reject`), `<mo-clip-trimmer duration="42" start="6" end="21" for="video-id">` (event `usa:trim`), `<mo-contextual-toolbar actions="copy:Copy,ask:Ask">`text`</mo-contextual-toolbar>` (event `usa:action` `{ action, text }`), `<mo-turntable src="song.mp3" track="…">` (`start()`, `stop()`, `seek(s)`); every shown or spoken word has a `*-label` attribute; register with `defineWidgets('17.27')` |
| Retro gadgets | `<mo-rotary-dial max="11">` (`dial(digit)`, `clear()`, `.value`; event `usa:dial` `{ digit, value }`), `<mo-cassette-tape for="audio-id">` (or `duration="90"`; `play()`, `pause()`, `rewind()`), `<mo-polaroid-print caption="…">🌅</mo-polaroid-print>` (children are the picture; `snap()`, event `usa:developed`), `<mo-radio-tuner stations="88.1 Jazz\|96.4 News" value="96.4">` (`seek(1)`, event `usa:tune` `{ value, station }`), `<mo-nixie-tube value="0042">` or `<mo-nixie-tube clock>`, `<mo-metronome bpm="96" beats="4" sound>` (`start()`, `stop()`, event `usa:beat`), `<mo-label-maker text="HELLO">` (`print(text?)`), `<mo-tape-measure max="40" unit="cm">` (`lock()`, `retract()`, `.length`); register with `defineWidgets('17.26')` |
| Desk toys | `<mo-newton-cradle count="5">` (`swing(amp?)`), `<mo-snow-globe flakes="60">🏠</mo-snow-globe>` (children are the scene; `shake()`), `<mo-rubber-stamp text="Approved" shape="round">` (`stamp(x?, y?)`, `clear()`), `<mo-hourglass duration="25">` (`flip()`, event `usa:done`), `<mo-dice-roll count="2" total-label="Total {total}">` (`roll(values?)`, event `usa:roll` `{ values, total }`), `<mo-fortune-cookie fortunes="A|B|C">` (`crack()`, `mend()`), `<mo-sand-rake stones="3" fade="20">` (`smooth()`), `<mo-tear-pad items="Mon|Tue|Wed">` (children or `items` are the sheets; `tear()`, `restack()`); register with `defineWidgets('17.25')` |
| Toy motion (yuidot.net) | `<mo-talk-buddy lines="Hi!|Welcome!" greeting="…">` (`say(index?)`, event `usa:say`), `<mo-peek-buddy edge="top" at="0.8">card content</mo-peek-buddy>` (`trigger="view"`, `show()` / `hide()`), `<mo-float-bubbles items="🍓|🧁|⭐">` (`pop(i)`, `reset()`), `<mo-peel-card corner="br">` (first child the face, second the back; `toggle()`, event `usa:change` `{ peeled }`), `<mo-tile-toss items="🎨|🎵|📷" seed="3">` (`toss()`), `<mo-mochi-jump max="90">` (hold to charge; `jump(power)`), `<mo-twin-title text="WORKS" sub="…" level="2">` (`replay()`), `<mo-follow-eyes count="2">` (`label` makes it an image); register with `defineWidgets('17.24')` |
| More UI Moments (观默) | `<mo-elastic-string tension="1.4">` (`pluck(0.7)`), `<mo-merge-drops>` (`merged`, toggle button), `<mo-jelly-cube>` (`poke()`), `<mo-scrub-wave for="audio-id" duration="42">` (waveform seek slider; `play()`, `pause()`, `.value` seconds), `<mo-zoom-slider min="25" max="200" step="5" value="100" unit="%">`, `<mo-paper-plane label="Send" sent-label="Sent">` (`manual` + `done()`), `<mo-bell-toggle count="3">` (`pressed`, `.count`, `ring()`), `<mo-tristate-check items="A|B|C" checked="1">` (`.checked` names); register with `defineWidgets('17.23')` |
| UI Moments (观默) | `<mo-ink-switch label="…">`, `<mo-bloom-toggle petals="6">`, `<mo-rocker-switch on-label="I" off-label="O">` (all `role="switch"`, `checked`), `<mo-leaf-tabs>` (children with `data-tab="Name"` are the panels), `<mo-tide-progress value="62">` (`shape="bar"`; set `.value`), `<mo-pebble-rating value="3" max="5">`, `<mo-domino-row label="Run" done-label="Done">` (`pressed`), `<mo-flip-coin>` (`toss('heads' \| 'tails')`); register with `defineWidgets('17.22')` |
| Icons | `<mo-icon name="bell" motion="ring">` (753 icons in 34 categories, 12 motions), `<mo-icon-picker>` |
| Ready-made looks for those widgets | `look="neon-ocean"` (2040 names; each also sets `--mo-feel`) after `adoptLooks()`, or `applyLook(el, name)` from `motionary/components/widgets` |

## 3. Rules

- Use only the documented attributes. Changing an attribute at runtime updates the element.
- Listen for `usa:*` events (`el.addEventListener('usa:change', (e) => e.detail.value)`); they bubble and are composed.
- Do not add your own reduced-motion overrides or `transition: none` hacks; the elements already handle it.
- Keep labels as attributes or light-DOM text so screen readers get them (`label="Volume"`).
- Theme with the shared tokens: put `variant="minimal | neon | glass | brutalist | fluent | material"` on an element or
  `data-usa-variant` on an ancestor, or set `--usa-accent`, `--usa-surface`, `--usa-radius` and `--usa-font` yourself.
- Never put secrets in a copy button's `text`; its `usa:copy` event carries only `{ ok, length }`.

## 4. Check your work

- `npx -y -p motionary motionary-mcp` → `validate_snippet { mount: true }` mounts the markup in jsdom and reports
  unknown attributes, missing registration and missing prerequisites.
- In the browser, tab through every control and try it with "Reduce motion" turned on.

## Example

```html
<mo-notch-slider label="Exposure" min="-2" max="2" step="0.1" notches="5" value="0" unit=" EV"></mo-notch-slider>
<mo-copy-button text="npm i motionary"></mo-copy-button>
<script type="module">
  import { defineNotchSlider } from 'motionary/widgets/notch-slider';
  import { defineCopyButton } from 'motionary/widgets/copy-button';
  defineNotchSlider();
  defineCopyButton();
  document.querySelector('mo-notch-slider').addEventListener('usa:change', (e) => console.log(e.detail.value));
</script>
```

## 18 rules: life and breath

A project on Motionary 18 gets the 18 feel by default: pressable components sink while held and settle on `spring.alive`
(18.1 forms, 18.2 surfaces), the live part of data and surface components breathes with the one page breath at rest
(18.3, 18.4: marked `data-mo-rest`), only on screen, at most 6 at once, one focused element at a time
(`getBreath().focus(el)`), and everything is still under `prefers-reduced-motion` and in a hidden tab. Keep the 17 feel
with `<html data-mo-era="17">`. Do not add your own position-moving idle loops to these components or set `data-mo-press`
/ `data-mo-rest` by hand. List what presses and breathes with `npx motionary doctor --breath [paths]` (exit 0, `--json`
for tools); the one-page rules are in `docs/MOTION.md`.
