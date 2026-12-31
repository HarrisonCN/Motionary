# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- `<mo-watch-crown>` (18.11): a time picker you set like a mechanical watch. Hold the crown and it comes out, roll it and the hands sweep through a gear train (the hour hand at a twelfth, a day-and-night disc at 6 o'clock at a twenty-fourth), let go and it runs on with the flick, settles on the step and seats with a glint. Also turn the hands with a finger, the wheel or the keys (it is a slider, 0–1439 minutes). `value`, `step`, `clock`, `label`; `usa:input` / `usa:change` `{ value, minutes }`; demo `showcase/watch-crown.html`, docs `docs/watch-crown.md`.
- `docs/design-spec.md` "The bar": the checklist every new component, card and motion is held to before it ships (one idea, a still frame that holds, motion with weight, believable light, every state designed, no generic AI look, the 18 rules, a frame-by-frame review). `<mo-watch-crown>` is the first piece made to it.

### Changed
- An eighth batch is redone to "The bar"; tags, attributes, events and CSS variables are unchanged. `<usa-cart-drawer>`: adding an item, the bag button takes it with a small dip and bounce and the badge pops on a spring; the drawer slides in on a firm spring over a softly blurred backdrop, its rows rising in one after another; a new row opens its space and slides in, a changed row glows softly while its count pops, and a removed row slides away as its space closes; drawn bag and close icons replace the 🛒 and × glyphs. Default looks that change for existing users: the button is a light tint of the text colour instead of `#f1f5f9`, the badge is `#E5484D` with a ring (new `--usa-cd2-ring`), the item placeholder is a cobalt tint instead of purple-to-cyan, and the changed-row glow is cobalt instead of purple; set `--usa-cd2-btn` to keep the old button.
- A ninth batch is redone to "The bar"; tags, attributes, events and CSS variables are unchanged. `<usa-kanban>`: a card sinks a touch under the finger, then lifts on a spring and follows the finger exactly, leaning into a fast move on a damped spring and swinging back when you stop; the column under it lights up, the landing slot is a soft recessed well, and the other cards glide out of the way on a spring that can be caught mid-way; on release the card flies into its slot while its lean and shadow settle. Keyboard moves glide too. Default looks that change for existing users: the focus ring, the held ring and the slot are cobalt instead of purple, the slot is a solid recessed well instead of a dashed box, and the columns are a tint of the text colour instead of grey.
- A seventh batch is redone to "The bar"; tags, attributes, events and CSS variables are unchanged. `<usa-product-gallery>`: changing photo, the new one slides in over the old from the side of travel on a spring, casting a soft shadow, while the old one drifts back a little and dims, as a page turned over a stack (before, the old photo vanished at once); the ring travels to the picked thumbnail with its front edge leading; the hover zoom eases in and follows the pointer softly; a small "2 / 4" plate on the stage says where you are. Default looks that change for existing users: the ring and focus are cobalt (`#2456E8`) instead of purple (`#7c5cff`), and the stage and thumbnails are a light tint of the text colour instead of slate grey; set `--usa-pg2-accent` to keep the old ring.
- A sixth batch is redone to "The bar"; tags, attributes, events and CSS variables are unchanged. `<usa-leaderboard>`: a row that climbs lifts off the list with a shadow and moves on a firm spring while the rows it passes slide aside more softly; its rank change pops in as a small chip; scores count up on an easing that slows into the final number; a soft cobalt tint fades behind the row that climbed, while the rows it passed only show their chip. Rows also measure their new places only once every row has moved, so each one now travels the right distance (before, rows could start from the wrong place and the climber sometimes did not move at all). `<usa-xp-bar>`: the fill springs to its new length with a lit edge and a sheen that runs along it; on a level-up the bar rushes to the end, a flash sweeps the track, the badge dips and pops on a spring as a gold ring spreads from it, and the bar refills with what is left over. Default looks that change for existing users: the "me" ring, avatars and the XP bar are cobalt (`#2456E8`) instead of purple (`#7c5cff`) and cyan, the level-up gold is `#F2B23E`, and rows and the track are a light tint of the text colour; set `--usa-lb-accent`, `--usa-lb-bg`, `--usa-xp-accent` or `--usa-xp-track` to keep the old ones.
- A fifth batch is redone to "The bar"; tags, attributes, events and CSS variables are unchanged. `<usa-dock>`: the size each item shows follows the pointer on a stiff spring instead of a fixed transition, so the wave trails a hair and settles; the bar keeps its height while icons rise above it; a click hops the item, lands it with a small squash and hops once more, lower; glass tiles with a lit top edge, a frosted label that rises in, and a dot under an item with `aria-current`. `<usa-add-to-cart>`: the button gives under the press and springs back; green spreads out from where it was pressed while the label lifts away and a drawn check comes in ahead of "Added"; when the hold ends the green drains back and the label settles in again. `<usa-reactions>`: the emoji pops on a spring with a small tilt that settles; the old count rolls out as the new one rolls in; a few copies drift up on gentle curves; the picker unfolds from the ＋ button, now a drawn smiley, with its emoji coming in one after another. Default looks that change for existing users: the dock's tiles, the button and the pressed reaction are cobalt (`#2456E8`) instead of purple (`#7c5cff`), the done state is `#2FA36B` instead of `#16a34a`, and pills are a light tint of the text colour; set `--usa-dock-item`, `--usa-atc-bg`, `--usa-atc-ok`, `--usa-rx-accent` or `--usa-rx-bg` to keep the old ones.
- A fourth batch is redone to "The bar"; tags, attributes, events and CSS variables are unchanged. `<mo-date-picker>`: the chosen day is one disc that travels to the day you pick on a spring, stretching a little along the way, instead of a new circle popping up; changing month, the old month slides away while the new one comes in from the side of travel and the month name rolls; today is a small dot under the number instead of a ring; quieter weekday row and nav buttons. `<mo-file-drop>`: a drawn tray icon whose arrow bobs while a file is over it, the zone lifts and its edge firms up, dropped files are set down in the list on a spring one after another, and a finished file trades its bar for a drawn check in a soft green ring. `<mo-notification-bell>`: the body swings from its crown as a damped pendulum and the clapper, now its own part, swings the other way a beat late; the badge pops on a spring; the list opens out of the bell and a new notice settles in at the top; cobalt unread marks, a calmer panel. Default looks that change for existing users: the date picker and file drop are cobalt (`#2456E8`) instead of purple (`#7c5cff`), the bell's unread marks are cobalt (new `--usa-nb-c`), its button is a light tint of the text colour instead of `#f1f5f9`, and the badge is `#E5484D` with a ring (`--usa-nb-ring`); set `--usa-dp-c`, `--usa-fd-c`, `--usa-nb-c` or `--usa-nb-bg` to keep the old ones.
- A third batch is redone to "The bar"; tags, attributes, events and CSS variables are unchanged. `<mo-star-rating>`: the star under the finger sinks a little while pressed, then gives way, rises past its size and settles; the stars before it lift in a short wave that runs back from it, and six fine rays glint off it in place of the burst of dots (no more spin); warmer gold with a soft shadow instead of the glow, a lighter preview while hovering, and the empty stars take the text colour, so they show on dark backgrounds too. `<mo-pagination>`: the ink's two edges travel on their own springs, the one in front stiffer, so it reaches toward the new page and the back edge catches up (no more squash of the whole pill); numbers that enter slide in on the same feel; a lit cobalt pill and tabular numbers. `<mo-disclosure>`: opening, the content follows a beat behind the height and settles; closing, it lets go first so text never squeezes; a finer chevron that takes the accent colour when open, dividers and cards drawn in the text colour. Default looks that change for existing users: the pagination and disclosure accents are cobalt (`#2456E8`) instead of purple (`#7c5cff`), and the stars are `#F2B23E` instead of `#fbbf24`; set `--usa-pg-c`, `--usa-disclosure-accent` or `--usa-star-on` to keep the old ones.
- Three more much-used parts are redone to "The bar"; tags, attributes, events and CSS variables are unchanged. `<mo-tab-bar>`: each edge of the indicator rides its own spring, the edge in front on a stiffer one, so it stretches toward the new tab and the back edge catches up, and a new pick mid-flight turns it round from where it is; the indicator is lit from above, the underline and glow styles colour the chosen label, and the glow is a soft halo instead of a neon ring. `<mo-stepper>`: the ink runs along the rail on a sampled spring (about 2% past, then it settles), the next step's ring draws itself only when the ink gets there, the check of the step it leaves strokes in, the dots are lit with tabular numbers and the rail is finer. `<mo-toast-stack>`: a toast arrives on a spring, the ones behind step back and hide their text so only their edges show, a hairline at the foot runs down the time left and stops while the stack is open, a short drag springs back, a flick throws it off the way it went; the card is frosted dark glass with drawn icons in tinted rings. Default looks that change for existing users: the tab bar and the stepper are cobalt (`#2456E8`) instead of purple (`#7c5cff`), and the toast card is translucent `rgb(24 26 31 / .95)` with a blur instead of solid `#111827`, with softer icon colours; set `--usa-tab-accent`, `--usa-st-c` or `--usa-tstack-bg` to keep the old ones.
- Three early, much-used parts are redone to "The bar" in `docs/design-spec.md`; tags, attributes, events and CSS variables are unchanged. `<mo-switch>`: the thumb rides a spring (a second tap catches it mid-flight), you can drag it and a flick decides the side, the fill trails the thumb on a slower spring, the bounce squash lands when the thumb arrives, the day / night thumb turns from sun to moon as it travels, one lamp lights thumb and track, and the default colour is cobalt (the liquid fill is ice to cobalt, no purple). `<mo-segmented>`: the thumb's position and width ride springs, it stretches with its speed and settles back, you can drag it along the track to the nearest segment, the labels no longer scale, and the pill accent is cobalt. `<mo-progress-ring>`: the arc moves on a spring and a new value mid-flight carries on from where the arc is, the number rides the same spring (never past the target) with a smaller per-cent sign, and the default colour is cobalt.
- Sixteen collection pages (sewing room, darkroom, post office, field kit, quiet room, everyday machines, workbench, shape studio, spatial & material, retro gadgets, desk toys, yuidot, the two guanmo pages, inspired and celebrate) import each part from its own entry (`dist/widgets/<name>.js`) instead of the whole widget library (`dist/components/widgets.js`, about 660 files and 6.3 MB unminified). A page now loads 12 to 56 files (140 KB to 1.4 MB), so on a first visit the parts appear at once instead of after several seconds of empty cards.
- Store home page (`showcase/index.html`): the Collections section ("Try every release right here") now has tabs for the five newest release pages too, Sewing room 18.10, Darkroom 18.9, Post office 18.8, Field kit 18.6 and A quiet room 17.34, eight live widgets each. They were only in the link row under the tabs, so the newest 60 widgets could not be tried from the home page.

### Fixed
- `<mo-liquid-lens>` centres short content in its box (and in the magnified copy, so the two stay lined up), so the drop starts over the content rather than over empty space below it.
- `<mo-liquid-lens>` is at least as tall as its drop (`size`), so the glass is no longer cut off at the top and bottom over short content such as its two-line demo.
- Ten more components get their own style class names, so no two component style sheets share a class any more (apart from the kit base classes shared on purpose): `<mo-contents-island>` `.usa-island*` → `.usa-cisl*`, `<mo-liquid-lens>` `.usa-lens*` → `.usa-lql*`, `<mo-orbit-gallery>` `.usa-orbit*` → `.usa-org*`, `<mo-peek-buddy>` `.usa-peek-card` → `.usa-pbd-card`, `<mo-spring-scrollbar>` `.usa-sbar*` → `.usa-ssb*`, `<mo-scrub-wave>` `.usa-scrub*` → `.usa-scw*`, `<mo-jelly-cube>` `.usa-jelly*` → `.usa-jcb*` (the inner `.usa-jelly-cube` stays), `<mo-desktop-windows>` `.usa-desk*` → `.usa-dkw*` (the older one here, since `.usa-desk` is the 17.25 desk kit's base class), `<usa-shortcut>` `.usa-sk*` → `.usa-kbs*` and `<usa-sketch-chart>` `.usa-sk*` → `.usa-skc*` (both older too, since `.usa-sk` is the 17.28 shape kit's base class). Custom properties such as `--usa-jelly-size` keep their names.
- Four components no longer share style class names with older ones, so each keeps its own look when both are on one page (the component gallery, or an app that uses both): `<mo-refract-bar>` now uses `.usa-rfb*` (was `.usa-rb*`, also `<mo-retro-button>`), `<mo-cable-connect>` uses `.usa-cbc*` (was `.usa-cc*`, also `<mo-chat-composer>`), `<mo-sand-player>` uses `.usa-sdp*` (was `.usa-sp*`, also the 17.27 spatial parts) and `<mo-breadcrumbs>` draws its list as `.usa-bcr-list` (was `.usa-bc-list`, also `<mo-bar-chart>`). Restyle those classes under their new names.
- Library home (`showcase/library.html`) on desktop: the search box and the buttons no longer run over the site links (Library, Animation store, Gallery, Design spec) at 1280 px, and 中文 stays on one line. The bar now gives the brand and the tools the room they need and the links the rest; between 1100 and 1240 px the search box is a little shorter.
- Store home page on phones: the top bar no longer pushes the Motionary name under its buttons or breaks 中文 onto two lines. Top-bar buttons keep their label on one line everywhere; under 560 px the logo alone stands for the brand, and under 440 px the Collections button gives way to the hero's "Try every release" link.
- `<mo-studio-rail>` drew nothing: its root used the class `usa-sr`, which is also the library's screen-reader-only class, so the whole rail was clipped to 1 px. The root is now `.usa-srl` (the `.usa-sr-*` part classes are unchanged); restyle `.usa-sr[data-collapsed]` and `.usa-sr[data-backdrop]` as `.usa-srl[…]`.
- Component gallery (`showcase/components.html`): the top bar no longer wraps labels ("组件库" stood one character per line) or cuts off Luminous and Playground; the six collection pages that sat unstyled at its end are now a row of links under the hero's platform list. The sticky call-to-action demo stays at the bottom of its own card instead of floating over the page.
- Gallery and library cards: the documented API now wins over a few widget and pack helpers that share its name. When the gallery (`showcase/gallery.js`) and the live cards (`showcase/thumb.js`) loaded the whole library, `components/widgets.js` and `components/fx2.js` were merged after `components.js`. So `flip` (the gallery's own card-widening and its Shuffle demo), `deviceTilt` (the Device tilt card) and `pageTransition` (the Page transition card) were the internal helpers of the same name, which take different arguments. `components.js` is now merged last. Device tilt also takes the light path now, and Page transition loads `components/page.js` there.
- Library: the 18 cards that need runtime modules (scroll scenes, text splitting, smooth scrolling, the GL scenes, Lottie, physics, drag-snap and the spatial instruments) now take the light path as well. `showcase/thumb.js` loads `motionary/runtime` and only the `runtime/<id>` modules a card lists in `requires`, then its own components; the whole-library load registers every runtime module for every such card. A third-party prerequisite is fetched by its component as before.
- Library: cards with a few lines of setup (a "wired" demo, such as Spring API, Timeline API, Loading bar or Smooth scroll) now take the light path too. `scripts/gen-light-entries.mjs` reads which helpers each wiring takes from the library and writes, into `showcase/catalog/light-entries.js` (`WIRE_HELPERS`), the smallest module that exports each very value the whole library would hand it; `thumb.js` loads those modules instead of everything. 71 of the 74 wired gallery cards qualify (Register effect keeps the whole library because it lists every registered effect; Device tilt and GL quad read helpers whose modules need a browser to inspect). A wiring that throws, or builds a component it did not load, reloads that card with the whole library.
- Library: more live cards load only their own code (the light path from #262). It now covers `<mo-fx>` (the element, its built-in effects and an entry per other effect the demo names), components that live in a category module such as `components/text.js` or `components/cards.js` (listed in the generated `showcase/catalog/light-entries.js`, `npm run gen:light-entries`), and components that build other components inside them (Moment Grid's tiles: the inner entries load in a second pass). 639 of the 749 library cards take it now, up from 469; they load 97 kB of JS on average (82 kB median) instead of the whole library's 7.5 MB. A card whose wiring needs the library's helpers, or whose effect lives only in a pack, still loads the whole library.

### Tests
- `test/redo-18-11-h.test.ts`: the redone cart drawer (drawn icons, the bag and badge timing, a new row opening its space, a changed row's glow and count, the drawer's spring and its rows' stagger, the backdrop fade cleared on reopen, reduced motion), its curve, and no purple left in its style sheet.
- `test/redo-18-11-i.test.ts`: the redone kanban (spring glides that start from where a card is seen, the press state, reduced motion), its curves, and no purple left in its style sheet.
- `test/redo-18-11-g.test.ts`: the redone product gallery (the new photo sliding in over the old, which leaves as a hidden copy; the ring's leading edge; the "2 / 3" plate; reduced motion), its curve, and no purple left in its style sheet.
- `test/redo-18-11-f.test.ts`: the redone leaderboard (the climber travelling the right distance with its lift, the rank chip, the passed rows not lifting) and XP bar (the fill's spring and sheen, the level-up flash and ring), their curves, reduced motion, and no purple left in their style sheets.
- `test/redo-18-11-e.test.ts`: the redone dock (the shown size following its target, the hop with its squash, reduced motion), add-to-cart (the fill spreading from the press point, the check) and reactions (the count rolling out as a hidden copy, the floats, the picker's stagger), their curves, and no purple left in their style sheets.
- `test/redo-18-11-d.test.ts`: the redone date picker (one disc travelling to the chosen day, the old month leaving as a copy without roles or focus, nothing under reduced motion), file drop (drawn tray, files set down one after another, the check in a ring) and notification bell (the body and the clapper swinging apart, the badge's spring), their curves, and no purple left in their style sheets.
- `test/redo-18-11-c.test.ts`: the redone pagination (the ink's travel and where it lands), star rating (the press, a pop without a spin, the wave running back from the chosen star, six rays) and disclosure (content a beat behind on opening and first to go on closing, not left faded), and no purple or old colours left in their style sheets.
- `test/redo-18-11-b.test.ts`: the redone tab bar (the edge in front leads, it lands on the tab, a new pick mid-flight carries on), stepper (the rail's spring, the next step lighting when the ink arrives and at once going back) and toast stack (drawn icons, the time line, toasts behind hiding their text, a short drag springing back, a flick throwing it), and no purple or old colours left in their style sheets.
- `test/redo-18-11.test.ts`: the springs of the redone switch, segmented control and progress ring (overshoot, trailing fill, landing of a drag, stretch with speed, a ring caught mid-flight), dragging the switch, the label of the ring, and no purple left in their style sheets.
- `test/watch-crown-18-11.test.ts`: the watch crown's arithmetic (time, gear train, facet light, crown roll, fling), the element (keys, crown, hands, wheel, code, disabled, its own SVG ids), the 18 rest and reduced motion, the catalog entry, its page and the bar in the design spec.
- `test/collection-pages-own-entries.test.ts`: no showcase page imports the whole widget library only to call `defineWidgets()`, every per-part import names a real entry and is used, and every widget a page shows is registered by that page.
- `test/css-class-clash.test.ts`: no class is defined by two component style sheets, apart from the kit base classes that are shared on purpose and pins that each renamed class now has one style sheet.
- `test/browser/visible-fixes-18-r8.spec.mjs`: the library top bar at 1120, 1280 and 1440 px keeps the links, search and buttons apart, on one line, with no sideways scroll.
- `test/browser/visible-fixes-18-r8.spec.mjs`: the store's top bar fits 390 and 500 px wide screens with one-line buttons and the brand clear of them.
- `test/browser/parts-17-12.spec.mjs`: the five new tabs open their pages and every card's element is defined and built; the walk through the older tabs starts after them. The tab-position checks in the release tests move down by five.
- `test/browser/visible-fixes-18-r8.spec.mjs`: the Studio Rail card has a real size, no clip and its backdrop; the gallery's top bar stays on one row with the collection links in the hero; the sticky call-to-action demo is positioned inside its card. `test/six-scenes-18-7.test.ts`: the rail root is `.usa-srl`, not `.usa-sr`.
- `test/library-light-path.test.ts`: the public API is merged last in both whole-library loads, and the wired cards that read a shared name get the documented module.
- `test/browser/press-actions-17-30.spec.mjs`: "something moves" now also counts animations that started on or inside the target, not only ones still running when a sample is taken. At the page's fast speed an effect can last under 250 ms, which fits between two `expect.poll` samples (0, 100, 350 ms) when it starts a frame late, as WebKit did on main for the switch knob.
- `test/library-light-path.test.ts`: every runtime id a gallery card requires ships as `dist/runtime/<id>.js`, and `thumb.js` loads only those.
- `test/browser/home-perf-18-7.spec.mjs`: each card with runtime prerequisites renders on the light path, and with no more page errors than the whole library (Chromium).
- `test/library-light-path.test.ts`: `WIRE_HELPERS` lists exactly the names each wiring reads, from modules the package exports (never the whole-library entries); `wireNeeds` gives up on a `lib` it cannot follow; `thumb.js` falls back to the whole library when a light wiring fails.
- `test/browser/home-perf-18-7.spec.mjs`: every card in `WIRE_HELPERS` renders on the light path (Chromium).
- `test/library-light-path.test.ts`: `light-entries.js` matches the manifest and the package exports, and more than 80 % of library cards can take the light path; `test/browser/home-perf-18-7.spec.mjs` walks `<mo-fx>`, category-module and Moment Grid cards on it.
- `test/widgets-6-4.test.ts`: the light & materials surface-effects test gets a 30 s budget; it took 4.5–5.1 s on Node 20 runners against vitest's 5 s default (2.2–2.8 s on Node 22/24).

## [18.10.0] - 2026-12-26 — Sewing room

Release: builds on 18.9.0 (#264). New widgets only, nothing breaking: no existing component changes behaviour; `<html data-mo-era="17">` and `prefers-reduced-motion: reduce` are honoured by every new piece.

### Added
- Sewing room: twelve sewing-room pieces registered with `defineWidgets('18.10')`, each a real control with its own arithmetic: `<mo-sewing-machine>` (stitch length and zigzag width dials, a held Sew that adds up the seam, stitches per inch, Cut thread), `<mo-thread-tension>` (a 0–9 dial; the lock moves to the middle, the top or below by fabric weight), `<mo-steam-iron>` (temperature to care-label dots, steam from two dots, a warning when too hot for the fabric), `<mo-bobbin-winder>` (hold Wind; what a bobbin holds by thread weight, and it stops when full), `<mo-seam-gauge>` (a marker that snaps to 6, 10, 15 and 25 mm, with inches to the nearest eighth), `<mo-size-chart>` (bust, waist and hip pick the size to cut and say which decided it; bring your own chart), `<mo-fabric-bolt>` (unroll and it quotes in 10 cm steps with the price and the area), `<mo-embroidery-hoop>` (cross-stitch on an 8 × 8 pattern, one tab stop; it counts mistakes and says when it is done), `<mo-knitting-counter>` (rows, the row within the pattern repeat and repeats done), `<mo-button-gauge>` (button sizes in lignes to millimetres and the buttonhole), `<mo-grainline>` (turn a pattern piece; it snaps to the straight grain, the bias and the cross grain and gives the stretch) and `<mo-button-sewing>` (two pairs of holes make a cross or parallel bars; a pair that leaves a hole bare is refused).
- Built on the 18 helpers: every pressable part uses `pressFeel()` (18.1); the tension pointer and lock, the iron's warmth, the bobbin's thread, the gauge's marker, the fabric roll, the row count and the pattern piece follow their value on `spring.alive` and then stand still; the parts that give off light (the sewing machine's lamp, the iron's soleplate while it is hot) use `restFeel()` with the rest family `glow` (light ±3 %, on screen only, inside the page cap of six). The kit reuses the 18.6 field helpers through `sew-kit-18.ts`. `npx motionary doctor --breath` knows all twelve (press group `sewing`).
- `showcase/sewing-room.html`: the twelve pieces in three groups with a live event log and a "how it's made" note each; `docs/sewing-room-18-10.md`; Store and gallery cards.

### Tests
- `test/sewing-room-18-10.test.ts`: the arithmetic (stitches, tension, iron dots, bobbins, allowances and inches, sizes, fabric quotes, the hoop, repeats, lignes, grain and stretch, button patterns) and per element keyboard, pointer, events, ARIA, the press marker, the `glow` rest marker, reduced motion and a `data-mo-era="17"` regression. Browser spec `test/browser/sewing-room-18-10.spec.mjs`: every piece by keyboard and pointer, the gauge's marker standing still once it has settled, and nothing looping under reduced motion.

### Size
- Each piece is its own entry (`motionary/widgets/<name>`); the shared kit is one chunk. Measured sizes are in `docs/size-report.json` once the distribution sync has run.

## [18.9.0] - 2026-12-22 — Darkroom

Release: builds on 18.8.0 (#263). New widgets only, nothing breaking: no existing component changes behaviour; `<html data-mo-era="17">` and `prefers-reduced-motion: reduce` are honoured by every new piece.

### Added
- Darkroom: twelve darkroom pieces registered with `defineWidgets('18.9')`, each a real control with its own arithmetic: `<mo-enlarger-timer>` (f-stop timing in thirds of a stop from a base time, Expose counts down, Stop cuts it short), `<mo-safelight>` (a switch and an amber or red filter; it says whether the filter is safe with the paper or film you are handling, from a simple guide), `<mo-process-trays>` (developer, stop and fixer; each tray's time must run out before the print moves on, and the picture comes up in the developer), `<mo-film-advance>` (the lever winds on a frame, S to E, then stops; Rewind), `<mo-step-wedge>` (a densitometer probe over 21 steps reads density and the light let through), `<mo-negative-carrier>` (quarter turns and a flip, the shortest way round), `<mo-test-strip>` (bands half a stop apart or by one step; pick the best for its time), `<mo-lens-aperture>` (whole stops; it keeps your exposure as the time halves or doubles), `<mo-chem-thermometer>` (the developing time for the temperature from the time at 20 °C; a warning outside 18 to 24 °C), `<mo-enlarging-easel>` (two blades and a corner set the picture size and the borders), `<mo-paper-trimmer>` (set the guide and cut strips off the sheet) and `<mo-paper-safe>` (sheets only come out while the drawer is open).
- Built on the 18 helpers: every pressable part uses `pressFeel()` (18.1); the safelight's switch, the picture in the developer, the advance lever, the probe, the negative, the aperture ring and iris, the thermometer's column, the easel's blades, the trimmer's arm and the paper safe's drawer follow their value on `spring.alive` and then stand still; the parts that give off light (the timer's display, the safelight while it is on, the light box under the step wedge) use `restFeel()` with the rest family `glow` (light ±3 %, on screen only, inside the page cap of six). The kit reuses the 18.6 field helpers through `dark-kit-18.ts`. `npx motionary doctor --breath` knows all twelve (press group `darkroom`).
- `showcase/darkroom.html`: the twelve pieces in three groups with a live event log and a "how it's made" note each; `docs/darkroom-18-9.md`; Store and gallery cards.

### Tests
- `test/darkroom-18-9.test.ts`: the arithmetic (f-stop timing, filters, the tray clock and the image coming up, the frame counter, densities, orientations, strip times, apertures, time and temperature, easel borders, the trimmer, the paper safe) and per element keyboard, pointer, events, ARIA, the press marker, the `glow` rest marker, reduced motion and a `data-mo-era="17"` regression. Browser spec `test/browser/darkroom-18-9.spec.mjs`: every piece by keyboard and pointer, the probe standing still once it has settled, and nothing looping under reduced motion.

### Size
- Each piece is its own entry (`motionary/widgets/<name>`); the shared kit is one chunk. Measured sizes are in `docs/size-report.json` once the distribution sync has run.

## [18.8.0] - 2026-12-22 — Post office

Release: builds on 18.6.0 (#257) and is also the first release with the 18.7 work (#261, #262), listed under 18.7.0 below; 18.7.0 was not published on its own. New widgets only, nothing breaking: no existing component changes behaviour; `<html data-mo-era="17">` and `prefers-reduced-motion: reduce` are honoured by every new piece.

### Added
- Post office: twelve counter pieces registered with `defineWidgets('18.8')`, each a real control with its own arithmetic: `<mo-postage-scale>` (a letter scale with a postage table, `rates` for your own tariff; the price turns red past the last band), `<mo-wax-seal>` (hold Press seal until the wax sets; Break seal), `<mo-postmark>` (a date wheel, a day or a week a key, and a canceller that inks the town and the date), `<mo-pigeonholes>` (nine holes A to J; drop each letter where its code starts), `<mo-po-box>` (a 40-number combination dial; three right numbers open the door), `<mo-stamp-sheet>` (tear stamps off from the bottom right, New sheet), `<mo-franking-meter>` (four number wheels and Print), `<mo-pneumatic-tube>` (pick a station and Send; the capsule arrives after 600 ms plus 350 ms a stop), `<mo-parcel-twine>` (four wraps, then the knot), `<mo-letter-opener>` (the blade only cuts forwards; at the far end the letter rises out), `<mo-mail-bag>` (a meter in letters and kilograms that says Full) and `<mo-mail-slot>` (a letterbox flap that swings in and falls back shut).
- Built on the 18 helpers: every pressable part uses `pressFeel()` (18.1); needles, dials, flaps, capsules, knots, ink and letters follow their value on `spring.alive` and then stand still; the parts that give off light (the candle under the wax, the meter's display, the lit lamp of the tube) use `restFeel()` with the rest family `glow` (light ±3 %, on screen only, inside the page cap of six). The kit reuses the 18.6 field helpers (`fieldPress`, `fieldGlow`, `fieldFollow`, `fieldHold`) through `post-kit-18.ts`. `npx motionary doctor --breath` knows all twelve (press group `post`).
- `showcase/post-office.html`: the twelve pieces in three groups with a live event log and a "how it's made" note each; `docs/post-office-18-8.md`; Store and gallery cards.

### Tests
- `test/post-office-18-8.test.ts`: the arithmetic (bands, rates, the seal, dates, sorting codes, the dial, the wheels, the tube's time, twine, the bag) and per element keyboard, pointer, events, ARIA, the press marker, the `glow` rest marker, reduced motion and a `data-mo-era="17"` regression. Browser spec `test/browser/post-office-18-8.spec.mjs`: every piece by keyboard and pointer, the needle standing still once it has settled, and nothing looping under reduced motion.

### Size
- Each piece is its own entry (`motionary/widgets/<name>`); the shared kit is one chunk. Measured sizes are in `docs/size-report.json` once the distribution sync has run.

## [18.7.0] - 2026-12-20 — Six scenes and the rebuilt wall

Not published on its own: these changes reached npm and the GitHub releases with 18.8.0.

### Added
- Six scenes: six widgets registered with `defineWidgets('18.7')`, rebuilt from a clip that Dario (@dariosolenne) shared on X on 2026-12-19 (original code, no code, art or wording from it): `<mo-glass-folder>` (a frosted glass pocket whose papers fan out on hover; light, frost and dark tones and a locked folder), `<mo-sand-player>` (a glass player over a raked sand garden whose rings swell while it plays), `<mo-frost-card>` (a weather card with ice ferns on its glass, a warm spot under the pointer and a road-surface chart you can scrub), `<mo-studio-rail>` (an app sidebar whose active item becomes a white tab joined to a slim rail, sliding on a spring; folds to icons), `<mo-fluted-glass>` (a picture through reeded glass, flutes leaning after the pointer) and `<mo-particle-orb>` (an AI orb of points that flows between six stage shapes with status chips). Helpers in `scenes-kit-18.ts`; docs in `docs/six-scenes-18-7.md`.
- Library home page: every rebuilt piece (81 so far, any catalog item with `inspiration`) is now laid out live in a "Rebuilt" section right on `showcase/library.html`, grouped by source with a link to the original, plus a sidebar entry that jumps to it. No extra page to open; the older demo pages keep working as deep links. `replicaGroups()` / `isReplica()` in `showcase/library-data.js`.

### Fixed
- `<mo-sand-player>` and `<mo-ascii-print>` size themselves from their own width (they are size containers), so inside a parent that centres its children, like every showcase stage and the library workbench, they shrank to a sliver. Both now fill the width they are given (`width: 100%` on the host); in normal page flow nothing changes.
- Library cards: a long tag name under a card made the card's column wider than the card, so the live preview was cut off on the right and the cards in a row came out at different sizes. The card column is now `minmax(0, 1fr)` and the caption truncates.
- Library home page speed: every live card used to load and parse the whole library (711 modules, 7.5 MB of JS) in its own frame, so a screen of cards parsed tens of megabytes and the page stuttered. A card whose demo needs only its own components (no wiring, no runtime prerequisites; all 81 rebuilt pieces and 445 of the 725 library cards) now loads just those entries, `dist/widgets/<name>.js` with their chunks: 108 kB at the median for the rebuilt pieces, 213 kB on average. If any component in the demo is still undefined after that, the card loads the whole library as before. `?thumbs=full` on the library page (or `&load=full` on a preview) keeps the old way, for comparison.
- Library home page: a card scrolled off screen stops moving. The page tells each live frame whether it is on screen, and an off-screen frame holds its requestAnimationFrame callbacks and pauses its CSS / Web Animations and videos; everything resumes where it was when the card comes back. With reduced motion, a card shows its first moments and then holds still.
- Live previews (`showcase/thumb.html`): a wall of cards asks for many modules at once and a busy connection can drop one, which left "Preview unavailable offline" on a few cards. A preview now reloads itself up to twice, a little later each time, before showing that message.

### Tests
- `test/browser/home-perf-18-7.spec.mjs` (Chromium): the home page with light cards against `?thumbs=full` (long tasks, frame rate, light-path count), an off-screen card holding still and resuming, and every rebuilt piece rendering on the light path with nothing left undefined.
- `test/six-scenes-18-7.test.ts`: the kit maths (fan, rings, series, chart path, frost branches, rail parsing, flutes, orb shapes) and per element markup, ARIA, keyboard and events; `replicaGroups()` covers every rebuilt piece once.

## [18.6.0] - 2026-12-14 — Field kit

Release: builds on 18.5.0 (#256). New widgets only, nothing breaking: no existing component changes behaviour; `<html data-mo-era="17">` and `prefers-reduced-motion: reduce` are honoured by every new piece.

### Added
- Field kit: twelve outdoor instruments registered with `defineWidgets('18.6')`, each a real control with its own arithmetic: `<mo-compass>` (bearing slider that snaps to the eight points), `<mo-barometer>` (950–1050 hPa with the dial words and a brass set hand for the trend), `<mo-rain-gauge>` (meter with a hold-to-repeat Shower button, overflow and Empty), `<mo-anemometer>` (cups with spin-up and coast-down inertia, Beaufort force by name, Gust), `<mo-sundial>` (true hour lines for the latitude, `now` follows the clock), `<mo-campfire>` (heat that burns down, logs, embers that cool), `<mo-star-finder>` (planisphere: local sidereal time and the constellations up for that night), `<mo-trail-map>` (stepper whose walker follows the path by length), `<mo-lantern>` (dimmer, the pool of light by the square root of the level), `<mo-kite>` (spinbutton with accelerating reel buttons; height from line and wind), `<mo-binoculars>` (focus ring, blur in dioptres, "In focus" once) and `<mo-firefly-jar>` (counter; fireflies keep their places and only glow). Demo `showcase/field-kit.html`, docs `docs/field-kit-18-6.md`, Store cards, per-entry entry points and size budget lines.
- Built on the 18 helpers: every pressable part uses `pressFeel()` (18.1); needles, hands, shadows, water, walkers, kites and blur follow their value on `spring.alive` and then stand still; the parts that give off light use `restFeel()` with the new rest family `glow` (light ±3 %, on screen only, inside the page cap of 6). `doctor --breath` lists the twelve (press group `field`).

### Tests
- `test/field-kit-18-6.test.ts`: the arithmetic (headings, spring, Beaufort, hour lines, sidereal time, trail length, focus), and per element keyboard, pointer, events, ARIA, the press marker, the `glow` rest marker, reduced motion and a `data-mo-era="17"` regression. Browser spec `test/browser/field-kit-18-6.spec.mjs`.

### Size
- Each instrument is its own entry (`motionary/widgets/<name>`); the shared kit is one chunk. Measured sizes are in `docs/size-report.json` once the distribution sync has run.

## [18.5.0] - 2026-12-13 — Breath tools and hand-over

Release: builds on 18.4.0 (#255). Tooling and docs only: no component behaviour changes, nothing breaking; `<html data-mo-era="17">` and `prefers-reduced-motion: reduce` are untouched.

### Added
- `npx motionary doctor --breath [paths…] [--json]`: lists every pressable (18.1, 18.2) and breathing (18.3, 18.4) component in HTML, JSX, Vue and Svelte source (`<mo-*>` and `<usa-*>` names) with its press group and rest family, marks those that stay still (a badge without `pulse`, a chart without `live`, a paused aurora), and says which file has more parts that can breathe than the page cap of 6 and which pins `data-mo-era="17"`. It only lists: exit code 0. Exported from `bin/motionary.mjs`: `BREATH_PARTS`, `BREATH_CAP`, `doctorBreath()`, `breathSummary()`.
- `showcase/life.html` chapter 08: real components (switch, checkbox, progress, a pulsing badge, aurora) and a live list, read every half second, of the page elements marked `data-mo-rest`.
- `docs/MOTION.md`: the 18 rules on one page for people and coding agents; the `skills/motionary` agent skill, `docs/life-and-breath.md`, `docs/deprecations-v18.md` and `docs/ROADMAP.md` point to it.

### Fixed
- Rest-breathing parts now re-read who may breathe when the page hands the breath over: `getBreath().focus(el)` dispatches `mo-breath-focus` on `document` when the focus changes, and the 18.3/18.4 rest feel listens. Before, a part that was held still by another focus never started when the focus came to it (found by the firefox and webkit showcase spec).

### Tests
- `test/breath-tools-18-5.test.ts` (7 tests; the 7th covers the focus hand-over, fail-before 1 of 7): the part table agrees with the families in `rest-feel.ts` and the cap; the scan (lines, conditions, docs skipped, `mo-*` names); the summary and the cap; the routing, JSON and help; the showcase chapter, MOTION.md, skill and version. Fail-before: 6 of 6 failed on 18.4.0.

### Size
- Library bundles grow by a few dozen bytes (the focus event); the rest is the CLI, the showcase and docs. The measured sizes are in `docs/size-report.json` once the distribution sync has run.

## [18.4.0] - 2026-12-13 — Rest states II: surfaces

Release: builds on 18.3.0 (#254). Visual only and not breaking: values, events and their timing are the same; `<html data-mo-era="17">` keeps the 17 behaviour and `prefers-reduced-motion: reduce` keeps everything still.

- 18.4 rest states (rules 2, 3, 6 and 7 of Life & breath) for the surface families, through the shared `restFeel()` helper (`src/components/physics/rest-feel.ts`, four new families `background`, `gallery`, `glass`, `card`): the `<usa-aurora>` backdrop layer breathes in light (±3 %) unless `paused`; `<usa-carousel>` (more than one slide) and the `<usa-liquid-glass>` pane breathe in volume (0.6 %); the first `<usa-card>` of a group (not flipped, expanded or busy) breathes in volume (0.6 %; no filter, so 3D flips are untouched). Loops are CSS lined up on the page breath; rest halves them, sleep stops them.
- New in the helper: a part that is off screen does not breathe (`opts.offscreen`, IntersectionObserver) and at most `REST_FEEL_MAX_ACTIVE` = 6 parts breathe on a page at once (a freed place goes to the next waiting part; `restFeelCount()`). The cap also covers the 18.3 families.
- `test/rest-feel-18-4.test.ts` (27 tests): per surface the marker and alignment, off screen, reduced motion, a `data-mo-era="17"` regression, the focus rule and cleanup; quiet parts; the page cap. Fail-before: 15 of 27 failed on 18.3.0 (the others are quiet-part and cap checks). Browser spec `test/browser/rest-feel-18-4.spec.mjs` (chromium, firefox, webkit).
- Size budget: no caps in force; the measured sizes before (18.3.0) → after (18.4.0) are in `docs/size-report.json` once the distribution sync has run.

## [18.3.0] - 2026-12-13 — Rest states I: data and status

Release: builds on 18.2.0 (#253). Visual only and not breaking: values, events and their timing are the same; `<html data-mo-era="17">` keeps the 17 behaviour and `prefers-reduced-motion: reduce` keeps everything still.

### Added
- 18.3 rest states (rules 2, 3, 6 and 7 of Life & breath) for the data and status family, through the new shared helper `restFeel()` (`src/components/physics/rest-feel.ts`): the *live* part breathes with the page as a CSS loop lined up on the page breath (nothing is written per frame) and changes only volume, light or shadow: `<usa-progress>` while it is still filling (determinate, below 100 %, no `state`): light ±3 %; `<usa-badge pulse>`: volume 1.5 %; the newest toast of `<usa-toaster>`: volume 0.6 % and shadow ±8 %; the newest bar of `<usa-bar-chart live>` (new `live` attribute): light ±3 %; a running live activity (`running`, visible, not disabled): volume 0.6 % and shadow ±8 %.
- Rest: after 45 s without input the page breath gets shallower (`html[data-mo-breath="rest"]`, half the depth), after 3 minutes or in a hidden tab it stops (`sleep`, the loop pauses) and input wakes it. One thing at a time: when the page names another element with `getBreath().focus(el)`, these parts stay still. A marked part carries `data-mo-rest="<family>"`.

### Tests
- `test/rest-feel-18-3.test.ts` (22 tests): per family the marker and alignment, reduced motion, a `data-mo-era="17"` regression and the focus rule; quiet parts (finished, paused or errored bar, plain badge, chart without `live`); the newest-toast hand-over; and the 45 s / 3 min / hidden-tab timing on a fake clock. Fail-before: 7 of 22 failed on 18.2.0 (the rest are pure-maths and quiet-part checks). Browser spec `test/browser/rest-feel-18-3.spec.mjs` (chromium, firefox, webkit).

### Size
- Budget references unchanged (`size-budget.json`; the size policy reports, it does not cap). Measured sizes are in the PR and the CI size report.

## [18.2.0] - 2026-12-12 — Press feel II: cards, navigation and menus

Release: builds on 18.1.0 (#252). Visual only and not breaking: values, events and their timing are the same; `<html data-mo-era="17">` keeps the 17 behaviour and `prefers-reduced-motion: reduce` keeps everything still.

### Added
- 18.2 press feel (rule 4 of Life & breath) for the next family, using the shared `pressFeel()` helper from 18.1: `<usa-tabs>` (the pressed tab, 97 %), `<usa-filter-chips>` (the chip, 96 %), `<usa-expand-cards>` (the panel head, 98 %), `<usa-menu>` (the item, 97 %; not a disabled one), `<usa-fab>` (the main button and, while open, the actions, 96 %), `<usa-navbar>` (links and buttons inside the bar, 97 %) and `<usa-card>` (only cards that act on a press: `effect="expand"`, or `flip` with `trigger="click"`; 98.5 %; a button or link inside the card keeps its own press). Each part sinks over 70 ms while held and settles on `spring.alive` after the release; dragging the pointer out of the part eases it back without landing. Pointer only: the keyboard paths of these components are unchanged. There is no icon-button component in the library, so none is touched.

### Tests
- `test/press-feel-18-2.test.ts` (36 tests): per component the pointer sink and spring.alive settle, drag-out without landing, reduced motion and a `data-mo-era="17"` regression; plus hover-only cards, buttons inside cards, FAB actions while closed and tabs selecting the same in both eras. Fail-before: 17 of 36 failed on 18.1.0.

### Size
- Budget references unchanged (`size-budget.json`; the size policy reports, it does not cap). Measured sizes are in the PR and the CI size report.

## [18.1.0] - 2026-12-12 — Press feel I: form controls

Release: builds on 18.0.0 (#251). Visual only and not breaking: values, events and their timing are the same; `<html data-mo-era="17">` keeps the 17 behaviour and `prefers-reduced-motion: reduce` keeps the controls still.

### Added
- 18.1 press feel for the form controls (rule 4 of Life & breath, `docs/life-and-breath.md`): `<usa-switch>` (the track), `<usa-checkbox>` (the box), `<usa-segmented>` (the pressed segment), `<usa-slider>` (the thumb), `<usa-number-stepper>` (the − / + buttons), `<usa-select>` (the trigger) and `<usa-combobox>` (the field) sink to 96 % over 70 ms while held and settle on `spring.alive` (stiffness 140, damping 18, mass 1: about 3 % overshoot) after the release. Space / Enter press them too (Space only for the checkbox; none for the slider, the combobox field and the native select, whose keys move the value, type or open the browser's own list). A cancelled pointer (`pointercancel`, or leaving the control while held) eases back without the overshoot. The animation uses the individual `scale` property, so it composes with each control's own transforms; `data-mo-press` sits on the part while it is held.
- `<usa-checkbox>`: the box's pop after a toggle settles on `spring.alive` in the 18 era (the 17 era keeps `bouncy`).
- The shared helper behind it, `pressFeel()` / `pressFeelActive()` with `PRESS_FEEL_SPRING`, `PRESS_FEEL_SINK` (0.96), `PRESS_FEEL_SINK_MS` (70) and `PRESS_FEEL_ATTR`, in `src/components/physics/press-feel.ts`, so later 18.x families use the same press.

### Tests
- `test/press-feel-18-1.test.ts` (39 tests): pointer sink and spring.alive settle, cancel without landing, Space / Enter, disabled parts, values and events unchanged, reduced motion, and a `data-mo-era="17"` regression per control. `test/browser/press-feel-18-1.spec.mjs` runs the press, the keyboard, the 17 era and reduced motion in Chromium, Firefox and WebKit.

### Size
- Budget references unchanged (`size-budget.json`; the size policy reports, it does not cap). Measured sizes are in the PR and the CI size report.

## [18.0.0] - 2026-12-11 — Life & breath

Release: builds on 17.34.0 (#244). 18.0 changes how the defaults feel; nothing is removed. Every `<mo-*>` / `<usa-*>` name, API and import path from 17.x keeps working, and `<html data-mo-era="17">` keeps the 17 feel on a page. The last 17.x (17.34.0) is `v17-lts`. Each change and its switch: `docs/deprecations-v18.md`; steps: `docs/migrating-to-v18.md`.

### Migrating from 17.x
- Find what changes in your code: `npx motionary doctor --v18` (motion token reads, loaders without `duration`, `staggerChildren()` without `variance`).
- Keep the 17 feel on every page: `npx motionary migrate --to 18` (dry run), then `--write` (adds `data-mo-era="17"` to `<html>` in `.html` pages, a `.bak` first). Apps that render `<html>` in code add the attribute there or call `setMotionEra('17')` once at start-up.
- Keep single changes off and take the rest: `variance: 0` (stagger), `duration="…"` on a loader or `getBreath().configure({ sync: false })` (idle-sync), `configure({ rest: false })` (rest-sleep), `breathe="on"` (one-breathes), `MOTION_TOKENS_17` / `motionTokenSetForEra('17')` (tokens).
- Tests and screenshots that depend on exact timings: pin `data-mo-era="17"` in the test setup, or the single switches above.
- CDN URLs pinned to a major move to `@18` (`https://cdn.jsdelivr.net/npm/motionary@18/dist/…`); `@17` keeps serving 17.x. `RUNTIME_VERSION` is `18.0.0`, `RUNTIME_CDN` names `@18`, and the scene and timeline JSON schema ids name `@18`.

### Changed (announced in 17.33)
- 18.0 defaults: a page without `data-mo-era` now gets the 18 feel (`DEFAULT_MOTION_ERA` is `'18'`); `<html data-mo-era="17">` or `setMotionEra('17')` keeps the 17 feel. Nothing is removed. `MOTION_TOKENS` and `MOTION_TOKENS_2` are the 18 scale (fast 180, normal 360, slow 720, slower 1100, slowest 2200 ms, `easing.standard` is the exhale, the emphasis spring is `spring.alive`); the 17 scale stays as `MOTION_TOKENS_17` and `MOTION_TOKENS_2_17`, and `motionToken()` reads it by itself on a 17 page. `staggerChildren()` varies by 0.12 unless `variance: 0`. The eight loaders without `duration` follow the page breath (5.5 s or a whole fraction of it, lined up with a negative delay, paused while the breath sleeps); `duration="…"`, `breath.configure({ sync: false })`, a 17 page or reduced motion keep their own lap (new helpers `breathLap`, `breathShift`, `loaderFollowsBreath`). `<usa-button>` with `deform` squash, dent or gooey sinks 1.5 % for 70 ms after the release, then settles on `spring.alive` (`SPRING_ALIVE`, `PRESS_SINK`, `PRESS_SINK_MS`). The Liquid glass stays exactly the original unless the page names `data-mo-era="18"` itself or a part has `breath="page"`. `docs/motion-tokens.css`, `docs/motion.tokens.json` and the Figma plugin carry the 18 values. Details and every switch: `docs/deprecations-v18.md`.

### Added
- 18.0 guanmo moments, part 2: fourteen more widgets from 观默's clips (2026-12-01 to 2026-12-09), registered with `defineWidgets('18.0')`: `<mo-drop-control>` (a glass that fills one drop at a time), `<mo-cable-connect>` (drag a plug into its socket), `<mo-warm-moment>` (eight warm lights), `<mo-fluff-mascot>` (a furry mascot with moods), `<mo-jelly-switch>`, `<mo-tick-gauge>` (ticks, a counting number and rising bars), `<mo-peel-button>` (peel the film, then press), `<mo-refract-bar>` (a glass tab bar with a flowing drop), `<mo-glance-card>` (20 watch glance cards), `<mo-flow-edge>` (a flowing rainbow edge while work runs), `<mo-ribbon-player>` (a glass player over a flowing ribbon), `<mo-download-glow>`, `<mo-bunny-state>` (loading, failed, empty, success) and `<mo-paw-refresh>` (pull to refresh with a cat paw). Same demo page and notes.
- 18.0 guanmo moments, part 1: nine new widgets rebuilt from clips 观默 (@guanmo_ai) shared on X (2026-12-03 to 2026-12-08), registered with `defineWidgets('18.0')`, each with its own entry: `<mo-line-loop>` (42 looping line icons on frosted tiles), `<mo-light-loader>` (36 wireframe solids lit by a roaming light), `<mo-pixel-status>` (12 agent states as a pixel glyph and a shimmering word), `<mo-agent-run>` (an AI run as a timeline of stages, then Done with the total), `<mo-dot-matrix-gen>` (an image-generation pill with an 8 × 8 LED matrix), `<mo-agent-desk>` (a three-pane agents app that runs by itself, optional sound), `<mo-moment-tile>` and `<mo-moment-grid>` (the two "36 interactions" walls, 72 tiles) and `<mo-light-study>` (five studies of light in motion). Loops run on the 18 page breath and share the page clock; reduced motion stills them. Demo `showcase/guanmo-18.html`, notes in `docs/guanmo-18.md`.
- Liquid glass breathes (opt-in, so the glass stays the original by default): on a page that names `<html data-mo-era="18">` one glass part breathes at rest, the one `breath.focus()` names, else the first with `breath="page"`, else the first glass card. It swells by 0.6 % and takes about 3 % more light on the page breath (5.5 s, lined up with `motionary/runtime/breath` when it runs), halves while the page rests, and stops when it sleeps and under reduced motion. A CSS loop, nothing per frame. New attribute `breath` (auto | page | off) on the card, button, action button, badge, switch, checkbox, slider, tabs, button group, slide to confirm, input, accordion and date reel. Without the 18 era or `breath="page"` the glass is exactly the original. Notes in `docs/liquid-glass-kit.md`.

### Showcase (no library change)
- Showcase playground: the same "npm + build (Vite)" tab (`npm + 构建（Vite）`) in the code export, after "HTML (no build)". It gives the install, an entry with the define calls of the effects you stacked, the page with your markup, and `npx vite build`. No library change.
- Showcase code drawer: a new tab, "npm + build (Vite)" (`npm + 构建（Vite）`), next to "HTML (no build)". It is the whole path for a project with a build step: `npm install motionary` and Vite, the entry module with its define calls, the page with the markup, then `npx vite` and `npx vite build`. Every gallery part, Store card and release page drawer has it. No library change.
- Showcase: the library rests when nobody is there (`showcase/rest.js`). It follows the shared breath's state: after 45 s without input the live card previews slow to half speed, after 3 minutes (or in a hidden tab) they slow almost to a stop and a quiet note says the page is resting, and any input wakes them back up to speed over about a second. The previews are slowed with the workbench's time warp, so no component is touched. Reduced motion changes nothing. No library change.

## [17.34.0] - 2026-12-11 — A quiet room

Release: builds on 17.33.0 (#238) and also ships the Liquid glass kit (#241); the first widget set that follows the 18.0 page breath, while every default stays 17. The 18.0 previews merged before this release (listed under Unreleased) are in the package too, still opt-in.

- 17.34 a quiet room: twelve calm widgets, each a working control, registered with `defineWidgets('17.34')` and one entry each (`motionary/widgets/<name>`): `<mo-candle>` (light it, blow it out with a click or a draft from the pointer, the wax burns down over `burn` minutes), `<mo-lava-lamp>` (warm blobs rise, cool and sink, seeded), `<mo-breath-guide>` (box, 4-7-8, slow breathing or your own pattern, with spoken phases for screen readers), `<mo-heart-monitor>` (a live ECG trace you set from 20 to 250 bpm, with an optional beep and an alarm outside the safe range), `<mo-houseplant>` (soil dries over `dry-hours` hours, the leaves droop, water it), `<mo-wind-chime>` (tubes tuned to `notes`, rung by a sweep of the pointer, the keyboard or the breeze), `<mo-lighthouse>` (real light characteristics such as `Fl(2) W 10s`, `Oc(2) R 8s`, `Iso G 4s`, read aloud in words), `<mo-tea-cup>` (five teas with their own water and steeping times, cools by Newton's law, says when it is ready to sip), `<mo-pendulum-clock>` (runs while wound, strikes the hour), `<mo-aquarium>` (fish that school, chase flakes and scatter from a tap), `<mo-moon-phase>` (the moon for any date, with the age, the lit share and the next full and new moon) and `<mo-pinwheel>` (flick it or hold Blow; it slows on air drag).
- Page breath: every idle loop in the set follows the shared `motionary/runtime/breath` when the page runs it, breathes on the same 5.5 s clock on a page with `data-mo-era="18"`, and keeps its own lap otherwise. The `breath` attribute (`auto` / `page` / `own`) picks by hand, rest halves the depth, sleep holds, reduced motion stands still.
- Pure helpers exported from `motionary/widgets` for tests and other UIs: `parseLight`, `lightOn`, `lightWords`, `guideAt`, `parseBreathPattern`, `ecgAt`, `heartBeatMs`, `heartAlarm`, `teaTemp`, `steepShade`, `moonAge`, `moonLit`, `moonPhaseName`, `nextMoon`, `clockAngles`, `strikeCount`, `soilAfter`, `lavaStep`, `fishStep`, `spinDecay` and more (see `docs/quiet-room-17-34.md`).
- Demo `showcase/quiet-room.html` (with an 18 / 17 rhythm switch), Store cards, docs `docs/quiet-room-17-34.md`, per-entry size budgets, unit and browser tests.
- Liquid glass kit: 21 new widgets `<mo-glass-*>` (`defineWidgets('17.33')`, each also `motionary/widgets/glass-<name>`), ported from the source of Liquid Glass UI (liquidglass.onemorethink.dev, by Bilal Abdullah Gürşen, MIT; the notice is in `src/components/widgets/lg/LICENSE`): `glass-button`, `glass-action-button`, `glass-sweep`, `glass-tabs`, `glass-badge`, `glass-slide-confirm`, `glass-card`, `glass-slider`, `glass-switch`, `glass-checkbox`, `glass-select`, `glass-button-group`, `glass-dropdown`, `glass-popover`, `glass-menu`, `glass-search`, `glass-input`, `glass-dialog`, `glass-accordion`, `glass-toaster` (with `glassToast()`) and `glass-date-reel`. The glass is drawn by the original's WebGL2 engine (one shared context; frosted CSS without WebGL2), drops merge and pull apart like liquid, and the page leans in where a toast lands. All 54 demos of its docs are in `GLASS_DEMOS` / `mountGlassDemo(host, name)` and on the demo page `showcase/glass.html`, laid out as the docs are; notes in `docs/liquid-glass-kit.md`.
- Showcase: `showcase/life.html`, the "Life & breath" (生命与呼吸) exhibition for 18.0. Seven live chapters driven by `motionary/runtime/breath`: the breath curve against a 17 sine, a still life that changes only volume, depth and light, one breath at a time with `breath.focus()`, a press on `spring.alive` with its measured scale curve, seeded arrival variance, rest and sleep, and a 17 ↔ 18 era switch with the token table. No library change.
- Showcase: the library home (`showcase/library.html`) now breathes. Beside the title sits a field of contour rings driven by `motionary/runtime/breath`, with a live tick scale and readout and a link into the exhibition. Only one thing breathes at a time: the field while it is in view, the logo mark after you scroll past it, and nothing while the workbench is open. Reduced motion draws one still frame. No library change.

## [17.33.0] - 2026-12-07 — Life & breath (preview)

- Announces 18.0 "Life & breath" (生命与呼吸): resting interfaces breathe slowly and together, motion settles like something with weight, and the page rests when nobody is there. Everything in 17.33 is opt-in; no default changes. Guide: `docs/life-and-breath.md`; what 18.0 changes and how to keep 17: `docs/deprecations-v18.md`, `docs/migrating-to-v18.md`. 18.0 removes nothing.
- `motionary/runtime/breath` (basic tier, CDN `runtime/breath.iife.js`): one shared page breath (5.5 s, 40 % sine inhale, 60 % exhale with a long tail). `align(el)` lines a CSS loop up once through `--mo-breath-period` and a negative `--mo-breath-delay`; `subscribe()` gives script loops phase, value and depth on the shared ticker (which sleeps when nobody listens); `focus()` / `breathes()` name the one element that breathes; rest after 45 s without input (half depth, same period), sleep after 3 minutes, wake on input, sleep in a hidden tab, still under reduced motion; state on `<html data-mo-breath>`. Pure maths exported: `breathCurve`, `breathPhase`, `restLevel`, `alignDelay`, `organicJitter`, `breathScale`.
- Motion tokens: `MOTION_TOKENS_17` (the current scale, by name) and `MOTION_TOKENS_18` (durations 180 / 360 / 720 / 1100 / 2200 ms, `duration.breath` 5500, `easing.standard` = exhale, `easing.inhale` / `exhale`, `spring.alive` 140 / 18 / 1); Motion Tokens 2.0 `MOTION_TOKENS_2_18` and `motionTokenSetForEra()`. `MOTION_TOKENS` and `MOTION_TOKENS_2` are unchanged.
- Motion eras: `<html data-mo-era="17|18">`, `setMotionEra()`, `motionEra()`, `parseMotionEra()` from `motionary/components/tokens`. `data-mo-era="18"` previews 18.0 on a page; from 18.0 `data-mo-era="17"` keeps the 17 feel.
- `staggerChildren({ variance, seed })`: vary each gap by up to ±variance (0–0.5) and each duration by up to ±variance / 2, deterministically and without changing the order. Default 0 (the exact stagger), 0.12 on a page with `data-mo-era="18"`.
- CLI: `motionary doctor --v18` lists code that 18.0 changes (default motion tokens, loaders without `duration`, `staggerChildren()` without `variance`); `motionary migrate --to 18 [--write]` keeps the 17 feel by adding `data-mo-era="17"` to `<html>` in `.html` pages (`.bak` first) and lists the rest as manual work. `DEPRECATIONS_V18` is exported from the CLI module.
- Design spec: new chapter "Life & breath · 生命与呼吸" (`docs/design-spec.md`); roadmap rows for 17.33 and 18.0.
- 17.33 celebrate: a new widget `<mo-celebrate>` (`motionary/widgets/celebrate`, `defineWidgets('17.33')`), a Celebrate button with a confetti intensity row, rebuilt from a clip shared by 观默 (@guanmo_ai) on X on 2026-12-10. Filled dots turn into confetti with a spring pop, the newest one breathes on the 18 rhythm (5.5 s), and the throw grows from a few pieces to a burst that also rains over the whole screen at the top steps; pieces are drawn on one shared canvas over the page. Keyboard slider, reduced motion (a sprinkle that fades in place), events `usa:input` / `usa:change` `{ value, level }` and `usa:celebrate` `{ value, level, pieces }`. Demo `showcase/celebrate.html`, notes in `docs/celebrate.md`.
- Releases: a merge to `main` that raises the version in `package.json` now tags that commit and publishes its GitHub Release, with the version's CHANGELOG section as the notes (`.github/workflows/auto-release.yml`, `scripts/auto-release.mjs`). npm publishing is unchanged: `publish.yml` still runs only when dispatched by hand. Versions merged earlier can be released one at a time by dispatching the workflow with the version. `release.yml` can now also be called by another workflow, since a release created with `GITHUB_TOKEN` fires no `release` event. Docs: `docs/release-gate.md#automatic-tags-and-releases`.

## [17.32.0] - 2026-12-06 — Everyday machines

- Release: builds on 17.31.0 ([#233](https://github.com/HarrisonCN/Motionary/pull/233)); 17.32.0 also ships everything under 17.31.0 and the releases it lists if those are not published first.
- 17.32 everyday machines: twelve original widgets after machines met every day, registered with `defineWidgets('17.32')`, on the new demo page `showcase/everyday-machines.html` and its home Collections tab (日常机器 / Everyday machines, now the first tab). Each is a real control. `mo-calculator` (a pocket calculator that runs left to right, repeats the last step on `=`, shows Error on ÷ 0, with `%`, `±`, ⌫ and the computer keyboard; `press(key)`, `clear()`; `usa:input`, `usa:result` `{ value, display, expression }`), `mo-ticket-dispenser` (a take-a-number roll with a now-serving sign, padded numbers that wrap, how many are ahead; `take()`, `call()`; `usa:take`, `usa:call`), `mo-scoreboard` (two teams of flip-card digits, a button per point value and a minus, periods, the leader marked; `add(side, points)`, `setScore()`, `nextPeriod()`; `usa:score`, `usa:period`), `mo-stopwatch` (Start / Stop, Lap / Reset, a sweep hand, laps with the fastest and slowest marked, kept on the clock so it stays right off screen; `usa:start`, `usa:stop`, `usa:lap`, `usa:reset`), `mo-elevator-panel` (floor buttons lit until the car stops there, a car that keeps its direction while there are calls ahead and opens its doors at every stop, Open and Close; `call(floor)`; `usa:call`, `usa:arrive`, `usa:door`), `mo-vending-machine` (coins, a keypad and slots, a refusal that says how much more, change given largest coin first and counted in cents, sold-out slots, coin return; `insert()`, `choose(code)`, `refund()`, `take()`; `usa:credit`, `usa:vend`, `usa:refuse`, `usa:refund`, `usa:take`), `mo-traffic-light` (a crossing with Push to cross, Wait, yellow, the walking figure and its countdown, optional `auto` cycling; `request()`; `usa:request`, `usa:change`, `usa:count`), `mo-thermostat` (a round `slider` for the target, a room that drifts toward it, a ring that glows warm or cool, °C / °F; `usa:input`, `usa:change`, `usa:mode`), `mo-tic-tac-toe` (noughts and crosses for two or against a perfect minimax computer, a tally; `play(cell)`, `restart()`; `usa:move`, `usa:end`), `mo-peg-board` (a colour radio group and holes set by tap, keyboard or a stroke that fills every hole it crosses, the picture as plain text; `usa:change` `{ value, filled }`), `mo-drum-pad` (pads that sound on the press, the 1 2 3 4 / Q W E R / A S D F / Z X C V keys, drums synthesized with Web Audio when `sound` is set; `hit(pad)`; `usa:hit`) and `mo-music-box` (a pin drum you write tunes on, a crank that is a `slider` of the step, Play that loops at `tempo`, bells with `sound`; `play()`, `stop()`, `turn(steps)`, `toggle(row, step)`; `usa:step`, `usa:change`, `usa:play`, `usa:stop`). Their logic is exported from `motionary/widgets` (`calcStep`, `calcRun`, `calcFormat`, `ticketLabel`, `queueAhead`, `scoreDigits`, `stopwatchFace`, `lapMarks`, `parseFloors`, `nextStop`, `parseItems`, `vendCheck`, `changeCoins`, `lightPhase`, `thermoDrift`, `thermoMode`, `tempIn`, `tttWinner`, `tttBest`, `pegEncode`, `pegDecode`, `pegLine`, `padKey`, `drumVoice`, `pinsEncode`, `pinsDecode`, `stepMs`, …; `parseScorePoints`, `thermoAngle` and `thermoValue` are named so because `parsePoints` and `dialAngle` were taken). Original work, so no `inspiration` credit. Docs: `docs/everyday-machines-17-32.md`.

## [17.31.0] - 2026-12-04 — Workbench

- Release: builds on 17.30.0 ([#232](https://github.com/HarrisonCN/Motionary/pull/232)); 17.31.0 also ships everything under 17.30.0 and the releases it lists if those are not published first.
- 17.31 workbench: twelve original widgets after the tools and instruments on a workbench, registered with `defineWidgets('17.31')`, on the new demo page `showcase/workbench.html` and its home Collections tab (工作台 / Workbench, now the first tab). Each is a real control. `mo-piano-keys` (note buttons, glissando by finger, the A W S E D F T G… row of a computer keyboard, chords, a soft Web Audio tone with `sound`; `play(note, ms?)`; `usa:note`, `usa:release`), `mo-abacus` (a soroban whose rods are sliders 0–9; beads move with the beads they push; `usa:change` `{ value, digits }`, `usa:clear`), `mo-combination-lock` (number wheels as spin buttons rolled by drag, the mouse wheel, arrows or digits; the shackle springs at `code`; `usa:unlock`, `usa:lock`), `mo-balance-scale` (weights dragged or tapped onto pans, a beam that tips by `tanh` of the difference with an overshoot, a `mystery` weight to find; `usa:change`, `usa:balance`), `mo-gear-train` (SVG gears turning by their tooth ratios, a flick that coasts, an optional motor; `usa:turn`, `usa:change`), `mo-dip-switch` (switches set one by one or by a stroke along the bank, read in binary, hex and decimal; `usa:change` `{ value, bits }`), `mo-sliding-puzzle` (a grid of tiles moved by tap, swipe or arrows, shuffled only by legal moves from a seeded random source so every board is solvable and the first one is stable; `usa:move`, `usa:solve`, `usa:shuffle`), `mo-protractor` (an arm that sweeps a filled angle and names its kind; `usa:input`, `usa:change` `{ angle, kind }`), `mo-zipper` (teeth that part in a V above the pull, a commit point, content kept `inert` until open; `usa:open`, `usa:close`), `mo-bookshelf` (spines whose size and colour come from a hash of their titles, a book that slides out and tips while its neighbours lean; `usa:open`, `usa:close`), `mo-chess-clock` (two plungers, `5+3` increments, tenths under ten seconds, a flag on time-out, kept on a timer so it stays right off screen; `usa:switch`, `usa:flag`, `usa:pause`, `usa:reset`) and `mo-spirit-level` (a slider of tilt whose bubble lags like liquid, lighting up when level, optionally following the device's tilt after a permission button; `usa:input`, `usa:level`, `usa:sensor`). Their maths is exported from `motionary/widgets` (`keyLayout`, `noteFreq`, `beadTouch`, `abacusDigits`, `wheelDrag`, `lockMatch`, `beamTilt`, `gearRatios`, `gearPath`, `bitText`, `shuffleBoard`, `arrowTile`, `protractorAngle`, `angleKind`, `zipperGap`, `spineLook`, `clockFace`, `parseControl`, `bubbleAt`, `deviceTilt`, …; `puzzleSolved`, `slideTile` and `benchSeeded` are renamed because `isSolved`, `slide` and `seeded` were taken). Original work, so no `inspiration` credit. Docs: `docs/workbench-17-31.md`.

## [17.30.0] - 2026-12-04 — Press actions

- Release: builds on 17.29.0 ([#231](https://github.com/HarrisonCN/Motionary/pull/231)); 17.30.0 also ships everything under 17.29.0, 17.28.0 and 17.27.0 if those are not published first.
- Action feedback: a new pack `motionary/fx/actions` (also `motionary/components/fx-actions`, in `registerAllPlugins()`, and one entry per effect under `motionary/effects/*`) with forty effects, each a recognisable metaphor for what a press did. Clipboard: `copy-stack`, `paste-drop`, `cut-snip`. Send and store: `send-off`, `archive-box`, `trash-drop`, `undo-rewind` (`direction: "forward"` for redo), `refresh-spin`, `download-dip`. Mark and toggle: `bookmark-fold`, `star-fill`, `toggle-knob` (a FLIP from the knob's old spot to where your styles put it after your own click handler ran), `lock-shut` (`open`), `mute-wave`, `expand-corners` (`collapse`), `blink`. Lists: `sort-shuffle`, `filter-funnel`, `add-item`, `remove-strike`, `share-fan`. Status: `bell-ring` (`badge`), `search-sweep`, `timer-wedge`, `buzz`, `zip-close`, `link-chain`. Physical: `ticket-tear`, `stamp-press`, `edge-tilt`, `recoil`, `coin-toss`, `nod`, `drawer-pull`, `pick-up`, `grid-snap`, `wave-hand`. Direct manipulation (persistent, bind with `trigger: 'load'`): `hold-fill` (hold to confirm, `usa-hold-complete`), `swipe-dismiss` (`usa-dismiss` with the direction; Delete / Backspace on focus) and `pull-stretch` (rubber-band drag, damped spring back, arrow keys nudge).
- Input and accessibility: every one-shot effect plays on click, so mouse, pen, touch, Enter and Space all work and nothing needs hover; effects that start at a point use the press point, or the centre of the element or its icon for keyboard clicks. Added layers are `aria-hidden` and `inert` copies have no ids or names; everything is removed and every inline style restored when an effect ends or its binding is cleaned up. The drag behaviours keep vertical page scrolling (`touch-action: pan-y`) and never prevent it. Reduced motion: one-shot effects only dim the element briefly; `hold-fill` still shows its progress; drags follow the finger but come back without flying or bouncing.
- Honest tech: all forty are CSS (Web Animations on transform, opacity and clip-path plus styled layers); `ACTIONS_TECH` says so per effect and the demo shows it. `ACTIONS_GROUPS` and the pure helpers `pressPoint`, `tiltFor`, `recoilVector`, `shuffleOrder`, `rubberBand`, `springBack`, `holdProgress`, `starPoints` and `clampNum` are exported.
- Demo: `showcase/press-actions.html` (every effect on a working button, switch, list, drawer, notification or block, with speed and colour controls and the events printed), linked from the home page. Docs: `docs/press-actions-17-30.md`.

## [17.29.0] - 2026-12-04 — Narrative & light

- Release: builds on 17.28.0 ([#229](https://github.com/HarrisonCN/Motionary/pull/229)); 17.29.0 also ships everything under 17.28.0 and 17.27.0 if those are not published first.
- 17.29 narrative scroll presets: a new pack `motionary/scroll-presets/narrative` with 41 scroll-linked presets for telling a story down a page, on the 17.28 engine (bidirectional, native `ViewTimeline` or passive JS, scrolling never taken over), registered with `registerNarrativePresets()`. Text: `word-light`, `letter-cascade`, `line-unmask`, `word-focus`, `marker-sweep`, `tracking-settle`, `weight-ramp`, `outline-fill`. Grids: `zigzag-in`, `column-wave`, `row-sweep`, `diagonal-wave`, `orbit-gather`, `center-burst`, `scatter-gather`, `domino-fall`. Layout: `horizontal-pan`, `rounded-expand`, `split-columns`, `progress-rule`, `count-up`, `fly-through`, `curtain-lift`, `crossfade-sequence`. SVG and charts: `draw-then-fill`, `path-follow`, `dash-flow`, `bars-grow`, `donut-sweep`, `points-pop`, `rotate-assemble`. 3D: `layer-explode`, `cube-roll`, `page-turn`, `pass-tilt`, `carousel-ring`, `two-face-flip`. Pictures: `inner-parallax`, `frame-zoom`, `before-after`, `mosaic-assemble`. Presets that change the markup put it back exactly on `destroy()`; with reduced motion none of that setup runs and each falls back to a fade or its end state. `NARRATIVE_PRESETS`, `NARRATIVE_GROUPS`, `rankOrder`, `scatter` and `bucket` are exported.
- Shader backgrounds: a new pack `motionary/fx/aura` (in `registerAllPlugins()`) with sixteen real WebGL2 fragment shaders: `plasma`, `glitter-glint`, `stone-veins`, `ripple-pool`, `kinetic-dots`, `sdf-morph`, `light-leaks`, `ocean-swell`, `grid-tunnel`, `silk-folds`, `woven-sheen`, `hex-pulse`, `cloud-sky`, `nebula`, `prism-bands` and `terrain-flight`. Each falls back to a labelled CSS approximation (`data-usa-fx-fallback="css"`) without WebGL2 or after a lost context, and reports `data-usa-backend`. Options `colors`, `speed`, `scale` and `quality` (pixel-ratio caps, lower resolution for the costly shaders, automatic step-down on slow frames). Pointer, touch, pen and keyboard input (focus moves the light, Enter / Space taps), no dependence on hover, paused off screen and in hidden tabs, full cleanup including the WebGL context, a still frame with reduced motion. `AURA_TECH` lists how each is drawn.
- Framework bindings: `motionary/scroll-presets/bindings` adds `scrollPresetAlpine` (an `x-scroll-preset` directive with `.once`) and `createScrollPresetStimulus(Controller)` (a controller with `preset` and `options` values and `refresh()`). Still no framework import and SSR-safe.
- Demo: `showcase/narrative-light.html` (every preset grouped, one shader stage at a time with its backend shown, Alpine and Stimulus samples), linked from the home page. Docs: `docs/narrative-light-17-29.md`.
- CI: the Chromium browser job gets 60 minutes (it was running close to its 45).

## [17.28.0] - 2026-12-04 — Shape & studio

- Release: builds on 17.27.0 ([#228](https://github.com/HarrisonCN/Motionary/pull/228)); 17.28.0 also ships everything under 17.27.0 and the releases it lists if 17.27.0 is not published first.
- 17.28 components: six original widgets for shape and creative tools, registered with `defineWidgets('17.28')`, on the new demo page `showcase/shape-studio.html` and its home Collections tab (形状与创作 / Shape & studio, now the first tab). `mo-squircle` (continuous-curvature corners drawn as a real path that also clips the content; `radius="auto"` adapts to size, `nested` keeps an even band inside another squircle; hover and press radii on an interruptible spring; `usa:shape`), `mo-gradient-editor` (stops on a track, OKLab colour for added stops, pull a stop off to tear it away with a rubber band, linear / radial / conic and an angle dial, CSS to copy; `usa:input`, `usa:change`), `mo-tone-curve` (a monotone spline per channel applied as a real SVG `feComponentTransfer` table to the picture inside and to `for`, presets that morph on a spring, histogram for same-site pictures), `mo-audio-mixer` (meters with ballistics and peak hold, pan knobs, faders scaled like hardware with fine control on slow drags, mute / solo, `recall(scene)` like motorised faders, levels from `setLevels()`, a linked media element or a labelled demo signal), `mo-contact-sheet` (film strips with sprocket holes and edge numbers, grease-pencil picks, rejects, a sprung loupe; a list box for the keyboard; `usa:change`, `usa:open`) and `mo-storyboard` (an animatic with camera moves, dissolves, a proportional timeline, a draggable playhead and timecode; `usa:shot`, `usa:play`, `usa:pause`, `usa:end`). Their maths is exported from `motionary/widgets` (`squirclePath`, `adaptiveRadius`, `nestedRadius`, `mixColor`, `monotoneCurve`, `curveTable`, `faderToDb`, `meterStep`, `panGains`, `timecode`, …; `colorLuminance` is the OKLab-era luminance, since `luminance` was taken).
- Field effects: a new pack `motionary/fx/field` (in `registerAllPlugins()`): `marbling` (Canvas 2D, the mathematics of ink on a liquid surface), `caustics` (a WebGL2 fragment shader with a CSS fallback marked `data-usa-fx-fallback="css"`), `moire-field`, `chromatic-split`, `directional-hover` and `surface-dent` (CSS). `FIELD_TECH` says which are shader, canvas or CSS. Canvas and shader effects take `quality` (`low`, `medium`, `high`, `ultra`, `auto`), which caps the pixel ratio and the detail; `FX_QUALITY` and `fxQualityLevel()` are exported. All pause off screen and in hidden tabs, clean up fully, work with mouse, touch, pen and keyboard without relying on hover, and draw a still frame or nothing with reduced motion.
- Scroll presets: `motionary/scroll-presets` with twelve presets (`rise-stagger`, `tilt-in`, `blur-focus`, `mask-wipe`, `fade-through`, `ripple-grid`, `fan-out`, `drift-rows`, `counter-scale`, `spin-in`, `outline-draw`, `sticky-stack`), a configurable range in view-timeline terms, easing or function mapping, stagger, intensity, an optional spring that trails the scroll, `once`, responsive overrides and reduced-motion alternatives. Native `ViewTimeline` where present, otherwise paused Web Animations driven by a passive scroll listener; scrolling is never prevented or smoothed. `applyScrollPresets()` reads `data-mo-scroll` attributes; `registerScrollPreset()` adds your own.
- Framework bindings: `motionary/scroll-presets/bindings` with a React hook factory, a Vue directive and composable, a Svelte action, a Solid directive, a Lit reactive controller and `attachScrollPreset()` for Angular and others. No framework import, SSR-safe, typed.
- Docs: `docs/shape-studio-17-28.md`.

## [17.27.0] - 2026-12-02 — Spatial & material

- Release: builds on 17.26.0 ([#226](https://github.com/HarrisonCN/Motionary/pull/226)), which is not tagged or published yet; 17.27.0 also ships everything under 17.26.0 and the releases it lists.
- 17.27 spatial & material: thirteen original widgets about how an interface feels to touch and what it seems to be made of, registered with `defineWidgets('17.27')`, on the new demo page `showcase/spatial-material.html` and its home Collections tab (空间与材质 / Spatial & material, now the first tab). Gesture physics: `mo-magnetic-cluster` (a multi-select of chips that pull into a core when picked, collide and can be flung; `select()`, `clear()`, `scatter()`), `mo-pinch-stage` (pan with a gliding flick and rubber-band edges, pinch to zoom and turn about the fingers, double-tap and Ctrl + scroll zoom; `zoomTo()`, `rotateBy()`, `reset()`) and `mo-softbody-panel` (an outline of point masses on springs that stretches after the finger and wobbles back; `poke()`, `wobble()`). Materials: `mo-liquid-lens` (a draggable drop of liquid glass that magnifies through an SVG displacement filter with a slight colour split), `mo-iridescent-surface` (a sheet coloured by thin-film interference with a Fresnel rim, tilted by pointer, finger or arrow keys) and `mo-product-stage` (a product viewer whose object turns, zooms and blends between brushed aluminium, anodized, ceramic, silicone, pearl and glass; WebGL with physically based materials through the `spatial-instruments` runtime module, a CSS version without it). Product UI: `mo-fluid-orb` (a voice or AI assistant orb and button whose five states each move differently and follow a live `level`; WebGL or SVG), `mo-ai-stream` (an answer panel that reveals pushed chunks as a steady flow of words, with thinking, streaming, done, stopped and error states, Stop, Copy and Retry, and sentence-level announcements), `mo-generation-queue` (jobs with live progress, drag or key reordering and cancel / retry / remove), `mo-node-canvas` (a node editor that wires outputs to inputs, refuses loops with a spoken reason and works fully from the keyboard), `mo-clip-trimmer` (a waveform with trim handles, a playhead, zoom and selection-only playback through `for`), `mo-contextual-toolbar` (a toolbar over selected text with built-in Copy, Alt / Shift + F10 to reach it) and `mo-turntable` (a record player that spins up, coasts down, seeks by the tone arm and scratches by hand; its pitch follows the platter). Every word they show or speak can be replaced through `*-label` attributes (phrases with `{name}` slots, filled by `fillText`). Pure helpers in `spatial-kit-27` (`zoomAbout`, `clusterStep`, `ringStep`, `mixMaterial`, `thinFilm`, `filmStops`, `fresnel`, `orbMotion`, `levelFollow`, `lensSample`, `inlineParts`, `streamWords`, `queueSummary`, `parseGraph`, `makesCycle`, `trimRange`, `toolbarSpot`, `platterStep`, `scratchRate`, `safeMediaUrl`, `fillText` and more). No outside reference, so no credit. Docs: docs/spatial-material-17-27.md.
- Runtime: the `spatial-instruments` module adds `createStage(canvas, model)` and `createOrb(canvas)` next to `createInstrument` (a `RoomEnvironment` through `PMREMGenerator`, `MeshPhysicalMaterial`, a shader orb). Both widgets render only while on screen (the stage only when something changed), lower the pixel ratio while a slow device drags, and rebuild after `webglcontextrestored`. The module's size budget goes from 136501 to 163840 bytes gzipped; the number of runtime modules stays 21.

## [17.26.0] - 2026-12-01 — Retro gadgets

- Release: builds on 17.25.0 ([#225](https://github.com/HarrisonCN/Motionary/pull/225)), which is not tagged or published yet; 17.26.0 also ships everything under 17.25.0 and the releases it lists.
- 17.26 retro gadgets: eight original widgets after the gadgets people used to keep around the house, registered with `defineWidgets('17.26')`, on the new demo page `showcase/retro-gadgets.html` and its home Collections tab (老物件 / Retro gadgets, now the first tab). `mo-rotary-dial` (turn a hole to the finger stop and let go, the wheel runs back and the digit is added; number keys dial too; `dial()`, `clear()`), `mo-cassette-tape` (the tape winds between two reels with a time counter; play / pause / rewind, and `for` drives an `<audio>` or `<video>`), `mo-polaroid-print` (press to shoot, the print slides out and develops from fog into colour, wave it to hurry; its children are the picture; `snap()`, `usa:developed`), `mo-radio-tuner` (a dial slider with a needle, a signal lamp and station names, snaps onto a station and seeks with PageUp / PageDown; `stations`), `mo-nixie-tube` (glowing nixie digits that roll to a new `value`, or a ticking `clock`), `mo-metronome` (a swinging arm with accented beats, slide the weight to change the tempo and its Italian name, optional `sound`; `usa:beat`), `mo-label-maker` (type, press Print and an embossed strip feeds out letter by letter and is cut; `print(text?)`) and `mo-tape-measure` (pull the hook to measure, let go and it snaps back unless locked; `lock()`, `retract()`). Pure helpers in `gadget-kit-26` (`dialPick`, `dialTurn`, `dialReturn`, `dialGroups`, `reelRadius`, `tapeClock`, `ejectAt`, `developLook`, `parseStations`, `tunerSignal`, `tunerSnap`, `nixieRoll`, `clockDigits`, `pendulumAngle`, `tempoName`, `beatIn`, `labelFeed`, `labelCut`, `tapeLength`, `tapeRetract` and more). No outside reference, so no credit. Docs: docs/retro-gadgets-17-26.md.

## [17.25.0] - 2026-12-01 — Desk toys

- Release: builds on 17.24.0 ([#224](https://github.com/HarrisonCN/Motionary/pull/224)), which is not tagged or published yet; 17.25.0 also ships everything under 17.24.0 and the releases it lists.
- 17.25 desk toys: eight original widgets after the things people keep on a desk, registered with `defineWidgets('17.25')`, on the new demo page `showcase/desk-toys.html` and its home Collections tab (桌面小玩具 / Desk toys, now the first tab). `mo-newton-cradle` (click to swing, or drag an end ball out and let go: the knock passes through and the swing dies down; `swing(amp?)`), `mo-snow-globe` (its children are the scene; click or drag side to side to shake and the snow whirls up and drifts down; `shake(power?)`), `mo-rubber-stamp` (click the paper and a stamp drops, squashes and leaves a slightly crooked inked mark; `text`, `shape`, `max`, `clear()`), `mo-hourglass` (a timer you flip: the sand runs down and the time left is shown, flip mid-way to run it back; `duration`, `usa:done`), `mo-dice-roll` (one to four CSS 3D dice that hop, tumble and land, the total read out; `seed`, `roll(values?)`), `mo-fortune-cookie` (wobbles, cracks in two and a slip slides out; `fortunes`, `random`), `mo-sand-rake` (a zen sand tray: drag or use the arrow keys to rake grooves round a few stones, `fade` lets them smooth over; `smooth()`) and `mo-tear-pad` (pull the top sheet off and it rips away to show the next; children or `items` are the sheets, `restack()`). Pure helpers in `desk-kit-25` (`cradleSwing`, `cradleLift`, `flakeStep`, `globeShake`, `stampPress`, `stampSpot`, `sandLevels`, `clockLabel`, `dieTarget`, `dieRoll`, `crackPhase`, `tinePoints`, `grooveAlpha`, `padTear`, `padFall` and more). No outside reference, so no credit. Docs: docs/desk-toys-17-25.md.

## [17.24.0] - 2026-12-01 — Toy motion after yuidot.net

- Release: builds on 17.23.0 ([#223](https://github.com/HarrisonCN/Motionary/pull/223)), which is not tagged or published yet; 17.24.0 also ships everything under 17.23.0 and the releases it lists.
- 17.24 toy motion parts: eight toy-like widgets made after the interactions on yuidot.net, the portfolio site of the motion designer yui., registered with `defineWidgets('17.24')`, each crediting the site on the new demo page `showcase/yuidot.html` (under every demo and in a sources table), on its home Collections tab (yuidot.net 玩具动效 / Toy motion after yuidot.net, now the first tab) and on its Store card (`inspiration` in the catalog; a credit with a `site` now shows the site's name instead of an X handle). `mo-talk-buddy` (a buddy you tap that squashes, wobbles back and types its next line into a speech bubble, read out whole from a live region; it blinks and its eyes follow the pointer; `say(index?)`), `mo-peek-buddy` (a card with a buddy behind one edge that rises over it, head out, on hover, focus or in view; `edge`, `at`, `trigger`), `mo-float-bubbles` (bubbles each holding an emoji or word that bob out of step and pop on a tap: the skin bursts into a ring, the content falls and bounces, a new bubble forms after `reform` ms), `mo-peel-card` (first child the face, second the back: the corner lifts on hover and peels back along a 45° crease when dragged or pressed; a toggle button, the back `inert` until peeled), `mo-tile-toss` (icon tiles tossed into a box that bounce off the walls and floor and settle at a tilt; tap to flick one, Toss again, `seed` for a repeatable toss), `mo-mochi-jump` (hold to charge with a squash, release to jump on a parabola, stretched in flight, landing with a squash and wobble; Space to charge, Enter to hop), `mo-twin-title` (letters hop up in a stagger, then an outline twin slides out from under them and a spaced caption settles in; pointing pulls the twin back; `level` for a heading) and `mo-follow-eyes` (eyes whose pupils follow the pointer each on its own, blink now and then and open wide when it comes near; decorative unless `label`). Pure helpers in `toy-kit-24` (`lookAt`, `lidAt`, `squash`, `typedCount`, `peekTransform`, `bubbleDrift`, `dropFall`, `peelShapes`, `peelDrag`, `tossStart`, `tossStep`, `tossRest`, `mochiCharge`, `jumpHeight`, `mochiHop`, `letterDelay`, `twinShift` and more) and the shared round buddy `toyFace()`. Original implementations of the site's general interaction ideas: no code, characters, art, video or wording from it (the site asks that its content not be reproduced). Docs: docs/toy-motion-17-24.md.

## [17.23.0] - 2026-12-01 — More UI Moments by 观默

- Release: builds on 17.22.0 ([#222](https://github.com/HarrisonCN/Motionary/pull/222)), which is not tagged or published yet; 17.23.0 also ships everything under 17.22.0 and the releases it lists.
- 17.23 UI Moments parts: eight more widgets rebuilt from interactions in 观默 (@guanmo_ai)'s UI Moments gallery on X, registered with `defineWidgets('17.23')`, each crediting the gallery item and the posts on the new demo page `showcase/guanmo-more.html` (under every demo and in a sources table), on its home Collections tab (观默 UI Moments · 续 / More UI Moments by Guanmo, now the first tab) and on its Store card (`inspiration` and `gallery` in the catalog). `mo-elastic-string` (a string between two pins you pull and let go: it bends to the point held, then swings through its line under an exponential decay; `pluck(strength)`), `mo-merge-drops` (two drops in a blur-and-threshold filter that reach for each other and merge into one drop of their summed area; a toggle button), `mo-jelly-cube` (a jelly block on a rubber leash that stretches along its velocity, keeps its volume, wobbles home and squashes on a tap), `mo-scrub-wave` (a voice-note player whose waveform is a seek slider; bars swell under the pointer; drives a linked `<audio>` / `<video>` through `for`), `mo-zoom-slider` (a slider drawn as ticks that stand up round the handle like a dock, with a value bubble and step snapping), `mo-paper-plane` (a send button whose paper plane dips, climbs away on a curve and is replaced; `manual` waits for `done()`), `mo-bell-toggle` (a notifications toggle that rings as a damped pendulum, is struck through when off and pops a count badge; `ring()`) and `mo-tristate-check` (a select-all checkbox, `mixed` when some are ticked, whose bar bends into a tick; pressing it ticks the list in a ripple). Pure helpers in `moments-kit-23` (`pluckBend`, `stringSwing`, `mergedRadius`, `jellyStretch`, `wavePeaks`, `swell`, `tickLift`, `planeFlight`, `bellSwing`, `groupState`, `markPoints` and more). Original implementations from the gallery's item names and categories: no code, art or wording from it. Docs: docs/ui-moments-17-23.md.

## [17.22.0] - 2026-11-30 — UI Moments by 观默

- Release: 17.21.0 was prepared on main (#220, #221) but never tagged or published, so 17.22.0 is the first release after 17.17.0 and ships the 17.22 parts below plus everything under 17.21.0, 17.20.0 and 17.18.0.
- 17.22 UI Moments parts: eight widgets rebuilt from interactions in 观默 (@guanmo_ai)'s UI Moments gallery on X, registered with `defineWidgets('17.22')`, each crediting the gallery item and the posts on the new demo page `showcase/guanmo.html` (under every demo and in a sources table), on its home Collections tab (观默 UI Moments / UI Moments by Guanmo) and on its Store card (`inspiration` and `gallery` in the catalog). `mo-ink-switch` (a switch whose track fills with ink spreading from the thumb, with droplets flicked out), `mo-bloom-toggle` (a bud whose petals unfold one after another on a spring), `mo-rocker-switch` (a power-strip rocker that tips about its middle, with a light), `mo-leaf-tabs` (tabs whose panels turn like book pages; panels stay in place), `mo-tide-progress` (a progressbar of water whose level springs, whose surface rolls in two waves and sloshes on a jump; round or bar), `mo-pebble-rating` (a slider built as a cairn whose stones drop onto the stack one after another), `mo-domino-row` (a toggle button whose dominoes knock each other down, each leaning at asin(gap / height), and stand back up) and `mo-flip-coin` (a coin tossed on a parabola that spins down to heads or tails and announces it; `toss(side)`). Pure helpers in `moments-kit-22` (`coverRadius`, `petalPose`, `wavePath`, `slosh`, `cairn`, `dominoLean`, `dominoDelay`, `coinRotation` and more). Original implementations from the gallery's item names and categories: no code, art or wording from it. Docs: docs/ui-moments-17-22.md.

## [17.21.0] - 2026-11-30 — Inspired on 𝕏 and force fields (not published; shipped in 17.22.0)

- Release: 17.20.0 was prepared on main (#218) but never tagged or published, so 17.21.0 is the first release after 17.17.0 and ships the 17.18, 17.19, 17.20 and 17.21 parts below and under 17.20.0 and 17.18.0.
- 17.21 inspired parts: six widgets rebuilt from interaction ideas posted on X, registered with `defineWidgets('17.21')`, each crediting the post that inspired it on the new demo page `showcase/inspired.html` (under every demo and in a sources table), on its home Collections tab (𝕏 灵感复刻 / Inspired on 𝕏) and on its Store card (`inspiration` in the catalog). `mo-ascii-print` (an image or a built-in lit sphere / waves drawn in characters, printed in line by line behind a glowing head with the newest lines still flickering, after Acerola's ASCII shader transition; real, selectable text with `print()` and `text()`), `mo-dither-gradient` (a gradient in only the listed colours, blended by an ordered Bayer dither of chunky pixels and drifting slowly, after Leon Lin's dithered gradient textures; a background for its children, with a CSS-gradient fallback), `mo-flashlight-tabs` (a dark tab list lit by a pointer-following flashlight that glides back to the chosen tab on a spring, after rauno's Flashlight Tabs; panels stay in place), `mo-edge-glow` (an assistant edge glow around content or the viewport: idle, listening with a meter-like `level`, thinking, speaking, on one registered `@property` angle, after Parker Ortolani's mockup and jhey's `@property` border trick), `mo-contents-island` (a floating island with the section being read, a progress ring and percentage that grows on a spring into the table of contents, after jhey's scroll-driven contents island) and `mo-stretch-dots` (scroll dots that stretch continuously with the scroll position, after jhey's expanding scroll indicators). Pure helpers in `inspired-kit-21` (`asciiFrame`, `printState`, `sceneLuma`, `bayerMatrix`, `ditherPick`, `gradientAt`, `envelope`, `glowLook`, `readProgress`, `sectionInView`, `slideFocus`, `dotGrow` and more). Original implementations: no code, art or wording from the posts. Docs: docs/inspired-parts-17-21.md.

- 17.21 force parts: `mo-scatter-field`, a grid of items (icons, emoji, images) that flee the pointer as it passes and burst outward from a tap, each pulled back home by its own damped spring with a soft overshoot and a small tilt, registered with `defineWidgets('17.21')`. Items keep their links and buttons; the field is a focusable group and Enter / Space scatters it from the centre; `scatter(x, y)` sends a shock wave from any point and `usa:scatter` reports it. Attributes `columns`, `radius`, `strength`, `plain`, `label`, `haptics`. Under reduced motion the items stay in place. The pure helpers `scatterColumns`, `repelOffset`, `shockKick`, `settleStep`, `bodyAtRest`, `scatterTilt` and `SCATTER_MAX_COLUMNS` are exported from `motionary/components/widgets`. Demo: `showcase/force.html` (linked from the home page) and a Store card.
## [17.20.0] - 2026-11-29 — Snap parts (not published; shipped in 17.21.0)

- Release: 17.18.0 was prepared on main (#215) but never tagged or published, so 17.20.0 is the first release after 17.17.0 and ships the 17.18, 17.19 and 17.20 parts below and under 17.18.0.
- MCP `search_components`: a `mo-*` tag anywhere in the query now ranks like its `usa-*` name (`menu mo-download-menu` returns `mo-download-menu` first); before, only a leading `mo-` was mapped.
- Toolchain: dev-dependency advisories patched (tinypool 2.2.0 under vitest via `overrides`, body-parser, zod, hono, fast-uri and others). CI audits dependencies on Node 22, blocking on high / critical runtime advisories and reporting dev-dependency ones. The published packages are unchanged: they have no runtime dependencies.
- 17.20 snap parts: six widgets you fling, spin or drag that snap into place or swing on real physics, registered with `defineWidgets('17.20')`. `mo-fling-ruler` (a ruler flung under a fixed needle that coasts with the flick, stretches past its ends and snaps to the nearest step; a real slider with arrow, Page Up / Down, Home and End), `mo-fling-dial` (a rotary dial with detents that keeps spinning after a flick and clicks into the nearest option; arrow keys turn it one detent, wrapping), `mo-spring-grid` (tiles rearranged like a home screen: drag with a mouse or hold on touch, the others spring out of the way; Space / Enter picks up, arrows move, Escape cancels, each step announced), `mo-chat-head` (a floating head thrown to the nearer edge and docked on a spring; near the rising close target a magnet pulls it in and dismisses it; `restore()` brings it back), `mo-fling-tabs` (swipeable tab panels whose indicator follows the swipe, stretching between two tabs, with the panel height easing to fit; a real tab list) and `mo-swing-sign` (a sign hanging from a nail that swings as a damped pendulum when dragged, pushed with `swing()` or brushed by the mouse, and flips to its `data-back` face on click). Pure helpers exported from `motionary/components/widgets` (`rulerRange`, `rulerRest`, `dialAngle`, `detentAt`, `dialRest`, `gridSlot`, `slotAtPoint`, `slotStep`, `gridReorder`, `headRest`, `magnetPull`, `indicatorAt`, `pendulumStep`, `swingImpulse` and more); each has its own entry `motionary/widgets/<name>`, a Store card with HTML / ES module / React / Vue / desktop code, the new "Snap & swing" tab first in the home Collections and the demo page `showcase/snap.html`.

## [17.18.0] - 2026-11-27 — Damped motion and fling parts (not published; shipped in 17.20.0)

- 17.19 fling parts: seven widgets that follow the finger, keep their release speed and settle on a spring, registered with `defineWidgets('17.19')`. `mo-spring-pip` (a floating picture-in-picture window flung to the corner its speed points at; arrow keys move it corner to corner), `mo-spring-island` (a pill that grows into a card on one spring for width, height and radius, with `pulse()`; Escape or a press outside collapses it), `mo-spring-peek` (press and hold a card to lift a preview into a modal dialog, pull it down to put it back; Enter, Space, the context-menu key), `mo-spring-scrollbar` (a thumb that trails the content on a spring, squashes at the ends and shows the section under it in a bubble), `mo-slide-confirm` (slide to confirm with a rubber band past the end and a velocity-aware spring back), `mo-spring-chain` (a decorative chain that trails the pointer on sub-stepped springs) and `mo-fling-marquee` (a looping marquee you can drag and fling; it coasts, then eases back to its cruising speed, and slows to a stop on hover or focus). Each reads the look tokens and `feel`, works by keyboard and screen reader, and jumps to its end state under reduced motion. Pure helpers `pipCorner`, `cornerStep`, `islandShape`, `thumbMetrics`, `labelAt`, `slideOutcome`, `chainPath`, `wrapOffset`, `cruise` and more are exported too. Demo: `showcase/fling.html`, the new first home tab, with a code drawer under every demo and a Store card for each part; docs: docs/fling-parts-17-19.md.
- 17.18 damped parts: six widgets with a damped, physical slide, registered with `defineWidgets('17.18')`. `mo-spring-collapse` (one collapsible panel on `springExpand()`, with a chevron that flips on its own bouncier spring), `mo-read-more` (text clamped to `lines` that unfolds on a spring while the fade melts away; no button when the text fits), `mo-spring-sheet` (a bottom sheet in its own frame with `snaps`, that follows the finger, stretches past its top and is carried by its release speed to a snap or closed; Escape, a focusable grabber and arrow keys), `mo-spring-pager` (pages with rubber-band ends, one page per flick, dots that stretch toward the page they head for; arrow keys, Home, End), `mo-elastic-scroll` (a native scroll area whose ends stretch on wheel and touch and spring back, with `usa:edge` for pull-to-refresh; left to the system on iOS) and `mo-spring-stack` (a pile of cards that unrolls into a list in a cascade of springs). Each reads the look tokens and `feel`, works by keyboard and screen reader, and jumps to its end state under reduced motion. Pure helpers `parseSnaps`, `sheetRest`, `pageAfter`, `dampedAt`, `pilePose` and `linesHeight` are exported too. Demo: `showcase/damped.html`, the new first home tab; docs: docs/damped-motion-17-18.md.
- 17.18 damped motion: expanding panels and the showcase move with damping. `motionary/components/interaction` adds `springExpand()` (open / close any box or `<details>` on a spring: the height settles with a short overshoot, the content drifts in after it child by child, a second toggle mid-way reverses with its velocity, `<details>` keeps `open` until the close has settled), `springDetails()` and `springAllDetails()` (every `<details>` on a page, skipping those inside components). The showcase uses it for every "</> Code" drawer and the gallery's code box, grows the Store's detail sheet out of its card on a spring and lets it be pulled down to close (rubber band, springs back), raises cards on a spring as they scroll in, and glides wheel scrolling with damping (`motionary/runtime/smooth`). `motionary/runtime/smooth` now skips a wheel a component already took, and `smoothScroll()` from `motionary/components/page` leaves nested scrollers alone. All off under reduced motion. Details in docs/damped-motion-17-18.md.

## [17.17.0] - 2026-11-26 — Springs, micro-interactions, looks and icons

- Publishing: `.github/workflows/publish.yml` now uses npm trusted publishing (GitHub OIDC). No npm token is stored; npm checks the workflow's identity and attaches provenance to `motionary` and `use-scroll-animate`. The earlier runs failed because the token was missing, then lacked publish rights.
- 17.17 showcase: the code drawer is back on every new part. The component gallery and the Store have always opened a part into HTML / ES module / React / Vue / desktop code with a copy button; the 17.4–17.17 parts had no Store card and the newer pages had no drawer at all. Now every one of the 201 parts from 17.4 to 17.17 is a Store card with the full code tabs, every card and look tile in the home page Collections has a drawer, `showcase/springs.html` and `showcase/micro.html` put one under each demo with the markup the page wrote, the icons page has one for the picker, the live preview and the spring row, and the looks page has one for the look on the stage (ES module, React, Vue and its CSS variables). Shared module: `showcase/code-drawer.js`. React snippets now turn inline `style` attributes into style objects.
- 17.17 icons: the icon section grows from 503 to 753 icons. Ten new categories of 25 original line icons each: animals (`cat`, `owl`, `octopus` …), music (`guitar`, `piano`, `vinyl` …), games (`dice`, `chess-knight`, `pixel-heart` …), transport (`scooter`, `tram`, `hot-air-balloon` …), office (`stapler`, `pushpin`, `filing-cabinet` …), science (`beaker`, `molecule`, `satellite` …), buildings (`castle`, `lighthouse`, `pagoda` …), celebration (`balloon`, `fireworks`, `red-envelope` …), clothing (`dress`, `sneaker`, `bow-tie` …) and gestures (`hand-wave`, `peace`, `swipe-left`, `double-tap` …). The picker and search take the new category names in English or Chinese. The icons page gains a row that puts one icon of each new category on `<mo-micro>` springs, each with its own feel.
- 17.17 looks: ten more palettes, 2040 looks in all (680 per family). Light `jade`, `saffron`, `denim`, `orchid`, `rust`, `spruce`, `flamingo` and `periwinkle`, and the dark `onyx` and `nebula`. Every look now also sets `--mo-feel` (`LOOK_FEELS`, `lookInfo(name).feel`), so `micro()`, the micro controls and the spring parts move to match the surface: brutal and luxe land heavy, clay and comic play, terminal and blueprint snap crisp. A `feel` attribute or a closer `data-mo-feel` still wins.
- 17.17 spring parts: ten everyday parts on the 17.16 spring core and `micro()`, registered with `defineWidgets('17.17')`. `mo-spring-like` (a like toggle whose heart pops with a ring and a burst of dots while the count rolls), `mo-spring-rating` (stars that lift on hover and pop up one after another; halves, read-only, slider keys), `mo-spring-copy` (a copy button that pops a tick or shakes with a cross), `mo-spring-tags` (tags that pop in and shrink away; a duplicate shakes the chip that has it), `mo-spring-code` (one-time-code boxes that fill in a ripple, with `accept()` and `reject()`), `mo-spring-list` (drag or keyboard reordering where the other items spring out of the way), `mo-spring-swipe` (a row that swipes open to reveal actions, with a ⋯ button for the keyboard), `mo-spring-toasts` (a toast pile that fans out on hover and can be swiped away), `mo-spring-accordion` (panels on a height spring that reverses smoothly) and `mo-spring-counter` (digits that roll on springs). Each is interruptible, keeps its velocity, reads the look tokens and the page feel, is fully usable by keyboard and screen reader, and jumps straight to its end state under reduced motion. Pure helpers (`burstPoints`, `ratingAt`, `addTags`, `codeChars`, `slotAt`, `swipeOpen`, `stackLayout`, `counterText` …) are exported too. Demo: `showcase/springs.html`; docs: `docs/spring-parts-17-17.md`.
- 17.16 micro-interactions: a spring core, an interaction engine and eight controls. The core (`motionary/components/physics`) solves springs in closed form, so a value is the same at any frame rate: `springFromFeel()` / `springFeel()` convert between `{ duration, bounce }` and stiffness / damping / mass, `MICRO_SPRINGS` holds sixteen tuned springs for the parts of an interaction (press, release, hover, toggle, drag, settle, pop, jelly …), `MICRO_FEELS` seven feels that retune all of them (`crisp`, `snappy`, `smooth`, `bouncy`, `playful`, `calm`, `heavy`), and `createSpringGroup()` animates several values on one frame loop, keeps their velocity when retargeted, takes impulses and jumps under reduced motion. The engine (`motionary/components/interaction`) adds `micro(el, 'press hover lift magnetic tilt glow squish drag focus')` with one composed transform per element, drag with 1:1 tracking, rubber-band bounds, inertia and snapping, arrow keys for dragging, and `feedback(el, 'shake' | 'nod' | 'pop' | 'wiggle' | 'jelly' | 'nudge' | 'bump' | 'attention')`, which shows a coloured outline instead under reduced motion; `applyMicro()` wires `data-mo-micro` markup. Eight widgets under `defineWidgets('17.16')`: `mo-micro` (any content), `mo-micro-switch` (the knob stretches with its speed, drags and flicks), `mo-micro-checkbox` (squash, fill, then the tick draws), `mo-micro-input` (floating label, focus line from the click, a shake and an announced message when invalid), `mo-micro-button` (loading, success and error states with a live region), `mo-micro-slider` (step snapping, squash and an overdrag rubber band), `mo-micro-segmented` (a pill on two edge springs) and `mo-micro-stepper` (rolling digits, hold to repeat). A page-wide feel comes from `data-mo-feel` or `--mo-feel`, and the looks' `--mo-kit-speed` sets the tempo. Details in docs/micro-17-16.md; demo page at showcase/micro.html, and the home Collections section opens on a new micro-interactions tab.
- 17.15 toolkit: twelve new widgets. Seven everyday UI parts: `mo-radial-menu` (a round button that fans its own child buttons out on a circle, arrow keys go round, Escape closes), `mo-hover-card` (a preview card on pointer rest or focus that stays while the pointer moves onto it), `mo-toggle-group` (single or multiple toggle buttons with arrow-key focus and a hidden form input), `mo-time-picker` (hour and minute spin buttons with step snapping, typed digits and an optional AM / PM switch), `mo-color-swatches` (a radio group of colour swatches whose check turns black or white to stay readable), `mo-calendar-strip` (a week of day buttons with paging, today and marked days) and `mo-comparison-table` (check marks, a highlighted column with a badge, a sticky first column and an only-differences switch on a plain table). Five data charts: `mo-radial-bars`, `mo-bar-race` (a bar chart race that plays in view and can be scrubbed), `mo-bullet-chart`, `mo-slope-chart` and `mo-dot-plot` (dots or dumbbells on a shared scale). All register under `defineWidgets('17.15')`, work by keyboard, stand still under reduced motion and take the looks through the `--mo-kit-*` tokens. Details in docs/toolkit-17-15.md; demo page at showcase/toolkit.html, and the home Collections section opens on a new 17.15 tab.
- 17.15 looks: ten more palettes, 1530 looks in all (510 per family, 170 more each). Light `lavender`, `moss`, `copper`, `lagoon`, `berry`, `sage`, `espresso` and `navy`, and the dark `obsidian` and `abyss`, each combined with all seventeen treatments of the three families. Every new palette keeps 7:1 text on paper and 4.5:1 text on the accent, and every new look passes the same WCAG AA checks as the others. The light treatments (such as `paper`) now deepen a dark palette's accent until white button text reads at 4.5:1; obsidian's bright lime gave `paper-obsidian` buttons only 3.5:1. The looks page has Chinese names for the new palette chips; docs/looks-17-11.md lists every name.
- 17.15 icons: the icon section grows from 253 to 503 icons. Ten new categories of 25 original line icons each: development (`git-branch`, `braces`, `api`, `rocket` …), security (`shield-check`, `key`, `fingerprint`, `vault` …), health (`heart-pulse`, `stethoscope`, `pill`, `dna` …), food and drink (`coffee`, `pizza`, `cake`, `grapes` …), household (`sofa`, `lightbulb`, `washing-machine`, `stairs` …), sports (`trophy`, `soccer`, `dumbbell`, `stopwatch` …), education (`book-open`, `graduation-cap`, `flask`, `atom` …), finance (`bank`, `piggy-bank`, `bitcoin`, `gem` …), charts and data (`chart-line`, `chart-candles`, `heatmap`, `gantt` …) and tools (`hammer`, `wrench`, `palette`, `toolbox` …). Same 24px grid and stroke as the first set, so `mo-icon`, its 12 motions and `mo-icon-picker` (search in English or Chinese, category chips) take them with no change. 503 icons in 24 categories; docs/icons-17-14.md lists every name.
- 17.14 icons: a new icon section with 253 icons, all original line drawings on one 24px grid in 14 categories, stroked in the text colour. `mo-icon` draws one and can play one of 12 motions (`spin`, `pulse`, `beat`, `bounce`, `wiggle`, `shake`, `ring`, `float`, `flip`, `draw`, `pop`, `blink`) on loop, hover or focus of its button, click, or once in view, and stands still under reduced motion. `mo-icon-picker` searches them by name or category (English or Chinese), walks the grid by keyboard and copies a name, tag or SVG; it sends `usa:pick` and works in forms. `iconSvg`, `searchIcons` and the raw set are exported for use without the elements. Both register under `defineWidgets('17.14')`. Details in docs/icons-17-14.md; demo page at showcase/icons.html, and the home Collections section opens on an icons tab.

- 17.14 looks: 696 more ready-made looks, 1020 in all (340 per family, 232 more each). Eight new palettes (`cherry`, `olive`, `cobalt`, `plum`, `sand`, `teal` and the dark `aurora` and `velvet`) and eight new treatments per family: UI `clay`, `neumorph`, `retro`, `pill`, `editorial`, `sketch`, `luxe`, `synth`; components `tonal`, `acrylic`, `cupertino`, `compact`, `skeuo`, `inset`, `hairline`, `dusk`; motion `charcoal`, `infrared`, `blockbuster`, `dreamy`, `matte`, `thermal`, `nightvision`, `comic`. Every look still passes the WCAG AA checks. Listed in docs/looks-17-11.md; the looks page and its home tab show all 1020.

- Added seven collaboration and input widgets: `mo-tour` (a guided product tour with a dimmed cut-out), `mo-signature-pad` (smoothed ink with undo and a typed fallback), `mo-wheel-picker` (phone-style wheels over native selects), `mo-mention-input` (@-mentions), `mo-emoji-picker`, `mo-comment-thread` and `mo-diff-viewer` (unified or split, with changed characters marked).
- Added five data charts: `mo-line-chart` (crosshair, tooltip and series toggles), `mo-funnel-chart`, `mo-treemap` (squarified), `mo-gantt` (progress, dependencies and a today marker) and `mo-waffle-chart`.
- Added eight playful motion pieces: `mo-split-flap`, `mo-scratch-card`, `mo-page-flip`, `mo-circular-text`, `mo-pixel-transition`, `mo-magnet-lines`, `mo-text-pressure` and `mo-shuffle-grid`.
- All twenty register under `defineWidgets('17.13')`, keep their content usable without JavaScript, stand still under reduced motion and take the looks through the `--mo-kit-*` tokens. Details in docs/studio-17-13.md; demo page at showcase/studio.html. The home page Collections section opens on a new 17.13 tab.

- Added six UI parts: `mo-progress-tabs` (tabs that advance with a progress bar), `mo-code-tabs` (install snippets per package manager, synced by `group`, with copy), `mo-helpful-vote`, `mo-share-button`, `mo-inline-edit` and `mo-tag-cloud`.
- Added six data and interaction widgets: `mo-heatmap` (an activity grid you can walk with arrow keys), `mo-donut-chart`, `mo-sortable-list` (drag or Space and arrows), `mo-zoom-lens`, `mo-rating-bars` and `mo-checklist` (onboarding steps with a progress ring).
- Added six motion surfaces: `mo-meteors`, `mo-connect-beam`, `mo-retro-grid`, `mo-orbit-rings`, `mo-letter-swap` and `mo-ripple-grid`.
- All eighteen register under `defineWidgets('17.12')`, keep their content usable without JavaScript and stand still under reduced motion. Details in docs/parts-17-12.md; demo page at showcase/parts.html.
- The showcase home page has a new **Collections** section: one tab per release from 17.12 back to 17.4 with the widgets running in place, so they can be tried without opening each lab page. Tabs load only when opened and can be linked (`#collections-blocks`). The floating Spatial Instruments link and the row of lab-page buttons in the hero are folded into it.

- Added seven UI blocks: `mo-sidebar` (folds to an icon rail), `mo-scrollspy` (a table of contents that follows the reader), `mo-pricing` (monthly / yearly switch with rolling prices), `mo-announcement-bar`, `mo-sticky-cta`, `mo-bento` and `mo-empty-state` (a self-drawing illustration).
- Added seven components: `mo-lightbox` (native dialog, zoom, pan and swipe), `mo-data-table` (sort, filter, rows glide into place), `mo-filter-chips`, `mo-hotspots`, `mo-fan-carousel`, `mo-expand-cards` and `mo-json-viewer` (an ARIA tree).
- Added seven motion surfaces: `mo-scroll-velocity`, `mo-horizontal-scroll`, `mo-image-trail`, `mo-hover-reveal-list`, `mo-liquid-glass`, `mo-path-motion` and `mo-cut-reveal`.
- All twenty-one enhance their own children, work without JavaScript as plain content, register under `defineWidgets('17.10')` and stand still under reduced motion. Details in docs/kit-17-10.md; demo page at showcase/kit.html.
- Added six page blocks: `mo-search-bar` (expands, `/` shortcut, combobox suggestions), `mo-subscribe` (shakes on a bad address, ends on a drawn tick), `mo-download-button` (fills with progress), `mo-reveal-footer`, `mo-shape-divider` (wave, curve, tilt, arrow, zigzag, steps) and `mo-scroll-cue`.
- Added seven interface parts: `mo-virtual-list` (renders only the rows on screen), `mo-infinite-scroll` (with a real Load more button), `mo-context-menu` (ARIA menu from the pointer), `mo-split-pane`, `mo-desktop-windows`, `mo-stack-slider` and `mo-morph-card` (a card that morphs into a native dialog).
- Added seven motion and depth surfaces: `mo-scroll-zoom`, `mo-scroll-bg`, `mo-image-tunnel`, `mo-orbit-gallery`, `mo-clothesline`, `mo-elastic-frame` and `mo-border-beam`.
- All twenty register under `defineWidgets('17.11')`, keep their content usable without JavaScript and stand still under reduced motion. Details in docs/blocks-17-11.md; demo page at showcase/blocks.html.
- Added 324 looks for the 17.11 widgets: twelve palettes × nine treatments in each of three families (UI, components, motion), 108 each. Treatments change borders, radius, shadows, glow, frosted glass, type, picture filters, frames and loop speed, not only colors; every look passes WCAG AA text contrast. Use `look="neon-ocean"` or `data-mo-look` after `adoptLooks()`, or `applyLook(el, name)`. The 17.11 kit stylesheets read new `--mo-kit-*` tokens (border, shadow, glow, backdrop, button fill, success / error, picture filter, frame, speed), with defaults that keep today's look. Details in docs/looks-17-11.md; demo page at showcase/looks.html.

## [17.9.0] - 2026-11-24 — Moments & Tactile

- Added six micro-interaction widgets: `mo-eclipse-toggle`, `mo-hue-orbit`, `mo-notch-slider`, `mo-bulge-volume`, `mo-copy-button` and `mo-tile-relay`. Each sits on a native switch button, radio group, range input or button, and stands still under reduced motion.
- Added four tactile controls on a shared press spring: `mo-squish-key`, `mo-squish-stepper` (hold to repeat), `mo-analog-stick` (rubber-band pull, arrow keys, dead zone) and `mo-transfer-button` (progress ring driven by the page).
- Added eight pure-CSS loaders (`mo-six-dot-orbit`, `mo-center-bars`, `mo-quarter-ring`, `mo-triple-pulse`, `mo-breath-orb`, `mo-three-dot-bounce`, `mo-infinity-loop`, `mo-sweep-lines`) and `mo-wifi-signal`; they pause off screen and stand still under reduced motion.
- Added `mo-text-reveal`, the `mo-jelly-button`, `mo-bounce-button` and `mo-tada-button` buttons, `mo-groove-toggle`, `mo-cart-badge` and `mo-squish-indicator` (A / B / C pick on a spring).
- Added form moments: `mo-chip-input`, `mo-plan-picker`, `mo-align-switch`, `mo-elastic-slider` (spring-trailing value bubble), `mo-code-shake` (the code never leaves in events), `mo-strength-meter`, `mo-step-track` and `mo-elastic-accordion`. `defineWidgets('17.9')` registers all thirty-four.
- `mo-magnetic` takes `release="spring"`: a fast exit keeps the pointer's velocity and springs back. The default release is unchanged.
- The gallery's effect detail, the playground and the run page get **Copy as AI prompt**, which copies the code with every value you tuned (`showcase/param-prompt.js`).
- Added an Agent Skill at `skills/motionary/SKILL.md` (`npx skills add HarrisonCN/Motionary`) and a style compare page that shows one component in all six variants.
- Original implementations inspired by public X posts on UI Moments, squishy UI, Solar Icons and copyable motion prompts; sources and scope are in docs/moments-tactile.md. No third-party code or assets are included.

## [17.8.0] - 2026-11-18 — Spatial Instruments

- Added three independent cards, `mo-lens-stack`, `mo-iris-diaphragm` and `mo-contour-relief`. Drag to separate lens sections, open mechanical blades or lift topographic layers. The native sliders offer the same controls by keyboard.
- Added an opt-in Three.js renderer in `motionary/runtime/spatial-instruments` with perspective, directional lighting, on-demand drawing and context-loss fallback.
- Added `iris-reveal`, `shutter-catch` and `detent-tick` effects. Try the six additions in the [instrument showcase](https://harrisoncn.github.io/Motionary/showcase/instruments.html).

## [17.7.0] - 2026-11-12 — Form Atelier

- Added twelve mo-* widgets: select, combobox, multi-select, number-stepper, password, range-slider, consent, cta-popup, validation-summary, textarea, search-field and form-stepper. Total: 262 components (91 core + 171 widgets).
- Added four finite SVG feedback effects: check-orbit, error-underline, focus-brackets and submit-trail, independently importable and available as the draw plugin. Total: 156 effects. Overlays preserve target content/focus, restore positioning across overlapping effects and clean up on completion, removal or reduced motion.
- Added bounded auto-resizing textareas, debounced abortable search providers with stale-result protection, and validated multi-step forms that preserve original fields and all form values.
- Fixed user-activated reset timing across engines and touch selection in WebKit.
- Native form controls submit real values and reset in place. Search selection retains input focus and skips disabled results. Multi-select submits repeated values. Password reveal preserves selection; custom events omit password values. Range controls cannot cross and enforce an optional minimum gap.
- Preference controls emit choices without writing cookies/storage or starting services. Confirmation uses an explicitly opened native modal dialog. Validation summaries link to real native invalid fields and emit validity/count only.
- New Form Atelier lab with three accent palettes, bilingual live catalog, generated APIs/framework types, independent exports and a source-based coverage roadmap. Tests and browser previews are performed remotely, per maintainer preference.

## [17.6.0] - 2026-11-12 — Matter & Motion

- Added thirteen mo-* widgets: gravity-well, liquid-metal, reaction-field, ink-flow, fluid-type, magnetic-field, elastic-mesh, spring-lab, bezier-lab, text-loupe, revision-reveal, hold-action and scrub-number. Total: 250 components (91 core + 159 widgets).
- Added six independent effects: dust-vortex, mercury-morph, chemical-bloom, magnetic-align, elastic-ripple and liquid-level. Total: 152 effects. Finite overlays preserve the target's content and focus and clean up on completion or unbind.
- Original implementations inspired by public X interaction studies: deterministic particles, Gray–Scott reaction diffusion, metaballs, magnetic dipoles, a deformable mesh, liquid type, analytic damped springs and CSS cubic-bezier x inversion. Source links and scope are documented in docs/matter-motion.md; no third-party code or assets are included.
- New interactive lab, bilingual catalog examples, individual ESM/CJS entries and generated framework types. Explicit touch activation, horizontal-only scrubbing, native ranges, keyboard alternatives, disabled states, live reduced motion, hidden/offscreen suspension and teardown are covered.

## [17.5.0] - 2026-11-11 — Live activities

- Recreated the supplied activity-wall video's compact black cards, vector charts, gradient tracks, fine segmented scales, drifting columns and blur-to-focus entrance in a new [live activity lab](showcase/activity.html). No source video or third-party assets are distributed.
- Added fifteen independent `mo-*` components: flight-status, transit-progress, sun-timeline, delivery-tracker, glucose-sparkline, coffee-timer, vital-wave, orbit-pass, meter-countdown, race-telemetry, workout-player, status-pill, ride-status, route-sparkline and activity-wall. Total: 237 (91 core + 146 widgets).
- Components accept supplied data through attributes and update(). Native buttons preserve focus during in-place updates. Explicit clocks suspend offscreen/in background, stop at completion and release all resources on disconnect. Ornamental motion respects live OS reduced-motion changes. The wall pauses on hover/focus and never duplicates interactive controls.
- Demo readings are sample data; reusable components perform no network requests, health inference, orbital prediction or automatic simulation. All new tags have individual entries, framework types, bilingual catalog cards, generated documentation and keyboard/lifecycle regression coverage.
- Maintainer policy: component count and artifact size have no enforced caps. Bundle, package and runtime-tier size checks now report measurements against historical references. Missing outputs, documentation accuracy, source-map exclusion, tree shaking, tier isolation and performance/compatibility checks remain enforced.

## [17.4.0] - 2026-11-11 — Luminous controls

- Added `<mo-luminous-switch>`: glass day/night thumb, spring slide, moving edge halo and a 64-particle sun/moon morph. Reflected checked state, native keyboard activation, form submission/reset and an optional explicit theme target.
- Derived five independent components: `<mo-particle-icon>` (eight morphing glyphs), `<mo-particle-button>` (action/toggle), `<mo-halo-segmented>` (RTL radio group), `<mo-halo-slider>` (native range) and `<mo-orbit-progress>` (determinate progress).
- Every new widget registers its own `mo-*` name, has an individual import, honors reduced motion, and releases particle animations/listeners on disconnect. No new dependencies or idle render loops.
- Added a bilingual gallery catalog and an interactive [luminous lab](showcase/luminous.html), plus component/framework types, MCP metadata, keyboard/form/lifecycle tests and per-entry size budgets.
- Following the maintainer's component-growth budget policy, the widgets aggregate limit moves 167.25 → 172 KB gzip (measured 168.09 KB); the complete public-name lookup moves 2 → 2.25 KB (measured 2.03 KB). Existing individual-component limits and core/lite limits stay fixed. New controls have individual 3.75–5 KB limits.
- Visual reference: [Zsolt Kacso's day/night control](https://x.com/kaolti/status/2119151022014894260), shared by [观默](https://x.com/guanmo_ai/status/2120320855532306892). Independent SVG/CSS implementation; no third-party source or video assets included.

## [17.3.1] - 2026-11-11

- Added `<mo-file-tree>`, `<mo-download-menu>` and `<mo-title-sequence>` with individual imports, keyboard support, and live gallery examples. The title animation respects reduced motion.
- Added public tag types for frameworks and DOM lookups, late registration support, and static CSS selectors for both tag names. Updated the toast and accessibility helpers to recognize public tags.
- Synchronized the gallery and README counts with the component source and aligned the npm publish workflow with its environment credential.

## [17.3.0] - 2026-11-10 — Navigation I, `mo-*` by default

### Added
- **`<mo-mega-menu>`** (`motionary/widgets/mega-menu`): a navigation bar whose items open full-width panels on one shared
  surface that morphs its height between panels. Hover intent (`delay`, `close-delay`), click / tap, ←/→ / Home / End between
  triggers, ↓ into the panel, Esc back to the trigger, Tab out closes. Disclosure pattern (`aria-expanded`,
  `aria-controls`) inside a named `navigation` landmark. `usa:open` / `usa:close` (`{ index }`), `openItem()`, `close()`.
- **`<mo-nav-flyout>`** (`motionary/widgets/nav-flyout`): dropdown flyouts anchored under their trigger; one background
  slides and resizes from flyout to flyout. Same keyboard, hover intent and events as the mega menu.
- **`<mo-fullscreen-menu>`** (`motionary/widgets/fullscreen-menu`): a menu button that opens a full-screen modal dialog,
  revealed as a circle from the button (`variant="circle"`) or as a curtain (`variant="curtain"`), with staggered links
  and optional `data-preview` pictures. Focus moves in and stays inside, Esc / the button / a link closes and focus
  returns, page scrolling is locked while open.
- **`<mo-breadcrumbs>`** (`motionary/widgets/breadcrumbs`): crumbs slide in and out as the trail changes (`set(items)` keeps
  the shared prefix, labels are written as text), a trail longer than `max` collapses its middle into a "…" button that
  expands with a stagger (`usa:expand`). `aria-current="page"` on the last crumb, CSS-only separators.
- **Hover pack** `motionary/fx/hover` (= `motionary/components/fx-hover`, plus one `motionary/effects/<name>` entry each):
  `text-roll`, `image-swap`, `focus-reveal`, `grid-warp`, `googly-eyes`. Persistent hover / focus effects; text effects
  keep a screen-reader copy of the original text, every layer is `aria-hidden` and removed by the cleanup.
- **Showcase: select → copy as AI prompt / share link.** Each gallery card has a Select toggle; the tray lists the picks
  (with an optional note each), copies one prompt with every component's import lines and `mo-*` example, or copies a
  `#select=…` link that reopens the same selection.
- **`mo-codemod tags [--write]`** renames `<usa-*>` elements to `<mo-*>` in markup / JSX / Vue / Svelte / Markdown, CSS tag
  selectors and tag strings passed to `querySelector` / `closest` / `matches` / `createElement` / `customElements.get` /
  `whenDefined` (dry run by default, `.bak` backups).
- Manifest: every component has `name` (its `mo-*` name) next to the legacy `tag`; `llms.txt` / `llms-full.txt` and the
  component pages lead with the `mo-*` name.

### Changed
- **`<mo-*>` is the default element name for every component.** `defineComponents()` and `defineWidgets()` turn the
  `mo-*` names on (`defineMoAliases()`) before registering; the CDN bundles already did; widgets from 17.3 on register
  their `mo-*` name themselves. README (en / zh / ja), AGENTS.md, docs, showcase snippets and code tabs use `mo-*`.
  Single-component and category entries and lite keep their size: their fixed budgets leave as little as 5 B, and the
  alias code (~1.7 KB) stays in `motionary/components/mo` — call `defineMoAliases()` once with those imports
  (docs/deprecations-v17.md#mo-names). `<usa-*>` remains registered as a deprecated alias for all of 17.x.
- `motionary-mcp`: `validate_snippet`, `get_component` and the other tag lookups accept `<mo-*>` names.
- Direction (docs/stability.md, docs/ROADMAP.md): 17.x minors add components and effect packs again, planned 17.3 → 17.12;
  zero dependencies, own size lines; existing limits may be raised when needed (old → new and the measured size noted in
  the changelog, ~10–15% headroom).

### Size
- New budget lines, one per new entry (`motionary/components/fx-hover`, four `motionary/widgets/*`, five `motionary/effects/*`).
- Raised: `motionary/components/lite` 70.00 kB → 79.00 kB gzip (measured 70.29 kB after the 17.3 additions; ~12% headroom
  for the coming 17.x minors), with the maintainer's approval to raise limits as the component count grows.
- Raised: npm package unpacked size (`check:pack`) 14.00 MB → 16.00 MB (measured 14.32 MB, 2171 files; packed 3.70 MB
  stays under its unchanged 4.00 MB limit).

### Deferred
- Real physical-device testing (iOS Safari + VoiceOver, Android Chrome + TalkBack, pen / trackpad, Windows forced colors)
  stays deferred by the maintainer's decision: not run and not claimed. CI covers phones only through emulated profiles.

## [17.2.2] - 2026-11-09

### Fixed
- Weather, video, gallery, back-to-top and success-check components render user values through DOM text, attributes or CSS properties.
- Studio plugins use document-bound message ports and launch dedicated Workers from an opaque origin. Supplying template verification keys now requires a valid signature by default.
- Continuous animation callbacks survive a peer failure. Upgrading a component with preassigned properties mounts it once.
- Reduced-motion Worker canvases draw a still frame and keep canvas ownership available for fallback when Worker startup fails.
- Route transitions cancel superseded requests, handle failed fetches, and restore focus and scrolling after a swap.
- The npm workflow checks the release tag and resumes each package independently after a partial publish.
- Studio project auto-merge preserves remotely deleted layers and keeps collaborators’ changes on successive saves from the same open editor. Editing a remotely deleted layer reports a conflict.

## [17.2.1] - 2026-11-07

### Fixed
- Lite resolves both `mo-*` and `usa-*` names to the same category stylesheet. A failed request can be retried
  when another component connects or when the application calls `loadCategoryStyles()` again.
- Already-mounted aliases pick up delayed same-origin styles, including a retry started by a legacy-name sibling.

## [17.2.0] - 2026-11-07

### Added
- Command palette Page Up and Page Down move the active result by one visible page, keeping focus in the search field.

### Fixed
- The browser CI test matrix stays in the repository and is linked from the packaged documentation, keeping the unpacked tarball within the existing budget.
- Confirming a candidate in an IME no longer runs the selected command. Composition and held hotkeys leave the palette state intact.
- Reopening during the exit animation reverses from the visible panel. Repeated activation or dismissal during exit emits a single run or close event.
- Disconnecting the palette discards its pending transition so a stale close cannot steal focus or emit after remount.
- Inline palettes measure the first highlight after opening and rendering results no longer scrolls the surrounding page into view.

## [17.1.0] - 2026-11-07

### Added
- Liquid navigation supports vertical sidebars, RTL-aware horizontal arrows, Up/Down in vertical layouts,
  Home/End and disabled-item skipping. The showcase includes an orientation control.
- The liquid indicator continues from its visible position during rapid selections and realigns when item sizes change.

### Fixed
- npm packages omit the Figma authoring template while retaining the generated installable plugin.
- Press feedback clears its pressed marker on disable/disconnect and releases keyboard presses when child focus leaves.
- Magnetic feedback cancels queued pointer frames on window blur or pointer exit, preventing stale reactivation.
- Liquid navigation honours changes to the `value` attribute, keeps user selections across reconnects, and cancels
  running animations and disconnects resize observers on disconnect. Reduced motion still jumps directly to the selected item.

## [17.0.1] - 2026-10-18

### Fixed
- `mo-*` stylesheet aliases preserve attribute values, comments, escaped identifiers and declaration strings when
  converting `usa-*` tag selectors. Attribute-qualified rules and generated content now keep their original meaning.

## [17.0.0] - 2026-10-16 — Removals, mo-* names and LTS

### Removed (announced in 16.9 — docs/deprecations-v17.md)
- `motionary/scene/v3-preview` and `motionary/components/scene-v3-preview` (the 15.9 preview path; a warn-once
  forwarder in 16.9). Import from `motionary/scene/v3`; `npx motionary migrate --to 17 --write` rewrites the imports.
- `motionary doctor --v15` / `motionary migrate --to 15` (the 13.x / 14.x → 15 project migration): they exit 2 and
  point to `npx motionary@v16-lts …`, which keeps them. The player's error for 13.x documents points there too.

### Added
- **`mo-*` names:** every `<usa-*>` element is also registered as `<mo-*>` (a subclass: same attributes, properties,
  `usa:*` events; the component's styles are copied for `mo-*` on the first `mo-*` connect). On in the CDN bundles
  (`components.umd.js`, `widgets.umd.js`); with ESM call `defineMoAliases()` from the new entry
  `motionary/components/mo` (own size line). The alias code is not in the component base, so `usa-*` pages, every
  per-component import and lite keep their 16.9 sizes. `window.MotionaryComponents` is the same object as
  `window.UsaComponents`. `mo-codemod <n>` runs the usa-codemod tools. Component lookups (toaster, loading bar, cart
  drawer, Lottie, lazy loading) accept both names.

### Deprecated (kept)
- The `usa-*` element names, `window.UsaComponents` and the `usa-codemod-*` bins: they keep working; removal not
  before a future major (none planned). docs/deprecations-v17.md#mo-names.

### Changed
- **Stability** (docs/stability.md): stable core (scroll API, Motion Core, Scene Format v3, runtime, components, CLI)
  vs experimental surfaces (Studio incl. the plugin API — manifests declare `api: 1` = `PLUGIN_API_VERSION` —, MCP
  3.x, AI, Figma plugin, cross-platform export), which may still change in a minor. 17.0 is the last planned major.
- CDN major `@17` in docs and generated snippets; `migrate --code` rewrites `@10`…`@16` → `@17`.
- **LTS policy:** 16.9.x is `v16-lts` (security and severe fixes at least until 18.0 ships); `v15-lts` (15.9.0) ends.

### Kept
- `doctor --v17` / `migrate --to 17` (for 16.x projects), `doctor --v16` / `migrate --to 16`, the codemods 11–13 (also as `mo-codemod`).
- Lite ≤ 70 KB gzip, zero runtime dependencies; no size limit raised.

### Fixed (since 17.0.0-rc.1)
- `motionary migrate --code` rewrote old CDN major pins to a hardcoded `@16` in 17.0.0-rc.1 (and left `@16` pins alone);
  it now rewrites `@10`…`@16` to the installed package's own major (`@17`). Found by the post-publish check of rc.1.

### Deferred
- Real physical-device testing (iOS Safari + VoiceOver, Android Chrome + TalkBack, pen / trackpad, Windows forced
  colors) — deferred by the maintainer's decision (2026-10-15): not run and not claimed. CI covers phones only through
  the emulated `mobile-chrome` / `mobile-safari` profiles; see docs/mobile.md#not-verified.

## [17.0.0-rc.1] — Removals, mo-* names and LTS (release candidate, npm `next` only)

### Removed (announced in 16.9 — docs/deprecations-v17.md)
- `motionary/scene/v3-preview` and `motionary/components/scene-v3-preview` (the 15.9 preview path; a warn-once
  forwarder in 16.9). Import from `motionary/scene/v3`; `npx motionary migrate --to 17 --write` rewrites the imports.
- `motionary doctor --v15` / `motionary migrate --to 15` (the 13.x / 14.x → 15 project migration): they exit 2 and
  point to `npx motionary@v16-lts …`, which keeps them. The player's error for 13.x documents points there too.

### Added
- **`mo-*` names:** every `<usa-*>` element is also registered as `<mo-*>` (a subclass: same attributes, properties,
  `usa:*` events; the component's styles are copied for `mo-*` on the first `mo-*` connect). On in the CDN bundles
  (`components.umd.js`, `widgets.umd.js`); with ESM call `defineMoAliases()` from the new entry
  `motionary/components/mo` (own size line). The alias code is not in the component base, so `usa-*` pages, every
  per-component import and lite keep their 16.9 sizes. `window.MotionaryComponents` is the same object as
  `window.UsaComponents`. `mo-codemod <n>` runs the usa-codemod tools. Component lookups (toaster, loading bar, cart
  drawer, Lottie, lazy loading) accept both names.

### Deprecated (kept)
- The `usa-*` element names, `window.UsaComponents` and the `usa-codemod-*` bins: they keep working; removal not
  before a future major (none planned). docs/deprecations-v17.md#mo-names.

### Changed
- **Stability** (docs/stability.md): stable core (scroll API, Motion Core, Scene Format v3, runtime, components, CLI)
  vs experimental surfaces (Studio incl. the plugin API — manifests declare `api: 1` = `PLUGIN_API_VERSION` —, MCP
  3.x, AI, Figma plugin, cross-platform export), which may still change in a minor. 17.0 is the last planned major.
- CDN major `@17` in docs and generated snippets; `migrate --code` rewrites `@10`…`@16` → `@17`.
- **LTS policy:** 16.9.x becomes `v16-lts` (security and severe fixes at least until 18.0 ships) when 17.0.0 ships.

### Kept
- `doctor --v17` / `migrate --to 17` (for 16.x projects), `doctor --v16` / `migrate --to 16`, the codemods 11–13 (also as `mo-codemod`).
- Lite ≤ 70 KB gzip, zero runtime dependencies; no size limit raised.

### Deferred
- Real physical-device testing (iOS Safari + VoiceOver, Android Chrome + TalkBack, pen / trackpad, Windows forced
  colors) — deferred by the maintainer's decision (2026-10-15): not run and not claimed. CI covers phones only through
  the emulated `mobile-chrome` / `mobile-safari` profiles; see docs/mobile.md#not-verified.

## [16.9.0] — Getting ready for 17.0

Positioning unchanged: zero runtime dependencies · a gzip budget on every entry point · accessible by default. Studio,
MCP, the Figma plugin and the plugin API stay experimental (docs/stability.md).

### Deprecated (removed in 17.0)
- `motionary/scene/v3-preview` (+ `motionary/components/scene-v3-preview`), the 15.9 preview name of
  `motionary/scene/v3`: now its own small module that forwards everything unchanged and warns once per session on the
  first call (no side effect on import). Import from `motionary/scene/v3` instead.
- `motionary doctor --v15` / `motionary migrate --to 15` (the 13.x / 14.x → 15 project migration) print a notice on
  stderr: removed in 17.0; `npx motionary@v16-lts migrate --to 15 --write` keeps working after 17.0 ships.

### Added
- `npx motionary doctor --v17 [paths…] [--json]`: every use of what 17.0 removes, with the fix and doc anchor (exit 1
  when something is found). `npx motionary migrate --to 17 [paths…] [--write] [--report file] [--json]`: rewrites the
  alias imports to `motionary/scene/v3` (dry run by default; `--write` writes a `.bak` first, never overwrites a
  backup, idempotent) and lists the v15 commands in scripts as manual work. `DEPRECATIONS_V17` exported from
  `bin/motionary.mjs`.
- Docs: `docs/deprecations-v17.md` (one anchor per removal), `docs/migrating-to-v17.md`, `docs/versions.md`
  "17.0 and `v16-lts`".

- Docs: `docs/compare/` — comparison pages vs AOS, GSAP + ScrollTrigger, Lenis and Motion (size, features,
  accessibility; every claim about another library cites its own docs; where another library is the better choice, the
  page says so). Sizes are measured by `scripts/compare-sizes.mjs` (exact published versions, gzip level 9) and stored in
  `docs/compare/sizes.json`.
- `examples/stackblitz/` — one Vite project per framework (vanilla, React 19, Vue 3, Svelte 5) with an "Open in
  StackBlitz" link; each was built with `vite build` against the published package.
- Supply chain: `.github/workflows/scorecard.yml` (OpenSSF Scorecard) + README badge; `.github/workflows/publish.yml`
  (manual, `npm publish --provenance` from GitHub Actions — needs npm trusted publishing or an `NPM_TOKEN` secret set by
  the maintainer, so releases so far carry no provenance); `docs/supply-chain.md` says what is and is not in place.
  READMEs link supply chain, CDN SRI, comparisons and StackBlitz examples.

### Size
- No size line raised; lite unchanged; zero runtime deps.

### Deferred
- Real physical-device testing (iOS Safari + VoiceOver, Android Chrome + TalkBack, pen / trackpad, Windows forced
  colors) — deferred by the maintainer's decision (2026-10-15): not run and not claimed. CI covers phones only through
  the emulated `mobile-chrome` / `mobile-safari` profiles; see docs/mobile.md#not-verified.

## [16.3.0] — Performance budget in Studio

### Added
- `motionary/studio/budget` (= `motionary/components/studio-budget`): what an export costs, measured while you edit.
  `measureExport(project, exportOptions)` → bytes of the 14.7 standalone export, raw and gzip (per file, through
  `CompressionStream` where it exists; `null` otherwise) + frame cost; `frameCost(project, { fps })` → the peak sum
  of the class costs of the properties changing in a frame (`propClass`: composite 1, paint 4, layout 10), when it
  happens, and the `target property` pairs animating layout / paint properties; `checkBudget(measure, { kb, gzipKb,
  frameCost, layout })`; `guardPublish(project, limits, publish)` — over budget returns `{ ok: false, over }` and
  never calls `publish`; `createBudgetMeter(el, limits)` — a live `role="status"` meter with `data-over`.
  Docs: `docs/studio-budget.md`.

### Size
- New size line studio-budget (limit 15.00 KB gzip = the studio-export line, because it includes the export it
  measures). No existing line raised; lite 69.99 / 70 KB; zero runtime deps.


### Docs (maintainer review, 2026-10-15)
- Positioning: **zero dependencies · fixed size budgets · accessible by default**. No new components or effects are
  planned; releases improve what exists. New [docs/stability.md](./docs/stability.md): the stable core vs the
  **experimental** surfaces (Motion Studio incl. `motionary/studio/plugins` (16.2) and `motionary/studio/budget` (16.3),
  timeline editor, AI, MCP server, Figma plugin, cross-platform export); each experimental docs page has a banner.
- README / README_zh / README_ja: the top is now one demo GIF and a three-line quick start; the dozen version banners
  are gone (they were release notes — this CHANGELOG has them).
- Version drift fixed and generated: `scripts/readme-sync.mjs` writes the current version (`<!--ver:version-->`), the
  CDN major in every unpkg / jsDelivr URL of the READMEs and docs/versions.md, and the size tables (they showed 13.0.0
  numbers) from `docs/size-report.json`, which `node scripts/size.mjs --report` measures on the release build.
  `npm run check:docs` fails when they are stale; `npm run size:check` fails when the committed report differs from the
  build by more than 64 B gzip on a README row.
- New [docs/cdn-sri.md](./docs/cdn-sri.md): production CDN use = exact version + Subresource Integrity; the sha384
  hashes of this version's CDN files are generated by `scripts/sri.mjs` from the release build.
- Source maps: the README said they were attached to every GitHub release — they were not (releases had only the npm
  tarball; the maps are in the tagged git tree). From 16.3 `release.yml` also attaches
  `motionary-X.Y.Z-sourcemaps.tgz`; README and docs/source-maps.md now say exactly that.
- The component count is one number everywhere (from the manifest via `scripts/facts.mjs`); the GitHub repository
  description now uses it too.

### Deferred
- Real physical-device testing (iOS Safari + VoiceOver, Android Chrome + TalkBack, pen / trackpad, Windows forced
  colors) — deferred by the maintainer's decision (2026-10-15): not run and not claimed. CI covers phones only through
  the emulated `mobile-chrome` / `mobile-safari` profiles; see docs/mobile.md#not-verified.

## [16.2.0] — Studio plugin API (preview)

### Added
- `motionary/studio/plugins` (= `motionary/components/studio-plugins`, `@experimental` until plugin API v1 in 17.0):
  third-party panels and exporters in a sandbox. `parsePluginManifest` (id, name, semver version, `api: 1`,
  permissions `project:read` / `project:propose` / `panel` / `exporter`; anything else refused, ≤ 16 KB).
  `createPluginHost({ getProject, propose, timeoutMs, maxMessages, onCrash })`: answers a plugin call only for a
  granted permission and audits every call (`host.audit`); `propose` hands a copy to the Studio's callback and never
  writes the project; `panel` is text only; `runExporter(id)` returns `{ files }` with path rules (relative, no `..`,
  text only, ≤ 500 files / 10 MB). A plugin that throws, misses the exporter time limit or floods the host is
  marked `crashed` and terminated; the host and other plugins keep working and no host method throws.
- Sandboxes: `createWorkerTransport` (Blob URL Worker; `host.load(manifest, code)` uses it), `createIframeTransport`
  (hidden `sandbox="allow-scripts"` iframe with a `default-src 'none'` CSP), `createLocalTransport` (in-process,
  no sandbox — tests / trusted code); `pluginWorkerSource` / `pluginFrameSource`. Docs: `docs/studio-plugins.md`.

### Size
- New size line studio-plugins (limit 4.00 KB gzip, plan target; measured 2.85 KB). No existing line raised; lite
  69.99 / 70 KB; zero runtime deps.
- npm package: the contract audit reports (`docs/contract-report.json` / `.md`, CI output of `check:contract`) are no
  longer packed — they stay in the repository (linked from `docs/component-contract.md`); unpacked 13.94 MB, limit
  unchanged at 14 MB.

### Fixed
- Gateway interop (CI only): the job's temporary gateway config is written in config schema v13 and runs on Node 24 —
  `@winstonsayno/mcp-gateway@latest` is 17.0.0, which refuses v12 and older at start and declares `node >= 24`.
  `docs/mcp-gateway-interop.md` shows the v13 config.

## [16.1.0] — Symbols

### Added
- `motionary/scene/symbols` (= `motionary/components/scene-symbols`): symbols on Scene v3 with no format change —
  a symbol is a `components[id]` entry, an instance a `type: "component"` layer. Pure functions (input never
  mutated): `createSymbol` (layers or one group → symbol + one instance in place; content time from 0, targets made
  relative to the instance target), `addInstance`, `setOverride` / `clearOverride` (`target`, `muted`, `props`),
  `updateSymbol` (edit the master once, every instance follows, overrides kept, cycles refused), `renameSymbol`,
  `detachInstance` (back to plain layers, as `sceneV3ToV2` reads them), `symbolUsage`, `validateSymbols`.
- `symbolsToCss(doc)`: each symbol layer's `@keyframes` is emitted once however many instances use it; instances add
  one `animation` rule per layer (selector, duration, delay); prop overrides get their own block; report with
  counts and what was not exported. Docs: `docs/scene-symbols.md`.

### Size
- New size line scene-symbols (limit 4.00 KB gzip). No existing line raised; lite 69.99 / 70 KB; zero runtime deps.

## [16.0.0] - 2026-10-15

**Scene Format v3 + motionary-mcp 3.0** (major). Same code as 16.0.0-rc.1 (below), which was published to npm `next`
and verified (tarballs, ESM / CJS, `motionary/scene/v3` and its `v3-preview` alias, CLI `migrate --to 16 --write`,
motionary-mcp 3.0) before this release. `latest` moves to 16.0.0; `v16-line` and `v16-0` → 16.0.0; `v15-lts` → 15.9.0
(security and severe fixes at least until 17.0 ships); `next` → 16.0.0 (the 16.0 release-candidate line is closed).
Upgrade with `npx motionary@15 doctor --v16`, then `npx motionary migrate --to 16 --write`
([docs/migrating-to-v16.md](docs/migrating-to-v16.md)).

### Changed (breaking)

- Scene v3 is the write format (Studio `exportScene()`, `motionary migrate`, motionary-mcp) and opens wherever v2 does;
  motionary-mcp 3.0.0 removes `check_compat`, `validate_snippet { scene }` and JSON-text scenes — see 16.0.0-rc.1 below.

### Changed

- Version 16.0.0; source-map URLs point at the `v16.0.0` tag. Zero runtime dependencies; lite unchanged (≤ 70 KB gzip).

## [16.0.0-rc.1] - 2026-10-15

**Scene Format v3 + motionary-mcp 3.0** (major, release candidate — npm `next` only; `latest` stays on 15.9.0 until
16.0.0). Everything here was announced in 15.9 with warnings, `doctor --v16` findings and a migration path
([docs/deprecations-v16.md](docs/deprecations-v16.md)). Zero runtime dependencies; `motionary/components/lite`
unchanged (≤ 70 KB gzip). [docs/scene-v3.md](docs/scene-v3.md) · [docs/migrating-to-v16.md](docs/migrating-to-v16.md)

### Added

- **`motionary/scene/v3`** (= `motionary/components/scene-v3`, stable; `SCENE_V3_STATUS` `'stable'`): `validateSceneV3`,
  `migrateToSceneV3`, `sceneV3ToV2`, `normalizeSceneV3` / `serializeSceneV3`, plus `flatSceneV3ToV2` /
  `sceneV2ToFlatV3` for flat documents. `motionary/scene/v3-preview` and `motionary/components/scene-v3-preview` stay
  as aliases of the same build (deprecated; removed in 17.0).
- Scene v3 opens wherever v2 does: `<usa-player>` / `playScene` and the timeline editor (`loadMotionDoc`) read flat v3
  directly (variants kept in meta), and so do the Studio and its project files (`parseStudioProject`). Nested v3
  (compositions, component instances) opens through the full reader of `motionary/scene/v3`:
  `parseStudioProject(doc, { sceneV3ToV2 })` turns compositions into groups and expands component instances, with what
  v2 could not keep reported; without it nested v3 is refused with an error naming `sceneV3ToV2`, so the Studio
  entries do not carry the full reader.
- `npx motionary migrate --to 16 --write` converts files in place on 16.x (a `.bak` first, loss report).

### Changed (breaking)

- **Studio `exportScene()` returns Scene v3** (no warning); `exportScene({ version: 2 })` keeps returning v2.
- **`npx motionary migrate` writes Scene v3**; `--to-v2` keeps writing v2 for 15.x consumers.
- **motionary-mcp 3.0.0**: `validate_snippet` takes `code` only (`validate_scene` for scenes); `scene` / `project`
  arguments are objects only (JSON text refused); `check_compat` removed (`check_compatibility`); the scene tools accept
  Scene v3 (`validate_scene` reports `sceneVersion` and `lost`), and their schema version is 2.0; the 2.5
  `legacyInputs` export and the `deprecations` result field are gone. Gateway interop expects the 3.0 tool list.
- `npx motionary migrate --code` rewrites CDN majors `@10`…`@15` → `@16` and the `check_compat` tool name.
- CDN major `@15` → `@16` in docs, showcase, the Figma plugin and `RUNTIME_CDN`.

### Migration

`npx motionary@15 doctor --v16`, then `npx motionary@next migrate --to 16 --write` (backups + loss report). Staying
on 15.x: `npm i motionary@^15.9` (`v15-lts` from 16.0.0).

## [15.9.0] - 2026-10-15

**Getting ready for 16.0.** Every 16.0 change (Scene Format v3 as the write format, motionary-mcp 3.0) now has a
development warning or a machine-readable deprecation, a `doctor --v16` finding, a migration path and docs — one minor
ahead. Additive; zero runtime dependencies; `motionary/components/lite` unchanged; the new entry has its own size-budget
line and no existing line was raised. [docs/deprecations-v16.md](docs/deprecations-v16.md) ·
[docs/migrating-to-v16.md](docs/migrating-to-v16.md) · [docs/scene-v3.md](docs/scene-v3.md)

### Added

- **`motionary/scene/v3-preview`** (= `motionary/components/scene-v3-preview`) — Scene Format v3 **draft**: nested
  compositions (`type: "comp"` with their own layers, `start`, `duration`, `timeRemap { offset, rate }`), components as
  layers (`type: "component"`, `ref` into a top-level `components` map, scoped `target`, per-layer `overrides`) and
  first-class breakpoint `variants`. `validateSceneV3` (never throws; v2 rules for track / group layers at every level,
  unique ids across nesting, component cycles and over-deep nesting refused), `migrateToSceneV3(input, { dryRun })`
  (preview: never mutates its input; report `{ from, lossless, changes, lost, warnings, stats }`), `sceneV3ToV2` (read
  v3 in 15.x: comps → groups with times baked in, component instances expanded, variants back to meta; every step
  listed in `lost`), `normalizeSceneV3` / `serializeSceneV3`, `DEPRECATIONS_V16`. JSON Schema draft
  `scripts/scene-v3.schema.json`.
- `npx motionary doctor --v16` — Scene v2 files (16.0 writes v3), `meta["motionary:variants"]`, `exportScene()` calls
  without `{ version: 2 }`, MCP 2.x shapes in code (`check_compat`, `validate_snippet` with `scene`); exit 1 when found.
- `npx motionary migrate --to 16` — per-file v2 → v3 report (lossless?, changes, losses), manual work, Studio projects
  skipped. 15.x refuses `--write` (exit 2: a v3 file does not open in 15.x); the write path (`.bak` first, never
  overwriting a backup) is in place for 16.0.
- `studio.exportScene({ version: 2 })` — the explicit form that keeps returning Scene v2 in 16.x.
- motionary-mcp **2.5.0**: `validate_scene` (the scene checks of `validate_snippet { scene }`, schema
  `motionary-mcp/validate_scene@1`, appended after `propose_edit`); results of calls that use a shape 3.0 removes carry
  `deprecations: [{ id, removedIn: '16.0', message, doc }]`.

### Changed

- `dist/llms-full.txt` is no longer in the npm tarball (it stays in the build and on Pages:
  https://harrisoncn.github.io/Motionary/llms-full.txt, which AGENTS.md and the AI prompt guide already link). The new
  entry put 15.9 at 14.07 MB unpacked; this genuine reduction brings it to 13.91 MB under the unchanged 14 MB limit.
  `dist/llms.txt` (the MCP resource) and `docs/components/` stay.

### Deprecated (changes in 16.0)

- `scene-v2-write`: `studio.exportScene()` without `{ version: 2 }` warns once in development (16.0 returns Scene v3).
- `variants-meta`: variants move from `meta["motionary:variants"]` to `variants`.
- `mcp-snippet-scene`, `mcp-scene-text`, `mcp-check-compat`: motionary-mcp 3.0 takes scenes in `validate_scene` only,
  as objects only, and removes `check_compat`.

### Tests

- `scene-v3-preview-15-9`: corpus (shipped templates, the 15.3 variants scene, grouped / token scenes) migrates
  losslessly; `sceneV3ToV2(migrateToSceneV3(d).doc)` equals the canonical v2 document and `frameDigest` fingerprints
  are identical; validation, cycles, nesting limit, time remap.
- `v16-prep-15-9`: docs anchors, doctor / migrate (dry run, write path with backups, CLI refusal on 15.x), Studio
  warn-once, MCP 2.5 contract and deprecations, package entry + size line.

## [15.5.0] - 2026-10-15

**Team projects.** A project store with revision history and conflict detection for the Studio app. Additive; zero
runtime dependencies; `motionary/components/lite` unchanged; the new entry has its own size-budget line and no existing
line was raised. Motionary ships no server. [docs/studio-store.md](docs/studio-store.md)

15.4.0 (conditional rendering backend) was **skipped**: the perf data (script time 6.25 ms / frame, 0 long tasks, GPU
resources inside budget) does not show Canvas / WebGL as the bottleneck, so no WebGPU backend was built and no 15.4.0
was released.

### Added

- **`motionary/studio/store`** (= `motionary/components/studio-store`): `ProjectStore` interface with
  `createMemoryProjectStore`, `createIndexedDBProjectStore` and `createHttpProjectStore(baseUrl, { fetch, headers })`
  (REST: `GET /projects`, `GET|PUT|DELETE /projects/:name` with `If-Match`, `GET /projects/:name/revisions[/:rev]`).
  Revision history (newest first, capped, default 50), optimistic concurrency (`put(name, text, { baseRev })`; a stale
  base is a `conflict` `StoreError` with `currentRev`), name / size checks, error codes `conflict` / `not-found` /
  `forbidden` / `quota` / `invalid` / `too-large` / `network` / `server`.
- `detectConflict(base, mine, theirs)` and `mergeProjects(base, mine, theirs)`: layer-level three-way merge — edits to
  different layers combine, the same layer changed on both sides is a conflict and nothing is merged.
- `toAppStorage(store, { merge: 'refuse' | 'auto' })`: plug a store into `createStudioApp({ storage })`; save after a
  teammate's save either refuses with "saved by someone else" or merges non-overlapping edits.
- `examples/project-store-server`: a ~100-line node:http reference backend — one store per tenant, a token for another
  tenant is refused (403) and audited (`cross-tenant-denied`), project-count / size quotas answer 429 (audited). Tested
  in CI.
- Tests: unit (stores, conflicts, merge, HTTP mapping, app storage), the reference server (tenant isolation, audit,
  quotas), browser spec `studio-store.spec.mjs` (IndexedDB across instances, stale write refused, Studio save / reopen)
  on Chromium, Firefox and WebKit in CI.

### Not done (documented)

- No Gateway-hosted project store: MCP Gateway has tenants and quotas but no project-store route — run your backend (or
  the reference server) behind it as an HTTP upstream. The Gateway tenant template catalog and the Pages template
  gallery (deferred from 14.8) stay deferred.
- Real-time co-editing (presence, live cursors) is out of scope; merges happen on save.

## [15.3.0] - 2026-10-15

**Accessible & responsive motion.** Motion sensitivity tiers and breakpoint variants that play the same in the Studio
and in every export. Additive; zero runtime dependencies; `motionary/components/lite` unchanged; the new entry has its
own size-budget line and no existing line was raised.
[docs/accessible-motion.md](docs/accessible-motion.md)

### Added

- **`motionary/studio/a11y`** (= `motionary/components/studio-a11y`): `MOTION_SENSITIVITIES` (`full` / `gentle` /
  `reduced`), `applySensitivity(doc, tier)` (gentle: travel × 0.5, scale halfway to 1, no overshoot, ≤ 600 ms;
  reduced: no travel, ≤ 150 ms, opacity / colors kept), breakpoint variants in `meta["motionary:variants"]`
  (`media: { minWidth (inclusive), maxWidth (exclusive) }`, per layer `muted` / `distanceScale` / `timeScale`),
  `resolveVariant(doc, { width, sensitivity })` → a plain Scene v2 document (variant first, then tier),
  `variantsOf`, `validateVariants`, `motionSensitivity()` (OS reduced-motion setting, then
  `data-usa-motion-mode` on `<html>`), `scaleTransform`.
- **Motion tokens: built-in `gentle` mode** next to `reduced` — `GENTLE_MOTION_MODE`, `gentleMotionOverrides(set)`
  (distances × 0.5, durations ≤ 300 ms, no overshooting curves, springs ≥ 80 % of critical damping), `withMode(set,
  'gentle')`; `motionTokenSetToCss` writes a `[data-usa-motion-mode~="gentle"]` block (never a media query).
- Tests: the same variant + tier gives equal frame digests in the Studio app and the 14.7 standalone export, and the
  15.2 native report lists the same layers; browser spec `accessible-motion.spec.mjs` (axe-core WCAG 2.1 A/AA on the
  Studio app, keyboard-only reach with focus indicators, 200 % zoom = 640 × 400 CSS px without sideways scrolling,
  sensitivity from the OS / page) on Chromium, Firefox and WebKit in CI.
- `axe-core` as a **devDependency** (tests only; not in the package, runtime dependencies stay empty).

### Fixed

- Studio curve editor: the `<svg>` that holds the draggable handles is `role="group"` (was `role="img"`, which makes
  its children presentational — axe `nested-interactive`).
- Studio app: visible keyboard focus — `.usa-studio-app :focus-visible { outline: 2px solid; outline-offset: 2px }`.

### Changed

- `dist/manifest.json` (`motionary/tooling/manifest.json`, Pages `/components.json`) is written compact. Every
  consumer parses it as JSON; the indentation was ~100 KB of package weight. The package stays under the unchanged
  14 MB unpacked limit (13.92 MB) — no size limit raised.

### Not done (documented)

- Width / tier switches in the Studio toolbar (would grow the studio-app budget, 26.0 / 27 KB) — preview a variant by
  opening its resolved document; planned for a later minor.
- Real-device checklist (iOS Safari + VoiceOver, Android Chrome + TalkBack, Windows forced colors) — **not run**,
  needs physical devices.

## [15.2.0] - 2026-10-15

**Cross-platform export 2.0.** One Scene v2 document → CSS, mini-program WXSS, HarmonyOS ArkTS, Jetpack Compose or
SwiftUI, each with a per-property loss report. Additive; zero runtime dependencies; `motionary/components/lite`
unchanged; the new entry has its own size-budget line and no existing line was raised.
[docs/studio-native.md](docs/studio-native.md)

### Added

- **`motionary/studio/native`** (= `motionary/components/studio-native`): `exportNative(doc, { target })` for a Scene v2
  document, a timeline v1 document or a Studio project `{ doc }` → `{ code, file, report }`. Targets `css`, `wxss`
  (`rpx: true` for 2rpx per px), `arkts` (`UIContext.keyframeAnimateTo`, API 11+), `compose` (`updateTransition` +
  `keyframes {}` + `graphicsLayer`), `swiftui` (`keyframeAnimator`, iOS 17+). Native subset on every target: opacity,
  translate (px) / scale / 2D rotate, hex `color` / `background-color`, `linear` / `ease*` / `cubic-bezier()` easings.
  Every animated property of every playing track is reported once, as `supported` or `lost` with a reason — nothing is
  dropped silently. Reduced motion is handled in every target (CSS media query + class, Compose `reduceMotion` → `snap()`,
  SwiftUI `accessibilityReduceMotion`, ArkTS `reduceMotion`). `NATIVE_TARGETS`, `nativeSupport(target, feature)`,
  `STUDIO_NATIVE_VERSION` (1).
- `report.ai` lists the 15.1 provenance records that touched an exported layer (deferred from 15.1: "the export report
  lists AI changes"). The generated code is the same with or without provenance.
- **`npx motionary export --scene scene.json --target css|wxss|arkts|compose|swiftui [--out f] [--report f] [--strict]`**:
  lost properties are listed on stderr; `--strict` exits 1 when anything is lost; an unknown target exits 2. The 12.1
  `export --target css|wxss|arkts` (presets + tokens) is unchanged.
- Golden files `test/golden/native-15-2/` for all five targets, plus a bracket / string balance check (CI has no Kotlin /
  Swift / ArkTS compiler — compile the output in your app before shipping it).

### Changed

- `docs/contract-report.json` is written as compact JSON (same data; 101.6 KB → 61.0 KB in the package). With it the
  package stays under its unchanged 14 MB unpacked limit.

## [15.1.0] - 2026-10-14

**AI edit provenance & Gateway lineage.** Every AI change in a Studio project can say where it came from, and an applied
AI edit can be traced to the MCP Gateway call behind it. Additive; zero runtime dependencies; `motionary/components/lite`
unchanged; the new entry has its own size-budget line and no existing line was raised.
[docs/studio-provenance.md](docs/studio-provenance.md)

### Added

- **`motionary/studio/provenance`** (= `motionary/components/studio-provenance`): `withProvenance(history, info)` records
  `{ generator, model?, requestId?, at }` plus the changed layer ids in `meta["motionary:provenance"]`, in the **same
  undo step** as the change (undo removes both; a no-op or an unaccepted proposal writes nothing). `recordProvenance`,
  `validateProvenance` (request ids follow the MCP Gateway correlation-id rule, 1–128 of `A–Z a–z 0–9 . _ : -`),
  `provenanceOf`, `aiChanges` (AI only / by request id / by generator), `changedLayers`, `matchLineage` (joins records
  with Gateway lineage entries or the `{ lineage, total }` body of `GET /api/v1/admin/ops/lineage?correlationId=`:
  matched / missing / unattributed), `createProvenancePanel` (newest first, filters).
- **motionary-mcp 2.4** — `propose_edit` (schema 1.0, read-only): prompt + Scene v2 → validated proposal (ops with a
  sentence each, JSON diff, changed layers, preview, checks) with `provenance { generator: 'motionary-mcp/propose_edit',
  requestId }`; `applied: false`, never writes. The request id is the `requestId` argument or MCP
  `params._meta.correlationId`.
- **examples/gateway-provenance** — `propose_edit` through the gateway with one correlation id → apply after review →
  gateway call lineage → `matchLineage` → undo. Integrated against Gateway 15.1 canary
  (`@winstonsayno/mcp-gateway@15.1.0-canary.1`, a development prerelease).

### Changed

- The MCP tool list grows by one (`propose_edit` after `export_scene`); `scripts/gateway-interop.mjs` expects it. Two
  older tests that pinned the exact tool list follow the appended tool.
- `docs/ROADMAP.md` (the project's planning document) is no longer in the npm package; it stays on GitHub. This keeps the
  package under its unchanged 14 MB unpacked limit (15.1 adds ~42 KB; package 13.97 MB unpacked, 3.58 MB packed).
- Tests only: test/widgets-10-6 (Rive, missing runtime) waits for the `usa:runtime-missing` event instead of a fixed
  30 ms (it flaked under load); same assertions, no component change.

## [15.0.0] - 2026-10-14

**Motion Studio 2.0** (major). Same code as 15.0.0-rc.1 (below), which was published to npm `next`
and verified (tarballs, ESM / CJS of every studio entry, CLI, MCP) before this release. `latest` moves to 15.0.0;
`v15-line` and `v15-0` → 15.0.0; `v14-lts` → 14.9.0 (security and severe fixes at least until 16.0 ships); `next` →
15.0.0 (the 15.0 release-candidate line is closed). Upgrade with `npx motionary doctor --v15`, then
`npx motionary migrate --to 15` ([docs/migrating-to-v15.md](docs/migrating-to-v15.md)).

### Added

- `motionary/studio/app` (`createStudioApp`) — see 15.0.0-rc.1 below.

### Removed (breaking)

- `motionary/compat-v13`, the player legacy loader hook and `npx motionary codemod <5–10>` — see 15.0.0-rc.1 below.

### Changed

- Version 15.0.0; source-map URLs point at the `v15.0.0` tag. Zero runtime dependencies; lite 69.99 / 70 KB gzip;
  no existing size budget raised.

## [15.0.0-rc.1] - 2026-10-14

**Motion Studio 2.0** (major, release candidate — npm `next` only; `latest` stays on 14.x until 15.0.0). The 14.x
Studio parts become one authoring loop, and the 13.x compatibility layer announced in 14.9 is removed. Zero runtime
dependencies; `motionary/components/lite` unchanged (≤ 70 KB gzip); the new entry has its own budget line and no
existing line was raised. [docs/studio-app.md](docs/studio-app.md) · [docs/migrating-to-v15.md](docs/migrating-to-v15.md)

### Added

- **`motionary/studio/app`** (= `motionary/components/studio-app`): `createStudioApp(root, options)` — the Studio
  (timeline + canvas, one undo history) with a project toolbar (New, Open…, Save, Reopen, Export, Undo, Redo) and a
  status line: new → edit → preview → save → reopen → export. Storage adapters (`createMemoryStorage`,
  `createLocalStorage`, or any `{ read, write }`); `open()` reads Studio projects, Scene v2, timeline v1, animation
  JSON and 14.5 packs, keeps the current project on damaged input and lists missing assets with relink suggestions;
  `exportStandalone()` is the 14.7 export; `digest()` is `frameDigest`; `savePack()`; optional 14.6 AI panel.
  Export, assets and AI load on first use (dynamic `import()`).

### Removed (breaking — announced in 14.9, [deprecations-v15.md](docs/deprecations-v15.md))

- The **`motionary/compat-v13`** entry (= `motionary/components/compat-v13`): `installCompatV13()`,
  `normalizeAnimation()`, `upgradeLegacyAnimation()`, `COMPAT_V13`, and its size-budget line.
- The player's internal legacy loader hook (`setLegacyAnimationLoader`); playground documents and animation JSON
  without `format` / `version` are refused with a pointer to `npx motionary migrate --to 15`.
- **`npx motionary codemod <5–10>`**: exits 2 and points to `npx motionary@v14-lts codemod <n>`; codemods 11–13 stay.
  The six old transforms stay in the repository (`scripts/legacy-codemods/`, not in the package) so their tests keep
  running.
- `migrate --code` no longer moves `normalizeAnimation` into `motionary/compat-v13` or rewrites old codemod scripts
  (both are listed by `migrate --to 15` as manual work); it now rewrites CDN majors `@10`…`@14` → `@15`.

### Changed

- CDN major `@14` → `@15` in docs, showcase and `RUNTIME_CDN`.

### Migration

`npx motionary doctor --v15` then `npx motionary migrate --to 15 --write` (backups + loss report), from 14.9 or 15.

## [14.9.0] - 2026-10-14

**Getting ready for 15.0** (P0). Every 15.0 removal now warns in development, is found by the CLI, has a migration
path with backups and a loss report, and is documented before 15.0 ships. 15.0 removes only the 13.x compatibility
layer: the `motionary/compat-v13` entry and `npx motionary codemod <5–10>`. No breaking changes in 14.9. Zero
runtime dependencies; no new entry, `motionary/components/lite` unchanged (≤ 70 KB gzip) and no budget changed.
[docs/deprecations-v15.md](docs/deprecations-v15.md) · [docs/migrating-to-v15.md](docs/migrating-to-v15.md)

### Added

- **`npx motionary doctor --v15 [paths…] [--json]`**: lists every use of what 15.0 removes — `motionary/compat-v13`
  imports and requires (`compat-import`, with the API used), `motionary codemod <5–10>` / `usa-codemod-5…10` calls in
  scripts and docs (`old-codemod`) and JSON files that are playground documents or animation JSON without `format` /
  `version` (`legacy-data`); each finding has `file`, `line`, `id` (anchor in deprecations-v15.md) and `fix`. Exit 1
  when anything is found.
- **`npx motionary migrate --to 15 [paths…] [--write] [--report file] [--json]`** (dry run by default): converts
  legacy animation data **in place** to Scene v2 and removes plain `installCompatV13()` uses, each after a backup
  (`<file>.bak`; an existing backup is never overwritten: `.bak.1`, `.bak.2` …); lists what has no mechanical
  replacement (`normalizeAnimation`, `upgradeLegacyAnimation`, kept uninstall handles, old codemod scripts) under
  `manual` with the reason; writes a `motionary-migrate-report` v1 JSON (per file: `changes`, `losses`, `warnings`).
  Idempotent: a second run changes nothing.
- Studio project files (`*.motionary.json` / `"format": "motionary-studio"`) that are truncated, corrupted or from an
  unknown version are reported under `problems` and never rewritten (exit 1).
- `DEPRECATIONS_V15` (ids = anchors in docs/deprecations-v15.md) and `COMPAT_V13.removalIds`.
- docs: `deprecations-v15.md`, `migrating-to-v15.md`; `deprecations.md`, `versions.md`, README updated.

### Changed

- `motionary/compat-v13` notices (development only, once per id) now say that the item is removed in 15.0 and link its
  section in deprecations-v15.md; `installCompatV13()` itself warns once when called. Production builds still drop all
  notice text (13.9 test).
- `npx motionary codemod <5–10>` prints a one-line stderr notice that the runner is removed in 15.0 (11–13 unchanged).
- `@deprecated` JSDoc on `installCompatV13` and `upgradeLegacyAnimation` (15.0).

### Not changed (decided)

- The physics world format `motionary-scene@1` (`motionary/runtime/format-scene`, used by the physics playground widget) is not
  Scene Format v1 and cannot be expressed in Scene v2, so the roadmap item “make `motionary-scene@1` read-only in
  15.0” is dropped; it stays as it is.

### Tests

- `test/v15-prep-14-9.test.ts` (11): removal list / anchors / fixes, notices, codemod notice, doctor --v15 (API + CLI
  exit codes), migrate --to 15 (dry run, write + backups + report + idempotence, `.bak.N`), project recovery, and a
  golden corpus: the 13.x fixtures + shipped templates migrate to exactly the golden Scene v2 files with 0 losses.

## [14.8.0] - 2026-10-14

**Templates & extension ecosystem**. A Motion Studio project becomes a reusable, integrity-checked template that can be
inspected (license, required modules), previewed without running any script, installed as one undo step and
uninstalled so the project is byte-identical to the one before. No breaking changes. Zero runtime dependencies.
`motionary/components/lite` stays ≤ 70 KB gzip and no existing budget was raised: the new entry has its own lines.
[docs/studio-templates.md](docs/studio-templates.md)

### Added

- **`motionary/studio/templates`** (= `motionary/components/studio-templates`; its own entry, not in lite,
  `motionary/core`, `motionary/motion`, `motionary/studio` or `motionary/studio/export`).
- **`motionary-template` v1**: manifest (`id`, `name`, SemVer `version`, SPDX `license`, `author`, `description`,
  `homepage`, `requires` (Motionary module paths), `tokens` theme, `preview.time`) + a 14.5 studio pack + `integrity`
  (`sha256-…` over the canonical manifest and the pack) + optional Ed25519 `signature`. `TEMPLATE_LIMITS`: 10 MB text,
  200 layers, 20 000 keyframes, 100 files, 5 MB per file.
- **`createTemplate` / `serializeTemplate`** (deterministic) and **`parseTemplate`** (never throws; `{ ok, template,
  info, doc, files, errors: [{ path, reason, message }] }`): refuses bad manifests, integrity mismatches, script-like
  files, out-of-project paths, files failing their size / CRC-32 check, assets missing from the pack and anything over
  a limit — the project is never touched.
- **`sha256`** (pure JS, synchronous), **`templateIntegrity`**, **`signTemplate`** / **`verifyTemplate`** (Ed25519 via
  WebCrypto: `valid` / `invalid` / `missing` / `untrusted` / `unsupported`, `requireSignature`).
- **`templateInfo(t, { available })`** — license, requires and which of them are missing, before install.
- **`installTemplate(history, t, { prefix, at, available })`** — ONE undo step: prefixed layer / keyframe / parent ids,
  assets moved under `templates/<id>/` (returned in `files`), `solo` dropped, an explicit shorter `duration` extended,
  the install recorded in `meta['motionary:templates']` (`installedTemplates(doc)`); refused on id conflicts, the same
  template twice, missing required modules or a non-object `meta`.
- **`uninstallTemplate(history, id)`** — removes exactly what the install added (layers, record, duration / meta it
  created), one undo step; with several templates, any uninstall order ends at the original serialized bytes.
- **`previewTemplate(t, { time, fps, js })`** — the 14.7 standalone export as one inline file without scripts (CSS
  only, `sandbox: ''`), frozen at the preview time.
- **Starter templates** in the package: `templates/fade-up-hero`, `stagger-cards`, `badge-pop` (MIT) + `index.json`,
  rebuilt by `node scripts/build-templates.mjs` (`--check`).
- **motionary-mcp 2.3** (additive): `list_templates`, `get_template`, `export_scene` (the `export_scene` tool moved here
  from the 14.7 plan) — read-only, with output schemas; every 2.2 tool and argument unchanged.
- Browser spec `test/browser/studio-templates.spec.mjs` (Chromium / Firefox / WebKit): install a shipped template,
  read its preview frame from a script-less sandboxed iframe and compare with `sampleTimelineDoc`, uninstall back to
  the original bytes; a tampered template is refused before anything renders; no network.

### Size

- New budget lines: `motionary/components/studio-templates` 19 KB gzip (measured 17.87 KB: it includes the 14.7
  exporter for `previewTemplate`, the 14.5 pack rules and the timeline model; the plan's 10 KB target did not count the
  export-based preview) and the import without `previewTemplate` 12 KB (measured 11.25 KB — guards that the exporter
  tree-shakes away). No existing line changed; lite ≤ 70 KB.

### Not in this release

- The docs-site template gallery and a tenant template directory behind MCP Gateway authorization (roadmap stage IV)
  move to 15.5 (team projects). `manifest.tokens` is carried, not applied on install.

## [14.7.0] - 2026-10-13

**Output & preview reliability**. A Studio project becomes a standalone work — `index.html`, `scene.css` (plays with
scripts off), an optional `scene.js` player and `assets/`, or one inline HTML file — that runs without the editor and
without a network. The same scene always gives the same bytes, and at every frame time the exported values equal the
Studio preview (`sampleTimelineDoc`). Frame-export jobs feed GIF / video adapters, keep a checkpoint when a frame fails
and resume there, independent of the basic export. No breaking changes. Zero runtime dependencies.
`motionary/components/lite` stays ≤ 70 KB gzip and no existing budget was raised: the new entry has its own line.
[docs/studio-export.md](docs/studio-export.md)

### Added

- **`motionary/studio/export`** (= `motionary/components/studio-export`; its own entry, not in lite, `motionary/core`,
  `motionary/motion`, `motionary/studio`, `motionary/studio/assets` or `motionary/studio/ai`).
- **`bakeScene(input, { fps })`** → per-property points of every active track: linear segments the browser interpolates
  component by component keep their end points, eased / discrete / custom-property segments are sampled at each frame;
  `random()` by seed; cut at `duration`. **`sampleBaked(baked, t)`** equals `sampleTimelineDoc` at every frame time.
- **`exportStandalone(input, { assets, fps, inline, js, title, lang, loop, stage })`** → `{ files, report }`: CSS
  `@keyframes` per track (reduced motion → final frame), the player (`PLAYER_JS`: `motionary.seek / play / pause`,
  `?t=<ms>` freezes a frame), assets copied to `assets/` or inlined as `data:` URIs, a generated stage for simple
  targets or your own (`cleanStage`). Deterministic to the byte. Input: project / Scene v2 / timeline document / animation
  JSON, or `{ pack }` (a 14.5 offline project pack).
- **`frameDigest(input, { fps })`** → `mfd1-<fps>-<frames>-<crc32>`, written into every export.
- **`createFrameExportJob(input, { adapter, fps, checkpoint, onProgress })`** — `run()` / `resume()` / `abort()`,
  serializable `checkpoint` (refused for another scene), and **`createJsonFramesAdapter()`**. No encoder is bundled.
- **Safety:** values that could leave a CSS declaration, unsafe selectors, script-like / out-of-project asset paths and
  stage scripts / handlers never reach the exported files; everything left out is listed in `report`.
- Browser spec `test/browser/studio-export.spec.mjs` (Chromium / Firefox / WebKit): exported computed styles vs. the
  reference through the player, through paused CSS animations, from `file://` with `assets/`, and under reduced motion,
  with every network request aborted.

### Size

- New budget line `motionary/components/studio-export` (15 KB gzip; it includes the 14.5 asset rules and the timeline
  model it bakes). No existing line changed; lite ≤ 70 KB.
- The npm tarball no longer contains `docs/images` (230 KB of README / showcase screenshots, shown from GitHub). With the
  new entry the unpacked package had reached 14.02 MB, over the fixed 14 MB `check:pack` limit; the limit was not raised.

## [14.6.0] - 2026-10-12

**AI Studio assistant 2.0**. A prompt becomes a proposed edit of a Scene v2 project — a list of structured ops in the
`applyCanvasOps` format — that is checked on a copy (schema, component compatibility with your version, a headless
render, optionally motionary-mcp / a real browser) before it is offered, reviewed op by op, and applied as one undo step.
A failed check offers nothing and never touches the project. Model output is data only. No breaking changes. Zero
runtime dependencies; no network in the entry or its tests. `motionary/components/lite` stays ≤ 70 KB gzip and no budget
was raised: the new entry has its own budget line. [docs/studio-ai.md](docs/studio-ai.md)

### Added

- **`motionary/studio/ai`** (= `motionary/components/studio-ai`; its own entry, not in lite, `motionary/core`,
  `motionary/motion`, `motionary/studio` or `motionary/studio/assets`).
- **Scene v2 ops:** the four canvas ops (`add-keyframe`, `set-props`, `update-layers`, `move-layer`, replayed through
  `applyCanvasOps` unchanged) plus `add-layer`, `remove-layer`, `set-layer`, `set-component`; `applySceneOps(scene, ops)`
  (pure, never touches locked layers), `describeSceneOp(op)`.
- **Prompt → edit:** `buildAiRequest` (system prompt, `AI_EDIT_SCHEMA`, the scene as data, selection, matched components,
  the local answer), `localAiEdit` (deterministic local rules built on `describeMotion`; a new track on an empty scene),
  `proposeAiEdit(scene, prompt, { provider, selection, catalog, version, validate, timeout, signal })` → `AiProposal`
  with ops + reasons, a structured `diff`, `checks`, `errors` and repair `fixes`.
- **Pluggable model adapter** — the 11.6 provider shape (function or `{ name, complete }`); timeouts, aborts, errors and
  invalid answers end in `ok: false` (never a partial edit). `createMockProvider({ responses })` is deterministic.
- **Local edits:** with `selection`, ops outside it are refused (new layers allowed); locked layers never change.
- **Component and version matching:** `matchComponents(text, catalog, { version })`, `checkSceneCompatibility`
  (unknown → closest tag, newer than the version, deprecated), `suggestSceneFixes` (repair ops).
- **Checks before preview:** `validateAiEdit(scene, ops, options)` — `validateSceneV2`, compatibility,
  `renderSceneHeadless` (every frame through the editor sampler; NaN / Infinity / throws fail), then the async
  `validate` hook (e.g. motionary-mcp `validate_snippet { scene, browser: true }`).
- **Review:** `createAiReview(history, proposal)` — accept / reject per op (an op that depends on a rejected one is
  `blocked`), `preview()`, `apply()` as ONE history step re-validated on the current document (a stale base that no
  longer fits is refused, history untouched), `discard()`. Undo is the editor's undo.
- **Diff-review panel:** `createAiPanel(root, { history, provider, catalog, version, getSelection, validate })` — prompt,
  one checkbox per op, the diff, check results, Apply / Accept all / Reject all / Discard / Use suggested fixes / Undo;
  model text only ever as `textContent`. Chromium spec `test/browser/studio-ai.spec.mjs`.
- **Injection hardening:** `parseAiEdit(raw)` — `JSON.parse` only, strict op / key whitelist, forbidden keys, size limits
  (`AI_LIMITS`), code-like values (`javascript:`, markup, `expression(`, `@import`, `on…=`) rejected, all or nothing.
- **motionary-mcp 2.2** (additive; every 13.7 argument and result field unchanged): `check_compatibility { scene }`,
  `suggest_fix { scene }` → `sceneFixes` + `fixedScene`, `validate_snippet { scene, ops?, browser? }` (schema
  `motionary-mcp/validate_scene@1`; `browser` renders the scene in a real headless browser), `suggest_motion
  { format: 'scene' }`. `loadStudioAi` / `setStudioAi`; tool schema versions bumped for the four tools.

## [14.5.0] - 2026-10-12

**Project & asset workflow**. Images, SVGs, fonts, video clips and audio referenced by a Motion Studio project are found,
kept inside the project directory, packed into one offline file and checked after the project moves to another device —
with a missing-asset list and relink suggestions. Pure functions: no DOM, network or file system; nothing in a project
or pack is ever executed. No breaking changes. Zero runtime dependencies. `motionary/components/lite` stays ≤ 70 KB gzip
and no budget was raised: the new entry has its own budget line. [docs/studio-assets.md](docs/studio-assets.md)

### Added

- **`motionary/studio/assets`** (= `motionary/components/studio-assets`; its own entry, not in lite, `motionary/core`,
  `motionary/motion` or `motionary/studio`).
- **References:** `collectAssetRefs(doc)` finds `url(…)` values and `*src` props (`--src`, `--font-src`, `--video-src`),
  deduplicated, with every use (layer / keyframe / prop); `https:` / `data:` are listed as external; `assetKind(path)`
  (`image`, `svg`, `font`, `video`, `audio`, `data`, `script`, `other`).
- **Paths confined to the project:** `normalizeAssetPath(path)` / `resolveAssetPath(ref, from)` give project-relative POSIX
  paths (`./`, inner `..`, `//`, Windows `\` normalized; percent escapes decoded once before the checks) and throw
  `AssetPathError` (`outside`, `absolute`, `scheme`, `control`, `encoding`, `empty`, `directory`, `length`, `forbidden`).
- **Missing-asset report:** `createAssetManifest(doc, files)` (size + CRC-32), `checkAssets(manifestOrDoc, available)` →
  `found` / `missing` / `changed` / `rejected` + readable `messages`.
- **Relink:** `relinkAssets(manifest, files)` suggests new locations by content (size + CRC-32) or by a unique file name;
  ambiguous matches, scripts and unsafe paths are never suggested.
- **Offline pack:** `packStudioProject(project, files)` → one deterministic `motionary-studio-pack` v1 JSON file with the
  project and every referenced local asset (base64 + CRC-32); `unpackStudioProject(text)` checks the project, every
  path, size, CRC-32 and base64, and lists bad entries in `problems` without failing the rest. Limits: 2000 assets,
  50 MB per file, 200 MB per pack.
- **Nothing executed:** script-like files (`.js`, `.mjs`, `.html`, `.wasm`, shell…) are reported and never packed,
  unpacked, returned or suggested; no `eval`, dynamic import or fetch.
- `crc32`, `toBase64`, `fromBase64` helpers; `docs/studio-assets.md` with a move-to-another-device checklist.

## [14.4.0] - 2026-10-11

**Motion Studio 1.0**. A timeline UI for building animations without editing JSON: tracks and track groups, a time
ruler and scrubbable playhead, keyframe drag / marquee / copy-paste with snapping, a curve editor (cubic-bezier,
presets, springs), a property inspector, a frame-step preview, undo / redo, and save / load as Scene Format v2. It
composes the 13.6 timeline editor model and the 14.3 canvas; nothing is reimplemented and there is no new scene
format. No breaking changes. Zero runtime dependencies. `motionary/components/lite` stays ≤ 70 KB gzip and no budget was
raised: the new entry has its own 25 KB budget line. [docs/studio.md](docs/studio.md)

### Added

- **`motionary/studio`** (= `motionary/components/studio`; its own entry, not in lite, `motionary/core` or
  `motionary/motion`). `createStudio(root, { history, stage, canvas, fps, zoom, rowHeight, length, snap, label })`.
- **Timeline:** tracks and track groups with collapse (editor state), mute (`muted`) and lock (`locked`); a time ruler;
  a scrubbable playhead that lands on frames (also a keyboard `slider`); zoom (toolbar, Ctrl / ⌘ + wheel, keys).
- **Keyframes:** drag (the whole selection moves, one undo step), snapping to other keys and the playhead within 6 px,
  else to frames (Alt: free); marquee across rows; Shift / Ctrl / ⌘ toggle; copy / paste at the playhead; delete;
  select all.
- **Curve editor:** two draggable cubic-bezier handles (also keyboard sliders), presets (`CURVE_PRESETS`), and spring
  parameters fitted to the closest cubic-bezier (`springBezier`); the spring parameters are kept in the project file.
- **Property inspector:** the focused track's values at the playhead; editing changes the key there or adds one;
  per-property key toggles; add a property at the playhead.
- **Preview:** the editor model's `createTimelinePreview` on the stage — frame by frame, play / pause, deterministic
  seek (the same time gives the same DOM however you got there).
- **Undo / redo** through the existing `createTimelineHistory`: one gesture = one step; a shortcut another handler
  already took is not applied twice.
- **Save / load:** `serializeStudioProject` / `parseStudioProject` (`{ format: "motionary-studio", version: 1, scene:
  <Scene v2>, studio: <editor state> }`), also opening bare Scene v2, timeline v1 and animation JSON, with size / shape
  checks and a list of what a scene loses; `studio.save()`, `studio.exportScene()`, `studio.load()`; `sampleFrames` and
  `frameTime` for frame-exact comparisons.
- **Canvas composition:** with a `stage`, the 14.3 canvas edits at the playhead time, and selecting a layer on it
  focuses that track in the inspector.
- **Accessibility:** the timeline is a `role="grid"` with rows (`aria-level`, `aria-expanded`), row headers and cells;
  keys are buttons with `aria-pressed`; roving `tabindex`; arrow-key navigation; a polite live region.
- **No uncontrolled global listeners:** nothing on `window` or `document`; move / up / cancel listeners only during a
  gesture; `destroy()` removes the DOM, the preview styles and the canvas.
- **Tests:**
  - `test/studio-14-4.test.ts`: curves, project round trips and hostile input, the controller (grid / ARIA, groups,
    playhead, deterministic seek, drag / snapping / marquee / copy-paste, keyboard, curve editor, inspector, canvas
    composition, listener counts), and the acceptance test: a multi-track animation built only through the DOM and the
    Studio API is saved, reopened in a new Studio and gives the same sampled frames and the same stage DOM.
  - `test/browser/studio.spec.mjs`: Chromium, Firefox and WebKit with real mouse, keyboard and touch pointer input
    (phone viewport).

### Docs

- `docs/studio.md`, including a manual real-device checklist (iOS Safari, Android Chrome, pen, trackpad, screen
  readers) that has not been run on real devices yet.

## [14.3.0] - 2026-10-11

**Studio canvas foundations**. The first piece of the Motion Studio canvas: select, marquee and multi-select, layer
order / lock / hide, guides and snapping, drag / resize / rotate with pointer and touch (including pinch-zoom of the
canvas), keyboard navigation and nudge, and an accessible selection model. It builds on Scene Format v2 and the 13.6
timeline editor model; there is no new document format. No breaking changes. Zero runtime dependencies.
`motionary/components/lite` stays ≤ 70 KB gzip and no budget was raised: the new entry has its own budget line.
[docs/studio-canvas.md](docs/studio-canvas.md)

### Added

- **`motionary/studio/canvas`** (= `motionary/components/studio-canvas`; its own entry with a 12 KB budget, not in
  lite, `motionary/core` or `motionary/motion`). `createStudioCanvas(root, { history, stage, time, grid, snap, guides,
  zoom, measure, onSelect, onEdit, onZoom })`.
- **Edits are timeline editor operations:**
  - Geometry is the keyframe props at the edit time: `translate`, `rotate`, `width` and `height`, which are CSS
    properties that the player and `playScene` play as they are.
  - Lock is `locked`, hide is `muted`, and order is the layer order (the first layer is in front).
  - Every edit goes through the existing `createTimelineHistory`, and one gesture is one undo step.
- **Lossless Scene v2 ops:** every edit is also returned as `CanvasOp`s (`add-keyframe`, `set-props`, `update-layers`,
  `move-layer`). `applyCanvasOps(scene, ops)` replays them on any Scene v2 document. It keeps preset, effect and
  component layers, tokens, loop and composite, and it throws on ops that do not apply.
- **Selection:**
  - Click or tap to select; Shift, Ctrl or ⌘ toggles.
  - A marquee from empty space selects what it touches (rotated layers by their bounds); Shift adds.
  - Locked layers can be selected but do not move. Hidden layers are not hit.
- **Guides and snapping:** to guide lines, the other layers' edges and centres, and the grid. The snap line is shown
  while dragging, and Alt turns snapping off. The threshold is in screen px, so it is the same at every zoom.
- **Pointer and touch:**
  - Pointer Events only, with pointer capture, and `touch-action: none` while the canvas is active.
  - Eight resize handles (the opposite edge stays put, also when the layer is rotated; Shift keeps the aspect) and a
    rotate handle (Shift: 15° steps).
  - Two-finger pinch-zoom and pan around the midpoint. A move the first finger started is cancelled when the second
    finger lands.
  - Ctrl / ⌘ + wheel zooms around the pointer. `pointercancel` cancels the gesture.
- **Keyboard:**
  - Arrow keys nudge by 1 px (Shift: 10 px), and a burst of nudges is one undo step.
  - Alt + arrows, Home and End move focus. Space and Enter select. Escape cancels or clears. Ctrl / ⌘ + A selects all.
  - Ctrl / ⌘ + ] / [ reorders (with Shift: to the front / back). Ctrl / ⌘ + Shift + L locks and Ctrl / ⌘ + Shift + H
    hides. Undo / redo use `bindHistoryKeys`.
- **Accessibility:** the canvas is a `listbox` (`aria-multiselectable`) of `option`s with `aria-selected`, focus moves
  with a roving `tabindex`, layer names become labels, lock and hide states are in `aria-description`, and a polite
  live region announces selections and edits.
- **No uncontrolled global listeners:** nothing on `window` or `document`. The move / up / cancel listeners exist only
  during a gesture. `destroy()` removes everything and restores every attribute and inline style it changed.
- **Pure helpers:** `readCanvasGeometry`, `canvasBox`, `canvasBounds`, `rectsIntersect`, `marqueeHits`, `snapLines`,
  `snapValue`, `snapRect`, `snapToGrid`, `resizeBox`, `rotationFromPointer`, `canvasSetBox`, `canvasMove`,
  `canvasSetLocked`, `canvasSetHidden`, `canvasReorder`.
- **Tests:**
  - `test/studio-canvas-14-3.test.ts`: op mapping, lossless replay, snapping and hit-testing math, and the controller
    including listener counts.
  - `test/browser/studio-canvas.spec.mjs` in Chromium, Firefox and WebKit: mouse input, plus touch pointer emulation
    in a phone viewport.
  - A manual real-device checklist in the docs (iOS Safari, Android Chrome, pen, trackpad, screen readers).

### Changed

- `test/layout-motion-2-14-2.test.ts` accepts any later 14.x version instead of exactly 14.2.0.

## [14.2.0] - 2026-10-11

**Layout Motion 2.0**. Layout-change animation built on Motion Engine v2: FLIP with transforms, scale correction,
layout groups, interruptible animations, shared elements (`layoutId`) between states and routes, and the View
Transitions API with an automatic FLIP fallback. No breaking changes: the 13.x layout API (`motionary/components/layout`)
is unchanged. Zero runtime dependencies. `motionary/components/lite` stays ≤ 70 KB gzip, and no budget was raised (the
new entry has its own budget line). [docs/layout-motion.md](docs/layout-motion.md)

### Added

- **`motionary/motion/layout`** (= `motionary/components/motion-layout`; its own entry with an 8 KB budget, not in
  lite or `motionary/motion`). Every animation returns a Motion Engine v2 `MotionControls`.
- **FLIP 2.0:** `flip(targets, update, options)`, `snapshotLayout()`, `measureLayout()`.
  - Elements animate as `translate3d() scale()` with origin `0 0`. Options: `duration` (ms or token), `delay`,
    `easing`, `scale`.
  - **Scale correction:** direct children (or a `correct` selector) are counter-scaled, `border-radius` is corrected
    for the current scale and interpolated between old and new radius, and nested layout elements animate in their
    parent's frame.
  - Inline styles are restored on finish and cancel.
- **Interruptible:** a new layout change on an element that is still animating starts from its current box.
  `isLayoutAnimating(el)` reports whether one is running.
- **Layout groups:** `layoutGroup(members, { id })` with `add`, `remove`, `flip`, `snapshot` and `shared`. Selector
  members are re-queried, and the id namespaces layoutIds.
- **Shared elements:** `setLayoutId()` / `getLayoutId()` (`data-layout-id`; the 13.x `data-shared` is read too) and
  `sharedLayout(update, options)`.
  - Works with sync or async updates, so route changes too.
  - If the old element stays in the DOM it is hidden during the flight, or with `crossfade: true` both fly and
    cross-fade.
  - Elements that only exist in the new state fade in.
- **View Transitions:** `layoutTransition(update, options)`.
  - Uses the same-document View Transitions API when present: layoutIds become `view-transition-name`s, timing comes
    from the options, `types` is passed where supported, and the running transition is skipped when a new one starts.
  - Falls back to FLIP automatically when the API is missing or throws, or with `method: 'flip'`.
  - Reports `method`: `'view-transition'`, `'flip'`, `'instant'` or `'crossfade'`.
  - `supportsViewTransitions()`, `supportsCrossDocumentViewTransitions()`, `viewTransitionName()`.
- **Cross-document:** `crossDocumentLayout()`. Where supported it uses native cross-document view transitions
  (`@view-transition { navigation: auto }`, with names set on `pageswap` / `pagereveal`). Elsewhere it uses a
  sessionStorage FLIP fallback (`saveLayoutSnapshot()` / `playLayoutSnapshot()`).
- **Reduced motion:** `reducedMotion: 'instant'` (default), `'crossfade'` (opacity only; under View Transitions only
  the root cross-fade) or `'ignore'`.
- **Correct under scroll containers, transforms and sticky:**
  - Boxes are measured scroll-independently, so a container or the window scrolling during an update is not a layout
    change.
  - Sticky and fixed elements are measured in viewport space.
  - Under scaled ancestors, deltas are converted to local px.
- **Frameworks:** `createLayoutTracker(targets)` (`snapshot()` before a render, `animate()` after), with React, Vue,
  Svelte, Solid and Angular recipes in the docs. The adapters themselves are unchanged.
- **Tests:**
  - `test/layout-motion-2-14-2.test.ts` (42 tests).
  - `test/browser/layout-motion.spec.mjs`, run in Chromium, Firefox and WebKit: rects measured mid-transition, scale
    correction, scroll containers, View Transitions on/off parity, and reduced motion.

## [14.1.0] - 2026-10-11

**Motion Tokens 2.0**. One token set for easing curves, durations, springs, spatial distances and motion semantics,
with modes (reduced motion built in), a W3C Design Tokens importer / exporter, CSS custom properties, Motion Engine v2 /
Scene Format v2 integration and a Figma Variables adapter. No breaking changes: the 4.2 / 10.6 tokens API is unchanged.
Zero runtime dependencies; `motionary/components/lite` stays ≤ 70 KB gzip; no budget raised (the new entry has its own
budget line). [docs/motion-tokens.md](docs/motion-tokens.md)

### Added

- **`motionary/tokens`** (= `motionary/components/motion-tokens`; own entry with its own 10 KB budget, not in lite):
  - token set `MotionTokenSet`: `duration`, `easing`, `spring`, **`distance`** (px; `none` · `xs` · `sm` · `md` · `lg` · `xl`)
    and **`semantic`** (`enter` / `exit` / `emphasis` / `transition`; each entry is `{ duration, easing?, delay?, distance?,
    spring? }` with literals or `"{group.name}"` references)
  - `MOTION_TOKENS_2`, `defineMotionTokens()`, `resolveMotionToken()`, `resolveSemantic()`, `motionOptions()`,
    `motionKeyframes()`, `validateMotionTokens()`
- **Modes:** `withMode(set, mode | modes[])`.
  - **`reduced` is built in**: no travel, durations ≤ 150 ms, no overshooting curves, critically damped springs.
    Explicit `modes.reduced` overrides apply on top.
  - `compact` ships in the defaults; custom modes are named overrides.
- **W3C Design Tokens (DTCG 2025.10):** `motionTokenSetToDTCG()` / `motionTokenSetFromDTCG()`.
  - The export holds typed `duration` / `cubicBezier` / `dimension` groups and semantic `transition` tokens with
    aliases. Springs, semantic distance / spring and modes go in `$extensions["org.motionary"]`.
  - A Motionary export imports back to an equal set. Foreign files work too: the motion group is found anywhere,
    `$type` is inherited, aliases are resolved, and seconds / rem are converted.
- **CSS custom properties:** `motionTokenSetToCss()` / `motionTokenSetVars()`.
  - Primitives (`--usa-distance-md: 16px` …) plus semantic vars that reference them
    (`--usa-motion-enter-default-duration: var(--usa-duration-normal)`).
  - Each mode holds only what changes: `reduced` under `@media (prefers-reduced-motion: reduce)`, and every mode
    under `[data-usa-motion-mode~="<mode>"]`.
- **Motion Engine v2 / Scene Format v2 integration:**
  - `applyMotionTokenSet(set, { mode })` writes the variables and makes `{duration.*}` / `{easing.*}` / `{spring.*}`
    references in `motionary/motion`, `motionary/motion/scene` and the components resolve to the set. `mode: 'auto'`
    follows `prefers-reduced-motion`. Returns undo.
  - `toSceneTokens()` / `withSceneTokens()` give scene v2 documents scene-local tokens, so custom names validate and
    play.
- **Figma Variables adapter** (REST API shapes, no network calls):
  - `motionTokensToFigma()` builds a `POST /v1/files/:key/variables` body. It has one collection and one Figma mode per
    token-set mode (`reduced` ↔ "Reduced motion"). Variables are named `motion/<group>/<name>`: FLOAT / STRING, springs
    as three FLOATs, semantic tokens as `VARIABLE_ALIAS` values. Each carries `codeSyntax.WEB`.
  - `motionTokensFromFigma()` reads a `GET /v1/files/:key/variables/local` response, or such a body. Non-default modes
    become token-set modes holding only what differs.
- **CLI:** `npx motionary tokens import-figma <file> [--css]`, `export-figma [tokens.json] [--collection] [--modes]`,
  `validate <file>` (exit 1 on problems), `css [tokens.json]`, each with `--out`.

### Changed

- `spring(target, '{spring.x}')` in `motionary/motion` now reads the active token set (`applyMotionTokens` /
  `applyMotionTokenSet`), then the defaults. Before, it read only the defaults; with no set applied, the result is
  the same.
- npm `latest` now follows the newest release of the current major, minor releases included, once the post-publish
  checks pass (14.1.0). Each minor keeps its own `v<major>-<minor>` tag.

## [14.0.0] - 2026-10-11

**Motion Engine v2** — MAJOR. One composable animation API with one controller interface, Scene Format v2 as the
official motion document, and a versioned migration of the 13.9-deprecated interfaces: removed from the main entries,
kept behind the compat entry `motionary/compat-v13`. Zero runtime dependencies; `<usa-*>` tags, attributes, events,
presets and tokens unchanged (no visual changes); `motionary/components/lite` stays ≤ 70 KB gzip (budget not raised).
[docs/migrating-to-v14.md](docs/migrating-to-v14.md) · [docs/motion-engine-v2.md](docs/motion-engine-v2.md) · [docs/scene-v2.md](docs/scene-v2.md)

### Added

- **Motion Engine v2: `motionary/motion`** (= `motionary/components/motion`; own entry with its own 5 KB budget, not in
  lite): `animate()` (elements with keyframes / presets / property-indexed keyframes, plain objects, callbacks),
  `sequence()`, `parallel()`, `stagger()` (`each`, `from`; also offsets existing controllers), `spring()` (spring presets,
  configs, `{spring.x}` tokens; overshoot via CSS `linear()`), `timeline()` (`add` / `label` with the 3.1 position
  grammar). All return the same `MotionControls`: `play` / `pause` /
  `seek` / `reverse` / `finish` / `cancel`, `finished` (rejects with `AbortError` on cancel), `currentTime`, `progress`,
  `duration`, `playbackRate`, `playState`. Compositions adopt and nest their children. Built on the shared frame
  scheduler + motion clock (13.4 / 8.0), the timeline runtime's `resolvePosition` / presets, motion tokens and the 2.3
  spring solver; DOM leaves are paused WAAPI animations driven by the controller; reduced motion jumps to the end.
- **`motionary/motion/scene`** (= `motionary/components/motion-scene`; own entry, own 5.5 KB budget): `playScene()` —
  a scene v2 document (or timeline v1 / animation JSON v1) as one `MotionControls`, through the same loader as
  `<usa-player>`. Separate from `motionary/motion` so the engine stays ≤ 5 KB.
- **`motionary/scene`**: the official Scene Format v2 entry (same files as `motionary/components/scene-v2`, which stays).
  `SCENE_V2_STATUS` is `'stable'`; validator, schema and converters unchanged.
- **`<usa-player>` / `createPlayer()` read scene v2 natively** (token references, mute / solo, seeded `random()`), and
  `motionary-timeline` v1 through auto-migration. Shared loader: `src/components/scene/play.ts` (also used by `playScene`).
- **Timeline editor reads and writes scene v2**: `timelineDocToScene()` (lossless), `timelineDocFromScene()` (with a
  `lost` list), `loadMotionDoc()` (scene v2 / timeline v1 / animation JSON v1). `sceneV2FromTimeline()` /
  `sceneV2ToTimeline()` now use this same mapping.
- **`motionary/compat-v13`** (own entry, not imported by `motionary`, `motionary/core`, `motionary/components` or lite):
  `installCompatV13()` (the player reads playground documents and unversioned animation JSON again), `normalizeAnimation()`,
  `upgradeLegacyAnimation()`, `COMPAT_V13`. Dev-only notices as in 13.9. Planned removal: 15.0.
- **`npx motionary migrate --code`**: rewrites the 14.0 import moves (`normalizeAnimation` → `motionary/compat-v13`,
  `motionary/components/scene-v2` → `motionary/scene`, `usa-codemod-5…10` scripts → `motionary codemod <n>`, CDN
  `@10…@13` → `@14`); dry run by default, `--write`, `--json`; idempotent. **`npx motionary codemod <5–13>`** runs the
  older codemods.
- npm dist-tags: `v14-line` (the 14.x line; npm rejects a bare `v14` because it is a valid SemVer range), `v14-0` (14.0.0) and
  `v13-lts` (13.9.0) next to `latest`.

### Removed (kept in `motionary/compat-v13`)

- `use-scroll-animate/playground` documents and animation JSON without `format` / `version` in `<usa-player>` /
  `createPlayer()` — now an error that points to `npx motionary migrate` and `installCompatV13()`.
- `normalizeAnimation()` from `motionary/components/effects`.
- The `usa-codemod-5` … `usa-codemod-10` entries of the package `bin` (the scripts still ship; `npx motionary codemod <n>`).

### Changed

- CDN major is `@14` (docs, showcase, examples, `RUNTIME_CDN`); `@13` keeps serving 13.9.0.
- docs/migrating-to-v14.md is final; docs/deprecations-v14.md describes the compat layer.

### Tests

- Written first: `test/motion-engine-v2-14-0.test.ts`, `test/scene-v2-official-14-0.test.ts`,
  `test/compat-v13-14-0.test.ts` (all three failed before: modules missing / 12 of 14 scene tests;
  kept in the release notes). 13.x tests that pinned removed behaviour now go through the compat entry
  (`test/player-6.test.ts`, `test/deprecations-13-9.test.ts`).
- Real browser: `test/browser/motion-engine.spec.mjs` — engine seek / sequence / stagger / reverse / cancel on real WAAPI,
  spring overshoot through CSS `linear()`, and a scene v2 document reaching the same computed state in `<usa-player>`
  and `playScene()`.

### Size

- `motionary/components/lite` unchanged (≤ 70 KB, budget not raised). The keyframe editor widget imports the player
  without the scene loader (`effects/player-core`), so it stays within its 6.5 KB line.

## [13.9.0] - 2026-10-11

v14 compatibility prep — a draft of the next scene format, a migration tool and deprecation hints for 14.0. Additive:
no breaking change, zero runtime dependencies, `motionary/components/lite` unchanged, no size budget raised.
[docs/scene-v2.md](docs/scene-v2.md) · [docs/deprecations-v14.md](docs/deprecations-v14.md) · [docs/migrating-to-v14.md](docs/migrating-to-v14.md) (draft)

### Added

- **Scene Format v2 (draft)**, `motionary-scene` v2: one document for Timeline layers (13.6 `motionary-timeline` v1:
  groups, lock / mute / solo, per-segment easing, seed, meta), `<usa-player>` tracks (keyframe / preset / effect with
  start, duration, easing, options) and component motion props (`component: { tag, props }`), with token references
  (`"{duration.fast}"`) and scene-local `tokens`. JSON Schema (draft 2020-12) in `docs/scene-v2.schema.json`.
- **`motionary/components/scene-v2`** (opt-in entry, not in `motionary/components` or lite): `validateSceneV2()`
  (never throws, not even on circular objects or invalid JSON), `detectMotionFormat()`, `migrateToSceneV2()` (report of
  changes / lost data / warnings), `sceneV2ToTimeline()` / `sceneV2ToAnimation()` (back to 13.x, with what is lost),
  `resolveSceneTokens()`, `sceneV2ComponentLayer()`, `diffJson()`, `SCENE_V2_SCHEMA`.
- **`npx motionary migrate <files…>`**: timeline v1 / animation JSON v1 / playground state to scene v2. Dry run by default;
  `--write` (writes `<name>.scene.json`, never the input), `--out`, `--diff`, `--json`, `--tokenize`; exit 1 on any failure.

### Deprecated (removed in 14.0, everything still works in 13.x)

- `use-scroll-animate/playground` documents and animation JSON without `format` / `version` in `<usa-player>`;
  `normalizeAnimation()`; the `usa-codemod-5` to `usa-codemod-10` bins. Each has `@deprecated` JSDoc and warns once in
  development only (`process.env.NODE_ENV !== 'production'` at each call site, so production builds drop the check and
  the text; nothing warns without a bundler; `globalThis.MOTIONARY_NO_DEPRECATION = true` silences them).

### Tests

- `test/scene-v2-13-9.test.ts` (46), `test/migrate-cli-13-9.test.ts` (11) and `test/deprecations-13-9.test.ts` (12), with golden
  fixtures in `test/fixtures/scene-v2/` (round trips: timeline v1 → v2 → v1 lossless; player JSON → v2 → player keeps
  every track; migrating twice is a no-op). All 3 files failed before (module missing).

## [13.8.0] - 2026-10-11

Graphics reliability — a WebGL context pool, a GPU resource budget and verified fallback paths. Additive and opt-in:
zero runtime dependencies, `motionary/components/lite` unchanged (the pool is its own entry), no size budget raised.
[docs/gl-pool.md](docs/gl-pool.md)

### Added

- **`motionary/components/gl-pool`** — `installGLPool({ maxContexts = 8, budgetBytes = 256 MiB })`: caps live WebGL
  contexts (1–16) below the browser limit; one lease per canvas; probe / detached contexts are reclaimed first; then
  the least recently seen off-screen Motionary component gives its context back and is re-mounted when it scrolls back
  into view; on-screen components and contexts the page created itself are never evicted (a request with every context
  on screen gets `null` → the component's own fallback, re-mounted when a slot frees). A context lost while its
  component is in the document re-mounts it on a fresh canvas (≤ 3 times in 10 s). `data-usa-gl` on the component:
  `live` · `evicted` · `waiting` · `restored` · `lost`.
- GPU budget: per-context accounting of textures (`texImage2D` / `texStorage2D`), buffers (`bufferData`) and drawing
  buffers; over budget, off-screen components are evicted, largest first. `glPoolStats()` (live, peak, bytes,
  evicted, denied, reclaimed, lost, recovered, leases), `glSupport(kind)` (one shared, immediately released probe),
  `uninstallGLPool()`.

### Fixed

- `<usa-shader-backdrop>`: a lost WebGL context showed a blank canvas — it now shows its CSS gradient
  (`data-usa-backend="css"`, `backend` event).
- `<usa-gl-scene>` / `<usa-gl-model>`: no WebGL or a lost context left an empty box — they now show a static poster
  (`data-usa-backend="none"`, `error` event on loss).
- The WebGL2 feature probe of the GPU effect packs (`supportsWebGL2()`) released nothing; its probe context now goes
  back right away instead of counting toward the browser's context limit until garbage collection.

### Tests

- `test/gl-pool-13-8.test.ts` (14; 13 failed before) and `test/browser/gl-pool.spec.mjs` (Chromium): 32 WebGL
  components stay ≤ 8 live contexts while scrolling with every visible one rendering; forced `WEBGL_lose_context`
  loss → re-mount; no WebGL → every GPU component paints a fallback; reduced motion → one frame, no loop.

## [13.7.0] - 2026-10-11

AI tools 2.0 — `motionary-mcp` 2.1 (the MCP server in the package, `npx -p motionary motionary-mcp`). Additive only:
`list_components`, `search_components` and `get_component` keep their input schema and result fields, no runtime
code changed, zero runtime dependencies, no size budget raised. [docs/mcp-gateway-interop.md](docs/mcp-gateway-interop.md)

### Added

- **`check_compatibility`** tool — framework (html / esm / react / vue / svelte / solid / angular, with setup notes),
  version (added in / changed after the installed version) and browser support (engines the browser suite tests,
  minimum versions, web-platform features with their fallback) for components or for the components a snippet uses;
  `compatible: false` when a component is unknown or newer than the installed version.
- **`suggest_fix`** tool — concrete `{ find, replace }` patches: wrong tag names (closest real tag), mistyped or
  deprecated attributes, components used but never imported / defined, bare `motionary/…` imports in CDN pages (→ the
  CDN module URL of the same major), missing `motionary/runtime` prerequisites, import paths / event names / CDN pins
  removed in 13.0; `fixed` (all patches applied) and what the validator still reports.
- **`validate_snippet { browser: true | 'auto' }`** — runs the snippet in a real headless browser (Playwright, optional
  peer, never a dependency) against the local build: HTML as a whole page with its own scripts, ESM behind an import
  map; falls back to the static checks when no browser is available (`mode: 'browser' | 'static'`, `mount.skipped`).
- Versioned tool schemas: `_meta["motionary/schemaVersion"]` on every tool, `outputSchema` + a `schema` id in the
  results of the new tools.
- Generated-example regression set (`scripts/mcp-examples.mjs`): every component's scaffold in seven frameworks; CI
  runs all HTML + ESM ones (418) in Chromium through `validate_snippet { browser: true }` and fails on any uncaught
  error or Motionary console error (`test/browser/mcp-examples.spec.mjs`); static checks for all of them in
  `test/ai-tools-13-7.test.ts`.
- MCP Gateway interop: `scripts/gateway-interop.mjs` + workflow **Gateway interop** run `motionary-mcp` behind
  `npx @winstonsayno/mcp-gateway@latest` and call the new tools through it (the gateway is fetched in that job only).

### Changed

- `search_components` ranking: an exact tag (typed bare, with the `usa-` prefix, in angle brackets or as words such as `pull refresh`) always comes
  first, exact tag segments / keywords outrank substrings, typos still match (`acordion` finds the accordion), ties
  break on the tag so results are stable. Same result fields.
- `scaffold_snippet`: elements an example uses besides its own are registered too (an add-to-cart
  example that flies into a cart drawer), imports are merged per module (one name imported once), CDN pages import modules from the CDN
  instead of bare `motionary/…` specifiers; React output renames DOM attributes and styles properly; solid and angular
  scaffolds.

### Fixed

- 50 of 418 generated HTML / ESM examples failed in a real browser (measured on 13.1 / 13.2): example scripts used
  undeclared element variables (`wall`, `cart`, `bar` …), a placeholder `…` inside a script, `fetch('/api')`, undefined
  `a` / `b`, a missing `.grid`, bare `motionary/…` imports in CDN pages, a second element the example needs was never
  registered, a duplicated import, method calls before the element mounted. All examples now run clean in Chromium
  (the official Rive runtime example still needs `@rive-app/canvas`, which the offline test cannot fetch — it is
  expected to report that peer).
- `validate_snippet`: words inside quoted attribute values were reported as unknown attributes; a runtime module loaded
  as `runtime/*.iife.js` (or named in an HTML comment) was reported as "imported but never registered".

## [13.6.0] - 2026-10-11

Timeline editing model. A new editor-only entry, `motionary/components/timeline-editor`, gives timeline UIs (the
Timeline Playground, your own tools) a versioned document format, layer and keyframe batch operations, undo / redo
and a reproducible preview. Additive only: no existing API changed, nothing in `motionary`, `motionary/core`,
`motionary/components/lite` or `motionary/components/timeline` imports it. Zero runtime dependencies; existing size
budgets unchanged (`motionary/components/lite` 69.99 / 70.00 KB); the new entry has its own budget (10 KB gzip). [docs/timeline-editor.md](docs/timeline-editor.md)

### Added

- **Format `motionary-timeline` v1** — layers (tracks and groups; `locked`, `muted`, `solo`), keyframes with
  per-segment easing, `seed`, free-form `meta`. `validateTimelineDoc` (every problem with its path, never throws),
  `parseTimelineDoc` (throws `TimelineDocError`; rejects malformed, oversized, unknown-key, newer-version,
  prototype-polluting and cyclic input), `serializeTimelineDoc` (canonical and lossless: parse → serialize →
  parse is deep-equal and serializing again is byte-identical), `TIMELINE_DOC_SCHEMA` +
  [docs/timeline-doc.schema.json](docs/timeline-doc.schema.json) (JSON Schema 2020-12), golden fixtures
  (`test/fixtures/timeline/`).
- Player JSON interop (`use-scroll-animate/animation` v1): `timelineDocToAnimation` (mute / solo applied, seeded `random()` resolved) and
  `timelineDocFromAnimation` (keyframe and preset tracks).
- **Layers**: `addLayer`, `removeLayers`, `updateLayers`, `groupLayers`, `ungroupLayer`, `moveLayer` (reorder, into /
  out of groups), `isLayerActive`, `isLayerLocked`.
- **Keyframe batch editing**: `shiftKeyframes`, `scaleKeyframes`, `setKeyframeEasing`, `copyKeyframes` /
  `pasteKeyframes`, `removeKeyframes`, `setKeyframeProps`, `addKeyframe`, `editableKeyframes`; locked layers are
  never edited; operations are pure and share unchanged layers.
- **Undo / redo**: `createTimelineHistory` (bounded stack, coalescing by key and time window, `begin` / `commit` /
  `cancel` gestures, labels, `subscribe`), `bindHistoryKeys` (⌘/Ctrl+Z, ⇧⌘/Ctrl+Shift+Z, Ctrl+Y; ignored in text
  fields), `historyKeyAction`.
- **Reproducible preview**: `sampleTimelineDoc(doc, t)` (pure: same time → same frame state), `interpolateValue`,
  seeded `random(a, b)` values (`createSeededRandom`, `resolveRandom`), `createFixedClock`, `createTimelinePreview`
  (writes the full state on every seek, clears what stopped animating).
- Tests: `test/timeline-editor-13-6.test.ts` (54) and `test/browser/timeline-editor.spec.mjs` (DOM-state determinism
  in Chromium, Firefox and WebKit; pixel-identical snapshots in Chromium after stepping, jumping, scrubbing backwards
  and reloading).

### Deferred

- The Timeline Playground UI on top of this model (layer panel, marquee multi-select, curve editor, undo buttons) —
  moves to the Motion Studio work (14.4). The keyframe-editor widget and the showcase playground are unchanged.
- Visual snapshot baselines committed to the repository: 13.6 compares pixels within a run (stepped vs jumped vs
  reloaded), which is font- and GPU-independent.

## [13.5.0] - 2026-10-11

Framework integration hardening. A new regression matrix server-renders and hydrates a small app per framework
(React 18, React 19, Vue 3, Svelte 5, Solid, Angular 21) against the built package, and fixes what it found. No
breaking changes; zero runtime dependencies; size budgets unchanged (`motionary/components/lite` 69.99 / 70.00 KB).
[docs/frameworks-matrix.md](docs/frameworks-matrix.md)

### Added

- Framework regression matrix (`test/frameworks/`): SSR in Node → hydration in Chromium, property binding, `usa:*`
  events, unmount (+ Vue `<KeepAlive>`), and a `tsc --noEmit` type check per fixture (`test/frameworks/typecheck.mjs`).
  Workflow `.github/workflows/frameworks.yml` (one job per framework, Chromium, not a required check).
- Generated element types (`scripts/gen-framework-types.mjs` → `elements.generated.ts`, from the manifest; checked by
  `npm run check:docs`): `UsaElementAttributeMap`, `UsaElementEventMap`, `UsaElementTag`, exported from
  `motionary/components/jsx`, `/vue`, `/svelte` and `motionary/angular`.
  - `motionary/components/jsx`: per-tag attributes in `UsaIntrinsicElements`; new `UsaReact19IntrinsicElements` with
    typed `onusa:*` handlers.
  - `motionary/components/vue`: `UsaGlobalComponents` (augment `vue`'s `GlobalComponents`).
  - `motionary/components/svelte`: `UsaSvelteElements` (augment `svelte/elements`' `SvelteHTMLElements`).
- `motionary/components/react` re-exports `bindUsa` and `usaEventName`.

### Fixed

- React wrappers: `createUsaComponents(React)` only built wrappers for the core-category tags, so every widget
  (`UsaSwitch`, `UsaTabs`, …) was `undefined`. Wrappers are now created for any `Usa*` name.
- React wrappers no longer call `useLayoutEffect` during SSR (React 18 warning); they use `useEffect` without a `document`.
- Properties set before the element is defined (Vue `.prop`, Solid `prop:`, React 18 wrappers) no longer shadow the
  element's accessors; they are re-applied on upgrade.
- `kebab()` handles digit segments: `UsaCarousel3d` → `usa-carousel-3d`.
- JSX types: `UsaIntrinsicElements` now includes every manifest tag (widgets such as `<usa-switch>` were missing).
- No more esbuild / Vite `ignored-bare-import` warnings for every entry (no hoisted transitive chunk imports).
- Docs: Angular `(usa:change)` does not compile in Angular 17+ → `[usaOn]` directive over `bindUsa`; Solid
  `on:usa:change` is not valid JSX → `use:usa`; Svelte 5 `onusa:change` warns `attribute_illegal_colon` → `use:usa`;
  React 19 does not attach `onusa:*` props to hydrated (SSR) elements → ref callback + `bindUsa`
  ([docs/frameworks-ssr.md](docs/frameworks-ssr.md)).

### Deferred

- Meta-framework apps (Next.js, Nuxt, SvelteKit, SolidStart, Analog) in the matrix.
- Per-framework performance baseline.
- Template type-checking with `vue-tsc` / `svelte-check` (the Vue / Svelte / Solid fixtures type-check type-level
  assertion files only).

## [13.4.0] - 2026-10-10

Animation scheduling. One shared rAF loop now has a frame budget, drops the work of detached elements, and — with the
new offscreen plug-in — pauses loops that are off screen or in a hidden tab. New long-task helpers keep big setups
from blocking input. No breaking changes; zero runtime dependencies; size budgets unchanged
(`motionary/components/lite` stays within 70 KB — the offscreen pause is a separate plug-in and not part of lite).
[docs/scheduling.md](docs/scheduling.md)

### Added

- `setFrameBudget(ms)` (`motionary/components/perf`): queued callbacks that do not fit a frame's budget (default 8 ms)
  run next frame, oldest first. `schedulerStats()` also reports `deferred`, `parked` and `budget`.
- `onFrame(fn, el?)`: optional owner element; a one-shot scheduler callback with an owner is dropped once the owner
  is detached.
- `motionary/components/offscreen`: `installOffscreenPause()`, `raf`, `caf`, `onFrame` — pause while the tab is hidden
  and while the owner element is off screen (shared IntersectionObserver). Installed on first use by `<usa-story>`,
  `<usa-aurora>`, the marketplace and the sparkline / meter / music-player widgets. Gauge, KPI, pull-cord, lyrics, globe,
  panorama and gen-art pass their owner element but do not install it themselves (fixed per-entry size budgets); they
  pause once it is installed. **Not included in `motionary/components/lite`.**
  Leak-free: an owner that is detached is unobserved, and once no owner is left the plug-in removes its
  `visibilitychange` listener and disconnects its IntersectionObserver (re-installed lazily on the next `raf` /
  `onFrame`).
- `motionary/components/perf-tasks`: `yieldToMain()`, `shouldYield()`, `runChunked()`.
- Connect / disconnect cycle test (no leaked loops or queued callbacks).

### Changed

- 39 components moved from their own `requestAnimationFrame` calls to the shared scheduler; a test keeps it that way,
  with a documented exemption list: the short-lived `fx-text`, `fx-morph` and `fx-chart` effects stay on native rAF
  (their size budgets are unchanged).
- Deferred to 13.4.1: CPU-throttled scheduler baseline harness in CI (`perf/scheduler.html`, 4× throttling) — the
  existing perf budgets still gate this release.
- `withoutDeprecations(fn)` simply runs `fn` (its counter was never read); `now()` uses `performance.now()`.

## [13.3.0] - 2026-10-10

Mobile compatibility and security. Components now handle the soft keyboard (`visualViewport`), screen rotation and touch
on phones, the native bridge only accepts messages from trusted senders, and the browser suite runs on mobile Chrome and
mobile Safari (WebKit) device emulation. No breaking changes; zero runtime dependencies; size budgets unchanged
(`motionary/components/lite` stays within 70 KB: minified bundles now keep only a one-line licence comment
instead of the 700-byte `motionary/components` module doc).
[docs/mobile.md](docs/mobile.md)

### Added

- `watchViewport(fn?)` and `viewportHeight()` (`motionary/components/widgets`): one shared, reference-counted watcher for the
  soft keyboard (`visualViewport` resize / scroll), window resize and `orientationchange`; while active, `<html>` has
  `--usa-kb` (height the keyboard covers; `0px` while pinch-zoomed) and `--usa-vvh` (visible height).
- `connectNativeShell({ allowedOrigins })` and `isTrustedMessage(event, allowedOrigins?)` (`motionary/components/bridge`).
- Playwright projects `mobile-chrome` (Pixel 7 on Chromium) and `mobile-safari` (iPhone 14 on WebKit) running
  `test/browser/mobile.spec.mjs`; CI runs them in the `Browser (chromium)` and `Browser (webkit)` jobs.
- docs/mobile.md: what components do on phones, how it is tested, and what is not verified (no real devices).
- Mobile Safari emulation (WebKit, CI): `navigator.maxTouchPoints` reads 0 and a rotation of every component at once reports
  the benign "ResizeObserver loop completed" notice; both are noted in docs/mobile.md (Not verified).

### Security

- `connectNativeShell()` dropped no `window` messages: any frame that could post to the page (a cross-origin iframe,
  the opener, an embedding parent) could change reduced motion, theme and accent. `window` messages are now accepted only
  from the page itself (host-injected script) or with no source window (native code), or from an exact origin listed in
  `allowedOrigins`; opaque `"null"` origins never match. WebView2 (`chrome.webview`) and `window.usaNative.apply()` — the
  documented host paths — are unchanged. String payloads over 8 KB are rejected before parsing.
- Figma plugin UI: accepts plugin messages only from its parent (Figma) and escapes layer names and tags.
- A test scans shipped code (src, showcase, figma-plugin, examples) so that every `window` `message` listener checks the
  sender.

### Fixed

- `<usa-bottom-sheet>` / `<usa-drawer>`: sat behind the soft keyboard; the sheet's height and snap points came from
  `innerHeight` once, so after rotating the phone an open sheet was taller than the screen and off its snap point. Both now
  follow the visible viewport while open.
- `<usa-bottom-sheet>` and `<usa-sheet side="bottom">` set `touch-action: none` on the whole body: long content could not be
  scrolled with a finger. Only the grab handles capture the gesture now (a bottom sheet whose content fits keeps
  drag-anywhere).
- `<usa-bottom-sheet>` / `<usa-drawer>`: a cancelled touch (`pointercancel`, the browser taking the gesture over for scrolling
  or zoom) was treated like a release and could fling the sheet to another snap point or close it; it now springs back to
  the snap point the drag started at.
- `<usa-sheet side="bottom">`, `<usa-modal>` and bottom `<usa-toast-stack>` sat (partly) behind the soft keyboard.
- `<usa-pagination>`: the ink stayed at its old position and width after rotation (buttons change size at 420 px).
- `<usa-gl-model>` had none of the `<usa-gl-scene>` box styles: on a device with `devicePixelRatio` > 1 its canvas (and the
  element) grew on every resize — 19 200 px wide at DPR 2.625 in the mobile emulation.

## [13.2.0] - 2026-10-10

Docs and contract consistency. The numbers, tables and version descriptions in the READMEs, docs, site and package metadata
now come from the manifest or are checked against it in CI, and a release can no longer skip the CI checks on its way to npm.
No runtime API changes; budgets unchanged.

### Added

- `scripts/facts.mjs` (`npm run facts`): component counts, the core element table (category · entry point · elements) in
  README / README_zh / README_ja and the `package.json` description are generated from the manifest.
  [docs/components.md#how-components-are-counted](docs/components.md#how-components-are-counted) defines every count:
  **209 public components** = **91 core** (registered by `motionary/components`, CDN `components.umd.js`) + **118 widgets**
  with their own entry points (115 also in `widgets.umd.js`, 3 entry-only).
- `scripts/check-versions.mjs`: package / lock / `RUNTIME_VERSION` / CHANGELOG agree; CDN URLs pinned to a major use the
  current one; "Motionary vN" on the site names the current major; statements of what npm `latest` points to follow the
  policy in docs/versions.md.
- `npm run check:docs` (CI, every Node job): facts, component docs, entry points, prerequisite docs, the Figma plugin and the
  version check, all in check mode.
- Release gate: `scripts/release-gate.mjs` (`npm run release:gate -- --pr <n>`) refuses unless the PR is open and every
  required check in `.github/required-checks.json` is green on its head commit (newest run counts; any failed check closes
  it). A test keeps the list equal to the CI jobs. [docs/release-gate.md](docs/release-gate.md) documents the flow and how to
  set the required status checks in the branch settings.

### Fixed

- CI steps now run in `bash -eo pipefail` (`defaults.run.shell: bash` in ci.yml and pages.yml). Before, a failing
  `check:pack`, `size:check`, `check:playground` or `perf` piped into `tee` did not fail the job.
- Manifest `cdn` for `<usa-snap-carousel>`, `<usa-dotlottie>` and `<usa-gl-model>` said `components.umd.js`, which does not
  register them; it is now their ES module entry (`/dist/components/<name>.js`). The MCP HTML scaffold, the component docs and
  the Figma plugin export load them as modules after the runtime prerequisites.
- `package.json` description said 94 components; README said "91 in motionary/components and 118 widgets" without saying how
  the 3 entry-only elements are counted; docs/components.md still said "now v3 … 30 animated UI components".
- Stale version descriptions: the site kicker said "Motionary v6"; CDN examples pinned `@6` / `@8` / `@11` / `@12` in
  docs/components.md, docs/presets.md, docs/performance.md, docs/ROADMAP.md, showcase/components.html and the thumbnail
  fallback in showcase/thumb.js.

## [13.1.0] - 2026-10-10

Real browser compatibility. A Playwright suite now runs every public component in Chromium, Firefox and WebKit on the
built package (`npm run test:browser`, CI job `browser`). It found the bugs below on 13.0.2; each is fixed here and kept
covered by the suite. Minor release: npm tag `v13-1` (`latest` stays on 13.0.x, see docs/versions.md). No API removed,
no budget raised.

### Fixed (keyboard and ARIA)
- **`<usa-native-preview>`**: the Replay `<button>` sat inside `role="tablist"` (axe `aria-required-children`, first reported downstream); the code was not a tabpanel and every tab was a Tab stop. Replay now sits next to the list (`.usa-np-bar`), the code is a `role="tabpanel"` (`aria-controls` / `aria-labelledby`), tabs use a roving tabindex with ←/→/Home/End.
- **`<usa-install-button>`**: same tabs pattern (one Tab stop, arrow keys, Home/End, tabpanel).
- **`<usa-code-export>`**: the tablist now also handles Home / End.
- **`<usa-switch>`**: `disabled` is exposed as `aria-disabled`.
- **`<usa-stepper clickable>`**: steps are keyboard reachable (`tabindex="0"`, Enter / Space), not click-only.
- **`<usa-color-picker>`**: the saturation/brightness area has the `aria-valuenow` that `role="slider"` requires (`aria-valuetext` still reads both axes); on the hue slider ↑ now raises the value like → (it cancelled it out).
- **`<usa-drawer>` / `<usa-bottom-sheet>`**: the `aria-modal="true"` panel had no focus trap — Tab reached the page behind it. Tab / Shift+Tab now wrap inside the open panel, and focus returns to the opener as soon as the panel is dismissed (not when the slide-out spring comes to rest).

### Fixed (motion sensitivity)
- **`<usa-modal>` / `<usa-sheet>`**: the `::backdrop` fade still animated under motion sensitivity `"static"`; it now just appears.

### Fixed (attributes and errors — component contract)
- **`<usa-segmented>`**: changing the observed `value` attribute after mount did not change the selection.
- **Invalid selector attributes threw** instead of falling back (`<usa-navbar target>`, `<usa-scroll-progress target>`, `<usa-back-to-top focus-target>`, `<usa-chapter-nav for>`, `<usa-motion-inspector scope>`, `<usa-scroll-ring for>`, `<usa-theme-switcher target>`, `<usa-code-export for>`, `<usa-add-to-cart from / cart>`). A selector that does not parse now finds nothing and the element uses its documented default (new internal `queryAttr()`).
- **Invalid `locale` attribute threw a `RangeError`** (`<usa-date-picker>`, `<usa-kpi>`); it now falls back to the user's locale.
- **Invalid `root-margin` threw from `IntersectionObserver`** (`<usa-reveal>` and every component using the base `inView()`); it now falls back to the defaults.
- **`scrollScene()` (runtime/scroll) with a bad `start` / `end`** threw from the first `refresh()` — after it had registered scroll / resize listeners, the ticker and the global scene, which then leaked and re-threw on every resize. The edges are validated before any side effect; `<usa-scroll-scene>` falls back to its defaults with a `[motionary]` warning.

### Fixed (resources)
- **`<usa-scroll-scene pin>`**: pinning wraps the element in a spacer (and unwraps it on kill); that move fired `disconnected` / `connected` in the middle of mounting, so the half-built scene was never killed and a second one mounted inside it — dozens of scenes with their scroll / resize listeners and ticker callbacks leaked per re-mount. Moves made by the scene itself are now ignored.
- **`<usa-compare>`**: the intro rAF loop was not cancelled on disconnect / re-mount (stacked loops painting a detached element).
- **`<usa-gl-scene>` / `<usa-gl-model>`**: the WebGL2 context was never released on disconnect / re-mount (7 live contexts after 6 re-mounts, 16 after attribute changes — browsers then drop the oldest). It is now lost with the canvas.
- **`<usa-distort>` / `<usa-liquid>` / `<usa-post-fx>`**: re-connected after their image had failed, they kept a dead canvas and a live context; they now show the image fallback.

### Added (checks)
- `test/browser/` (Playwright, devDependency only) — lifecycle sweep of every manifest component (mount / attribute changes / unmount / re-mount: no error, no leaked window or document listener, interval, observer on a detached node, rAF loop or WebGL context), keyboard and ARIA patterns, motion sensitivity levels, WebGL / Canvas resource release and the per-browser GPU capability matrix, and a 32-component page measured against `perf/browser-baseline.json`.
- `npm run test:browser`; CI job `browser` (chromium / firefox / webkit matrix, browsers cached by Playwright version, results uploaded as artifacts). See [docs/browser-matrix.md](https://github.com/HarrisonCN/Motionary/blob/main/docs/browser-matrix.md) for what each browser supports and the documented limitations.
- `test/browser-compat-13-1-0.test.ts` keeps the pure logic (selector / locale fallbacks, scroll-scene validation) in the fast jsdom run.

## [13.0.2] - 2026-10-10

### Fixed (component playground — `showcase/run.html`)
- **Run, Copy and Download share the editor.** Download rebuilt the original sample (`runnablePage(cur)`), so edits were lost in the downloaded file; it now saves exactly the editor text (`.html` on the HTML tab, `.js` on the npm tab) — the same text Copy puts on the clipboard and Run previews.
- **Run uses the whole document.** Run cut the `<body>` out of the editor with a regex and pasted it into a freshly generated page, so edits to `<head>` (styles, scripts, title, script versions) were ignored, and a reformatted `<body>` silently fell back to the original example. The preview now runs the page as written (this major's CDN URLs are served from the site so a release can be previewed before it reaches the CDN); markup alone runs inside the sample page.
- **HTML (CDN) and npm + bundler run differently.** The npm tab used to preview the HTML sample and ignore its own edits. It now runs the edited module through an import map: `motionary/…` paths resolve to the site's `dist/` exactly as `package.json` `exports` name them, other packages to `cdn.jsdelivr.net/…/+esm`.
- **Pages that need ES modules run from the CDN.** The snap carousel, dotLottie and glTF model components are not in any CDN bundle (they have their own entry points), so their HTML pages never defined the element; they now load through an import map + module script (prerequisites first). The four examples with `import … from 'motionary/…'` module scripts (auto-animate, toaster, clock control, loading bar) get an import map too, so the downloaded page runs on its own. (Playground pages only — the components themselves are unchanged.)
- **Problems with fixes.** Before running, the editor is checked: a missing or misordered prerequisite `<script>` names the module and the exact `<script src="…">` line to add, and where; on the npm tab a missing import, `use(…)` or `defineX()` call, an import that motionary does not export (with "did you mean"), a bare import without an import map. While it runs, script errors, failed loads, `usa:runtime-missing` and elements that never registered are reported from the preview with the fix. Same-site scripts load with `crossorigin` in the preview so errors are not reduced to "Script error.".
- **Isolation kept.** The preview stays `sandbox="allow-scripts"` (no `allow-same-origin`, popups, top navigation or modals); it reports through `postMessage` only, the page accepts messages only from the current run's frame and token, and renders them as text.
- **Mobile.** The prerequisites badge reused the gallery's absolutely positioned `.badge` and covered the page title (desktop too); the component list's 180 px limit on narrow screens was overridden by the base rule, pushing the editor below a 70vh list. Now: own pill, short list, 16 px editor (no iOS zoom on focus), 40 px tap targets. Edits are kept per component and tab (Reset restores the sample); Ctrl/Cmd + Enter runs.

### Checks
- New `npm run check:playground` (`scripts/check-playground.mjs`, headless Chrome over CDP, no new dependency; CI on Node 22): an edit in `<head>` and `<body>` shows after Run; Copy == Download == editor; the downloaded file opened from `file://` runs (its CDN URLs served from the build); tabs keep edits; the npm tab runs an edited module; a user script cannot reach `parent` / `top` / storage or inject markup into the page; a removed prerequisite and an unknown import show their fix; runtime errors are shown; module-only pages register; at 390 px no horizontal scroll, controls reachable, Run works. On 13.0.1, 10 of 11 failed (isolation already held).
- New `test/playground-13-0-2.test.ts` (unit): starter code, download file, full-document preview, import maps from `exports`, every starter page and snippet free of errors, prerequisite / order / import / define problems, reports → fixes, `ESM_ONLY` equals the components no CDN bundle defines, sandbox attribute and message handling.
- `scripts/perf-ci.mjs` exports its Chrome launcher (`launch`, `findChrome`) for the playground check. Pages ships `package.json` for the import map. No runtime code, public API or size budget changed (the runtime version string reads 13.0.2).

## [13.0.1] - 2026-10-10

### Fixed (component contract)
- **`usa:*` events are now `composed: true`.** The base `emit()` dispatched `bubbles: true, cancelable: true` but not `composed`, although the contract documents composed events since 12.0 — so an event from a `<usa-*>` element inside a shadow root (a Lit / Stencil / Angular-emulated component, or `<usa-dialog>`'s own) stopped at that root. `emit()` and the direct dispatches of `usa:runtime-missing`, `usa:refresh` (`<usa-pull-refresh>`), `usa:hydrated` (`hydrateMotion()`) and `usa:added` now compose. **Behaviour note:** listeners outside a shadow root (e.g. on `document`) now receive these events, with `event.target` retargeted to the outermost shadow host (`event.composedPath()[0]` is still the element). Event names, `detail`, `bubbles` and `cancelable` are unchanged; events fired at `document` (`usa:motion`, `usa:sensitivity`, `usa:degrade`, `usa:native-settings`) are unaffected.
- **`<usa-modal>` / `<usa-sheet>`: `label` is live.** It was read once on mount, so changing it later left the dialog's accessible name stale. `label` and `persistent` are now observed; `label`, `effect` and `side` update in place — also while the overlay is open (a re-mount would have closed it without `usa:close`). `aria-labelledby` still wins over `label`. `open` stays initial-only (state goes through `show()` / `close()` / `toggle()`), now as a documented exemption.
- **Contract audit sees every public component.** `scripts/contract-audit.mjs` only recognised `export function defineX(tag = …)`, so `<usa-modal>` and `<usa-sheet>` (`export const defineModal = (tag = 'usa-modal') => defineOverlay(…)`) were never audited (207 of 209). It now audits the `export const` form against the helper it delegates to, and reads `observedAttributes` getters written as a conditional list. The AI manifest scanner had the same gap: `motionary/tooling/manifest.json` now lists `<usa-modal>` / `<usa-sheet>` attributes, events (`usa:open`, `usa:close`) and methods (`show`, `close`, `toggle`) instead of empty lists.
- **Exemption comments could satisfy their own rule:** a `// contract-exempt: reduced-motion — …` comment matched the reduced-motion guard (`reduced`), so it masked nothing and would have hidden a later regression. The rules now ignore comments.

### Checks
- `check:contract` requires the audited tag set to equal the manifest's public components (209 = 209) and fails when a new component is not audited ("is in the manifest but not audited").
- Exemptions are scoped: `// contract-exempt: <rule>(<item>, …) — <reason>`. Per-item rules (`attr-unobserved`, `event-*`, `lifecycle-global-listener`, `error-prefix`) must name their items and mask only those (`exempt-unscoped`); an exemption that masks nothing is a finding (`exempt-unused`); new rule `event-composed`. The 26 existing exemptions were rewritten to the scoped form (no reasons changed) and one added (`<usa-modal>` / `<usa-sheet>` `attr-unobserved(open)`): 209 components, 0 findings, 28 documented exemptions.
- Event detail shapes are specified: the audit records each `usa:*` event's `detail` shape and `test/fixtures/event-details-13.json` is the spec (154 components, 224 events).
- New `test/fixes-13-0-1.test.ts`: both define forms, manifest ⇔ audit coverage and the failing `--check`, scoped / unused / cross-element exemptions, overlay attributes live while open, `emit()` flags, events crossing two nested open shadow roots and a closed one (`<usa-modal>`, `<usa-sheet>`, `<usa-dialog>`, `usa:runtime-missing`), every element-level `usa:*` dispatch composed, detail-shape spec. No size budget changed.

## [13.0.0] - 2026-10-10

### Breaking
- The import paths deprecated in 11.5 are **removed** from `package.json` `exports`: `motionary/components/core` → `motionary/core`, `motionary/components/ai` → `motionary/tooling/ai`, `motionary/components/design` and `motionary/design` → `motionary/tooling/design`, `motionary/components/angular` → `motionary/angular`, `motionary/manifest.json` / `motionary/manifest.schema.json` → `motionary/tooling/…` (same for `use-scroll-animate`). The replacements serve the same files, so nothing else changes. `npx usa-codemod-13 --write` rewrites them; `npx motionary doctor` finds them. See [docs/upgrading-13.md](./docs/upgrading-13.md).
- CDN major `@13` (`https://unpkg.com/motionary@13/dist/…`); exact version pins keep working.

### Discover · copy · run (Tooling · all layers)
- Stable: `motionary-mcp` mounted validation (`validate_snippet { mount: true }`) and version-aware answers (`check_compat`, `version` arguments); the Figma plugin export; the component playground (`showcase/run.html`); `npx motionary export` (CSS / mini program WXSS / HarmonyOS ArkTS) and `npx motionary compat`.
- Public subpaths follow the four layers: Motion Core (`motionary/core`, `motionary/runtime`), Runtime (`motionary/runtime/*`), Components (`motionary/components/*`, `widgets/*`, `effects/*`), Tooling (`motionary/tooling/*`), plus framework entries. Dist file layout is unchanged, so every size budget is unchanged.
- Docs, READMEs and generators use the layer subpaths throughout; `dist/deprecated/` is no longer generated.

### Checks
- New `test/widgets-13-0.test.ts`: removed exports, replacements resolve to the same files, CDN major, runtime version, docs free of removed paths, stable-tooling docs; `check:exports` asserts the old specifiers throw `ERR_PACKAGE_PATH_NOT_EXPORTED`.

## [12.9.0] - 2026-10-10

### 13.0 preparation (all layers)
- New [docs/upgrading-13.md](./docs/upgrading-13.md): 13.0 removes the import paths deprecated in 11.5 (`motionary/components/core`, `motionary/components/ai`, `motionary/components/design`, `motionary/design`, `motionary/components/angular`, `motionary/manifest.json`, `motionary/manifest.schema.json` → their layer subpaths); everything else in 12.x keeps working.
- New `npx usa-codemod-13 [--write] [paths…]`: rewrites the removed paths, any legacy event names left from 11.x, and CDN URLs pinned to `@10` / `@11` / `@12` → `@13` (exact version pins are left alone). Idempotent.
- `npx motionary doctor` and the `@deprecated` type messages now point at `usa-codemod-13`. Still no runtime warnings — imports stay side-effect free (the 11.5 decision).

### Checks
- New `test/widgets-12-9.test.ts`: codemod rewrites (paths, events, CDN majors, exact pins untouched), idempotence, CLI dry run / write, bin entry, doctor + types messages, docs.

## [12.5.0] - 2026-10-10

### Version compatibility (Tooling)
- The AI manifest records, for every component and `motionary/runtime` module, `since` (the gallery card's value, else the first release whose notes mention it) and `changed` (every later release whose notes mention it), derived from CHANGELOG.md by `bin/compat-history.mjs`. Schema v2 stays compatible (both fields optional).
- `motionary-mcp` answers for the version installed in the user's project (`./node_modules/motionary`, or `MOTIONARY_INSTALLED`): `list_components { version }` lists only what that version has, `get_component { version }` adds `compat: { installed, available, since, changedAfter }`, and the new `check_compat { version, tags? }` tool lists what is missing or changed for that version, the runtime modules involved, and the upgrade command.
- `npx motionary compat <version> [--json]` prints the same from the command line.
- Component docs show `changed in`. New [docs/version-compat.md](./docs/version-compat.md).

### Checks
- New `test/widgets-12-5.test.ts`: version parsing / ordering, CHANGELOG parsing, mention patterns (components, runtime modules, core boundary), since/changed rules, manifest fields + schema, MCP version filtering and `check_compat`, CLI.

## [12.4.0] - 2026-10-10

### Component playground (Tooling · Public API)
- New `showcase/run.html` ([live](https://harrisoncn.github.io/Motionary/showcase/run.html)): every `<usa-*>` component from the AI manifest as a complete, runnable HTML page — search, edit, **Run** in a sandboxed preview, **Copy** or **Download .html** with one click; deep links `run.html#usa-tilt`.
- Each component shows what it needs: `No prerequisites · basic tier` or `Requires: motionary/runtime/drag-snap · standard tier`; the page loads the prerequisites first (runtime core → modules → official runtimes), then the component bundle.
- An "npm + bundler" tab gives the install line and the import + register order.
- `showcase/runnable.js` (`runnablePage`, `scriptsFor`, `depsLabel`, `esmSnippet`) is pure and shared; the preview loads the bundles from the site, copies keep the CDN URLs. Linked from the Components page.

### Checks
- New `test/widgets-12-4.test.ts`: every manifest component yields a page with its example and its bundle; prerequisites load before the bundle in the order the manifest gives; labels and tiers; local base for previews; npm snippet; page wiring.

## [12.3.0] - 2026-10-10

### Figma export (Tooling)
- The Figma plugin (`figma-plugin/`) now exports three things for the current selection, each with a Copy button: a **complete HTML page** you can paste and open (tokens as CSS, every prerequisite script in the right order, the component bundle, one element per layer), **CSS tokens** (`--usa-duration-*`, `--usa-easing-*`) and **motion.tokens.json** (W3C design tokens).
- Layers named after a component (`usa-tilt`, `<usa-tilt>`, or plugin data `motionary:tag`) become that element; instance component properties become attributes — only attributes the component has; prototype interactions become `data-motion` (same mapping as `figmaToMotion()`).
- Figma variables `motion/duration/<name>` and `motion/easing/<name>` override or extend Motionary's default tokens.
- `figma-plugin/code.js` is generated from `plugin-src.js` by `node scripts/gen-figma-plugin.mjs` (`npm run figma:plugin`), embedding the component catalog from the AI manifest; no network access, the document is never edited.

### Checks
- New `test/widgets-12-3.test.ts`: generated plugin is current, catalog matches the manifest, token export (defaults, overrides, CSS), layer → element mapping (attributes filtered, booleans, data-motion), the HTML page's script order and CDN major, unknown layers.

## [12.2.0] - 2026-10-10

### Stronger MCP validation (Tooling)
- `motionary-mcp` `validate_snippet` takes `mount: true`: the snippet's markup is mounted in a headless DOM (jsdom) with the real Motionary bundles and the `motionary/runtime` modules the snippet loads, in the correct order. The snippet's own scripts never run.
- Mounted checks, against the 12.0 component contract: every `<usa-*>` tag is defined and upgrades without throwing; a missing prerequisite surfaces as the component's own `requires motionary/runtime/…` error (`mount.confirmed` when the static pass already flagged it); legacy event names removed in 12.0 are errors with their `usa:*` replacement; `usa:*` events no used component emits and attributes an element reads but does not observe are warnings.
- New result field `mount: { mounted, environment, components: [{ tag, defined, upgraded }], confirmed }`. Static analysis stays the default and is unchanged.
- `jsdom` is a new **optional** peer (`npm i -D jsdom` to mount); without it `mount` is reported as skipped. Zero runtime dependencies, no runtime bundle changes.
- `MOTIONARY_DIST` points the server at another build. Docs: [docs/mcp.md](./docs/mcp.md#mounted-validation-122).

### Checks
- New `test/widgets-12-2.test.ts`: markup extraction, listened events, skip without jsdom, tool schema + optional peer, and a stdio MCP session (official SDK client) mounting real component sources: clean snippet, legacy event, unknown `usa:*` event, missing prerequisite, static default.

## [12.1.0] - 2026-10-10

### Cross-platform 3.0 (Public API)
- `npx motionary export --target css|wxss|arkts [--presets a,b] [--duration token] [--easing token] [--rpx] [--out file]` exports the presets, durations and easings from `motion.tokens.json` to code each platform runs natively.
- Mini programs (WeChat WXSS, Alipay ACSS, Douyin TTSS): `@keyframes` + `.usa-<preset>` classes, variables on `page`, optional px → rpx; example in `examples/miniapp`.
- HarmonyOS ArkUI: an ArkTS module with `USA_DURATION`, `USA_CURVE` (`curves.cubicBezierCurve`), `USA_PRESETS` frames and `usaAnimate()` on `animateTo`; parts with no ArkUI attribute (skew, perspective, clip-path) are listed in the file, never silently dropped; example in `examples/harmony-arkts`.
- Cross-platform previewer `showcase/xplat.html`: one preset on the web, in a mini program and as ArkUI maps it, with the generated code to copy.
- Reduced motion in every target: `@media (prefers-reduced-motion)` + `.usa-reduce-motion` class (CSS / WXSS), `reduceMotion` flag (ArkTS).
- New [docs/cross-platform.md](./docs/cross-platform.md). The exporter (`bin/xplat.mjs`) is build-time only: no runtime bundle changes.

### Checks
- New `test/widgets-12-1.test.ts`: transform parsing, ArkUI mapping + unmapped report, curves, every core preset exports to all three targets, reduced-motion rules, CLI (`--out`, unknown target / preset), committed example files equal a fresh export, previewer + docs.

## [12.0.0] - 2026-10-10

### ⚠️ Breaking — unified component contract (Components · Public API)
- Every `<usa-*>` element follows one contract ([docs/component-contract.md](./docs/component-contract.md)); **`npm run check:contract` now runs in CI and fails on any finding**. Intended exceptions are written next to the code (`// contract-exempt: <rule> — <reason>`) and listed in [docs/contract-report.md](./docs/contract-report.md).
- **Legacy event names removed:** `usa-beat`, `usa-audio-error` (`<usa-audio>`), `usa-player-ready`, `usa-player-finish` (`<usa-player>`), `usa-story-step` (`<usa-story>`). Listen to `usa:beat`, `usa:audio-error`, `usa:ready`, `usa:finish`, `usa:step` (available since 11.8). `npx usa-codemod-12 --write` rewrites listeners and Vue / Angular / Svelte bindings.
- **Attributes:** elements that had no `observedAttributes` list now observe every attribute they read — changing e.g. `<usa-popover placement>` or `<usa-navbar threshold>` after mount re-renders the element instead of being ignored. State the element reflects itself (`checked`, `value`, `open`, `page` …) is set through the property (documented exemption).
- CDN URLs move with the major: `motionary@11/` → `motionary@12/` (docs, showcase, `RUNTIME_CDN`); `RUNTIME_VERSION` 12.0.0 (plugins declaring `engines.motionary: "^11"` show as incompatible in `<usa-plugin-card>`).

### Not changed
- The import paths deprecated in 11.5 keep working through 12.x (removed in 13.0); still no runtime warning. Migration guide: [docs/upgrading-12.md](./docs/upgrading-12.md).

### Checks
- New `test/widgets-12-0.test.ts`: zero contract findings, documented exemptions, blocking `check:contract`, legacy events gone, version wiring.

## [11.9.0] - 2026-10-10

### 12.0 preparation (all layers)
- New [docs/upgrading-12.md](./docs/upgrading-12.md): what 12.0 breaks (legacy event names `usa-beat`, `usa-audio-error`, `usa-player-ready`, `usa-player-finish`, `usa-story-step` → `usa:beat`, `usa:audio-error`, `usa:ready`, `usa:finish`, `usa:step`; every read attribute observed; blocking contract test) and what it does not (old import paths stay until 13.0).
- `npx usa-codemod-12 --write` now also rewrites the legacy event names in quoted strings, Vue `@x`, Angular `(x)` and Svelte `on:x` bindings (`data-usa-*` attributes are left alone).
- `npx motionary doctor` reports legacy event names next to old import paths, each with the release that removes it (`--json`: `kind`, `removedIn`).
- `npm run contract:preview` prints what the blocking 12.0 contract check would report today.
- ROADMAP: 12.0 removes the legacy event names; the import paths deprecated in 11.5 are removed in 13.0.

### Checks
- New `test/widgets-11-9.test.ts`: event table, codemod rewrites + idempotence + attribute safety, doctor output, docs, preview.

## [11.8.0] - 2026-10-09

### Component contract — non-breaking fixes (Components)
- **Attributes:** 182 attributes that elements read but did not observe are now in their `observedAttributes` — changing them after mount re-renders the element, as the contract says (attributes an element writes itself are left out, so nothing re-mounts in a loop).
- **Events:** `usa:beat` / `usa:audio-error` (`<usa-audio>`), `usa:ready` / `usa:finish` (`<usa-player>`) and `usa:step` (`<usa-story>`) — bubbling, composed — fire next to the legacy `usa-beat`, `usa-audio-error`, `usa-player-ready`, `usa-player-finish`, `usa-story-step` (legacy names removed in 12.0).
- **Keyboard:** click-activated hosts (`<usa-anim-icon trigger="click">`, `<usa-draw trigger="click">`, `<usa-mask-reveal trigger="click">`, `<usa-lottie-icon>`, `<usa-sketch-chart>`, `<usa-gyro-card>` permission prompt) get `tabindex="0"` + `role="button"` unless set by the page or a control is inside, and Enter / Space activate them (`keyClick()`, removed on disconnect).
- **Reduced motion:** `<usa-player trigger="load|view">` shows the end state under reduced motion.
- **Errors:** `<usa-gpu-particles>` adapter error now starts with `[motionary]`.
- Intended behaviour is recorded with `// contract-exempt: <rule> — <reason>` (pointer-only decorations, scroll-synced rAF throttling, the page-level toast trigger listener) and listed in the report.

### Checks
- `scripts/contract-audit.mjs`: exemptions, native `<dialog>` / `<summary>` detection, full `CustomEvent` init scan. Report: only `attr-unobserved` remains (elements without a static `observedAttributes` list) — for 12.0.
- New `test/widgets-11-8.test.ts`.

## [11.7.0] - 2026-10-09

### Component contract audit (Components)
- New [docs/component-contract.md](./docs/component-contract.md): one contract for every `<usa-*>` element — **attributes** (every attribute read is observed), **events** (`usa:*`, bubbling + composed, via `emit()`), **keyboard** (host click / pointer actions reachable by keyboard or delegated to a native control), **lifecycle** (full teardown on disconnect, re-mount on observed attribute change), **reduced motion** (end state under `prefers-reduced-motion` / `motionSensitivity`), **errors** (`[motionary]` prefix, actionable).
- New `scripts/contract-audit.mjs` (`npm run contract`, `npm run check:contract`): static scan of `src/components`, eight rules, writes [docs/contract-report.md](./docs/contract-report.md) + `docs/contract-report.json`. **Report only** in 11.x — 11.8 fixes the non-breaking findings, 12.0 makes the contract blocking.

### Checks
- New `test/widgets-11-7.test.ts`: the audit covers the registered tags, the six parts, the committed report is current; findings are printed, never fail.

## [11.6.0] - 2026-10-09

### AI layer: local parser + pluggable LLM provider (Tooling)
- `motionary/tooling/ai` (and the deprecated `motionary/components/ai`) adds **`suggestMotion(text, { provider, signal, timeout })`**: without a provider it returns the local deterministic parser's result (no network); with a user-supplied `MotionProvider` (a function or `{ name, complete }`) it asks for a **MotionSpec**, validates it against **`MOTION_SPEC_SCHEMA`** (JSON Schema 2020-12) and falls back to the local rules on invalid JSON, schema errors, exceptions, timeouts (default 8 s) or abort. Result: `{ intent, source: 'local' | 'provider' | 'fallback', provider, errors }`.
- Also exported: `validateMotionSpec()`, `intentFromSpec()` (keyframes / CSS / components are always derived locally — a model cannot inject CSS), `specOf()`, `MOTION_SYSTEM_PROMPT`, `MOTION_EFFECTS`, `MOTION_TRIGGERS` and the `MotionSpec` / `MotionProvider` / `MotionProviderRequest` / `MotionSuggestion` types. No vendor SDK, no API keys, no request unless you pass a provider.
- `<usa-motion-prompt>`: new `suggester` property (e.g. `(t) => suggestMotion(t, { provider })`) — shows the local suggestion immediately, then the validated answer (`usa:suggest` detail now carries `source` and `errors`). The element does not bundle the provider code (its per-entry budget is unchanged).
- New [docs/ai-provider.md](./docs/ai-provider.md).

### Architecture
- The deterministic parser moved to Motion Core (`src/components/core/intent.ts`, pure); the Tooling entry re-exports it. `<usa-motion-prompt>` no longer imports the Tooling layer, so `test/architecture.test.ts` has **no exceptions** left.

### Checks
- New `test/widgets-11-6.test.ts`: local default without network, provider success (object and fenced JSON), schema rejections (unknown effect, extra property, CSS-injection easing, out-of-range numbers), exceptions / timeout / abort fallbacks, element provider flow, architecture exception removed, docs.

## [11.5.0] - 2026-10-09

### Public API alignment (Public API)
- **Layer subpath aliases** (see [docs/public-api.md](./docs/public-api.md)): `motionary/tooling/ai`, `motionary/tooling/design`, `motionary/tooling/manifest.json`, `motionary/tooling/manifest.schema.json`, and the framework entry **`motionary/angular`** — next to the existing `motionary/core`, `motionary/runtime/*`, `motionary/components/*`, `motionary/react` · `vue` · `svelte` · `solid`. Aliases point at the same dist files as the paths they replace: 0 bytes added to the root entry or any budget.
- **Angular parity:** `motionary/angular` adds `provideUsa(APP_INITIALIZER, categories)`, `USA_TAGS` and `isUsaElement` to `usaInitializer()`, `defineUsa()`, `bindUsa()`, `usaEventName()`, `usaDetail()` — still no `@angular/*` import.

### Deprecated (removed in 13.0)
- `motionary/components/core` → `motionary/core`; `motionary/components/ai` → `motionary/tooling/ai`; `motionary/design` and `motionary/components/design` → `motionary/tooling/design`; `motionary/components/angular` → `motionary/angular`; `motionary/manifest(.schema).json` → `motionary/tooling/…` (same for `use-scroll-animate/…`).
- No runtime warning — imports stay side-effect free. The old paths' type declarations (`dist/deprecated/*.d.ts`, generated by `scripts/gen-deprecated-types.mjs` after the build) mark every export `@deprecated` with the replacement.
- New CLI **`npx motionary doctor [paths…] [--json]`** lists old paths with file:line (exit 1 when found). New **`npx usa-codemod-12 --write`** rewrites them.

### Checks
- New `test/widgets-11-5.test.ts`: aliases serve the same files as the old paths, deprecated types wiring, Angular parity exports, doctor + codemod (rewrite, idempotent, alias package), generator output, docs. `check:exports` covers the new subpaths.

## [11.4.0] - 2026-10-09

### Runtime tiers (Runtime)
- Every `motionary/runtime` module now belongs to a tier: **basic** — core (ticker, tween, timeline), `scroll`, `text`, `format-css`, `format-motion`; **standard** — `smooth`, `drag-snap`, `format-svg`, `format-sprite`, `format-gif`, `format-apng`, `format-webp`, `vector` (Lottie), `lottie-state`, official Rive runtime; **advanced** — `gl`, `format-gltf`, `format-obj`, `gltf-anim`, `gltf-decoders`, `physics`, `format-scene`, Draco and Basis decoders. A module only depends on its own tier or below.
- `motionary/runtime` exports `RUNTIME_TIERS`, `TIER_ORDER`, `tierOf(id)`, `maxTier(ids)` and the `RuntimeTier` type; every module object carries `tier`.
- Manifest (schema v2, new optional property): `runtimeModules[].tier`, `components[].tier` (highest tier among the component's prerequisites, `basic` for none) — served by `motionary-mcp` too.
- Store: a tier badge next to "Requires"; the gallery prerequisites panel names the tier; every `docs/runtime/<module>.md` states it.
- New [docs/runtime-tiers.md](./docs/runtime-tiers.md); README note.

### Checks
- New `npm run check:tiers` (`scripts/check-tiers.mjs`, CI after the build): all modules of a tier (plus lower tiers) bundled with `use()` stay within fixed gzip budgets — basic 12 KB (10.84 measured), standard 37 KB (33.73), advanced 60 KB (54.55) — and a lower-tier bundle never contains a higher-tier module.
- New `test/widgets-11-4.test.ts`: tier table, module objects, dependency direction, showcase/runtime tables equal, manifest schema, Store/gallery/docs wiring.

## [11.3.0] - 2026-10-09

### Performance metrics in CI (Tooling)
- New `npm run perf` (`scripts/perf-ci.mjs`): runs three fixture pages (`perf/`) in headless Chrome over the DevTools Protocol — no Puppeteer / Playwright dependency (Node ≥ 22) — and fails on any metric above its fixed budget in `perf/budgets.json`:
  - **first screen** — four components through `motionary/components/lazy`: gzip bytes of every JS / CSS file downloaded (45.7 KB, 10 files; budget 56 KB), script parse / compile / execute time (`ScriptDuration`), time to defined + painted, console errors;
  - **GPU resources** — `<usa-gl-scene>`: WebGL contexts, live textures / buffers / programs while running, and leaks after the element is removed (0 / 0);
  - **frame stability** — 300 elements tweened for 2 s: dropped frames and p95 frame time relative to the browser's own idle interval, longest frame, JS time per frame in `requestAnimationFrame` callbacks (3.8 ms; budget 8 ms), long tasks.
- CI (Node 22) runs it after the build and writes the table to the job summary. Budgets are never raised automatically.
- New [docs/perf-ci.md](./docs/perf-ci.md) (linked from docs/performance.md); README note.

### Checks
- New `test/widgets-11-3.test.ts`: CI wiring, fixtures, fixed budgets, metric helpers (`percentile`, `frameStats`, `overBudget`).

## [11.2.0] - 2026-10-09

### Source maps (Tooling)
- **Source maps are no longer published to npm** (`files` excludes `dist/**/*.map`). Measured on 11.0.0: the tarball drops from 6.33 MB to 3.28 MB (−48 %), unpacked from 27.08 MB to 12.02 MB (−56 %), 914 fewer files.
- Maps are still built and committed with every release. The last build step (`scripts/sourcemap-urls.mjs`) rewrites each file's `sourceMappingURL` to the map's permanent URL in the release tag — `https://raw.githubusercontent.com/HarrisonCN/Motionary/v<version>/dist/…` — so DevTools resolves it on demand, whether the file came from npm, a CDN or your bundle.
- New [docs/source-maps.md](./docs/source-maps.md) (measurements, where the maps are, alternatives considered); README note.

### Checks
- New `npm run check:pack` (`scripts/check-pack.mjs`, CI on Node 22): the dry-run package contains no `.map` file and stays within fixed limits (4.0 MB packed, 14 MB unpacked, 2300 files).
- New `test/widgets-11-2.test.ts`: `files` / build / CI wiring, URL rewriting (relative → tag URL; idempotent; absolute and data URLs untouched).

## [11.1.0] - 2026-10-09

### Tree-shaking (Motion Core · Components)
- **Nothing runs on import.** Importing any library module registers nothing (no custom element, effect or runtime module) and writes nothing to `globalThis`; the effect table and the shared motion clock are now created on first use (still one per page via `Symbol.for`, shared across bundles). Registration happens only when you call `define*()` / `register*()` / `use()`.
- **`/*#__PURE__*/` on every module-level call initializer** in `src/` (e.g. `WIDGET_TAGS`, the `motionary/plugins` pack objects, theme / token tables) and in the generated `motionary/effects/<name>` entries. Before, `WIDGET_TAGS = Object.values(WIDGETS)…` kept every widget alive: `import { defineAddToCart } from 'motionary/components/widgets'` bundled ≈ 156 KB gzip with esbuild; it is now ≈ 5 KB. One plugin from `motionary/plugins` no longer brings all 31 packs.
- **Precise `sideEffects`** in package.json: only `*.css`, the UMD / IIFE builds (`dist/*.umd.js`, `dist/runtime.iife.js`, `dist/runtime/*.iife.js`), `presets/extended` (registers on import, by design) and `components/lite` (sets its CSS base — previously missing from the list), plus their `src/` counterparts.
- New [docs/tree-shaking.md](./docs/tree-shaking.md); README note.

### Checks
- New `test/widgets-11-1.test.ts`: esbuild bundles the sources — a bare import of any library module bundles to nothing; one widget / one plugin / the runtime core contain none of the other modules' code; every module-level call is annotated; importing registers nothing.
- New `npm run check:treeshake` (`scripts/check-treeshake.mjs`, CI step after `check:exports`): every `exports` entry is empty when imported for nothing (except the `sideEffects` ones) and single-export bundles stay under fixed limits.
- `esbuild` is now an explicit devDependency (it was already installed through Vite). `dependencies` stays empty.

## [11.0.0] - 2026-10-09

### ⚠️ Breaking
- **`<usa-three-scene>` / `defineThreeScene()` / `motionary/widgets/three-scene` removed** (the 10.5 alias, deprecated in 10.9) → `<usa-gl-scene>` / `defineGlScene()` / `motionary/widgets/gl-scene` — same attributes, events and methods. `npx usa-codemod-11 --write src` rewrites it.
- **String draw programs are never evaluated on the main thread.** `offscreenRender()` / `<usa-worker-canvas>` still run a string program in a worker (OffscreenCanvas); where no worker is available a string program is refused (`backend: 'none'`, one console error) instead of being run through `new Function` — pass a function. The built-in `scene`s (`particles`, `orbits`, `starfield`) now ship function versions (`WORKER_SCENE_FNS`) for that fallback, so `<usa-worker-canvas scene="…">` keeps working everywhere and under a strict CSP. `offscreenRender()` gains `opts.fallback`.
- CDN URLs move to the new major: `https://cdn.jsdelivr.net/npm/motionary@11/dist/…` / `https://unpkg.com/motionary@11/dist/…` (runtime `RUNTIME_CDN`, every prerequisite, the install button, README, AGENTS.md, docs). The README quickstart and the playground snippets still said `@6` — they now say `@11` too.

### Stable from 11.0 (semver until 12.0)
- `motionary/runtime` and every `motionary/runtime/<module>` export and module id.
- The AI manifest **schema v2** (`components.json`, `motionary/manifest.json`) is frozen: `stability: "stable"`, no deprecated components left. The `motionary-scene@1` format.
- **`motionary-mcp` 2.x** tool names and result shapes (the server stays at 2.0.0; the roadmap's "MCP 1.0" label is retired).
- The individual entry points (`motionary/widgets/<name>`, `motionary/effects/<name>`, `motionary/components/<name>`) and their fixed gzip budgets.
- **Compatibility matrix frozen**: new generated page [docs/compat-matrix.md](./docs/compat-matrix.md) (every runtime module and official runtime, feature by feature, from the same tested data as `docs/runtime/<module>.md`; checked by `check:peer-docs`) and a README section **"Stable API (11.x) & compatibility matrix"**. A ✅ row is not removed before 12.0.

### Security
- **Zip-bomb protection for dotLottie / zip decoding** (`motionary/runtime/vector`, the only archive / inflate path): `unzipEntries()`, `parseDotLottie()` and `loadLottie()` take `limits` (`ZipLimits`: `maxEntries` 1000, `maxEntryBytes` 32 MB, `maxTotalBytes` 64 MB, `maxRatio` 100 once an entry passes 1 MB — defaults in `ZIP_LIMITS`). Declared sizes are not trusted: inflating streams through `DecompressionStream`, counts the real output and cancels as soon as a limit is crossed; entries inflate one at a time. Tests build a zip bomb at test time (24 MB of zeros in < 64 KB with a lying size field) plus entry-count / per-entry / total / stored-entry cases.

### Architecture
- New [docs/architecture.md](./docs/architecture.md) (Chinese, Mermaid + ASCII): four logical layers — **Public API** (HTML · React · Vue · Svelte · Solid · Angular) → **Components** · **Motion Core** · **Runtime** → **Motion Intelligence & Tooling** (Manifest · MCP · Code Generation · Validation · Figma) — every `src/` folder and roadmap item mapped onto them, with dependency rules (Core depends on nothing; Runtime / Components on Core only; Public API wraps them; Tooling reads the manifest). Not separate npm packages.
- **`test/architecture.test.ts`** enforces the layer import rules on every value import in `src/` (type-only imports are ignored), forbids `src/` importing `scripts/` / `bin/` / `figma-plugin/`, and checks `dependencies` stays empty with every peer optional. One recorded exception (`<usa-motion-prompt>` → the AI layer) may only be removed, never added to.

### CI
- Removed `.github/workflows/jekyll-gh-pages.yml`, which failed at "Build with Jekyll" on every push; `pages.yml` (Showcase deploy) is the only Pages workflow.

### Changed
- ROADMAP: new **11.1 → 13.0** plan (Chinese) — 11.x light / side-effect-free / tree-shakable core, source-map strategy, CI performance metrics, runtime tiers (basic / standard / advanced), Public API alignment, pluggable LLM provider for the AI layer, component-contract audit; 12.0 unified component contract; 12.x cross-platform, MCP validation, Figma export, playground, version compatibility; 13.0 discover · copy · run.
- ROADMAP: 11.0 done; "`motionary-mcp` 2.x 稳定版"; the cross-platform 3.0 items (mini-program, HarmonyOS ArkTS samples, cross-platform previewer) are moved past 11.0.
- npm: `motionary` and the `use-scroll-animate` alias are published with the `latest` tag.

### Upgrading
See [docs/upgrading-11.md](./docs/upgrading-11.md): run `npx usa-codemod-11 --write src`, replace `@10` with `@11` in CDN URLs. Nothing else changes — package names, budgets and entry points stay the same.

## [10.9.0] - 2026-10-09

### Added
- **Per-component entry points** (requested by the blog integration, which had to load the whole ~150 KB gzip widgets group): every `<usa-*>` widget has its own subpath **`motionary/widgets/<name>`** (the tag without `usa-`, e.g. `motionary/widgets/toast-stack`, `motionary/widgets/dock`, `motionary/widgets/snap-carousel`) and every 6.x+ effect has **`motionary/effects/<name>`** (e.g. `motionary/effects/pearlescent`, `motionary/effects/spectrum-mirror`, exporting `register<Name>()` + `effect`). Each entry registers **only its own tag / effect** — CI loads every entry into a fresh module graph and custom-element registry and checks it — and has its own fixed gzip budget in `size-budget.json` (set from the first measurement, never raised). Listed in `components.json` (`components[].entry`, top-level `effects[]`), the README and `docs/entry-points.md`. The group entries (`motionary/components/widgets`, `/fx2`, `/lite`) are unchanged. Note: an effect entry carries its pack file (the effects of a pack share helpers).
- **`motionary/runtime/lottie-state`** — dotLottie **themes** (Lottie slots + theme rules: Color, Scalar, Vector, Text; static or keyframed; per-animation) and a **state machine subset** (playback states, GlobalState transitions, Event / Numeric / String / Boolean guards, PointerDown / Up / Enter / Exit, Click, OnComplete interactions, Fire / Set* / Toggle / Increment / Decrement / Reset / SetTheme / SetFrame / SetProgress / FireCustomEvent actions; **OpenUrl is refused** on purpose). `applyTheme()`, `createStateMachine()`, `inspectStateMachine()`. Fixed gzip budget.
- **`<usa-dotlottie>`** (**Requires: motionary/runtime/vector + motionary/runtime/lottie-state**; own entry `motionary/components/dotlottie`) — `<usa-lottie-player>` with `theme` and `state-machine`; pointer and keyboard (Enter / Space) interactions; `stateMachine`, `state`, `fire()`, `setInput()`, `setTheme()`; `usa:state`, `usa:custom`.
- **`motionary/runtime/gltf-decoders`** — hooks for the **official decoders**, as optional peers: Google **`draco3d`** for `KHR_draco_mesh_compression` and Binomial's **Basis Universal transcoder** for `KHR_texture_basisu` (KTX2). `provideGltfDecoder(kind, loader)` registers a lazy loader (fetched only when a file needs it); `prepareGltf()` rewrites the file for `loadGltf(src, { prepare })`. Missing decoder → a clear error naming the package and the provide line. `draco3d` is an optional `peerDependency` (never bundled).
- **`<usa-gl-model>`** (**Requires: motionary/runtime/gl + format-gltf + gltf-decoders + draco3d + basis_transcoder.js**; own entry `motionary/components/gl-model`) — `<usa-gl-scene>` for compressed glTF. Prerequisites (runtime modules and both official decoders) appear in all five places.
- **AI manifest schema v2** (additive over v1): `stability`, `deprecated` { since, removedIn, use }, `entry`, top-level `effects[]`, `optional` on official-runtime prerequisites; validated against `scripts/manifest.schema.json` in CI. The `motionary-scene@1` format is unchanged and now has a published JSON Schema (`docs/schemas/motionary-scene-1.schema.json`); every preset is validated against it.
- **`docs/audit-10.9.md`** — accessibility, performance (per-module gzip budget review: all kept), security, API consistency and manifest audit before 11.0.
- **`docs/upgrading-11.md`** + **`npx usa-codemod-11`**.

### Deprecated (removed in 11.0)
- `<usa-three-scene>` / `defineThreeScene()` — use `<usa-gl-scene>` / `defineGlScene()` (same API); warns once. The codemod rewrites it.
- String programs for `offscreenRender()` / `<usa-worker-canvas>` that fall back to the main thread, where they were evaluated with `new Function` (CSP / injection risk, found by the audit) — pass a function; warns once. The codemod flags it.

### Fixed
- `format-gltf`: the error for a Draco / KTX2 file pointed at "decoder hooks planned for 10.9"; it now names `<usa-gl-model>` / `motionary/runtime/gltf-decoders`.

### Accessibility
- `<usa-dotlottie>` is a labelled, focusable `img` canvas; Enter / Space feed the state machine like a tap; under reduced motion each state shows its first frame instead of playing. `<usa-gl-model>` behaves like `<usa-gl-scene>` (labelled canvas, keyboard orbit controls, no auto-rotate / animation under reduced motion).

## [10.8.0] - 2026-10-09

### Added
- **`motionary/runtime/drag-snap`** — pointer drag along one axis with velocity tracking (last 100 ms), inertial throws (constant deceleration), snap points (nearest to the projected throw; a fast flick always moves one point), rubber-band edges and a critically damped spring on the shared ticker; the click that ends a drag is swallowed, clicks inside still work. `createDragSnap(el, { snap, onUpdate, onSnap, … })` → `snapTo()`, `setPosition()`, `setSnapPoints()`; pure helpers `projectThrow`, `nearestSnap`, `rubberband`, `springStep`, `velocityTracker`. Reduced motion: no inertia, no spring. CDN `dist/runtime/drag-snap.iife.js`; fixed gzip budget.
- **`<usa-snap-carousel>`** (**Requires: motionary/runtime/drag-snap**) — drag / swipe carousel with real inertia and snapping, slides that keep their own width (peek), `align` (center · start), `gap`, `index`, `autoplay` (pauses on hover, focus, off screen; never under reduced motion), prev / next buttons, dots, ←/→ / Home / End; `next()`, `prev()`, `goTo()`, `controller`, `usa:change`. Without the runtime module it stays a native CSS scroll-snap strip (plus the clear notice). **Shipped as its own entry point `motionary/components/snap-carousel`** — from 10.8 new components are not added to `motionary/components/widgets` or the all-components `motionary/components/lite` bundle, whose fixed 70 KB gzip budget stays as it is.
- **`motionary/runtime/gltf-anim`** — glTF 2.0 **animation** (translation / rotation / scale / weights channels; `LINEAR` with quaternion slerp, `STEP`, `CUBICSPLINE` Hermite with in / out tangents), **skinning** (joint hierarchy, inverse bind matrices, 4 influences per vertex) and **morph targets** (POSITION + NORMAL deltas; mesh, node and animated weights) for models loaded by `motionary/runtime/format-gltf`, deformed on the CPU so every runtime/gl material works. `gltfAnimator(model, { clip, loop, speed })` → `seek()`, `update(dt)`, `play()` on the shared ticker; `gltfClips`, `sampleChannel`, `applyClip`, `deformModel`, `deformGeometry` are pure. Fixed gzip budget.
- `motionary/runtime/format-gltf`: **sparse accessors**; skin and morph data are kept on each geometry (`geometry.deform`) and node (`extras.skin`, `extras.weights`). `motionary/runtime/gl`: `geometry.version` — bump it after changing positions / normals and the renderer re-uploads them.
- **`<usa-gl-scene animation>`** plays a clip (name or index; empty = the first) with `animation-speed`; reduced motion shows the first pose; `animator` property; `usa:load` lists the clips. Animation needs `motionary/runtime/gltf-anim` (all five prerequisite places list it for the new "3D animation" card).
- **Lottie text layers** in `motionary/runtime/vector`: fonts by family + style (weight / italic), justification, tracking, line height, fill + stroke (stroke over fill), box text with word wrapping, source-text keyframes and source-text expressions.
- **Lottie expression subset** with Motionary's own interpreter — **no `eval` / `new Function`** (works under a strict CSP; an expression can only call the listed helpers): `time`, `value`, `wiggle()`, `loopOut()` / `loopIn()` (cycle · pingpong · offset · continue, + `…Duration`), `linear()`, `ease()`, `easeIn()`, `easeOut()`, `clamp()`, `valueAtTime()`, `framesToTime()`, `timeToFrames()`, `degreesToRadians()`, `radiansToDegrees()`, `add` / `sub` / `mul` / `div` / `length`, `Math.*`, arithmetic on numbers and arrays, `var` / `$bm_rt =`, comparisons and `?:`. Anything else keeps the keyframed value and `inspectLottie()` lists "expressions outside the supported subset". `evalExpression(src, value, time, fr)` is exported.
- New gallery / Store cards: snap carousel, 3D animation (a self-made skinned tentacle with two clips), Lottie text + expressions. Self-made, MIT test fixtures: `sample-skin.gltf`, `sample-morph.gltf` (one sparse target), `motionary-tentacle.glb`, `sample-text.json` (credits in `test/fixtures/formats/CREDITS.md`).
- Prerequisites for both new runtime modules appear in all five places (gallery card, Store detail with the **Requires:** badge, `docs/runtime/drag-snap.md` + `docs/runtime/gltf-anim.md` with compatibility tables, README, AI manifest); the format-gltf and vector compatibility tables are updated.

### Accessibility
- `<usa-snap-carousel>` is a labelled `region` (`aria-roledescription="carousel"`), slides are `group`s labelled "n of N", the viewport is focusable with ←/→ / Home / End, prev / next are real buttons (disabled at the ends), dots are labelled buttons with `aria-current`, slide changes made with keys or buttons are announced politely; autoplay pauses on hover / focus and is off under reduced motion, where moves are instant.
- `<usa-gl-scene animation>`: reduced motion shows the first pose instead of playing.

### Deferred (from the 10.8 plan)
- Cross-platform 3.0 (mini-program / HarmonyOS ArkTS samples, cross-platform previewer) and "manifest covers all effects" are not in this release; they stay on the roadmap after 11.0.

## [10.7.0] - 2026-10-09

### Added
- **AI-assisted motion — `motionary/components/ai`**: `describeMotion(text)` turns a short description in English or Chinese ("fade the cards up slowly when they scroll into view, one after another" / "卡片从下往上依次淡入") into a motion spec — effect, direction, distance, duration, delay, easing, trigger, repeat, stagger, Web Animations keyframes + options, a CSS rule with a `prefers-reduced-motion` guard, and the Motionary components that implement it; `motionSnippet(intent, 'waapi' | 'css' | 'component')` gives ready code. A small deterministic parser — **no model, no network**, pure (SSR / workers). Pinned by an **evaluation set** of 30 English + Chinese prompts (`test/fixtures/ai-eval.json`) that CI runs (≥ 90 % must be fully right; 30 / 30 at release).
- **`motionary-mcp` 2.0** (`npx -y -p motionary motionary-mcp`): new read-only tools **`suggest_motion`** (the parser above, with prerequisite-aware component suggestions) and **`validate_snippet`** (static analysis of HTML / ESM / JSX / Vue / Svelte: unknown components with "did you mean" suggestions, unknown attributes, missing or mis-ordered prerequisites, a runtime module imported but never `use()`d, components never defined, hand-written animation without a reduced-motion path). Verified with the official MCP SDK client over stdio.
- **`motionary/runtime/physics`** — a 2D rigid-body engine written for Motionary (own implementation and API; no Matter.js / Box2D code): circles, boxes and convex polygons; static / dynamic / kinematic bodies; mass from density, restitution, Coulomb friction, sensors, collision categories / masks, sleeping; sort-and-sweep broad phase + SAT narrow phase with clipped 2-point manifolds and warm-started accumulated impulses; distance / spring / pin constraints and a pointer-drag constraint; fixed time step with an accumulator (same result at any frame rate), `world.run()` on the shared ticker. CDN `dist/runtime/physics.iife.js`; fixed gzip budget.
- **`motionary/runtime/format-scene`** — the versioned **`motionary-scene@1`** JSON format (world, named materials, bodies, constraints, per-body style): `validateScene()` (lists every problem, never throws), `migrateScene()` (unversioned / `@0` drafts → `@1`, with a change list), `parseScene()`, `sceneToWorld()`, `worldToScene()`. Fixed gzip budget.
- **New components (10.7)** in `motionary/components/widgets`: `<usa-physics-playground>` — presets (balls, pyramid, pendulum, dominoes), `src` or an inline `<script type="application/json">` scene, `gravity`, `spawn`, `paused`; drag bodies, tap to spawn, arrow keys nudge; `world`, `bodies`, `toScene()`, `reset()`, `play()` / `pause()`, `usa:collision` (**Requires: motionary/runtime/physics + motionary/runtime/format-scene**); `<usa-motion-prompt>` — type a description, get a live preview and WAAPI / CSS / component code with a copy button (`value`, `format`, `placeholder`, `label`; `usa:suggest`, `usa:copy`).
- Prerequisites for both runtime modules appear in all five places (gallery card, Store detail with the **Requires:** badge, `docs/runtime/physics.md` + `docs/runtime/format-scene.md` with compatibility tables, README, AI manifest).

### Fixed
- `motionary-mcp` listed `<usa-rive>`'s prerequisite (10.6, an official runtime) as `motionary/runtime/rive` and `scaffold_snippet` emitted an import of that non-existent module. Prerequisites are now peer-aware: `@rive-app/canvas`, its install command and the `provideRiveRuntime(() => import('@rive-app/canvas'))` line.

### Accessibility
- `<usa-physics-playground>` is a labelled, focusable canvas (arrow keys nudge the last body touched); under reduced motion the scene is settled off-screen and drawn once, and dragging advances it only while you move. `<usa-motion-prompt>` uses a labelled input, announces suggestions in a polite live region, shows the end state instead of animating under reduced motion, and every code sample it generates carries a `prefers-reduced-motion` guard.

## [10.6.0] - 2026-10-09

### Added
- **Motion design tokens 2.0 — W3C Design Tokens (DTCG 2025.10)** in `motionary/components/tokens`: `importDesignTokens()` (resolves `{group.token}` aliases, also inside composite values; `$type` inherited from groups; springs from `$extensions["org.motionary"]`), `exportDesignTokens()` (stable `2025.10` shape — durations as `{ value, unit: "ms" }` — or the earlier draft `"150ms"`; optional `transition` composites), `validateDesignTokens()` (unknown `$type`, malformed durations / cubic béziers, broken or circular aliases — listed, not thrown) and `resolveTokenAliases()`.
- **`motionary/runtime/vector`** — a Lottie (bodymovin JSON) + **dotLottie** player written for Motionary (own Canvas 2D renderer, no lottie-web code): shape / solid / null / image / precomp layers (time stretch + time remap), parenting, transforms incl. split and spatial-bezier positions, paths / rectangles / ellipses / stars, fills and strokes (dashes), linear + radial gradients, **trim paths**, **masks** (add / subtract / intersect / inverted / opacity), **track mattes** (alpha, alpha inverted; luma approximated), per-dimension bezier and hold keyframes; `.lottie` zip archives (stored + deflate via the native `DecompressionStream`, manifest v1 / v2, several animations, embedded images); `lottiePlayer()` is a runtime timeline (seek, reverse, scrub, markers → segments); `inspectLottie()` lists what a file uses that the renderer skips (text, expressions, effects, 3D, merge paths, repeaters — text layers and an expression subset follow in 10.8). CDN `dist/runtime/vector.iife.js`; fixed gzip budget.
- **Official Rive runtime as an optional peer dependency.** `.riv` is Rive's proprietary binary format, so Motionary does not reimplement it: `<usa-rive>` plays `.riv` files through the official MIT-licensed `@rive-app/canvas` (declared in `peerDependencies` with `peerDependenciesMeta.optional`, never bundled). It is lazy-loaded when the first `<usa-rive>` mounts — from `provideRiveRuntime(() => import('@rive-app/canvas'))` (bundlers), `window.rive` (the official CDN script), an import map, or a `runtime-src` URL — and a missing runtime gives a clear message in place (install command, the `provideRiveRuntime()` line, the pinned CDN URL) plus `usa:runtime-missing`. Its prerequisites appear in all five places (gallery card, Store detail with a **Requires: @rive-app/canvas** badge, `docs/runtime/rive.md`, README, AI manifest); prerequisite entries now have a `kind: 'peer'` for official runtimes.
- **New components (10.6)** in `motionary/components/widgets`: `<usa-lottie-player>` — `src` (.json / .lottie), `animation`, `autoplay`, `loop`, `speed`, `mode` (normal · bounce), `segment` (frames or a marker), `hover`, `scrub`, `fit`, `background` (**Requires: motionary/runtime/vector**); `<usa-rive>` — `src`, `artboard`, `animation`, `state-machine`, `autoplay`, `fit`, `runtime-src`, `input(name)` (**Requires: @rive-app/canvas**, optional peer); `<usa-token-editor>` — edit duration / easing tokens with live previews, export / import DTCG (`format`, `groups`, `apply`).
- Test fixtures: a self-made Lottie + dotLottie that exercise one supported feature per region (MIT), and Rive's own `message_icon.riv` sample (MIT, © Rive) — sources and licences in `test/fixtures/formats/CREDITS.md`.

### Accessibility
- `<usa-lottie-player>` and `<usa-rive>` draw into a labelled `img` canvas (`label`); under reduced motion they show the first frame and do not autoplay; Lottie renders only while on screen. `<usa-token-editor>` uses labelled inputs and announces import problems in a polite live region; its previews are decorative.

## [10.5.0] - 2026-10-09

### Added
- **`motionary/runtime/gl`** — a small WebGL2 scene renderer written for Motionary (own API and shaders, not a Three.js clone): scene graph (`GlNode` with position / quaternion / scale or a fixed matrix, hierarchy, `traverse`, `find`), `Camera` + `frameNode()` / `bounds()`, ambient + up to 4 directional / point lights, geometry builders (`box`, `plane`, `sphere`, `torus`, `computeNormals`), materials (`standardMaterial` metallic-roughness approximation with sRGB handling and tone mapping, `unlitMaterial`, `shaderMaterial` with your GLSL ES 3.00 `shade()`), image / canvas / bitmap / raw RGBA textures and **video textures** (MP4 / WebM, updated per decoded frame via `requestVideoFrameCallback`; `scrubVideo()` for scroll-scrubbed video), `orbitControls()` (drag, wheel, pinch, arrow keys; auto-rotate off under reduced motion). Math, geometry and the scene graph are pure (SSR / workers). CDN `dist/runtime/gl.iife.js`; fixed gzip budget.
- **`motionary/runtime/format-gltf`** — glTF 2.0 loader: `.gltf` (external or `data:` buffers / images) and `.glb`; scenes, node hierarchy (TRS / matrix), meshes with several primitives (all component types, normalised integers, interleaved strides; points / lines / triangles / strips / fans), PBR metallic-roughness materials (base colour factor + texture, emissive incl. `KHR_materials_emissive_strength`, `KHR_materials_unlit`, alpha blend, double-sided). Files that *require* unimplemented extensions (Draco, meshopt, KTX2) fail with a clear error. Skins, morph targets and animations follow in 10.8.
- **`motionary/runtime/format-obj`** — Wavefront OBJ + MTL loader: any polygon (fan-triangulated), negative indices, `o` / `g` groups, one mesh per `usemtl`, `Kd` / `Ks` + `Ns` / `Ke` / `d` / `Tr` / `map_Kd`, flat normals when missing.
- **WebGPU effects 2.0**: `<usa-gpu-particles>` — up to 200 000 particles integrated by a **WebGPU compute shader** (storage buffer, `@workgroup_size(64)`) and drawn as instanced soft quads (swirl · galaxy · fountain, pointer repulsion, trails), Canvas 2D fallback; `<usa-shader-backdrop>` — animated shader background (aurora · plasma · waves · nebula or your own GLSL) through a **post-processing chain** (`bloom`, `vignette`, `grain`, `chromatic`, `pixelate`, `scanlines`, any order, ping-pong framebuffers), CSS gradient fallback.
- **New components (10.5)** in `motionary/components/widgets`: `<usa-gl-scene>` (alias `<usa-three-scene>`) — glTF / GLB / OBJ model or built-in shape, `controls`, `auto-rotate`, `color` / `metallic` / `roughness`, `background`, `exposure`, `video` texture with optional `video-scrub` (**Requires: motionary/runtime/gl**, + `format-gltf` / `format-obj` for models); `<usa-gpu-particles>`; `<usa-shader-backdrop>`.
- Test fixtures: self-made GLB / glTF (interleaved, strips, normalised UVs, matrix node, two scenes), OBJ / MTL + texture, WebM / MP4 clips, and the Khronos sample "Box" (CC-BY 4.0, Cesium) — sources and licences in `test/fixtures/formats/CREDITS.md`.

### Accessibility
- `<usa-gl-scene>`'s canvas is a labelled `img` (`label`), keyboard-orbitable when `controls` is set (focusable; arrow keys, + / −); auto-rotate and the particle / shader animations stop under reduced motion (one still frame). Everything renders only while on screen.

### Fixed
- Build: `npm run build` runs Rollup in four smaller processes (JS bundles, then the declaration bundles in three slices) instead of one 6 GB process, which the out-of-memory killer stopped on 8 GB machines; the output is unchanged.
- Tests: the orbit-controls test no longer needs `PointerEvent` (missing in jsdom).
- `check:peer-docs` now accepts the combined registration `use(gl, formatGltf, formatObj);` for components that need several runtime modules (it used to demand one `use()` per module), and treats an alias tag defined next to a carded element (`<usa-three-scene>`) as covered by that card.

## [10.4.0] - 2026-10-09

### Added
- **Scroll-driven 3.0 — native `animation-timeline` first.** The new scroll components animate with the browser's own scroll / view timelines (`animation-timeline: scroll()` / `view()`, named timelines + `timeline-scope` for containers) where supported — no script per frame — and fall back to a small passive JS loop elsewhere (`engine="auto | native | js"`, the engine in use is reflected in `data-engine`).
- **`motionary-mcp`** — a read-only [MCP](https://modelcontextprotocol.io) server for the component catalog, shipped in the package (`npx -y -p motionary motionary-mcp`, stdio, zero dependencies). Tools: `list_components`, `search_components`, `get_component`, `get_example`, `scaffold_snippet` (snippets for HTML / ESM / React / Vue / Svelte with every prerequisite installed, imported and registered first); resources `motionary://manifest`, `motionary://llms.txt`, `motionary://component/{tag}`. Answers from the bundled AI manifest only — no file writes, code execution or network; all tools annotated `readOnlyHint`. Tested in CI with the official MCP TypeScript SDK client over stdio. Docs: `docs/mcp.md`.
- **`motionary/runtime/smooth`** — smooth, inertial wheel scrolling (frame-rate-independent lerp, or `duration` + `ease`) for the window or any scroll container, vertical or horizontal; anchor links glide (offset, focus moved, hash kept); keyboard, scrollbar, find-in-page and assistive-tech scrolling stay native (the target follows them); touch native by default; nested scrollables, `[data-smooth-ignore]` and ctrl+wheel zoom are left alone; **disabled under `prefers-reduced-motion`** (live). Real `scroll` events still fire, so scroll scenes, observers and CSS scroll timelines keep working. CDN `dist/runtime/smooth.iife.js`; fixed gzip budget.
- **Animated image loaders** (own implementations, fixed gzip budgets, real sample files with reference results): **`motionary/runtime/format-gif`** — complete GIF decoder with its own LZW (GIF87a / 89a, global / local palettes, transparency, interlacing, disposal 0–3, delays, NETSCAPE2.0 loop count), pure (works in workers / Node), pixel-exact against Pillow on the test files; **`motionary/runtime/format-apng`** — APNG `acTL` / `fcTL` / `fdAT` split into standalone frame PNGs (fresh CRCs) decoded by the browser, composited with `dispose_op` / `blend_op`; **`motionary/runtime/format-webp`** — animated WebP `ANIM` / `ANMF` split into standalone frames (lossless VP8L, lossy VP8 with `ALPH` via an added VP8X header) decoded by the browser, composited with blend / dispose. Shared `animatedImagePlayer(canvas, anim)` plays any of them as a runtime timeline (pause, reverse, `speed`, scrub with `progress`). Compatibility tables in `docs/runtime/format-gif.md`, `format-apng.md`, `format-webp.md`; sample files and how they were made in `test/fixtures/formats/CREDITS.md`.
- **New components (10.4)** in `motionary/components/widgets`: `<usa-scroll-ring>` — circular scroll-progress indicator for the page or a container (`for`), `label`, `back-to-top`, `size`, `thickness`; `<usa-parallax-layers>` — `data-depth` layers move at different speeds through the viewport, optional `pointer` tilt; `<usa-smooth-scroll>` — page or `wrapper` smooth scrolling with `lerp`, `duration`, `offset`, `anchors` (**Requires: motionary/runtime/smooth**).
- Showcase: new gallery cards with copyable code (prerequisites first), live demos and live Store thumbnails.

### Accessibility
- `<usa-smooth-scroll>` / `motionary/runtime/smooth` switch themselves off while `prefers-reduced-motion: reduce` matches, never hijack keyboard, scrollbar or touch scrolling, and move focus to anchor targets. `<usa-parallax-layers>` is static under reduced motion. `<usa-scroll-ring>` is a labelled `progressbar` (`aria-valuenow`), or a labelled "Back to top" button with `back-to-top`; its back-to-top jump is instant under reduced motion.

## [10.3.0] - 2026-10-09

### Added
- **View Transitions 2.0** — `<usa-route-transition>`: a route container that swaps its content on same-origin link clicks (fetched pages, using the element that matches `selector` / its id) or inline `<template data-route>` routes; animated with the View Transitions API when available (`engine="auto"`) or the Web Animations fallback (`engine="waapi"`, effects `fade` / `slide` / `zoom`); `data-shared="name"` elements morph between routes (`view-transition-name`); `cross-document` opts the site into native cross-document (MPA) view transitions (`@view-transition { navigation: auto }`); history push / replace / off with `popstate`; `navigate(url)`, `current`; `usa:navigate` (cancelable), `usa:navigated`.
- **`motionary/runtime/text`** — `splitText(el, { type: 'chars,words,lines' })`: grapheme-aware characters (`Intl.Segmenter`: emoji, combining marks, CJK), words, lines grouped by rendered position; nested inline markup kept; accessible (`aria-label` with the full text, pieces `aria-hidden`); `--i` index custom property; `revert()` / `resplit()`; pure `segment()` for SSR / workers. CDN `dist/runtime/text.iife.js`; fixed gzip budget.
- **`motionary/runtime/format-sprite`** — sprite sheets and image sequences: `parseSpriteSheet()` (TexturePacker JSON hash + array with trimmed / rotated frames; Aseprite JSON hash + array with per-frame `duration` and `frameTags` forward / reverse / pingpong / pingpong_reverse), `gridSheet()`, `frameOrder()`, `drawFrame()`, `spritePlayer()` (canvas or element background), `imageSequence('frame_{0001}.webp', …)`, `preloadImages()`, `sequencePlayer()` (cover-fit, scrub with `progress`). All players are runtime timelines (seek, reverse, scroll-scrub). Test fixtures in the real export formats; `test/fixtures/formats/CREDITS.md` lists sample licences.
- **Runtime tween**: numbers inside any CSS string are interpolated when both ends share the same text (`filter: blur(8px) saturate(0%)`, `box-shadow`, `clip-path`, `matrix(…)`), and values that cannot be interpolated (keywords such as `display`) switch at 50 % like CSS — previously they threw.
- **New components (10.3)** in `motionary/components/widgets`: `<usa-route-transition>` and `<usa-text-splitter>` — splits into chars / words / lines and staggers them in (`rise`, `fade`, `blur`, `flip`, `wave`) on view, load or hover, optional `loop` (**Requires: motionary/runtime/text**). The 4.x `<usa-split-text>` keeps its name and API; the runtime-powered element is a new tag.
- Showcase: new gallery cards with copyable code, live demos and live Store thumbnails.

### Accessibility
- `<usa-text-splitter>` keeps the full sentence as the element's accessible name and hides the animated pieces from screen readers; under reduced motion the text is shown at once. `<usa-route-transition>` swaps instantly under reduced motion and keeps native link semantics (modifier-clicks, `target`, downloads and cross-origin links are left alone).

### Fixed
- `<usa-route-transition>` (Web Animations fallback) no longer hangs when the exit animation's `finished` promise never settles (background tabs, DOMs without animation timing): the swap waits at most the exit duration.
- `format-svg`: value interpolation narrows the runtime's new string values correctly (TypeScript build error after the 10.3 tween change; behaviour unchanged).

## [10.2.0] - 2026-10-09

### Added
- **`motionary/runtime/scroll`** — scroll-linked scenes (original implementation, own API): `scrollScene({ trigger, start, end, scrub, pin, markers, actions, toggleClass, once, horizontal, scroller, onEnter, onLeave, onEnterBack, onLeaveBack, onUpdate, onToggle, animation })`. Rules like `"top 80%"`, `"center center+=100"`, end `"+=600"`; scrub direct (`true`) or smoothed (ms) on the shared ticker; pinning with a layout-preserving spacer (fixed in the window, transform inside scroll containers); start / end / viewport markers; per-edge actions (`play pause resume reverse restart reset complete none`); `refreshScenes()`, `killScenes()`, `allScenes()`, `parseEdge()`, `resolveRule()`. CDN `dist/runtime/scroll.iife.js`; fixed gzip budget.
- **`motionary/runtime/format-svg`** — SVG loader: SMIL playback on the runtime timeline (`<animate>` from / to / by / values, `keyTimes`, `calcMode` linear / discrete / spline + `keySplines`; `<set>`; `<animateTransform>` translate / scale / rotate / skewX / skewY; `<animateMotion>` path / `<mpath>`, `rotate="auto"`; `dur`, numeric `begin`, `repeatCount` incl. `indefinite`, `repeatDur`, `fill="freeze"`), `playSmil()` (seek / scrub / reverse / timeScale, `restore()`), `readSmil()`; path geometry without the DOM — `parsePath()` (all commands incl. arcs and S/T reflections), `flattenPath()`, `pathLength()`, `pointAtLength()`, `samplePath()` — and **path morphing** between any two paths (`morphPath()`, also used for `attributeName="d"`). Compatibility table in `docs/runtime/format-svg.md`.
- **`data-motion` in `motionary/core`** — `applyMotionAttributes(motion, root?, { observe })` wires `data-motion="enter: fade-up 600ms stagger 80ms; click: pop"` (triggers `enter`, `load`, `click`, `hover`, `loop`; duration, `delay`, `stagger`, `ease`, `once`) without the DSL package; `parseMotionAttr()`. Core stays far under its 10 KB budget.
- **Per-component Markdown docs** — `docs/components/<tag>.md` for every element (attributes, events, slots, methods, import, CDN, prerequisites, minimal example, variants) + index, generated from the same data as `components.json` / `llms-full.txt` (`npm run docs:components`; `check:peer-docs` fails when they are stale).
- **`AGENTS.md`** (repo root, also in the npm package) and **`docs/ai-prompt-guide.md`** — how AI assistants should pick components, start from the manifest example, and handle prerequisites; review checklist and common misuses.
- **New components (10.2)** in `motionary/components/widgets`: `<usa-scroll-scene>` — scroll-scrubbed scene for `[data-scrub="prop: from -> to"]` children with `scrub`, `pin`, `markers`, `stagger`, `toggle-class`, `preview` (**Requires: motionary/runtime/scroll**); `<usa-motion-inspector>` — live list of running animations (CSS, WAAPI, components) with pause / play all, 0.25× slow motion, per-row scrub and the runtime ticker's fps.
- Showcase: new gallery cards with copyable code (prerequisites first), live demos and live Store thumbnails.

### Accessibility
- `<usa-scroll-scene>` is user-driven (it only moves when the reader scrolls); under reduced motion the scrub is linear and the preview loop does not run. `<usa-motion-inspector>` controls are a labelled `toolbar`, rows have labelled scrub sliders, and its slow-motion switch helps people check motion for vestibular safety.

### Fixed
- Runtime timeline: a timeline holding an infinitely repeating child no longer seeks to `NaN` (`0 × Infinity`) — infinite-duration timelines seek on the raw time.
- `format-svg`: SMIL `<set>` without `dur` is applied and holds its value (duration 0, freeze) instead of being dropped with a `NaN` duration.
- Tests: the 10.1 manifest test no longer pins the exact runtime module list, so releases that add modules keep it green.

## [10.1.0] - 2026-10-09

### Added
- **`motionary/runtime` — Motionary's own zero-dependency animation runtime** (original implementation; no third-party code). Shared ticker (`getTicker()`: one rAF loop, lag smoothing, `timeScale`, `step()` for tests / workers), tween + timeline engine (`tween()`, `timeline()`, `Tween`, `Timeline`: plain objects and elements — CSS lengths, colours, custom properties, transform shorthands `x y rotate scale scaleX scaleY skewX skewY`; positions `<`, `>`, `+=`, `-=`, labels; `repeat`, `yoyo`, `reverse()`, `seek()`, `await`), easing (`EASES`, `cubicBezier()`, `steps()`, `parseEase()`), and the module registry (`use()`, `requireModule()`, `hasModule()`, `RuntimeModuleError` with install / import / CDN instructions). SSR-safe (no `window` at import), works in Web Workers, TypeScript types. CDN: `dist/runtime.iife.js` (`window.MotionaryRuntime`, registers itself) and per-module `dist/runtime/<module>.iife.js`; ESM at `dist/runtime.js` / `dist/runtime/<module>.js`.
- **Format loaders** (each its own tree-shakable module with a fixed gzip budget): `motionary/runtime/format-css` — CSS `@keyframes` (prefixed rules, selector lists, per-frame `animation-timing-function`, transforms as shorthands) and Web Animations API keyframes (array + property-indexed, offsets distributed like the WAAPI) → runtime timeline (`parseKeyframes`, `fromCssRule`, `fromWaapi`, `toWaapi`, `playKeyframes`); `motionary/runtime/format-motion` — Motion / Framer-style `{ initial, animate, transition }` JSON (array keyframes, `times`, ease names / cubic arrays, `repeat` + `repeatType`, per-property transitions, `type: "spring"` simulated into an easing) (`fromMotion`, `playMotion`, `springEase`, `motionEase`). Compatibility tables in `docs/runtime/format-css.md` and `docs/runtime/format-motion.md`.
- **Prerequisites system**: `showcase/catalog/prereqs.js` is the single source for every component prerequisite (runtime modules now; official third-party runtimes for formats we cannot implement, from 10.6). Gallery cards get a **Requires** block (install, import & register order, CDN, minimal example), Store cards a **"Requires: motionary/runtime/…"** badge and a Prerequisites section in the detail; code snippets include the prerequisites; `scripts/gen-runtime-docs.mjs` writes `docs/runtime/<module>.md` and the README / `docs/components.md` prerequisite blocks.
- **`npm run check:peer-docs`** (in CI): every runtime-powered component documents its prerequisites in all five places (gallery card, Store detail, docs page, README, AI manifest); every `runtimeModule()` call is declared on its card; every module has a docs page, a compatibility table and a size budget; generated docs are current.
- **AI-readable components**: `dist/manifest.json` (npm `motionary/manifest.json`, Pages `/components.json`) with JSON Schema (`motionary/manifest.schema.json`, Pages `/components.schema.json`) — every component's tag, attributes, events, slots, methods, import path, define function, CDN URL, minimal example and prerequisites, plus the runtime modules; `llms.txt` (index) and `llms-full.txt` (full reference) at the Pages root. All generated from the source at build time.
- **Plugin ecosystem**: `create-motionary-plugin` scaffold (`npx -p motionary create-motionary-plugin my-plugin`: EffectPlugin, node:test test, README, `scripts/sign.mjs` writing the SHA-256 integrity into `motionary-plugin.json`); `motionary/marketplace` adds `pluginIntegrity()`, `verifyPlugin()` (SRI-style sha256/384/512 via Web Crypto), `satisfies()` (semver ranges) and `checkCompat()` (`engines.motionary`).
- **New components (10.1)** in `motionary/components/widgets`: `<usa-plugin-card>` — plugin detail card with compatibility + signature badges, animated download counter and expandable details (**Requires: motionary/runtime**); `<usa-install-button>` — npm / pnpm / yarn / bun / CDN tabs with copy-to-clipboard.
- Showcase: new gallery cards with copyable code, live demos and live Store thumbnails; the gallery and thumbnails register the runtime modules.

### Changed
- ROADMAP (track B): no third-party peer libraries and no umbrella bundle — each planned component is powered by a `motionary/runtime` module (scroll, text, smooth, gl, vector, physics, drag-snap) plus a format loader per version; official third-party runtimes only where a format cannot reasonably be implemented (Rive `.riv`, optional Lottie full-fidelity, Draco / KTX2), listed with reasons. `<usa-split-text>` and `<usa-carousel>` already exist, so the planned runtime components are `<usa-text-splitter>` and `<usa-snap-carousel>`.

### Accessibility
- `<usa-plugin-card>` counts and expands without animation under reduced motion; its details button exposes `aria-expanded`. `<usa-install-button>` tabs are a labelled `tablist`; the copy confirmation is announced (`aria-live`). A missing runtime module renders a visible `role="alert"` message instead of failing silently.

### Fixed
- The showcase snippet tests now accept the documented `motionary/runtime` and `motionary/runtime/<module>` entry points used by runtime-powered components' code tabs.
- `<usa-install-button>`: switching package-manager tabs now animates the command in (it changed abruptly); skipped under reduced motion.

## [10.0.0] - 2026-10-09

### ⚠️ Breaking
- **`registerEffectPacks()` removed** from `motionary/fx2` (deprecated in 9.9) → `registerAllPlugins()` (same behaviour) or only the plugins you use. `npx usa-codemod-10 --write src` rewrites it. See [docs/upgrading-10.md](./docs/upgrading-10.md).

### Added
- **New architecture — zero-dependency core `motionary/core`** (= `motionary/components/core`), **under 10 KB gzip** (≈ 2 KB; fixed size budget + test): `createMotion({ reducedMotion, rate })` → `use(...plugins)`, `play()`, `bind(el, effect, { trigger })`, `reveal(targets, preset, { stagger, once, threshold })`, `animate()`, `pause()` / `resume()` / `setRate()`, `has()`, `effects()`, `destroy()`; `PRESETS` (10 entrance presets), `preferredBackend()` (`webgpu` → `webgl2` → `canvas`), `VERSION`. See [docs/core.md](./docs/core.md).
- **Every effect as a plugin — `motionary/plugins`** (= `motionary/components/plugins`): every built-in effect pack as an `{ name, effects }` plugin (`retro`, `cinema`, `paper`, `cyber`, `weather`, …, `ALL_PLUGINS`) for `createMotion().use(…)` or `usePlugins(…)`; each import pulls in only its own pack.
- **WebGPU by default**: GPU effects and backgrounds keep `backend: 'auto'` = WebGPU → WebGL2 → Canvas, and plugins built on the core use the same order via `preferredBackend()`.
- Chinese roadmap v10.1 → v11.0 in [docs/ROADMAP.md](./docs/ROADMAP.md), with two new tracks across the minors: **AI-readable components** (components manifest + `llms.txt` in 10.1, per-component Markdown docs + `AGENTS.md` in 10.2, the `motionary-mcp` MCP server in 10.4) and **components that need peer plugins** (GSAP/ScrollTrigger, SplitType, Lenis, Three.js, lottie-web/Rive, Matter.js, Embla — optional peerDependencies, lazy-loaded with a clear error, prerequisites stated on every card / Store detail / docs page / README / manifest, and a "Requires: X" Store badge).
- npm: `motionary` and the `use-scroll-animate` alias are published with the `latest` tag.

### Accessibility
- The core honours reduced motion everywhere (OS setting or `reducedMotion: 'reduce'`): entrance presets fade instead of moving, loop / background / cursor effects are skipped, effects get `ctx.reduced`. `pause()` stops everything an instance started (WCAG 2.2.2).

### Fixed

- Tests: running `usa-codemod-10 --write` over the test suite also rewrote assertions about historical artifacts — the `usa-codemod-7` output and `docs/upgrading-7.md`, which still (correctly) name `registerEffectPacks` — and the new "`registerEffectPacks` is gone" check itself; those assertions are restored.

## [9.9.0] - 2026-10-09

### Added
- **Plugins API (9.9)** in `motionary/fx2` — every effect pack is a plugin: `definePlugin(name, effects, install?)`, `usePlugins(...plugins)` (registers each plugin once, returns its effect names), `effectPlugins()` (all built-in packs as `{ name: '<pack>', effects }`), `registerAllPlugins()`.
- `usa-codemod-10` (`npx usa-codemod-10 --write src`) and [docs/upgrading-10.md](docs/upgrading-10.md) — the 10.0 plan: zero-dependency core under 10 KB, effects only as plugins, WebGPU by default.

### Deprecated (removed in 10.0)
- `registerEffectPacks()` → `registerAllPlugins()` (same behaviour; warns once) — the codemod rewrites it. The showcase, `motionary/components/widgets/auto` and the internals already use the new names.

## [9.8.0] - 2026-10-09

### Added
- **Native 2.0 — `motionary/native`** (= `motionary/components/native`): `toReactNative(rules, { name })` (React Native component: `Animated` with the native driver, `Easing.bezier` from the rule's easing, token springs for presses, stagger via `index`, `AccessibilityInfo.isReduceMotionEnabled()`), `toFlutter(rules, { name })` (Flutter widget: `AnimationController` + `Cubic` curve, press `AnimatedScale`, `MediaQuery.disableAnimations`), `nativeEasing(easing, platform)`, `nativeTokens()` (durations, bezier arrays, springs as JSON), `entranceFrom(effect)`.
- Samples generated with them: `examples/native/react-native/` (`MotionView.tsx` + `App.tsx`) and `examples/native/flutter/lib/motion_view.dart`.
- **New component (9.8)** `<usa-native-preview>` in `motionary/components/widgets` — iOS / Android device frame that replays the entrance with the rule's curve and springs on press, with React Native / Flutter code tabs; `platform`, `rules`, `name`; `replay()`, `code(platform)`; `usa:replay`.
- Showcase: a new gallery card with copyable code, live demo and live Store thumbnail.

### Accessibility
- The generated native code honours the platform's reduce-motion setting (React Native `isReduceMotionEnabled`, Flutter `disableAnimations`). The preview's code tabs are a labelled `tablist`; the code panel is focusable.

### Fixed

- `toReactNative()` imported `Pressable` even when the motion string had no press / hover rule (unused import in the generated component); it is now imported only when the press wrapper is emitted.
- `prefersReducedMotion()` threw `Cannot read properties of undefined (reading 'matches')` when `matchMedia()` returned nothing (stubbed / partial environments), e.g. from a `<usa-splash>` timer firing after a test's teardown; it now treats a missing result as "no preference".

## [9.7.0] - 2026-10-09

### Added
- **Design tool integration — `motionary/design`** (= `motionary/components/design`):
  - `figmaToMotion(reactions)` — Figma prototype reactions (ON_CLICK / ON_HOVER / ON_PRESS / AFTER_TIMEOUT; DISSOLVE / SMART_ANIMATE / MOVE_IN / SLIDE_IN / PUSH; easing presets or custom bezier; duration) → a `data-motion` DSL string.
  - `framerComponent(desc, { name })` — a Framer code component (TSX with `addPropertyControls` for every attribute) from the 8.9 component JSON.
  - `motionToCss(rules, selector)` — `@keyframes` + rules (with stagger delays and a reduced-motion guard) for the entrance rules of a motion string.
  - `easingPoints(easing)` — cubic-bezier control points of a CSS easing.
- **Figma plugin scaffold** — `figma-plugin/` (manifest, code, UI, README; shipped in the npm package): select layers with prototype interactions → copy their `data-motion` strings.
- **New component (9.7)** `<usa-motion-spec>` in `motionary/components/widgets` — motion spec sheet for hand-off: per-rule trigger, timing bar on a shared axis, easing curve, Play playhead, Copy CSS; `parsed`, `css`, `play()`; `usa:copy`.
- Showcase: a new gallery card with copyable code, live demo and live Store thumbnail.

### Accessibility
- The spec sheet is a real `table` with row / column headers and a label; curves and bars are decorative next to their text values.

## [9.6.0] - 2026-10-09

### Added
- **Performance 3.0 — `motionary/fx/perf`** (= `motionary/components/fx-perf`, `registerPerf3Pack()`, also in `registerEffectPacks()` and the marketplace): `offscreenRender(canvas, program, { worker, paused })` (canvas animation in a Web Worker via OffscreenCanvas, main-thread fallback on the shared frame loop; `{ backend, stop, resize }`), `runInWorker(fn, ...args)` (one-off pure computation in a worker, inline fallback), `fpsMeter()`. Effects `idle-reveal` (enter — waits for `requestIdleCallback`) and `gpu-lift` (hover — compositor-only).
- **2 new components (9.6)** in `motionary/components/widgets`:
  - `<usa-perf-monitor>` — live overlay: FPS + sparkline, active animations, frame-loop callbacks, long tasks, clock state; `corner` (or `inline`), `collapsed`, `warn`; `stats`; `usa:jank` { fps }.
  - `<usa-worker-canvas>` — canvas animation rendered off the main thread (`scene` particles · orbits · starfield, or your `program`); `data-usa-backend` worker / main; `backend`; `usa:backend`; `WORKER_SCENES`.
- Showcase: 3 new gallery cards with copyable code, live demos and live Store thumbnails.

### Accessibility
- The perf monitor is a labelled `status` region with a real expand / collapse button (`aria-expanded`). The worker canvas is an `img` with `label`. Reduced motion: the worker canvas paints one still frame, `idle-reveal` shows at once, `gpu-lift` does nothing.

## [9.5.0] - 2026-10-09

### Added
- **Accessible motion 2.0 — `motionary/fx/safe`** (= `motionary/components/fx-safe`, `registerSafePack()`, also in `registerEffectPacks()` and the marketplace): `vestibularSafe(keyframes)` (strip movement, keep opacity / colour), `flashCount()` / `isFlashSafe(keyframes, duration, iterations)` (WCAG 2.3.1 three-flashes check), `applyMotionPreferences(prefs)` / `loadMotionPreferences()` (sensitivity level, shared clock speed, `data-usa-pause-autoplay` / `data-usa-no-parallax` on `<html>`, persisted). Effects that never move: `safe-fade` (enter), `focus-glow` (attention), `color-pulse` (attention), `underline-sweep` (hover) — they run under reduced motion too.
- **2 new components (9.5)** in `motionary/components/widgets`:
  - `<usa-motion-prefs>` — motion preference panel: level (Full · Gentle · Minimal · None), speed 0.25–2×, pause autoplaying video, no parallax, live sample, Reset; applies instantly and persists; `prefs`, `reset()`; `usa:change` { prefs }.
  - `<usa-pause-all>` — one button that pauses / resumes all motion (shared clock, CSS / Web animations, autoplaying media; WCAG 2.2.2), `aria-pressed`, synced with `motionClock`; `scope` limits it to a subtree; `paused`, `toggle()`; `usa:pause-all` { paused }.
- Showcase: 3 new gallery cards with copyable code, live demos and live Store thumbnails.

### Accessibility
- The preference panel is a labelled `form` with a `fieldset` / `legend` of radio buttons, a labelled range with an `<output>`, and checkboxes; its sample is `aria-hidden`. The pause button is a real `button` with `aria-pressed` and a text label.

### Fixed

- Build: Rollup ran out of heap at the 4 GB cap (`npm run build` aborted with "JavaScript heap out of memory") once the 9.5 entries were added; the build script's `--max-old-space-size` is raised to 6144.

## [9.4.0] - 2026-10-09

### Added
- **Video motion — `motionary/fx/video`** (= `motionary/components/fx-video`, `registerVideoPack()`, also in `registerEffectPacks()` and the marketplace): `scrubVideo(video, trigger?)` (scroll-driven video, eased `currentTime`), `frameSequence(canvas, { count, src | draw }, trigger?)` (Apple-style image sequences scrubbed by scroll, preloaded), `scrollProgress(el)`. Effects `film-burn` (enter) and `jump-cut` (attention).
- **2 new components (9.4)** in `motionary/components/widgets`:
  - `<usa-video-card>` — hover / focus plays a muted preview with a progress line, play badge and duration chip (`duration` or read from the video); poster Ken Burns drift when there is no playable video; click / Enter → `usa:open` { src }; `previewing`.
  - `<usa-hero-video>` — full-bleed hero: poster (`poster`, `<img>` or gradient) cross-fades to the background video when it can play, scrim, always-present pause / play button, `scrub` for a scroll-driven video, poster drift when no video; `paused`, `toggle()`; `usa:play` / `usa:pause`.
- Showcase: 3 new gallery cards with copyable code, live demos and live Store thumbnails.

### Accessibility
- The hero always offers a labelled pause / play button for moving video (WCAG 2.2.2) and is a labelled `region`; background videos are muted and `aria-hidden`. The video card is a focusable button labelled "Play <title>". Reduced motion: no autoplay or preview (poster only), scrubbing shows the first frame, `film-burn` fades, `jump-cut` does nothing.

## [9.3.0] - 2026-10-09

### Added
- **2 new components (9.3)** in `motionary/components/widgets`:
  - `<usa-gen-art>` — seeded generative artwork on a canvas: `art` = `flow` (flow field) · `circles` (circle packing) · `truchet` (quarter-arc tiles) · `waves` (layered ridges), `seed`, `palette`, `label`; draws itself in on screen; click / Enter re-seeds; `generate(seed?)`, `toDataURL()`, `seed`; `usa:generate` { seed }.
  - `<usa-bg-generator>` — background generator: palette + style (`mesh`, `grain`, `stripes`, `dots`) + shuffle, live preview with a cross-fade, copy the CSS; `css`, `shuffle()`, `copy()`; `usa:change` { css, seed }; `backgroundCss()`.
- **Generative art 2.0 pack — `motionary/fx/genart`** (= `motionary/components/fx-genart`, `registerGenArtPack()`, also in `registerEffectPacks()` and the marketplace): `halftone-in` (enter), `mesh-drift` (loop), `kaleido` (loop), `grain-flicker` (loop). `PALETTES`, `seededRandom()`, `meshGradient()`.
- Showcase: 4 new gallery cards with copyable code, live demos and live Store thumbnails.

### Accessibility
- `<usa-gen-art>` is a focusable `img` whose label names the art style and seed (updated on re-seed). `<usa-bg-generator>` is a labelled `group` of real `<select>`s and buttons; the preview is `aria-hidden` and the CSS is shown as text. Reduced motion: artwork is drawn at once, no cross-fade, `halftone-in` fades, the loops are skipped.

## [9.2.0] - 2026-10-09

### Added
- **Lottie / Rive import — `motionary/fx/lottie`** (= `motionary/components/fx-lottie`, `registerLottiePack()`, also in `registerEffectPacks()` and the marketplace): `lottieToKeyframes(json)` (layer position / anchor / rotation / scale / opacity → WAAPI keyframes + duration), `lottieToSvg(json)` (ellipse / rect / path shapes with fill / stroke, nested groups), `riveInputs(instance, stateMachine, el, { hover, press, click, enter })` (drive a Rive state machine's boolean / trigger inputs). Effects `lottie-play` (attention) and `icon-pop` (click).
- **2 new components (9.2)** in `motionary/components/widgets`:
  - `<usa-lottie>` — Lottie player without lottie-web: `src` or `json`, `autoplay` (on screen), `loop`, `speed`, `label`; `play()`, `pause()`, `stop()`, `parsed`; `usa:load` { duration, layers }, `usa:complete`, `usa:error`.
  - `<usa-lottie-icon>` — animated icon set shipped as tiny Lottie files (`heart`, `bell`, `check`, `spinner`, `star`, `bolt`; JSON exported as `LOTTIE_ICONS`); `trigger` click · hover · enter · loop, `size`, `color`, `label`; `play()`.
- Showcase: 3 new gallery cards with copyable code, live demos and live Store thumbnails.

### Accessibility
- `<usa-lottie>` is an `img` with `label`; icons are decorative (`aria-hidden`) unless they get a `label` (then `img`). Reduced motion: the first frame is shown, nothing autoplays, `icon-pop` / `lottie-play` do nothing.

## [9.1.0] - 2026-10-09

### Added
- **2 new components (9.1)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-chapter-nav>` — chapter navigation for long-form stories: one entry per `[data-chapter]` section in `for` (title from `data-chapter` or its first heading), per-chapter reading-progress bars, `aria-current="step"` on the current chapter, click to glide there; `orientation`, `label`; `current`, `goTo(i)`; `usa:chapter` { index, title }.
  - `<usa-scene>` — scroll-scrubbed cinematic shot: its media (`img` / `video` / `[data-shot]`) follows a `camera` move (`dolly-in` · `dolly-out` · `pan-left` · `pan-right` · `tilt-up` · `tilt-down` · `zoom-in` · `zoom-out` · `orbit`, `strength`) as the scene crosses the viewport; `[data-caption][data-at]` captions fade in on cue; `autoplay` plays the move on its own (back and forth) instead of following the scroll; `progress`, `setProgress(p)`; `usa:shot`.
- **Cinematic pack — `motionary/fx/cinema`** (= `motionary/components/fx-cinema`, `registerCinemaPack()`, also in `registerEffectPacks()`): `dolly-in` (enter), `pan-reveal` (enter), `letterbox` (enter), `rack-focus` (attention). `cameraFrame(move, p, strength)`, `CAMERA_MOVES`. Listed in the `motionary/marketplace` catalogue.
- Showcase: 4 new gallery cards with copyable code, live demos and live Store thumbnails.

### Accessibility
- Chapter nav is a labelled `navigation` with an ordered list of real buttons; the current one has `aria-current="step"`; bars are `aria-hidden`. Scene captions are real text in reading order. Reduced motion: the scene is a still frame with captions shown, chapter jumps are instant, entrances fade, `rack-focus` does nothing.

## [9.0.0] - 2026-10-09

### ⚠ Breaking
- Removed the 8.9 deprecations: `applyTheme()`, `THEMES`, `THEME_NAMES`, `<usa-theme>` / `defineTheme()` (`motionary/components/effects`). Use `applyMotionTheme()`, `MOTION_THEMES`, `MOTION_THEME_NAMES`, `<usa-motion-theme>` / `defineMotionTheme()` — same behaviour. `npx usa-codemod-9 --write src` rewrites identifiers and tags; see [docs/upgrading-9.md](docs/upgrading-9.md).

### Added
- **Declarative motion DSL — `motionary/dsl`** (= `motionary/components/dsl`): one readable string per element — `data-motion="enter: fade-up 600ms ease-out stagger 80ms; hover: pop; click: confetti count=40"`. Triggers `enter` · `click` · `hover` · `load` · `loop` · `manual`; modifiers: duration (`600ms` / `0.6s`), `delay`, `stagger` (children in turn — `delay` / `stagger` are passed as the effect's `delay` option, honoured by the entrance presets and every effect that takes one), easing (`ease-out`, `spring`, `smooth`, `cubic-bezier(…)`, `steps(…)`), `once`, `key=value` effect options. `applyMotion(root, { observe })`, `bindMotion(el, rules)`, `parseMotion()` (rules + readable errors), `serializeMotion()`, `motion` tagged template, `createComponent(json)` (builds live markup from the 8.9 `describeComponent()` JSON).
- **Plugin marketplace GA — `motionary/marketplace`** (`motionary/components/marketplace` now re-exports it and keeps the 6.9 manifest API): `MARKETPLACE` (first-party catalogue of the 8.x effect packs), `searchPlugins(query)`, `installPlugin(listing | url, { load })` (first-party registrar or validated third-party pack), `installedPlugins()`, `fetchMarketplace(url)` (`motionary/marketplace` v1 index).
- **2 new components (9.0)** in `motionary/components/widgets`: `<usa-motion rules="…">` (the DSL as an element; `parsed`, `errors`, `usa:motion-error`) and `<usa-plugin-store>` (search + one-click install with staggered result cards; `plugins`, `loader`, `search()`, `install()`; `usa:install` / `usa:install-error`).
- Chinese roadmap 9.1 → 10.0 (`docs/ROADMAP.md`). `motionary` and `use-scroll-animate` are published with the npm `latest` tag.

### Accessibility
- `<usa-plugin-store>` is a labelled `search` region with a labelled search field, a live result count and real buttons whose text reports the install state. `<usa-motion>` adds no semantics; effects bound by the DSL honour reduced motion like every other effect.

### Fixed
- `<usa-plugin-store>` called `CSS.escape` without checking that the `CSS` global exists (throws in jsdom / some SSR shims) — now guarded with a fallback.
- the 9.0 removal check treated the internal style-sheet id and the theme switcher's `localStorage` key `'usa-theme'` as leftovers of `<usa-theme>`; they are kept (saved theme choices survive the upgrade).
- the gallery / Store motion-theme cards still named the removed `defineTheme` (they would not have defined their element) → `defineMotionTheme`.

## [8.9.0] - 2026-10-09

### Added
- **Low-code component export (8.9)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `exportComponent(el, 'html' | 'react' | 'vue' | 'json')` — copy-paste code for any live, configured element (runtime attributes / generated parts stripped; HTML gets a CDN module import, React a `useEffect(defineWidgets)` component, Vue an SFC); `describeComponent(el)` — the portable JSON (`motionary/component@1`) the 9.0 declarative DSL reads.
  - `<usa-code-export>` — shows that code in HTML / React / Vue / JSON tabs (`formats`) for its child or `for` target, follows attribute changes, one-click copy (`copy()`, `usa:copy` { format, ok }); `format`, `code`.
  - `<usa-prop-panel>` — property editor bound to a live component's attributes (`for` selector or `previous`): `props="value:number:0:100, icon:select:star|heart, readonly:boolean, color:color, label:text"` (falls back to its `observedAttributes`); `reset()` (also a Reset button); `usa:prop` { name, value }; `parseProps()`.
- `usa-codemod-9` (`npx usa-codemod-9 --write src`) and [docs/upgrading-9.md](docs/upgrading-9.md).
- `applyMotionTheme()`, `MOTION_THEMES`, `MOTION_THEME_NAMES`, `<usa-motion-theme>` / `defineMotionTheme()` — the 9.0 names of the 5.8 motion-theme API (`motionary/components/effects`).

### Deprecated (removed in 9.0)
- `applyTheme()`, `THEMES`, `THEME_NAMES`, `<usa-theme>` / `defineTheme()` — renamed with a `Motion` prefix so they can't be confused with the 8.6 surface themes (`applySurfaceTheme`, `SURFACE_THEMES`). `applyTheme()` and `<usa-theme>` warn once in the console; the codemod rewrites identifiers and tags.

### Accessibility
- Code export: a `tablist` with arrow keys and a focusable `tabpanel`; the copy button reports "Copied ✓" in text. Property panel: a labelled `form` with a `<label>` for every field, `<output>` readouts and `role="switch"` checkboxes.

### Fixed
- the low-code export test checked the whole `<usa-hud-panel>` description for `usa-hud` (always present in the tag name); it now checks that the generated HUD parts are stripped from the children.

## [8.8.0] - 2026-10-09

### Added
- **2 new components (8.8)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-panorama>` — 360° panorama viewer: drag / swipe to look around with inertia, slow `autorotate` (°/s, `0` off, pauses on hover / focus), ← / → keys, compass, built-in procedural landscape when no `src`; "View in XR" badge when WebXR immersive sessions are offered (`usa:xr` { mode }, `usa:xr-request`); `yaw`, `lookAt(deg)`; `usa:look` { yaw }.
  - `<usa-spatial-card>` — spatial-computing window: frosted glass floating in depth, gaze highlight following the pointer, `[data-depth]` layers, `[slot=ornament]` bar below the window; eases forward on hover / focus, sinks on press; `active`; `usa:focus-depth` { active }.
- **XR / spatial pack — `motionary/fx/spatial`** (= `motionary/components/fx-spatial`, `registerSpatialPack()`, also in `registerEffectPacks()`): `portal-open` (enter), `orbit-in` (enter), `spatial-float` (loop), `depth-pop` (attention). `yawToOffset()`, `xrSupport()` (WebXR session detection).
- Showcase: 4 new gallery cards with copyable code, live demos and live Store thumbnails.

### Accessibility
- The panorama is a focusable `img` (roledescription "panorama") with your `label`; ← / → look around; auto-rotate pauses while hovered or focused. The spatial card keeps its content in reading order, the gaze layer is `aria-hidden`. Reduced motion: no auto-rotate, inertia or depth transitions; `portal-open` / `orbit-in` just show, `spatial-float` is skipped, `depth-pop` does nothing.

## [8.7.0] - 2026-10-09

### Added
- **2 new components (8.7)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-gyro-card>` — 3D card that tilts with the phone's gyroscope (`deviceorientation`, iOS permission asked on first tap) and with the pointer on desktop; moving glare, `[data-depth]` layers float at different depths; `max`, `glare`; `tilt(rx, ry)`, `wobble()`, `source`; `usa:tilt` { rx, ry, source }.
  - `<usa-gesture-sticker>` — multi-touch sticker: one finger drags, two fingers pinch-scale and twist-rotate simultaneously, lifted shadow while held, springy settle; wheel / Shift + wheel; arrows, + / −, [ / ], 0; `min`, `max`; `x`, `y`, `scale`, `angle`, `transformTo()`, `reset()`; `usa:transform`.
- **Gestures 3.0 pack — `motionary/fx/gesture`** (= `motionary/components/fx-gesture`, `registerGesture3Pack()`, also in `registerEffectPacks()`): `swipe-hint` (attention), `pinch-hint` (attention), `tilt-wobble` (attention), `depth-in` (enter). `pinchScale()`, `pinchAngle()`, `orientationToTilt()`.
- Showcase: 4 new gallery cards with copyable code, live demos and live Store thumbnails.

### Accessibility
- The sticker is a focusable `group` (roledescription "sticker") whose label explains the gestures; every gesture has a keyboard equivalent. The gyro card keeps your content readable and the glare is `aria-hidden`. Reduced motion: the gyro card stays flat, the sticker moves without spring, the hints and wobble do nothing, `depth-in` just shows.

### Fixed
- the gallery id `fx-depth` is taken by the 6.5 depth card → the 8.7 card is `fx-depth-in`.
- `orientationToTilt()` returned `-0` for a device at rest (beta = rest angle) — the tilt is now normalised to `0` (no `-0` in `usa:tilt` details / CSS vars).
- the gyro card only moved with a real gyroscope or a mouse over it, so its gallery card and Store thumbnail sat still — added `wobble()` (a short tilt sweep, skipped under reduced motion) and a "Wobble" button in the gallery / Store demo.

## [8.6.0] - 2026-10-09

### Added
- **Theme system (8.6)** — five surface themes (`light`, `dark`, `neon`, `glass`, `neu` / neumorphism) driven by a `data-usa-surface` attribute; `SURFACE_THEMES`, `applySurfaceTheme(name, target?)`.
- **2 new components (8.6)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-theme-switcher>` — segmented theme switcher: sets `data-usa-surface` on `target` (default `<html>`), sliding pill, circular View-Transition wipe from the click point (page-level), `themes`, `value`, `persist` (localStorage key); `usa:change` { theme }.
  - `<usa-theme-surface>` — themeable card that follows the nearest `data-usa-surface` (or its own `theme`): neon glow edge that pulses, frosted glass with a sheen, soft neumorphic relief that presses; cross-fades on theme change; `theme`; `usa:theme` { theme }.
- **Surface theme pack — `motionary/fx/surface`** (= `motionary/components/fx-surface`, `registerSurfacePack()`, also in `registerEffectPacks()`): `neon-ignite` (enter), `neon-pulse` (loop), `glass-frost` (enter), `neu-press` (attention). Names chosen not to override the existing 3.x `neon-flicker` theme effect.
- Showcase: 4 new gallery cards with copyable code, live demos and live Store thumbnails.

### Accessibility
- Theme switcher is a labelled `radiogroup` of `radio`s with roving tabindex and arrow keys; the swatches are `aria-hidden`. Theme surfaces keep your content and text contrast in every theme. Reduced motion: the switch is instant (no wipe, no pill slide), the neon / sheen loops stop, `neon-ignite` / `glass-frost` just show, `neon-pulse` is skipped, `neu-press` does nothing.

### Fixed
- the 5.8 theme packs (applyTheme / <usa-theme>) already own the `data-usa-theme` attribute, so the 8.6 surface themes use `data-usa-surface` instead (no clash with neon/paper/glass/retro/brutalist motion themes); effect names neon-ignite (not the 5.8 neon-flicker) and 8.5 paper-unfold (not 5.8 paper-fold) avoid overriding existing effects.

## [8.5.0] - 2026-10-09

### Added
- **2 new components (8.5)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-sticky-wall>` — wall of sticky notes: each child becomes a pinned paper note (`data-color` yellow · pink · blue · green, or cycling) with a slight tilt (`seed`); notes drop onto the wall one by one on first view; click / Enter lifts a note to the front (`pick(index)`, `usa:pick` { index }); `notes`, `label`.
  - `<usa-sketch-chart>` — hand-drawn chart: wobbly pencil axes, hatched bars (`type="bar"`) or a sketchy line with dots (`type="line"`), sketched in stroke by stroke on first view; `values`, `labels`, `color`, `label`; `values` / `setValues()`; `usa:drawn`.
- **Paper & hand-drawn pack — `motionary/fx/paper`** (= `motionary/components/fx-paper`, `registerPaperPack()`, also in `registerEffectPacks()`): `paper-unfold` (enter), `pencil-sketch` (enter), `watercolor` (enter), `crumple` (attention). `roughLine()`, `paperRandom()`.
- Showcase: 4 new gallery cards with copyable code, live demos and live Store thumbnails.

### Accessibility
- Sticky wall is a `list` of focusable `listitem`s (Enter / Space picks a note). Sketch chart is an `img` whose label lists every label and value; the drawing is `aria-hidden`. Reduced motion: notes and charts are shown at once, `paper-unfold` / `watercolor` fade in, `pencil-sketch` shows the drawing, `crumple` does nothing.

### Fixed
- the 5.8 theme pack already registers a `paper-fold` effect, so the 8.5 unfold effect is named `paper-unfold` (registering it as `paper-fold` would have overridden the 5.8 theme effect).
- the sketch chart only sketched itself once, on first view — it now re-sketches on click / `redraw()` (gallery and Store demos replay it).
- the sticky-wall and sketch-chart gallery / Store demos only animated once on first view — demos now have "Pick a note" / "New data" buttons (wired to `pick()` / `setValues()` + `redraw()`).

## [8.4.0] - 2026-10-09

### Added
- **2 new components (8.4)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-hud-panel>` — sci-fi HUD panel: angled corners, a glowing frame that draws itself in on first view, header with blinking status light (`title`, `status`, `color`), `<p data-value="72">` rows become animated bar readouts; `boot()` replays the intro, `usa:boot`.
  - `<usa-radar>` — radar scope: a conic beam sweeps round (`speed` s per turn, `rings`) and targets (`targets="Name:bearing,distance; …"`) light up as the beam passes; `targets` / `setTargets()`, `usa:ping` { name }; `parseTargets()`.
- **Cyber pack — `motionary/fx/cyber`** (= `motionary/components/fx-cyber`, `registerCyberPack()`, also in `registerEffectPacks()`): `hud-frame` (enter), `scanline-sweep` (attention), `hologram` (loop), `data-decode` (enter). `decodeFrame()`.
- Showcase: 4 new gallery cards with copyable code, live demos and live Store thumbnails.

### Accessibility
- HUD panel is a labelled `region` (its `title`); the frame and bars are `aria-hidden`, the percentage is real text. Radar is an `img` whose label lists every target with its bearing; the sweep only runs on screen. `data-decode` keeps the real text as `aria-label` while it scrambles. Reduced motion: the panel shows at once, the radar is a still scope with all targets lit, `hud-frame` / `data-decode` just show, `scanline-sweep` does nothing, `hologram` is skipped.

### Fixed
- the 8.4 hologram gallery card id `fx-holo` collided with the 5.x "Holographic card" card (catalog ids must be unique — caught by the showcase catalog test) → renamed `fx-hologram`; a duplicate-id check now runs at staging.


## [8.3.0] - 2026-10-09

### Added
- **2 new components (8.3)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-organic-card>` — card with a soft, living blob outline: breathes slowly while on screen, morphs on hover (`morph(seed)`), `tint` leaf · ocean · petal · sand, `seed` for the starting shape.
  - `<usa-liquid-nav>` — navigation bar with a liquid-drop indicator that stretches towards the next item and settles with a wobble (gooey SVG filter); children are links / buttons, `aria-current="page"`, `value`, arrow keys, `label`; `usa:change` { index, item }.
- **Organic pack — `motionary/fx/organic`** (= `motionary/components/fx-organic`, `registerOrganicPack()`, also in `registerEffectPacks()`): `vine-grow` (enter), `bloom` (enter), `water-drop` (attention), `breathe` (loop). `blobRadius()`.
- Showcase: 4 new gallery cards with copyable code, live demos and live Store thumbnails; Animation Store 343 → 347 items.

### Accessibility
- Liquid nav is a labelled `navigation` that keeps `aria-current="page"` on the active item and moves focus with ← / →; the drop is `aria-hidden`. Organic card keeps your content and shows a focus ring when something inside is focused. Reduced motion: static blob, the drop jumps, `vine-grow` shows the vine, `bloom` fades in, `water-drop` does nothing, `breathe` is skipped.

## [8.2.0] - 2026-10-08

### Added
- **2 new components (8.2)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-terminal>` — retro terminal window: child `<p data-cmd>` lines are typed after the `prompt` (default `$`) with a blinking block cursor, other children print as output, line by line, when it scrolls into view; `title`, `theme` (dark · green · amber phosphor glow), `speed`, `loop`; `replay()`, `skip()`; `usa:done`.
  - `<usa-retro-button variant="pixel | crt | y2k | win95">` — retro buttons with era-true press motion (stepped 8-bit press, phosphor flicker, chrome bounce, bevel sink); the content becomes a real `<button>` (`type`, `disabled`, `name`, `value`); `RETRO_VARIANTS`.
- **Retro pack — `motionary/fx/retro`** (= `motionary/components/fx-retro`, `registerRetroPack()`, also in `registerEffectPacks()`): `pixelate-in` (enter), `crt-power` (enter), `vhs-glitch` (attention), `y2k-shine` (attention). `pixelSteps()`. (The 5.8 theme effects `retro` / `retro-scanlines` are unchanged.)
- Showcase: 4 new gallery cards with copyable code, live demos and live Store thumbnails; Animation Store 339 → 343 items.

### Accessibility
- Terminal output is a labelled `role="log"`; the prompt and cursor are `aria-hidden`. Retro buttons are real `<button>`s with visible focus styles per variant. Reduced motion: the terminal shows everything at once (no blink), buttons only change colour, `pixelate-in` / `crt-power` fade in, `vhs-glitch` does nothing, `y2k-shine` is a short brightness flash.

## [8.1.0] - 2026-10-08

### Added
- **2 new components (8.1)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-red-envelope>` — Lunar New Year red envelope (红包): tap / Enter / Space → the flap swings open, the card slides out with `amount` counting up (`currency`, default ¥) and gold coins pop out; `message` (恭喜发财), `from`, `opened`; `open()`, `close()`, `opened`; `usa:open` { amount }.
  - `<usa-festival-banner theme="lunar | xmas | halloween | fireworks">` — announcement banner with an ambient festive scene behind its text (lanterns + sparkles, lights + snow, bats + moon, rockets), animating only while on screen; `dismissible` → close button (`usa:dismiss`), `label`; `FESTIVAL_THEMES`.
- **Festival packs — `motionary/fx/festival`** (= `motionary/components/fx-festival`, `registerFestivalPack()`, also in `registerEffectPacks()`): `firework-burst` (attention), `lantern-rise` (enter), `xmas-snow` (loop), `spooky-float` (attention). `sparkVectors()`.
- Showcase: 4 new gallery cards with copyable code, live demos and live Store thumbnails; Animation Store 335 → 339 items.

### Fixed
- Store live thumbnails (`showcase/thumb.js`): the CDN fallback still pointed at `motionary@7` after 8.0 → `motionary@8`.

### Accessibility
- Red envelope is a real `<button aria-expanded>` with a descriptive label; the amount is announced through a polite live region. Banner: labelled `region`, decorations `aria-hidden`, real dismiss button. Reduced motion: envelope opens without swing / slide / count / coins, the banner scene is static, `firework-burst` / `spooky-float` do nothing, `xmas-snow` is skipped, `lantern-rise` fades in.

## [8.0.0] - 2026-10-08

### ⚠️ Breaking
- **`<usa-rating>` / `defineRating()` removed** (deprecated in 7.9) → `<usa-star-rating>` / `defineStarRating()` from `motionary/components/widgets` (same `value`, `max`, `readonly`, `label`, `name`; `icon="heart"`; `--usa-star-on`). `npx usa-codemod-8 --write src` rewrites tags, icons and the CSS variable. See [docs/upgrading-8.md](./docs/upgrading-8.md).
- Frame loops on the shared scheduler receive a `dt` scaled by the motion clock rate (identical at the default rate 1) and are not called while the clock is paused.

### Added
- **Unified timeline engine — `motionary/engine`** (= `motionary/components/engine`): one clock drives every component, effect and frame loop. `motionClock` (`rate` 0.05–8, `pause()`, `resume()`, `toggle()`, `paused`, `time`, `onChange()`); low-level `getClock()`, `setClock({ rate, paused })`, `onClockChange()`, `trackAnimation()` (also in `motionary/components`' base). Every animation started through the library (`animateWithMotion`, so all `<usa-*>` elements and registered effects) is on the clock.
- **`createTimeline()`** — sequence animations on the clock: `add(target | targets, keyframes, duration | options (+ stagger), position)` with positions `1200`, `'+=200'`, `'-=100'`, `'<'`, `'<+=80'`, `'>'`; `play()`, `pause()`, `seek(ms)`, `restart()`, `cancel()`, `progress` (get / set), `duration`, `playing`, `finished`; `resolvePosition()`.
- **SSR hydration animations** — `ssrHead(nonce?)` (`<style>` + one-line `<script>` for the server-rendered head), `HYDRATION_CSS`, `hydrateMotion(root, { stagger, duration, preset, easing })` animates `[data-usa-hydrate="fade | fade-up | fade-down | scale | blur | slide-left"]` (per-element `data-usa-delay`) and emits `usa:hydrated`; `HYDRATE_PRESETS`. No-JS: content visible; JS that never runs: 3 s CSS fallback.
- **2 new components (8.0)** in `motionary/components/widgets`: `<usa-clock-control>` (pause / speed bar for the motion clock, `speeds`, `usa:change`) and `<usa-hydrate effect stagger duration>` (SSR hydration wrapper for its children, `replay()`, `timeline`, `usa:hydrated`).
- Chinese roadmap v8.1 → v9.0 in [docs/ROADMAP.md](./docs/ROADMAP.md).
- Showcase: 2 new gallery cards with copyable code, live demos and live Store thumbnails; the legacy Rating gallery card is gone (Animation Store 333 → 335 items).
- npm: `motionary` and the `use-scroll-animate` alias are published with the `latest` tag.

### Accessibility
- Clock control: labelled group, play / pause toggle with `aria-pressed` and a changing label, speeds as a `radiogroup` of `radio` buttons — a page-wide "pause animations" control (WCAG 2.2.2). Hydration never hides content without JS or under reduced motion, and the CSS fallback reveals it after 3 s. Reduced motion: timelines jump to their end, hydration shows at once.

## [7.9.0] - 2026-10-08

### Added
- **2 new components (7.9)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-command-palette>` — ⌘K command palette on the native `<dialog>` (top layer, Esc, focus returns): scales in, fuzzy filtering with highlighted letters, results stagger in, a highlight glides between rows (↑ / ↓ / Enter, hover, click), groups. Commands from child `<option value data-group data-keys>` or `setCommands([{ id, label, group, keys }])`; `hotkey` (default `mod+k`, `none`), `inline` (rendered open in the page, no dialog), `placeholder`, `label`; `show()`, `close()`, `toggle()`, `opened`; `usa:run` { id, label }, `usa:open`, `usa:close`. Helpers `fuzzyMatch()`, `keyLabels()`, `matchesKeys()`.
  - `<usa-shortcut keys="mod+k">` — keyboard-shortcut hint as keycaps (⌘ / ⇧ / ⌥ on Apple platforms, Ctrl / Shift / Alt elsewhere) with an optional `label`; pressing the combination anywhere presses the caps one after another and fires `usa:trigger` (`for="id"` clicks that element, `listen="false"` only displays); `press()`.
- **`npx usa-codemod-8`** (new bin) and **[docs/upgrading-8.md](./docs/upgrading-8.md)**.
- `<usa-star-rating>` is now form-associated (`name` submits the value) and also fires a native `change`; `icon` accepts the old `<usa-rating>` characters (★ ♥).
- Showcase: 2 new gallery cards with copyable code, live demos and live Store thumbnails; Animation Store 331 → 333 items.

### Deprecated (removed in 8.0 — warns once in the console)
- `<usa-rating>` / `defineRating()` → `<usa-star-rating>` / `defineStarRating()` (same `value`, `max`, `readonly`, `label`, `name`; `icon="♥"` → `icon="heart"`; `--usa-rating-on` → `--usa-star-on`). `npx usa-codemod-8 --write src` rewrites tags, icons and the CSS variable (manual report for `defineRating`, `createElement` and CSS selectors).

### Accessibility
- Palette: `combobox` input with `aria-activedescendant` over a `listbox` of `option`s (`aria-selected`), group headings are presentational, "No results" is shown as text. Shortcut: keycaps are one `role="img"` with a spoken label ("Command K" / "Control K"). Reduced motion: no scale, stagger, glide or key press.

## [7.8.0] - 2026-10-08

### Added
- **3 new components (7.8)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-chat-composer>` — AI chat input: the textarea grows with its text (up to `rows`, default 6), Enter sends / Shift+Enter new line, the send button pops when there is text and morphs into Stop while `busy`, when a conic "thinking" glow runs round the composer. `usa:send` { text } (cancelable), `usa:stop`; `placeholder`, `label`, `value`, `busy`, `send()`, `clear()`.
  - `<usa-suggestion-chips>` — follow-up prompt chips from `items="a|b|c"` (or child elements): slide in one after another, picking pulses the chip and emits `usa:pick` { text, index }; `dismiss` fades the others; `setItems()` / `items`; arrow keys. `parseChips()`.
  - `<usa-voice-button>` — push-to-talk mic: toggles `listening` (`usa:start` / `usa:stop`), a halo breathes and `bars` (3–9) wave; set `level` (0–1) from an analyser / speech API and both follow it. `toggle()`; `waveBars()`.
- **AI UI motion — `motionary/fx/ai`** (= `motionary/components/fx-ai`, `registerAiPack()`, also in `registerEffectPacks()`): `stream-text` (enter), `thinking-glow` (loop), `voice-wave` (attention), `gen-skeleton` (enter). `splitWords()`.
- Showcase: 5 new gallery cards with copyable code, live demos and live Store thumbnails; Animation Store 326 → 331 items.

### Accessibility
- Composer: labelled textarea, the button's `aria-label` switches Send ↔ Stop generating. Chips: labelled list of real buttons, arrow-key navigation, dismissed chips are disabled. Voice button: a real `<button aria-pressed>`. `stream-text` restores the original text nodes when it finishes (screen readers read the full text). Reduced motion: no glow, pop, slide, halo or wave; `stream-text` shows the text at once, `thinking-glow` is skipped, `voice-wave` does nothing, `gen-skeleton` fades in.

## [7.7.0] - 2026-10-08

### Added
- **3 new components (7.7)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-field>` — animated text input: the `label` floats up on focus / when filled, the underline grows, native validation on blur (`type`, `required`, `pattern`, `minlength`, `maxlength`) — invalid shakes and slides the message in (`usa:invalid`, custom text via `error`), valid draws a check (`usa:valid`); `hint`; `strength` adds a 4-step password meter. The `<input>` is in the light DOM, so forms submit it by `name`. `value`, `validate()`, `input`; `passwordStrength()`.
  - `<usa-otp>` — one-time-code input: `length` boxes (3–10, default 6), auto-advance, Backspace / arrow keys, paste a whole code, `autocomplete="one-time-code"`, `mode="alnum"`, initial `value`; digits pop in; `usa:complete` { code }; `error(message)` shakes red and clears, `success()` green wave, `fillCode(code)`, `clear()`. `sanitizeCode()`.
  - `<usa-upload-progress>` — file row: `name`, `size` (bytes), `value` 0–100 (bar eases, shine while uploading), `status` uploading | done | error, `message`; done draws a check (`usa:done`), error shakes + Retry (`usa:error`, `usa:retry`). `formatBytes()`.
- **Form motion — `motionary/fx/form`** (= `motionary/components/fx-form`, `registerFormPack()`, also in `registerEffectPacks()`): `field-shake` (attention), `field-success` (attention), `label-float` (enter), `form-cascade` (enter). `shakeFrames()`.
- Showcase: 5 new gallery cards with copyable code, live demos and live Store thumbnails; Animation Store 321 → 326 items.
- Note: the plan's "success check" ships as `field-success` (the existing `success-check` effect is unchanged).

### Accessibility
- Field: real `<label for>`, `aria-invalid`, message in an `aria-live` region linked with `aria-describedby`. OTP: labelled `role="group"`, each box labelled "Digit n of N". Upload: `role="progressbar"` with `aria-valuenow` / `aria-valuetext`, a real Retry button. Reduced motion: no shake, pop, wave, shine or easing — states switch at once; `field-shake` / `field-success` only flash the outline, `label-float` / `form-cascade` fade in.

## [7.6.0] - 2026-10-08

### Added
- **2 new components (7.6)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-globe>` — SVG globe in orthographic projection (no WebGL, no tiles): graticule, pulsing `markers` ("Shanghai:31.2,121.5; London:51.5,-0.1"), `speed` (°/s, 0 = still), `tilt`, `lon`; spins only while on screen, drag to turn; `flyTo(name)` eases a marker round to the front (`usa:focus`). `project()`, `parseMarkers()`.
  - `<usa-location-card>` — place card with a stylised mini map: `name`, `address`, `lat`/`lon`, origin `from-lat`/`from-lon` (distance by haversine, `unit` km | mi, or `distance`), `href` → “Directions”. On first view the route draws itself, the pin drops with a bounce and a ring pulses; `replay()`; `usa:arrive`. `haversine()`, `formatDistance()`.
- **Maps & geo motion — `motionary/fx/geo`** (= `motionary/components/fx-geo`, `registerGeoPack()`, also in `registerEffectPacks()`): `route-draw` (enter), `marker-pulse` (attention), `pin-drop` (enter), `globe-spin` (enter). `routeLength()`.
- Showcase: 4 new gallery cards with copyable code and live demos (and live Store thumbnails); Animation Store 317 → 321 items.
- Note: the plan's “flight lines” (飞线) ship as `route-draw` over any SVG path.

### Accessibility
- Globe = `role="img"` labelled with its marker names; location card = labelled `<article>` with a heading and a real link. Reduced motion: the globe does not spin and `flyTo()` jumps; pin and route appear at once; `route-draw` shows the routes, `marker-pulse` does nothing, `pin-drop` / `globe-spin` fade in.

## [7.5.0] - 2026-10-08

### Added
- **4 new components (7.5)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-leaderboard>` — ranked list from `<li data-score>` children or `rows`: on score changes rows glide to their new rank (FLIP), climbers flash green with ▲n, fallers red with ▼n, scores roll; 🥇🥈🥉 for the top three; `limit`, `me`; `setScore()`; `usa:rank`. `rankRows()`.
  - `<usa-xp-bar>` — experience bar (`level`, `xp`, `per`): `add(n)` fills smoothly; overflow fills to the end, the level badge pops and the bar restarts with the remainder (multi-level); `usa:xp`, `usa:levelup`. `levelFor()`.
  - `<usa-badge-wall>` — achievement grid from `<li data-icon data-locked>`: locked badges are grey with 🔒; `unlock(name)` flips the badge to colour with a shine and updates the “n / m unlocked” counter; `badges`, `usa:unlock`. `badgeProgress()`.
  - `<usa-prize-wheel>` — lottery wheel from `segments`: Spin whirls it, it eases out on a random result (or `spin(index)`), the pointer ticks, the wheel glows; `duration`, `turns`, `result`, `spinning`; `usa:result`. `wheelAngle()`.
- **Gamification motion — `motionary/fx/game`** (= `motionary/components/fx-game`, `registerGamePack()`, also in `registerEffectPacks()`): `achievement-unlock` (attention), `level-up` (attention), `chest-open` (click), `coin-burst` (click), `xp-gain` (enter). `throwPath()`.
- Showcase: 6 new gallery cards with copyable code and live demos; Animation Store 311 → 317 items.
- Note: the plan's “lottery” ships as `<usa-prize-wheel>` (wheel + lottery in one component).

### Accessibility
- Leaderboard = labelled ordered list ("1. Ada, 980 points"), rank changes announced politely; XP bar = `progressbar` labelled "Level 3, 40 of 100 XP", level-ups announced; badge wall = labelled list, each badge "First win, locked/unlocked", unlocks announced; prize wheel = real button (disabled while spinning), result announced. Reduced motion: rows jump, no flash or roll; bar and level change at once; badges change without flip or shine; the wheel jumps to the result; `achievement-unlock` / `level-up` fade, `chest-open` sets the lid open, `coin-burst` / `xp-gain` do nothing.

### Fixed
- **Store thumbnails are live demos (user report, mobile ~390px).** Cards in “组件 6.x” (now “Components 6.x–7.x”, 90 items incl. every 7.x widget/effect pack) and “框架 / Frameworks” (5) showed only a generic purple tile with a bouncing emoji or letter. Every component card now renders the real `<usa-*>` element with its gallery demo markup + wiring in a lazily mounted frame (`showcase/thumb.html`, mounted by IntersectionObserver near the viewport, dropped 4 s after leaving it, scaled to fit with no overflow, inert on cards, interactive in the detail view and its “related” minis). Framework cards show a live scroll-reveal demo driven through the real adapter (React hooks / Vue composables via minimal hook stand-ins, the Svelte action, `<scroll-animate>`; Solid via the core) next to its code snippet. Reduced motion: the demos are still, the components follow their own reduced-motion paths. Audit: no Store item (all 317) uses the placeholder any more.
- Showcase: the global icon rule `svg:not([width]) { width: 1.25em }` in `showcase/styles.css` shrank the SVGs inside live demos — `<usa-gauge>` and `<usa-sparkline>` (and the KPI trend) rendered as a 15 px speck in the component gallery. Scoped to UI icons with `:where(…)`.
- Store detail for components: dropped the meaningless duration/easing controls, keyframes and scroll-test mode; Replay remounts the live demo; the note no longer says “preview only”.

## [7.4.0] - 2026-10-08

### Added
- **4 new components (7.4)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-message-list>` — chat thread from `<p data-from data-me data-time>` children or `push(msg)`: bubbles pop in from their side, consecutive messages group, the list sticks to the bottom (smooth) or shows a “↓ New messages” pill when you scrolled up; `typing(name)` shows animated typing dots until the next message; `messages`, `usa:message`. `role="log"` + `aria-live="polite"`.
  - `<usa-reactions>` — emoji reaction bar (`emojis`, `counts`, `picker`): clicking toggles your reaction (emoji pop, count roll, floating copies), ＋ springs open a picker; `counts`, `mine`, `toggle()`, `usa:react`. `parseReactions()`.
  - `<usa-notification-bell>` — bell + unread badge + dropdown (`<li data-time data-read>` children): `notify()` swings the bell, bumps the badge and slides the notice in; `markAllRead()` shrinks the badge away; `unread`, `notices`, `open`, `ring()`; Esc / outside click close; `usa:notify`, `usa:read`.
  - `<usa-presence>` — avatar + status dot (`status` online | away | busy | offline, `name`, `src`): coming online sends a ripple, `speaking` pulses a ring, `story` spins a gradient ring; initials fallback. `PRESENCE_STATES`, `initials()`.
- **Chat & social motion — `motionary/fx/social`** (= `motionary/components/fx-social`, `registerSocialPack()`, also in `registerEffectPacks()`): `typing-dots` (loop), `message-in` (enter), `reaction-burst` (click), `read-receipt` (enter), `mention-glow` (attention). `fanAngles()`.
- Showcase: 6 new gallery cards with copyable code and live demos; Animation Store 305 → 311 items.
- Note: the plan's “avatar stack” already ships as `<usa-avatar-stack>` (unchanged), so 7.4 adds `<usa-presence>` instead.

### Fixed
- `<usa-reactions>` (pre-release staging): two type errors broke `tsc` — `picker.hidden` (now `boolean | "until-found"` in the DOM lib) passed to a boolean toggle, and `.type` set on an `HTMLElement` — fixed (`=== true`, `setAttribute('type','button')`).

### Accessibility
- Message list = `log` (polite) with a labelled typing bubble; reactions = labelled `group` of `aria-pressed` toggle buttons with counts in their labels; bell = `button` with `aria-expanded` and the unread count in its label, list = labelled region, Esc returns focus; presence = labelled `img` ("Ada Lovelace, online"). Reduced motion: no pop, smooth scroll, roll, float, swing, bump, slide, ripple, pulse or ring spin; typing dots are static; `reaction-burst` does nothing, `read-receipt` / `mention-glow` show their end state.

## [7.3.0] - 2026-10-08

### Added
- **4 new components (7.3)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-add-to-cart>` — buy button: the product photo (`from`, or the closest `[data-product] img`) flies on an arc into the cart (`cart` selector; a `<usa-cart-drawer>` gets `add(item)` with the `item` JSON), the button morphs to ✓ `added` for `hold` ms; `usa:add`; live-region announcement.
  - `<usa-cart-drawer>` — cart button + count badge + side drawer: lines slide in or bump their quantity, removed lines collapse, the badge bumps, the total rolls; `add()` / `removeItem()` / `items` / `total` / `count` / `open` / `toggle()`; Esc / backdrop close, focus moves in and back; `currency`, `label`; `usa:change` / `usa:open` / `usa:close`. `cartTotal()`.
  - `<usa-product-gallery>` — `<img>` children become a stage + thumbnail tabs: the stage cross-slides in the direction of travel, the selection ring glides, hover zoom under the pointer (`zoom`, `nozoom`), swipe and ←/→; `index`, `go()` / `next()` / `prev()`, `usa:change`. `wrapIndex()`.
  - `<usa-countdown>` — split-flap countdown to `to` or for `seconds` (`units`, `labels`): changed digits flip; `usa:tick` / `usa:done`, `data-done`; `role="timer"` with a label updated once a minute. `splitTime()`.
- **E-commerce motion — `motionary/fx/shop`** (= `motionary/components/fx-shop`, `registerShopPack()`, also in `registerEffectPacks()`): `fly-to-cart` (click), `price-flip` (enter), `stock-pulse` (loop), `sale-shine` (hover), `badge-pop` (attention). `arcPath()`.
- Showcase: 6 new gallery cards with copyable code and live demos; Animation Store 299 → 305 items.

### Fixed
- `<usa-cart-drawer>` (pre-release staging): the panel's `display:flex` overrode `[hidden]`, so the drawer showed while closed — `[hidden]` now wins.
- `<usa-countdown>`: restarting (changing `to` / `seconds`) after it finished kept `data-done` — now cleared.

### Accessibility
- Add-to-cart = real `<button>` + polite live region; cart drawer = `dialog` with `aria-modal`, labelled toggle with the item count, Esc; product gallery = labelled stage group + thumbnail `tab`s with roving tabindex; countdown = `timer` labelled once a minute. Reduced motion: no flight, morph, slide, glide, zoom, flip, bump or roll — state changes at once; `stock-pulse` / `sale-shine` do nothing, `fly-to-cart` only fades the cart.

## [7.2.0] - 2026-10-08

### Added
- **4 new components (7.2)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-bar-chart>` — animated bar chart from `values` + `labels`, `<data>` children or the `data` property: bars grow in a stagger on first view, value labels show with `unit`; new data glides every bar (appearing bars grow, leaving bars shrink away); `horizontal`, `max`. A labelled `figure` with a list of “label: value” items.
  - `<usa-gauge>` — semicircular gauge: the needle swings to `value` on a damped spring, the arc fills in the colour of its `zones` (`"60:#22c55e,85:#f59e0b,100:#ef4444"`), the number counts; `min` / `max` / `unit` / `label`; `role="meter"` with `aria-valuetext`.
  - `<usa-sparkline>` — inline trend line (`values` or `data`): draws on first view, area fades in, the last point pulses, new data morphs point by point; `variant="line | area | bars"`, `color`; hover tooltip; text summary as `aria-label`. `SPARK_VARIANTS`, `sparkPoints()`.
  - `<usa-kpi>` — KPI card: the value counts up keeping prefix / suffix / decimals, the `delta` chip slides in with a ▲ / ▼ coloured by sign (`invert` when down is good), optional `trend` sparkline, `caption`; setting `value` rolls from the old number and flashes the card.
- **Data-viz motion — `motionary/fx/chart`** (= `motionary/components/fx-chart`, `registerChartPack()`, also in `registerEffectPacks()`): entrances for charts you already have (any SVG / HTML chart library) — `bars-grow`, `line-draw`, `ring-sweep`, `dots-pop`, `number-roll` (enter) and `sankey-flow` (loop). `parseFigure()`.
- Showcase: 7 new gallery cards with copyable code and live “new data” buttons; Animation Store 292 → 299 items.

### Accessibility
- Bar chart = `figure` + list items labelled “label: value”; gauge = `meter` with `aria-valuenow` / `aria-valuetext`; sparkline = `img` with a trend summary; KPI = labelled `group`. Reduced motion: no growth, glide, swing, count, draw, morph, pulse or flash — final values are shown at once; chart effects end in their final state with a short fade and `sankey-flow` is static.

## [7.1.0] - 2026-10-08

### Added
- **4 new components (7.1)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`; the existing `<usa-audio>`, `<usa-beat>` and `<usa-player>` are unchanged):
  - `<usa-music-player>` — music player card: the cover spins like a record while playing, play ↔ pause, dancing mini equalizer bars, scrubbable progress slider (← / → ±5 s); plays a child `<audio>` / `src` or simulates `duration`; `play()`, `pause()`, `toggle()`, `seek()`; `usa:play`, `usa:pause`, `usa:seek`, `usa:prev`, `usa:next`.
  - `<usa-volume-knob>` — rotary knob (`role="slider"`): drag, wheel or keys; value arc + LED tick ring; the cap springs to the angle; `usa:input` / `usa:change`.
  - `<usa-equalizer>` — graphic EQ: one vertical slider per band with springy caps and a smooth response curve; presets `flat | bass | vocal | rock | electronic` glide every band (`applyPreset()`); `values`; `usa:change`. `EQ_PRESETS`.
  - `<usa-lyrics>` — synced karaoke lyrics from LRC or `[data-t]` lines: the active line glows, centres and fills word by word, past lines dim; follows `for` (`<audio>`, `<video>`, `<usa-music-player>`); click to `usa:seek`. `parseLRC()`.
- **Music visualization — `motionary/fx/music`** (= `motionary/components/fx-music`, `registerMusicPack()`, also in `registerEffectPacks()`): `waveform-scope`, `radial-spectrum`, `spectrum-mirror`, `sound-particles` (Canvas 2D backgrounds) and `beat-bounce`, `vinyl-spin` (loops). They read the live analyser (`enableAudio()` / `<usa-audio>`) or a synthetic signal (`syntheticSample()`, `musicSample()`).
- Showcase: 7 new gallery cards with copyable code (the lyrics card follows a demo player); Animation Store 285 → 292 items.

### Accessibility
- The player is a labelled group with a `slider` for progress and an `aria-pressed` play button; the knob and every EQ band are `slider`s with `aria-valuetext`; the lyrics region marks the current line with `aria-current`. Reduced motion: no spin, dancing bars, cap spring, glide, sweep or smooth scroll; visual backgrounds draw one static frame and the loop effects do nothing.

## [7.0.0] - 2026-10-08

### ⚠️ Breaking — removed (deprecated in 6.9; `npx usa-codemod-7 --write src`)
- `registerFx2()` → `registerEffectPacks()`; `FX2_PACKS` → `EFFECT_PACKS`.
- `registerGpuEffects` / `registerTextEffects3` / `registerLightEffects` / `register3dEffects` / `registerMorphEffects2` / `registerTransitionEffects2` / `registerWeatherEffects` / `registerPhysicsEffects2` → `registerGpuPack` / `registerTextPack` / `registerLightPack` / `register3dPack` / `registerMorphPack` / `registerTransitionsPack` / `registerWeatherPack` / `registerPhysicsPack`.
- `<usa-tooltip>` (`defineTooltip`) → `<usa-tip>` (`defineTip`, 6.6); `<usa-toggle>` (`defineToggle`) → `<usa-switch>` (`defineSwitch`, 6.7). Docs, framework examples and the showcase use the new tags.

### Added
- **WebGPU backend** for shader backgrounds: `backend: 'auto'` now tries WebGPU first (the GLSL body is translated by `glslToWgsl()`, or a spec ships `wgsl`), then WebGL2, then Canvas 2D; `el.dataset.usaBackend` = `webgpu` / `webgl2` / `canvas`. New exports `supportsWebGPU()`, `glslToWgsl()`, `wgslModule()`, `webgpuBackground()`, `WGSL_HEAD`.
- **Per-pack entries**: `motionary/fx` (every pack) and `motionary/fx/gpu`, `/fx/text`, `/fx/light`, `/fx/3d`, `/fx/morph`, `/fx/transitions`, `/fx/weather`, `/fx/physics`, `/fx/focus`, `/fx/marketplace` (same builds as `motionary/components/fx-*`, which keep working).
- **docs/ROADMAP.md** replaced by the post-7.0 roadmap (v7.1 → v8.0).
- npm: `motionary@7.0.0` and the `use-scroll-animate@7.0.0` alias are published with the `latest` tag.

### Upgrading
- See [docs/upgrading-7.md](./docs/upgrading-7.md). Everything else (browser baseline, `<usa-player>` JSON, every 6.x widget API) is unchanged.

## [6.9.0] - 2026-10-08

### Added
- **4 new components (6.9)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-date-picker>` — inline calendar: months slide in from the direction of travel, the chosen day pops in a spring circle, today has a ring; full date-grid keyboard (arrows, PageUp / PageDown, Home / End, Enter), `min` / `max`, `first-day`, `locale`; `usa:change`. Helpers `monthGrid()`, `parseISODate()`.
  - `<usa-color-picker>` — saturation / brightness square + hue strip (keyboard sliders, Shift ×10) with spring-follow thumbs, morphing preview chip, popping `swatches`; `value` `#rrggbb`; `usa:input` / `usa:change`. Helpers `hsvToHex()`, `hexToHsv()`.
  - `<usa-file-drop>` — drop zone with marching-ants on drag-over and a lifting icon; files (dropped or browsed via the built-in input) fly into a list with progress bars and a drawn check; `setProgress(i, p)`, `simulate`, `accept`, `multiple`; `usa:files`.
  - `<usa-keyframe-editor>` — **animation editor 2.0**: a timeline for `<usa-player>` JSON — drag bars to move tracks, drag edges to resize (or ← / →, Shift + ← / →), scrub or play the preview of the `for` element; reads / writes format `use-scroll-animate/animation` v1; `usa:change`.
- **Focus & feedback — `motionary/components/fx-focus`** (`registerFocusPack()`): `focus-draw`, `marching-ants`, `success-check`, `highlight-sweep`.
- **Effect marketplace manifest — `motionary/components/marketplace`**: format `motionary/effect-pack` v1; `packManifest()`, `validateManifest()`, `loadEffectPack(url | module, { override })` (validates, refuses to replace existing effects unless `override`). Also exported from `motionary/components/fx2`.
- **`npx usa-codemod-7`** (new bin) and **[docs/upgrading-7.md](./docs/upgrading-7.md)**.
- Consistent pack registrars: `registerGpuPack()`, `registerTextPack()`, `registerLightPack()`, `register3dPack()`, `registerMorphPack()`, `registerTransitionsPack()`, `registerWeatherPack()`, `registerPhysicsPack()`, `registerFocusPack()`; `registerEffectPacks()` + `EFFECT_PACKS` for all of them.
- Showcase: 6 new gallery cards with copyable code; Animation Store “Components 6.x” 52 → 58 entries (279 → 285 items).

### Deprecated (removed in 7.0 — warn once in the console)
- `registerFx2()` → `registerEffectPacks()`; `FX2_PACKS` → `EFFECT_PACKS`.
- `registerGpuEffects` / `registerTextEffects3` / `registerLightEffects` / `register3dEffects` / `registerMorphEffects2` / `registerTransitionEffects2` / `registerWeatherEffects` / `registerPhysicsEffects2` → the `register*Pack()` names above.
- `<usa-tooltip>` → `<usa-tip>` (6.6); `<usa-toggle>` → `<usa-switch>` (6.7). Same attributes.
- `npx usa-codemod-7 --write src` rewrites all of the above (manual report for `defineTooltip` / `defineToggle`, `createElement` and CSS selectors).

### Accessibility
- Date picker is a `grid` with labelled cells, `aria-selected`, `aria-disabled` and a live month title; color picker areas are `slider`s with `aria-valuetext`; file drop is a keyboard button around a real file input with a polite list; editor clips are keyboard sliders. Reduced motion: no slide / pop / ants / fly-in; the editor preview jumps to the end; every focus effect becomes a fade (marching-ants static).

## [6.8.0] - 2026-10-08

### Added
- **4 new components (6.8)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`; the existing `<usa-swipeable>`, `<usa-draggable>` and `<usa-pull-refresh>` are unchanged):
  - `<usa-kanban>` — kanban board with drag-sort: lifted card tilts with the drag, a placeholder opens at the drop point and the other cards glide aside (FLIP); full keyboard move (Space / arrows / Space, Esc) with polite announcements; `move()`; `usa:move`.
  - `<usa-swipe-deck>` — Tinder-style deck: drag / fling the top card off with rotation and LIKE / NOPE stamps, spring back below `threshold`; `like()`, `nope()`, `undo()`, ← / →; `usa:swipe`, `usa:empty`.
  - `<usa-weather-card>` — animated weather widget: `condition="clear | cloudy | rain | snow | storm | fog | night"` scenes (turning sun, drifting clouds, rain, snow, flash-safe bolt, fog bands, stars), cross-fade on change, temperature count-up; `temp`, `unit`, `place`, `label`.
  - `<usa-pull-cord>` — lamp pull-cord switch: drag the cord past `threshold`, release to toggle; the cord swings back on a damped spring (SVG); click / Space / Enter tug it; `role="switch"`; `usa:change`.
- **Weather & ambience — `motionary/components/fx-weather`** (6 Canvas 2D backgrounds, `registerWeatherEffects()`, also in `registerFx2()`): `rain-glass`, `snowfall` (piles up), `lightning` (photosensitive-safe: ≥ 2.5 s between bolts, glow ≤ 22 %, none under reduced motion), `fog`, `aurora-veil`, `day-cycle` (dawn → night, sun / moon arc, or fixed `hour`). Helper `skyAt(hour)`.
- **Physics 2.0 — `motionary/components/fx-physics`** (`registerPhysicsEffects2()`, also in `registerFx2()`): `soft-body` and `magnet` (hover), `cloth`, `rope` and `pinball` (Canvas 2D backgrounds that react to the pointer); exported `VerletWorld` (points, sticks, gravity, damping, `push()`).
- Showcase: 10 new gallery cards with copyable code; Animation Store “Components 6.x” 42 → 52 entries (269 → 279 items).

### Accessibility
- Kanban columns are labelled lists, cards are focusable with keyboard pick-up / move / drop and live announcements; the deck is a labelled region with arrow keys; the weather card is a group whose label is the text summary (scene `aria-hidden`); the pull-cord is a `switch`. Reduced motion: no tilt / glide / fly / swing / count-up; weather and physics backgrounds draw one static frame; lightning never flashes.

## [6.7.0] - 2026-10-08

### Added
- **4 new components (6.7)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`; the existing `<usa-toggle>` and `<usa-tabs>` are unchanged):
  - `<usa-stepper>` — step indicator / wizard: the rail fills toward the current step, finished steps pop a drawn check, the current step pulses; horizontal or vertical, `clickable`, `next()` / `prev()` / `value`; `usa:change`.
  - `<usa-pagination>` — pager with a sliding, squashing ink and page numbers that slide in from the direction of travel; `total`, `page`, `siblings`, ellipses, prev / next, `aria-current`; `usa:change`. Helper `pageWindow()`.
  - `<usa-segmented>` — segmented control whose thumb springs and stretches between segments; radio group with arrow keys; `variant="ios | pill | outline"`; `usa:change`.
  - `<usa-switch>` — toggle switch variants `ios` (press-stretch), `daynight` (sun → moon + stars), `bounce` (squash), `liquid` (gooey pour); `role="switch"`, form value via `name`, `disabled`; `usa:change`.
- **Transitions 2.0 — `motionary/components/fx-transitions`** (6 effects of kind `page`, `registerTransitionEffects2()`, also in `registerFx2()`; option `mode: "in" | "out"`): `ripple-dissolve`, `shatter`, `mosaic-flip`, `liquid-wipe`, `page-curl`, `camera-dolly`. `pageTransition(update, effect)` runs a DOM update inside the View Transitions API (fallback: update + effect); `crossDocumentTransitions(effect)` opts an MPA into cross-document view transitions with the same look.
- Showcase: 7 new gallery cards with copyable code; Animation Store “Components 6.x” 35 → 42 entries (262 → 269 items).

### Accessibility
- Stepper is a labelled list with `aria-current="step"`; pagination is a labelled navigation with `aria-current="page"` and disabled prev / next at the ends; segmented is a `radiogroup` with roving tabindex; switch is `role="switch"` with `aria-checked`. Reduced motion: no pop, ink squash, thumb stretch, bounce or pour; every transition becomes a short fade (and cross-document transitions ~1 ms).

## [6.6.0] - 2026-10-08

### Added
- **4 new components (6.6)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`; the existing `<usa-navbar>`, `<usa-tooltip>`, `<usa-popover>` and `<usa-icon-morph>` are unchanged):
  - `<usa-dock>` — macOS-style dock: cosine-falloff magnification along the pointer (`magnify`, `range`), neighbours make room, `data-label` tooltips, click `bounce`, keyboard focus magnifies, vertical orientation; `role="toolbar"`.
  - `<usa-nav-morph>` — navigation with an indicator that stretches to the hovered / focused link and settles on the current page; `indicator="underline | pill | blob | dot"`, arrow-key focus, manages `aria-current`; `usa:change`.
  - `<usa-menu-toggle>` — hamburger that morphs into `cross`, `arrow`, `minus` or `plus-x`; a button with `aria-expanded` that opens / closes its `for` target (`hidden`, or `show()` / `close()` — works with `<usa-sheet>` and `<usa-modal>`); `usa:toggle`.
  - `<usa-tip>` — tooltip / popover 2.0: springs out with an arrow, flips and shifts to stay in the viewport, hover + focus + Esc (WCAG 1.4.13) or `trigger="click"` popovers with rich `[slot="tip"]` content; `usa:open`, `usa:close`.
- **Morph & SVG 2.0 — `motionary/components/fx-morph`** (5 effects, `registerMorphEffects2()`, also in `registerFx2()`): `path-morph` (resampled point morph between any SVG paths), `blob-button` (liquid blob that bulges toward the pointer), `stroke-draw` (every stroke draws, then fills fade in), `noise-reveal` (SVG turbulence + blur filter transition), `icon-swap` (gooey icon morph). Helpers `samplePath()`, `pointsToPath()`.
- Showcase: 7 new gallery cards with copyable code; Animation Store “Components 6.x” 28 → 35 entries (255 → 262 items).

### Accessibility
- Dock is a toolbar with labelled items, the nav manages `aria-current`, the toggle exposes `aria-expanded` / `aria-controls`, tips use `role="tooltip"` + `aria-describedby` (or `role="dialog"` for click popovers) and close on Esc. Reduced motion: no magnification, stretch or morph loops; reveals and swaps fade.

## [6.5.0] - 2026-10-08

### Added
- **4 new components (6.5)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`; the existing `<usa-timeline>`, `<usa-masonry>` and `<usa-cube>` are unchanged):
  - `<usa-milestones>` — scroll-drawn timeline: the rail fills as you scroll, each milestone pops its dot and slides its card in when reached; `layout="alternate | left"` (one column below 640 px), `data-date` labels; `role="list"`; `usa:reach`.
  - `<usa-masonry-flow>` — masonry grid with FLIP layout animation on resize, insert / remove, `filter()`, `shuffle()`, `sort()`; `min` column width, `gap`; `usa:layout`.
  - `<usa-compare>` — before / after compare slider: drag, click-to-jump (eased), `hover` mode, keyboard (`role="slider"`), `orientation="vertical"`, `labels`, one-time `intro` sweep; `usa:change`.
  - `<usa-cube-gallery>` — slides on adjacent faces of a 3D cube that turns between them; swipe, arrow keys, buttons, `autoplay` (pauses on hover / focus / off screen), `axis="x"`; `usa:change`.
- **3D scene cards — `motionary/components/fx-3d`** (5 effects, `register3dEffects()`, also in `registerFx2()`): `depth-stack` (layers separate in Z and parallax with the tilt), `product-spin` (drag-to-rotate 360° viewer with inertia + idle turntable), `card-flip-3d` (thick card flip, faces swap `aria-hidden`), `origami` (panel-by-panel unfold), `orbit-camera` (scroll-linked camera orbit, `--usa-orbit` progress variable).
- Showcase: 7 new gallery cards (shuffle / filter buttons for the masonry) with copyable code; Animation Store “Components 6.x” 21 → 28 entries (248 → 255 items).

### Accessibility
- Milestones are a list, the compare slider and cube gallery are keyboard operable with ARIA roles. Reduced motion: milestones are shown at once, the cube fades, masonry items jump, 3D tilt / spin / orbit / origami are off and the flip crossfades.

## [6.4.0] - 2026-10-08

### Added
- **4 new components (6.4)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`; the existing `<usa-progress>`, `<usa-counter>`, `<usa-skeleton>` and `<usa-rating>` are unchanged):
  - `<usa-progress-ring>` — ring, `bar` or `semi` gauge; the arc eases to each new value with a small overshoot while the label counts; `gradient`, `duration`, `no-label`; indeterminate without `value`; `role="progressbar"`, `usa:complete`.
  - `<usa-odometer>` — rolling digit wheels: each digit spins forward to its new value, added digits slide in; `locale` (Intl.NumberFormat grouping), `decimals`, `prefix`, `suffix`, `duration`; the formatted number is the accessible name.
  - `<usa-skeleton-reveal>` — a skeleton generated from the real content (one bar per rendered text line, blocks for images / buttons / `[data-skeleton]`), synchronized `wave` / `pulse` / `glow` shimmer; removing `loading` (or `reveal()`) dissolves the bars top-to-bottom while the content fades in from a blur; `aria-busy`, `usa:reveal`.
  - `<usa-star-rating>` — rating stars 2.0: hover preview, `step="0.5"` half stars, click pop + sparkle burst + ripple, `icon="heart"`, `readonly`; keyboard slider; `usa:change`.
- **Light & materials — `motionary/components/fx-light`** (6 effects, `registerLightEffects()`, also in `registerFx2()`): `light-follow` (point light + specular hot spot), `refraction` (glass lens following the pointer, backdrop-filter), `brushed-metal` (anisotropic sheen), `pearlescent` (nacre / holographic film), `god-rays` (volumetric light shafts, Canvas 2D), `pointer-shadow` (real-time cast shadow away from the pointer). Helper `trackPointer()`.
- Showcase: 7 new gallery cards (live value buttons for the ring, odometer and skeleton) with copyable code; Animation Store “Components 6.x” 14 → 21 entries (241 → 248 items).

### Accessibility
- Progress ring and odometer expose their values (`aria-valuenow`, accessible name); the skeleton sets `aria-busy`; the rating is a keyboard slider. Reduced motion: values switch instantly, no shimmer / pop, lights stay fixed, god rays draw one still frame.

### Fixed
- Links: the repository is now **HarrisonCN/Motionary** (capital M). GitHub Pages URLs are case-sensitive, so every showcase / docs link in the README (EN / ZH / JA), `package.json` (`homepage`, `repository`, `bugs`), showcase meta / Open Graph tags, docs and issue templates now point to `https://harrisoncn.github.io/Motionary/…` (the lowercase `/motionary/` path returned 404).

## [6.3.0] - 2026-10-08

### Added
- **4 new components (6.3)** in `motionary/components/widgets` (also in `dist/widgets.umd.js`):
  - `<usa-toast-stack>` — notifications pile into a collapsed stack (newest in front, older ones peeking behind) and fan out on hover / focus; auto-dismiss paused while hovered, swipe to dismiss, action + close buttons, six `position`s, `max`, `contained`; polite live region (errors use `role="alert"`). API `show()`, `dismiss()`, `clear()`, module helper `stackToast()`, declarative `[data-usa-toast]` triggers; events `usa:show`, `usa:dismiss`.
  - `<usa-modal>` — modal on the native `<dialog>` (top layer, focus trap, Esc) with a fading blurred backdrop; `effect="scale | slide-up | flip | origin"` (`origin` grows out of the opener); `persistent`; `[data-usa-open="id"]` / `[data-usa-close]`; focus returns to the opener. API `show()`, `close(value)`, `toggle()`; `usa:open`, `usa:close`.
  - `<usa-sheet>` — side / bottom sheet (`side="right | left | bottom | top"`) on the same overlay core; the bottom sheet has a grab handle and drag-to-dismiss with spring-back.
  - `<usa-menu>` — dropdown menu that scales / folds / slides out of its button with cascading items; full menu keyboard support, outside click closes; `usa:select`.
- **Text effects 3.0 — `motionary/components/fx-text`** (7 effects, `registerTextEffects3()`, also in `registerFx2()`): `liquid-text` (animated SVG displacement), `neon-write` (letters flicker on like a neon sign), `particle-text` (particles assemble into the glyphs), `glitch-text` (RGB-split slices), `text-trail` (cursor: letters fall off the pointer), `font-breathe` (variable-font weight wave), `flip-chars` (per-character 3D flip). Helper `splitChars()` keeps a visually hidden copy for screen readers.
- Showcase: 7 new gallery cards with copyable HTML / ESM / React / Vue / desktop code; Animation Store “Components 6.x” 7 → 14 entries (234 → 241 items).

### Accessibility
- Overlays use the native `<dialog>` modal semantics; menu and tabs follow the WAI-ARIA patterns. Under reduced motion overlays and menus fade, text loops / trail / particles are skipped and one-shot text effects show their final state.

## [6.2.0] - 2026-10-08

### Added
- **New entry `motionary/components/widgets`** — the 6.x animated UI widgets, kept out of `motionary/components` and `components/lite` (lite stays ≤ 70 KB). `defineWidgets(release?)`, `WIDGETS` (by release), `WIDGET_TAGS`. No-build bundle **`dist/widgets.umd.js`** (`window.UsaWidgets`) registers every widget and every 6.x effect pack.
- **4 new components (6.2)**:
  - `<usa-carousel>` — swipe / drag / arrow keys / dots / autoplay (pauses on hover, focus, off screen); effects `slide`, `fade`, `scale`, `cards` (3D coverflow); `loop`; API `next()`, `prev()`, `goTo()`, `index`, `usa:change`.
  - `<usa-tab-bar>` — tabs whose indicator stretches from the old tab to the new one (leading edge first); `indicator="pill | underline | glow | gooey"`; panels (`data-panel`) slide in from the side of travel; full tablist keyboard support; `select()`, `usa:change`.
  - `<usa-disclosure>` — accordion 2.0 on native `<details>`: spring height + fade, overshooting chevron, single or `multiple`, `variant="cards"`; `toggle()`, `openAll()`, `closeAll()`, `usa:toggle`.
  - `<usa-stories>` — story viewer: segmented progress, auto-advance, tap left / right, press-and-hold pause, pause button (WCAG 2.2.2); `usa:change`, `usa:end`.
- **GPU effect pack `motionary/components/fx-gpu`** (8 effects, `registerGpuEffects()`): WebGL2 shaders `fluid` (swirls around the pointer), `smoke`, `fire`, `ink`, `fireflies` with an automatic **Canvas 2D fallback** (no WebGL2, compile error or lost context; `data-usa-backend="webgl2 | canvas"`, `backend: 'canvas'` to force it); Canvas 2D particles `sakura` and `leaves`; click effect `splash`. Visible-only rendering, adaptive resolution. Helpers `shaderBackground()`, `supportsWebGL2()`, `fieldFallback()`, `GLSL_HEAD` for your own shaders. `motionary/components/fx2` registers every 6.x pack (`registerFx2()`).
- Showcase: gallery cards for the 4 widgets + 3 effect cards (copyable HTML / ESM / React / Vue / desktop code); **Animation Store: new “Components 6.x” chip** with 7 entries (snippets for every tab + link to the live demo) — 227 → 234 items.

### Changed
- The effect registry is shared per page through `Symbol.for('use-scroll-animate.effects')`, so several bundles (e.g. `components.umd.js` + `widgets.umd.js`) register into one table.
- docs/ROADMAP.md: 6.2 → 7.0 replanned — every release now also adds new animated UI components; weather and interactive physics 2.0 merge into 6.8, 7.0 prep is 6.9.

### Accessibility
- Every widget is keyboard accessible with ARIA roles; under reduced motion the carousel and tabs switch instantly, accordions open instantly, stories don't auto-advance, GPU backgrounds draw a single still frame.

## [6.1.1] - 2026-10-08

### Changed — the project is now **Motionary**
- **Renamed to Motionary** (formerly `use-scroll-animate`): npm package **`motionary`**, repository `HarrisonCN/motionary`, showcase at `https://harrisoncn.github.io/Motionary/showcase/`, CDN `https://unpkg.com/motionary@6/dist/…` (jsDelivr: `cdn.jsdelivr.net/npm/motionary@6`). **No breaking change**: every API name, the `<usa-*>` tags, `usa-` CSS classes, the `ScrollAnimate` / `UsaComponents` globals, the `usa-codemod-*` bins and the `use-scroll-animate/animation` player format id stay the same.
- `use-scroll-animate` keeps being published at the same versions as a compatibility alias (same build); switching is `npm i motionary` + replacing `use-scroll-animate` with `motionary` in imports and CDN URLs.
- New package description and keywords; `homepage` is the showcase.

### Docs
- README (EN / 中文 / 日本語) rewritten for 6.1: tagline, showcase links (Store · Components · Playground · Story), install (npm + CDN @6), 30-second quickstart (data attributes, JS API, React / Vue / Svelte / Solid / Angular), feature overview with real counts, all 94 animated elements, accessibility, measured gzip sizes, browser baseline, upgrading, roadmap, license. Stale per-version sections removed (details live in `docs/`).
- Docs, examples, showcase code snippets and issue templates use the new name; showcase pages get Motionary titles and Open Graph / Twitter meta.

## [6.1.0] - 2026-10-08

### Added — Scroll presets 2.0
- **181 new scroll-reveal presets** (214 in total) in a separate, tree-shakeable entry: `import 'use-scroll-animate/presets/extended'` registers them on import (exports `EXTENDED_PRESETS`, `EXTENDED_PRESET_CATEGORIES`, `registerExtendedPresets()`); `<script>` pages load `dist/presets-extended.umd.js` after (or before) `dist/index.umd.js`. ≈ 4.7 kB gzip; the core bundle stays within its budget (UMD 8.81 kB / 9 kB).
  - Fade (+14: small/large distances, diagonals, settle, half) · Zoom & scale (+18: zoom-in/out up/down/left/right, from zero / 2×, zoom-bounce, origin-aware scale-x/y, stretch) · Flip 3D (+18: reverse, half turn, diagonal, edge flips, door-open, unfold, fold, bounce flips, swing-in) · Slide (+16: overshoot slides, back-in ×4, light-speed ×2, rise / sink, float) · Rotate & skew (+16: roll, spiral, spin, corner pivots, skew / shear, twist, tilt) · Blur & mask (+12: directional blur, zoom blur, motion blur, mask-up/down/left/right) · Clip reveal (+17: circles from edges/corner, ellipse, diamond, curtains, box, pill, blinds, diagonal & slanted wipes) · **Bounce & elastic** (+17: bounce-in ×5, elastic, rubber band, jello, wobble, tada, heartbeat, drop, pop, squash & stretch, shake, swing) · **Color & light** (+14: brightness, darken, colour / saturate / hue / sepia / invert / contrast / exposure / vintage, bloom, shadow lift, neon glow, glow) · **Depth & perspective** (+10) · **Glitch & special** (+9: glitch, colour glitch, typewriter, typewriter lines, hinge, flicker, scan, materialize, teleport) · **Stagger-ready** (+8 `stagger-*`) · **Scroll-linked** (+12 `scrub-*`: parallax drift, rotate / spin / scale / shrink / tilt on scroll, horizontal pan, sticky fade, focus through, wipe — for `engine: 'css'` with `viewRange: ['cover 0%', 'cover 100%']`).
  - Only `transform`, `opacity`, `filter` and `clip-path` are animated (plus a constant `transform-origin`); reduced motion shows the element without moving it.
- Presets may carry **intermediate keyframes** (`frames: [{ offset, …props }]`, optional per-keyframe `easing`), played between `from` and `to` by the JS and native engines and reversed for `exit`. Custom `{ from, to, frames }` animations work too.
- `registerPresets(map)` and `reversePreset(p)` in the main entry. `PRESETS` is now one table per page shared through `Symbol.for('use-scroll-animate.presets')`, so the ESM entries, the UMD bundle and the extended set see each other's presets.
- `<usa-reveal effect>` / `<usa-stagger effect>` accept any registered preset name (their own effects keep priority).
- Types: `CorePreset`, `ExtendedPreset` (`AnimationPreset` = both), `PresetKeyframes`, `AnimationFrame`.

### Showcase
- The Animation Store lists all 214 presets (**227 items**, up from 46) in 14 preset categories with filter chips, live demos and copy-paste code; extended presets add the `presets/extended` import (or the CDN script) to every code tab. Scroll-linked presets demo on the native view timeline; stagger-ready presets demo on a row of items; the keyframes panel shows intermediate keyframe counts. The demo page loads the extended set too.

### Docs
- New `docs/presets.md` (every preset by category), README (EN / 中文 / 日本語) "Scroll presets 2.0" section, API reference, `<usa-reveal>` docs. `docs/ROADMAP.md`: 6.1 is Scroll presets 2.0; the previous 6.1–6.9 plans move to 6.2–6.10.

### Tests
- New `test/presets-extended.test.ts`: every preset (core + extended) has interpolable keyframes (same properties and function lists from → frames → to, GPU-friendly properties, ordered offsets), type union / categories in sync, shared registry (ESM + UMD source), frames through `observe()`, reduced motion, `<usa-reveal>` lookup, store count ≥ 160, recipes and generated code.

## [6.0.1] - 2026-10-08

### Fixed
- **Showcase — components gallery overflowed phones horizontally (~48 px at 390 px wide).** The header's six nav items (Store · Playground · Story · language · theme · GitHub) could not shrink, so the whole page scrolled sideways and the scroll-progress bar ran past the edge. On screens ≤ 480 px the bar now shrinks and tightens to one row (the sticky filter bar keeps its offset): the duplicate “Animation Store” link is hidden (the logo already links to the store) along with the “Components” badge, and below 375 px the GitHub icon moves to the footer link only. Checked in headless Chromium at 320 / 360 / 390 / 414 / 480 px in English and Chinese: `scrollWidth` equals the viewport width and every remaining header control is on screen.
- Crawl of all showcase pages (`/showcase/`, `components.html`, `playground.html`, `story.html`, desktop 1280 px + mobile 390 px): no other console errors, failed requests or overflow found.

### Tests
- New `test/fixes-6-0-1.test.ts` regression suite.

## [6.0.0] - 2026-10-08

### ⚠ BREAKING CHANGES
- **Removed `burst()`, `confetti()`, `shake()`** from `use-scroll-animate/components`, `/components/click` and the UMD global (deprecated in 5.9). Play the registered effects instead: `playEffect(document.body, 'burst', { x, y, …options })`, `playEffect(el, 'confetti', options)`, `playEffect(el, 'shake', { intensity, duration })` (`use-scroll-animate/components/fx`). `haptic()` stays.
- **Removed `<usa-cursor mode="trail">`** (deprecated in 5.9): `CURSOR_MODES` is now `dot` · `magnetic` · `glow`, and an unknown mode renders as `dot`. Use the 5.7 `comet-trail` effect: `<usa-fx effect="comet-trail" trigger="load" self>…</usa-fx>`.
- Every effect now goes through the 5.0 registry (`registerEffect()` / `playEffect()` / `bindEffect()` / `<usa-fx>`); the 5.1–5.9 packs live in `use-scroll-animate/components/effects`.

### Migration
- `npx usa-codemod-6 --write src` rewrites the helper calls and imports (aliases and the `UsaComponents` global included) and lists `<usa-cursor mode="trail">` for a manual edit. Guide: `docs/upgrading-6.md`.
- CDN URLs move to the `@6` range: `https://unpkg.com/use-scroll-animate@6/dist/components.umd.js`.

### Docs
- README (EN / 中文 / 日本語): new **Effect packs** (`/components/effects`) row.
- `docs/ROADMAP.md`: post-6.0 roadmap (v6.1 → v7.0).

## [5.9.0] - 2026-10-08

### Added
- **`<usa-player>`** (`use-scroll-animate/components/effects`, `definePlayer()`) — plays JSON animations (`format: "use-scroll-animate/animation"`, `version: 1`): tracks with a `target` selector, `start` / `duration`, and a timeline `preset`, your own `keyframes` + `easing`, or any registered `effect` fired at `start`. Source: `src="…json"` or an inline `<script type="application/json">`. `trigger="load | view | scroll | click | manual"` (`scroll` scrubs with the page), `loop`, `rate`, `controls`; methods `play()`, `pause()`, `seek(ms)`, `load(json)`; events `usa-player-ready`, `usa-player-finish`; `data-error` on bad input.
- `createPlayer(root, animation, { autoplay, loop, rate })` → `{ play, pause, seek, rate, duration, currentTime, playing, finished, destroy }` — keyframe tracks are WAAPI animations driven by one clock; `normalizeAnimation()` validates (and reads Playground presets too).
- Playground: new **`<usa-player> JSON`** export tab (`tracksToAnimation()`).
- The registered `burst` effect accepts `x` / `y`.
- `docs/upgrading-6.md` and **`npx usa-codemod-6 [--write] [paths]`**.

### Deprecated (removed in 6.0 — warned once in the console)
- `burst()`, `confetti()`, `shake()` (components / components/click entries, UMD global) → `playEffect(el, 'burst' | 'confetti' | 'shake', …)` — the codemod rewrites calls and imports.
- `<usa-cursor mode="trail">` → the 5.7 `comet-trail` effect (`<usa-fx effect="comet-trail" trigger="load" self>`) — reported by the codemod for a manual edit.

### Accessibility
- Under reduced motion `<usa-player>` jumps to the final state and fires no effects.

## [5.8.0] - 2026-10-08

### Added
- **Theme packs** (`use-scroll-animate/components/effects`): `neon`, `paper`, `glass`, `retro`, `brutalist` — each = design tokens (`--usa-theme-bg|fg|accent|accent-2|surface|border|radius|shadow|font`), motion tokens merged over the motion scale, and effect presets per role (`enter`, `hover`, `click`, `attention`, `background`). API: `THEMES`, `applyTheme(name, root?)` (on `<html>` also activates the motion tokens; on an element scopes them; returns an undo), `themeVars()`, `themeCss(name, selector?)` for static / SSR CSS, `themePreset(name, role)`, `playThemeEffect(el, role)`. Helper classes `.usa-surface`, `.usa-accent`.
- `<usa-theme name="…">` — a themed subtree; children with `data-theme-fx="click | hover | enter | attention"` get that role's preset.
- Theme effects: `neon-flicker` (dims, never blacks out; < 3 flashes / s), `paper-fold`, `glass-shine`, `retro-scanlines` (static under reduced motion), `brutal-shift`.
- **23 micro-interactions** (`MICRO_FX`, `registerMicroEffects()`), each doing the UI work as well as the motion: `copy-success` (clipboard + "Copied ✓"), `toggle-morph`, `password-reveal`, `favorite-star`, `like-heart`, `bookmark-flip` (all `aria-pressed`), `download-progress` / `submit-loading` (`aria-busy`, `usa-done`), `send-plane`, `add-to-cart`, `counter-bump`, `upvote`, `clap`, `emoji-react`, `refresh-spin`, `trash-shake` (`remove: true`), `check-toggle` (`aria-checked` on `role=checkbox`), `input-shake` (`aria-invalid`), `error-flash`, `success-check`, `nudge-hint`, `focus-pulse`, `notify-badge`. Helpers `togglePressed()`, `swapLabel()`, `bumpCount()`.
- Showcase: **Micro-interactions** and **Theme packs** cards.

### Accessibility
- State changes (pressed, busy, invalid, counts, labels via a polite live region) happen with or without motion; under reduced motion only the animation is dropped.

## [5.7.0] - 2026-10-08

### Added
- **Cursor pack** (`use-scroll-animate/components/effects`, `registerCursorEffects()`, `CURSOR_FX`, kind `cursor`, persistent, scoped to the bound element): `comet-trail` (`color`, `width`, `life`), `ribbon-trail` (rainbow, `width`, `life`), `sparkle-trail` (`colors`, `spacing`, `size`), `magnetic-dots` (dot grid behind the content leaning toward the pointer; `gap`, `radius`, `color`), `spotlight-cursor` (eased soft light; `color`, `size`, `ease`). Trails draw on one fixed, pointer-transparent overlay canvas that only animates while a tail is fading. Mouse / pen only by default — `touch: true` opts touch in.
- **Gestures → effects**: `bindGesture(el, 'fling' | 'twist' | 'long-press', effectNameOrCallback, { velocity, angle, duration, tolerance, effectOptions })` — fling = fast release (px/ms, with direction), twist = two-finger rotation past `angle`° (`cw` / `ccw`), long press charges `--usa-charge` 0 → 1 (`data-charging` while charging) and fires when full; moving cancels. Every fire dispatches `usa-gesture`. Pure helpers `flingVelocity()`, `angleDelta()`.
- `<usa-gesture-fx gesture effect options velocity angle duration [self]>` — plays the effect on its first child.
- Showcase: **Cursor trails** and **Gesture triggers** cards.

### Accessibility
- Cursor effects are skipped under reduced motion; gesture-fired effects go through `playEffect()`, which applies reduced motion. Gestures only add effects — they never replace a click / keyboard action.

## [5.6.0] - 2026-10-08

### Added
- **Sound-reactive pack** (`use-scroll-animate/components/effects`, `registerAudioEffects()`, `AUDIO_FX`, kind `background`): `spectrum-bars` (`bars`, `gap`, `mirror`), `pulse-ring` (`rings`, `color`), `wave-ring` (`color`, `amplitude`) — Canvas 2D on the 5.5 `canvasBackground()` runner (visible-only, adaptive quality); they idle gently until audio is enabled.
- `enableAudio(input)` — analyse the microphone (`'mic'`), an `<audio>` / `<video>` element or selector, or a `MediaStream` through one shared Web Audio analyser. Must be called from a user gesture (the context is resumed there). The microphone is never routed to the speakers and is released on `stop()`; media stays audible after `stop()`. Also `disableAudio()`, `getAudio()`, `sample()` → `{ level, bass, freq, wave }`.
- Beat detection: `createBeatDetector({ threshold, cooldown, history, floor })` (pure), `onBeat(cb)`, and `bindBeat(el, effect, options)` — plays **any registered effect** on every beat.
- `<usa-audio source="#track | mic" label="…">` — renders (or uses your `[data-audio-toggle]`) an `aria-pressed` toggle button; children with `data-usa-beat="effect"` (`data-usa-beat-options` JSON) play that effect on beats; events `usa-beat`, `usa-audio-error` (`data-audio-error` on the host).
- While audio runs, `--usa-audio-level` / `--usa-audio-bass` (0–1) are set on `<html>` for CSS-driven reactions.
- Showcase: **Sound-reactive backgrounds** and **Beat-triggered effects** cards.

### Accessibility
- Audio only starts from a user gesture. Under reduced motion the visual effects are skipped, beats trigger no effects and the CSS variables stay at 0 (sound keeps playing).

## [5.5.0] - 2026-10-08

### Added
- **Generative backgrounds pack** (`use-scroll-animate/components/effects`, `registerGenerativeEffects()`, `GENERATIVE_FX`, kind `background`): `flow-field`, `voronoi`, `mesh-gradient`, `starfield`, `metaballs`, `contours` — Canvas 2D, options `colors`, `background`, `speed`, `quality` plus per-effect knobs (`count`, `seeds`, `blobs`, `stars`, `balls`, `levels`, `cell`…).
- `canvasBackground(el, ctx, { init, draw }, options)` — the shared runner, exported for custom generative effects: an `aria-hidden`, pointer-transparent canvas behind the content (`isolation: isolate`), renders only while visible (IntersectionObserver) and the tab is shown, resizes with the element, and adapts quality (render scale 0.35–1 drops on sustained slow frames, recovers on fast ones). Helpers `noise2()`, `hexRgb()`.
- Showcase: **Generative backgrounds** card (switch between all six).

### Accessibility
- Under reduced motion each background draws one static frame and never loops; canvases are `aria-hidden` and never take pointer events.

## [5.4.0] - 2026-10-08

### Added
- **`<usa-story template="…">`** (`defineStory()` from `use-scroll-animate/components/effects`; `defineEffectElements()` defines every element of the entry) — six scroll-storytelling templates:
  - `pin` — a sticky `[data-stage]` while `[data-step]` sections scroll past; the active step gets `data-active`, the stage `data-active-step="<i>"`.
  - `gallery` — a horizontal `[data-track]` slides sideways as you scroll down.
  - `zoom` — zoom-through: the stage scales up to `zoom="6"` and fades.
  - `compare` — before / after wipe driven by scroll, with a draggable, keyboard-accessible handle (`role="slider"`, ←/→, Shift for ×5, Home/End).
  - `counter` — `[data-count="12,480"]` numbers count up on entering view (separators, decimals, prefix / suffix kept).
  - `highlight` — the paragraph (or `[data-step]`) crossing the viewport center is highlighted.
- Every template sets `--usa-story-progress` (0–1), exposes `progress` / `step` / `update()` and fires `usa-story-step`. Helpers: `storyProgress(el)`, `formatCount(target, t)`, `STORY_TEMPLATES`.
- Showcase: new **[Scroll stories](./showcase/story.html)** page with all six templates full-page; gallery cards **Story: before / after**, **Story: data counters**, **Story: step highlight**. Gallery code tabs import from the card’s own entry.

### Accessibility
- Under reduced motion nothing slides or zooms (the gallery stacks vertically), counters show their final values immediately; counted numbers carry the final value as `aria-label`.

## [5.3.0] - 2026-10-08

### Added
- **Page-wide pack** (`use-scroll-animate/components/effects`, `registerPageEffects()`, `PAGE_FX`):
  - Transitions — `curtain`, `iris` (closes on the click point), `pixel-dissolve` (`cols` × `rows`), `blinds` (`slats`). Each covers the viewport, awaits `onCovered()` (swap your route / content there), optionally `hold`s, then reveals; `playEffect()` resolves when the page is visible again.
  - Persistent — `velocity-skew` (skews with scroll speed, eases back), `spotlight` (dims everything but a circle at the pointer), `edge-glow` (lights the viewport edge you scroll toward).
- Showcase: **Page transitions** and **Velocity skew & edge glow** cards.

### Accessibility
- Transition layers are `aria-hidden`; under reduced motion every transition becomes a 150 ms cross-fade that still calls `onCovered()`. `velocity-skew`, `spotlight` and `edge-glow` don’t run under reduced motion.

## [5.2.0] - 2026-10-08

### Added
- **Bounce & physics pack** (`use-scroll-animate/components/effects`, `registerPhysicsEffects()`, `PHYSICS_FX`): `bounce-in` (spring overshoot), `rubber-band`, `elastic-hover` (springy lift, persistent), `drop-bounce` (gravity + restitution), `gravity-text` (per-character drop, keeps `aria-label`), `spring-follow` (element springs toward the pointer), `bell-swing` (damped swing from the top).
- Physics helpers: `solveSpring({ stiffness, damping, mass, steps })` → progress samples + settle time, `springKeyframes(map, spring)`, `bounceKeyframes(restitution, steps)` — physical motion that still runs on the Web Animations API.
- Showcase: **Bounce & physics**, **Gravity text** and **Elastic hover & spring follow** cards.

### Accessibility
- Under reduced motion `bounce-in` / `drop-bounce` become a short fade; `rubber-band`, `bell-swing`, `gravity-text`, `elastic-hover` and `spring-follow` don’t move.

## [5.1.0] - 2026-10-08

### Added
- **New entry `use-scroll-animate/components/effects`** — the 5.x effect packs, all registered through `registerEffect()` and playable with `playEffect()`, `bindEffect()` or `<usa-fx>`: `registerAllEffects()`, `registerCardClickEffects()`, `EFFECT_PACKS`, `CARD_FX`, `CLICK_FX`, `fxLayer()`. Kept out of `components` / `components/lite` (lite stays under its 70 KB budget); the UMD bundle registers every pack.
- **Card effects 2.0**: `holo` (holographic foil + 3D tilt following the pointer), `glare-sweep`, `book-open`, `card-fan`, `topple`, `float-tilt`.
- **Click effects 2.0**: `shockwave`, `ink-splash`, `star-burst`, `jelly-press`, `ring-ripple`, `emoji-rain` — particles spawn from the click point in a fixed, `aria-hidden`, pointer-transparent layer.
- Showcase: **Holographic card**, **Card moves** and **Click effects 2.0** cards in the Effects category (code tabs import `components/effects`).

### Changed
- `bindEffect()` — a persistent effect (one that returns a cleanup) now *replaces* its previous run on re-trigger instead of stacking; every effect kind honours `reduced`.

### Accessibility
- Under reduced motion particles are skipped, presses fade instead of squashing, loops don’t start, `holo` keeps a static sheen.

## [5.0.0] - 2026-10-08

### ⚠ BREAKING CHANGES (see [docs/upgrading-5.md](./docs/upgrading-5.md); `npx usa-codemod-5 --write src`)
- **Modern-browser baseline**: Custom Elements, Web Animations, IntersectionObserver, ResizeObserver and constructable stylesheets are required (Chrome / Edge ≥ 111, Safari ≥ 16.4, Firefox ≥ 115, WebView2, Electron ≥ 24). The `experimental-webgl` context is no longer requested. View Transitions and scroll-driven animations remain progressive.
- `motionIntensity: 'off'` / `setMotionIntensity('off')` removed (ignored at runtime) → `motionSensitivity: 'minimal'`. `MotionIntensity` is `'low' | 'normal' | 'high'`; `MOTION_SCALE` has no `off`.
- `reducedMotion: 'no-preference'` removed (treated as `'user'`) — the OS setting is always honoured.
- `<usa-timeline scrub="js">` removed — `scrub` picks the JS engine automatically; `smooth="…"` opts into smoothing.
- Category entries (`use-scroll-animate/components/<category>`) no longer re-export `configureComponents`, `prefersReducedMotion`, `ComponentsConfig`, `UsaElement` — import them from `use-scroll-animate/components`.

### Added
- **Unified plugin-style effect registration** — new category `use-scroll-animate/components/fx`: `registerEffect({ name, kind, defaults, reduced, run })`, `registerEffects()`, `playEffect(el, name, options)`, `bindEffect(el, name, { trigger: 'click' | 'hover' | 'enter' | 'load' | 'loop' | 'manual' })`, `listEffects(kind?)`, `getEffect()`, `hasEffect()`, `EFFECT_KINDS`, `EFFECT_TRIGGERS`. Effects receive a context whose `animate()` applies reduced motion, motion sensitivity, intensity and the animation budget.
- **`<usa-fx effect="…" trigger="…">`** plays any registered effect on its child.
- **Built-in effects** (`BUILTIN_EFFECTS`): every timeline preset as an `enter` effect; attention seekers `pulse` · `pop` · `jelly` · `wiggle` · `heartbeat` · `bounce` · `flash` · `tada` · `shake`; click effects `burst` · `confetti` · `ripple`.
- `animateWithMotion(el, frames, options)` — the shared motion-aware `animate()` used by elements and effects.
- `<usa-motion-switch>` keeps its Off button (now motion sensitivity `minimal`); `setMotionLevel()`, `getMotionLevel()`, `MotionSwitchLevel`.
- Showcase: new **Effects (plugin API)** category — attention seekers, click effects, scroll entrances, `registerEffect()` live demo.
- **[docs/ROADMAP.md](./docs/ROADMAP.md)**: the 5.1 → 6.0 plan (card & click 2.0, bounce physics, page-wide, scroll storytelling, generative backgrounds, sound-reactive, cursor & gesture packs, theme packs & micro-interactions, JSON animation player, 6.0 cleanup).
- CDN examples now use `use-scroll-animate@5`.

## [4.9.0] - 2026-10-08

### Deprecated (removed in 5.0 — each warns once in the console)
- `configureComponents({ motionIntensity: 'off' })` and `setMotionIntensity('off')` → `motionSensitivity: 'minimal'` / `setMotionSensitivity('minimal')`. (`<usa-motion-switch>`'s Off button and restoring a saved level stay silent.)
- `configureComponents({ reducedMotion: 'no-preference' })` → removed; the OS setting is always honoured (`'user'` / `'reduce'`).
- `<usa-timeline scrub="js">` → `scrub` (automatic JS fallback) + `smooth="…"`.
- `configureComponents` / `prefersReducedMotion` / `ComponentsConfig` / `UsaElement` imported from category entries → import from `use-scroll-animate/components`.

### Added
- **Codemod** `npx usa-codemod-5 [--write] [paths…]` (new `bin`): rewrites all of the above in `.js/.ts/.jsx/.tsx/.vue/.svelte/.html/.astro` files; dry run by default.
- **[docs/upgrading-5.md](./docs/upgrading-5.md)** — removals, the 5.0 modern-browser baseline, what's new.
- `baselineReport()` / `warnBaseline()` (`components/a11y`): which 5.0-required (Custom Elements, WAAPI, IntersectionObserver, ResizeObserver, adoptedStyleSheets) and progressive (View Transitions, scroll-driven animations, WebGL) features this browser has.
- `withoutDeprecations(fn)` for library-internal calls.

## [4.8.0] - 2026-10-08

### Added
- **GPU particle presets** on `glQuad()` for `<usa-shader preset="…">`: `snow`, `fireflies`, `stars` (warp starfield), `bokeh`, `rain` — procedural in one fragment shader (no buffers, no per-particle JS). `PARTICLE_PRESETS`.
- **`<usa-post-fx effects="…" intensity="0.6">`** — chainable GPU post-processing over an `<img>`: `vignette` · `grain` · `chromatic` · `scanlines` · `crt` · `bloom` · `pixelate` · `duotone` · `glitch`. `POST_EFFECTS`, `postFxShader(list)` for your own `glQuad()`.
- **Unified WebGL fallback** — every preset has a still CSS rendering (`GL_FALLBACKS`, `glFallbackCss()`; `--usa-gl-fallback` on `<usa-shader>`), post-fx images get an approximate CSS filter (`--usa-gl-filter`).
- **Battery / fps adaptive quality** for all GL elements: resolution steps 100 % → 50 % → 35 % after two slow seconds (< 40 fps) and back after five good ones; battery saver (≤ 20 % and discharging, or Save-Data) caps at 30 fps and ≤ 60 % resolution. `quality="high"` opts out; `data-quality` reflects the scale. `glGovernor()`, `watchPowerSaver()`.
- `glQuad().render({ extra })` sets any float uniform; `resize(scale)` scales the drawing buffer.
- Showcase: **GPU particles** and **Post-processing** cards (Canvas & WebGL). All new shaders verified to compile in Chromium (SwiftShader).

## [4.7.0] - 2026-10-08

### Added
- **Native shell bridges** — new entry `use-scroll-animate/components/bridge` (also on `UsaComponents` in the UMD build): `connectNativeShell()` syncs the host app's **reduce motion**, **light / dark / high-contrast theme** and **accent color** (and optional motion-sensitivity level) into every `<usa-*>` component. JSON protocol `usa:ready` / `usa:request-settings` / `usa:settings` over WebView2 web messages, `window.postMessage` or `window.usaNative.apply()`; incoming values validated. Helpers `detectNativeHost()`, `postToNative()`, `parseNativeSettings()`, `applyNativeSettings()`; event `usa:native-settings`.
- **Official samples** in [examples/native](./examples/native/): **WinUI 3** (`UISettings.AnimationsEnabled`, accent, high contrast → `PostWebMessageAsJson`), **.NET MAUI** (Android animator scale, iOS Reduce Motion, Windows `UISettings`, `RequestedThemeChanged` → `EvaluateJavaScriptAsync`), **Flutter** (`MediaQuery.disableAnimations`, brightness, high contrast via a `UsaBridge` JavaScriptChannel), sharing one web page.
- Showcase: **connectNativeShell()** card (Page & app-wide) — simulate host messages on a demo tile.
- Docs: "Native shell bridge" in [docs/hybrid-apps.md](./docs/hybrid-apps.md).

## [4.6.0] - 2026-10-08

### Added
- **Playground 2.0** ([showcase/playground.html](https://harrisoncn.github.io/Motionary/showcase/playground.html)):
  - **Keyframe track editor** — one lane per timeline step on a ms ruler; drag a bar to move it, drag its right edge to change duration (50 ms snapping), arrow keys (Shift = resize) for keyboard users; preset, label, start and duration fields; **Play timeline** previews it with a real `<usa-timeline>`.
  - **Save / share presets** — named presets in localStorage, share links now carry the tracks (old links still open), portable preset JSON (`Copy preset JSON` / `Import JSON…`).
  - **Export as `<usa-timeline>`** — new code tab with declarative markup (`data-tl`, absolute `data-at`, `data-duration`) plus the `defineTimeline()` import.
- `showcase/playground-core.js`: `newTrack`, `normalizeTracks`, `tracksDuration`, `trackBar`, `dragTrack`, `timelineMarkup`, `listPresets` / `savePreset` / `loadPreset` / `deletePreset`, `presetToJSON` / `presetFromJSON` (pure, unit-tested).

## [4.5.0] - 2026-10-08

### Added
- **Shared rAF scheduler** — every component loop now runs on one `requestAnimationFrame` per frame (batched, ordered; a throwing callback no longer starves the others). New entry `use-scroll-animate/components/perf`: `onFrame(fn)`, `schedulerStats()`.
- **Animation budget & auto-degrade** — `setAnimationBudget(n)` / `animationBudget()` / `activeAnimations()`; `autoDegrade({ minFps, maxActive, sample, patience, recovery, onChange })` steps motion to `low` and halves the budget while fps drops or too many animations run, restores when frames recover, dispatches `usa:degrade`.
- **On-demand CSS** — new entry **`use-scroll-animate/components/lite`**: the whole library without inlined CSS; each category's `dist/components/<cat>.css` is linked the first time one of its elements connects. **≈ 62 KB gzip** for everything (vs ≈ 79 KB), CI budget **≤ 70 KB**. `onDemandStyles(base)`, `loadCategoryStyles(cat, base)`, `categoryOf(tag)`, `loadedStyles()`.
- Showcase: **autoDegrade()** card (Page & app-wide) — stress 120 animations, toggle a budget, watch scheduler stats.
- Docs: [docs/performance.md](./docs/performance.md).

## [4.4.0] - 2026-10-08

### Added
- **Accessibility toolkit** — new entry `use-scroll-animate/components/a11y` (also re-exported from `use-scroll-animate/components`):
  - **Motion-sensitivity levels** `setMotionSensitivity('full' | 'gentle' | 'minimal' | 'static', persist?)`, `restoreMotionSensitivity()`, `getMotionSensitivity()`, `motionAllowed(kind)`, `MOTION_SENSITIVITY`. `gentle` strips spins, zooms, skews and 3D from every component animation (vestibular-safe); `minimal` = fades only; `static` = no animation at all (also stops page CSS animations). `configureComponents({ motionSensitivity })` and `adaptKeyframes(frames, level)` for your own WAAPI code.
  - **Static alternatives** — `STATIC_ALTERNATIVES` documents the static rendering of every category; `staticAlternative(root)` freezes a subtree at its final state.
  - **aria-live conventions** — one shared polite (`role="status"`) and one assertive (`role="alert"`) region; `announce(message, { politeness, dedupe })`, `liveRegion()`.
  - **`auditMotionA11y(root)`** — focusable-in-`aria-hidden`, unnamed widget roles, sliders without `aria-valuenow`, `<img>` without `alt`, assertive regions outside alerts, endless animations without a motion control (WCAG 2.2.2).
- **Automated a11y regression tests**: every `<usa-*>` element is mounted at all four sensitivity levels and audited (`test/a11y-regression.test.ts`).
- Showcase: **setMotionSensitivity()** card (Page & app-wide) — replay a spin-zoom entrance at each level, announce, audit the page.
- Docs: levels, static alternatives, live-region conventions and the audit in [docs/accessibility.md](./docs/accessibility.md).

### Fixed
- `<usa-cursor>` under reduced motion / on touch no longer keeps author content inside its `aria-hidden` host (found by the new audit).

## [4.3.0] - 2026-10-08

### Added
- **`splitText(el, { by: 'char' | 'word' | 'line' })`** in `use-scroll-animate/components/text` — `Intl.Segmenter`-aware splitting (emoji / grapheme clusters, Chinese & Japanese word boundaries), Arabic-script words kept whole so shaping survives, RTL aware, inline markup preserved; returns `{ units, chars, words, lines, revert() }`. Lines are re-measured on resize.
- **`splitTimeline(el, options)`** — turns the split units into a `timeline()` (preset, stagger, duration, easing tokens) with `from: 'start' | 'end' | 'center' | 'edges' | 'random'`; `.play()` or `.scrub(section)`.
- Helpers `splitOrder()`, `graphemes()`, `splitWords()`, `JOINING_SCRIPT`.
- `<usa-split-text>` upgraded: `by="lines"` and `from="center|edges|end|random"` attributes, now built on `splitText()`.
- Showcase: **splitText()** card (Text) — Latin + emoji, Chinese and Arabic RTL lines, replay from start / center / edges / random.

## [4.2.0] - 2026-10-08

### Added
- **Motion design tokens** — new entry `use-scroll-animate/components/tokens` (also re-exported from `use-scroll-animate/components`): one duration / easing / spring scale as CSS custom properties (`--usa-duration-fast`, `--usa-easing-emphasized`, `--usa-spring-bouncy-stiffness`…), W3C Design Tokens (DTCG) JSON and JS values.
  - `MOTION_TOKENS` (durations `instant`→`slowest`, easings `standard` · `emphasized` · `decelerate` · `accelerate` · `spring` · `bounce`, springs `gentle` · `snappy` · `bouncy` · `wobbly` · `stiff`).
  - `applyMotionTokens(partial?, root?)` (writes the vars, sets the active scale, returns undo), `motionToken()`, `motionVar()`, `getMotionTokens()`.
  - `importMotionTokens(json)` reads **Figma Tokens / Tokens Studio** (`value` / `type`), **Style Dictionary** (nested `value`) and **DTCG** (`$value` / `$type`, incl. `transition` composites) exports; `motionTokensToCss()`, `motionTokensToVars()`, `motionTokensToJSON()`.
  - Prebuilt `docs/motion-tokens.css` and `docs/motion.tokens.json`; guide in [docs/motion-tokens.md](./docs/motion-tokens.md).
- `timeline()` steps and defaults accept token names: `{ duration: 'slow', easing: 'spring' }`.
- Showcase: **applyMotionTokens()** card (Page & app-wide) — play a stagger at `fast` / `normal` / `slow` with any easing token.

## [4.1.0] - 2026-10-08

### Added
- **Native scroll-driven scrub** — `timeline().scrub(el)` now runs on the browser's `ViewTimeline` (default; `el` moving through the viewport, range `cover`) or `ScrollTimeline` (`{ source: 'scroll' }`; `el` is the scroll container) when available. Each step becomes one scroll-driven animation over its slice of the range, so the playhead is driven off the main thread with no per-frame JS.
- `scrub()` options: `source` (`'view'` · `'scroll'`), `engine` (`'auto'` · `'native'` · `'js'`), `axis` (`block` · `inline` · `x` · `y`). The returned stop function carries `.native`.
- `supportsNativeScrub(source?)` (main entry and `components/timeline`); `ScrubHandle` type.
- `<usa-timeline scrub>` uses the native engine (sets `data-native`); `scrub="scroll"`, `scrub="js"` and `smooth="0.2"` tune it.
- JS fallback (rAF-throttled scroll listener) for browsers without scroll-driven animations and whenever JS is needed: `smooth`, `offset`, `call()` cues, `onUpdate`, `engine: 'js'`. The fallback now also supports `{ source: 'scroll' }` and horizontal axes.
- Showcase: **supportsNativeScrub()** card — a scroll box scrubbing a three-step timeline, showing which engine runs it (verified in Chromium: native ScrollTimeline).

### Changed
- `<usa-timeline scrub>` no longer smooths by default (`smooth` was 0.2) so it can run natively; add `smooth="0.2"` for the previous feel.

## [4.0.1] - 2026-10-08

### Fixed
- **`<usa-mask-reveal>` never revealed in Chromium** (trigger `view`): Chromium's IntersectionObserver honours the target's own `clip-path`, so a fully clipped element never reported as intersecting. It now waits hidden with `opacity: 0`, and the clip-path animation uses `fill: 'both'` so the closed mask also covers the `delay`.
- **`<usa-timeline trigger="click">` was invisible until first clicked** — it now shows the finished composition and replays from the start on click, `Enter` or `Space` (focusable by default).
- **WebGL elements (`<usa-shader>`, `<usa-distort>`, `<usa-liquid>`)** only resized their canvas on window resize; they now follow their own size with a `ResizeObserver` (grid reflow, card expand, sidebars).
- **`<usa-handwriting>`** keeps its intrinsic size when a page has a global `svg { width: … }` icon rule.
- **Solid:** the `use:usa` directive (`components/solid`) and the `use:scrollAnimate` directive (`/solid`) now track their accessor with `createRenderEffect` — signals update props / options / handlers without calling `refresh()`; listeners are removed on cleanup.
- **Showcase (checked in headless Chromium at 1280 px and 390 px):** demo SVGs (line drawing, handwriting, `morphTo()`) were squashed to 20 px by the showcase's global icon rule; the pinch-zoom and mask-reveal demos used undefined CSS classes (text overflowed the tile); the header hid the Playground / Store links on phones; deep links to `#c-carousel-3d` (ids with digits) did not resolve; the playground's copy / share buttons threw an unhandled rejection when clipboard access was denied and gave no feedback; stale “v2” / “v3.0” kickers and a Chinese phrase in the English category text.

### Tests
- New `test/fixes-4-0-1.test.ts` regression suite; `<usa-mask-reveal>` and Solid adapter tests updated.

## [4.0.0] - 2026-10-07

4.0 completes the 3.x release train by consolidating overlapping APIs. Every removal has a drop-in replacement that shipped during 3.x — see **[Upgrading to 4.0](./docs/upgrading-4.md)** (run your app on 3.9 first: it warns once wherever removed APIs are used).

### ⚠ Breaking changes
- **`sequence()` removed** from `use-scroll-animate` → use **`timeline()`**, now also exported from the root entry (`import { timeline } from 'use-scroll-animate'`, `ScrollAnimate.timeline` in the UMD build) alongside `resolvePosition` and `TIMELINE_PRESETS`. `SequenceStep` / `SequenceOptions` / `SequenceController` types removed (use `Timeline`, `TimelineOptions`, `TimelineStepOptions`).
- **`connectedAnimation()` removed** from `components/transitions` → use **`sharedTransition(update)`** with `data-shared="id"` (`components/layout`; View Transitions API + FLIP fallback). `ConnectedOptions` type removed.
- **`<usa-flip-list>` / `defineFlipList()` removed** from `components/transitions` → use **`<usa-auto-animate>` / `autoAnimate()`** (`components/layout`), which also animates additions, removals and size changes. `flip()` stays.
- CDN snippets in docs and the showcase now point at `use-scroll-animate@4`.

### Changed
- The Animation Store's timeline recipe, the vanilla example, README (EN / 中文 / 日本語), API docs and the AOS / GSAP migration guides use `timeline()`.
- The component gallery's transitions category shows a `flip()` demo instead of the removed helpers.

### Docs
- New **[docs/upgrading-4.md](./docs/upgrading-4.md)** (step-by-step migration with before / after code).
- New **[docs/ROADMAP.md](./docs/ROADMAP.md)** — the post-4.0 plan (v4.1 → v5.0).

### Migration
| 3.x | 4.0 |
|---|---|
| `sequence([{ target: '.a' }, { target: '.b', gap: -200 }], { trigger: '.hero' })` | `timeline().to('.a', 'fade-up').to('.b', 'fade-up', { at: '-=200' })` + play on view / `scrub()` |
| `connectedAnimation(thumb, detail)` | `sharedTransition(() => { … })` with `data-shared="id"` on both |
| `<usa-flip-list>` | `<usa-auto-animate>` |

npm: **4.0.0 is published as `latest`**; 3.x remains installable as `use-scroll-animate@3`.

## [3.9.0] - 2026-10-07

### Added
- **Effect packs** — new category `use-scroll-animate/components/packs`: ready-made motion for whole page types. Mark elements with `data-role` and apply a pack with `<usa-pack name="…">` or `applyPack(name, root)` (returns undo):
  - `ecommerce` — `product` (reveal + lift), `add-to-cart` (press + fly to cart), `cart` (bump), `price` (count up), `badge` (pulse)
  - `portfolio` — `project`, `heading`, `stat`, `contact`
  - `dashboard` — `card`, `stat`, `alert`, `action`
  - `game` — `button`, `score`, `item` (float), `hit` (shake), `reward`
  - `landing` — `hero`, `feature`, `cta`, `logo`, `stat`
  - Helpers: `flyToCart(from, to)` (arc flight + cart bump), `countUp(el)` (keeps currency / separators / decimals, accessible label), `PACKS`, `PACK_PRIMITIVES`.
- Reduced motion: packs leave content static (numbers show their final value, no flights / pulses / floats).
- Showcase: new **Effect packs** gallery category with a live demo per pack and a `flyToCart()` demo.

### Deprecated (removed in 4.0)
- `sequence()` → `timeline()` (since 3.1).
- `connectedAnimation()` → `sharedTransition()` (since 3.6).
- `<usa-flip-list>` / `defineFlipList()` → `<usa-auto-animate>` / `autoAnimate()` (since 3.6).

Each logs a one-time console warning linking to the new **[Upgrading to 4.0](./docs/upgrading-4.md)** guide.

## [3.8.0] - 2026-10-07

### Added
- **Svelte** — `use-scroll-animate/components/svelte`: `use:usa={{ props, on }}` action (sets DOM properties, binds `usa:*` events with update / destroy; works in Svelte 3, 4 and 5) and `defineUsa(categories?)` (client-only, SvelteKit-safe).
- **Solid** — `use-scroll-animate/components/solid`: `use:usa` directive (`refresh()` / `destroy()`), `defineUsa()`, `SolidUsaIntrinsicElements` JSX types; native `prop:` / `on:usa:change` documented.
- **Angular** — `use-scroll-animate/components/angular`: `usaInitializer(categories?)` for `APP_INITIALIZER`, `defineUsa()`, `usaDetail($event)`; `CUSTOM_ELEMENTS_SCHEMA` + `[prop]` / `(usa:event)` binding documented. No `@angular/*` import.
- Shared framework-neutral `bindUsa(el, { props, on })` / `usaEventName()` (exported from all three entries).
- **Docs**: new [docs/hybrid-apps.md](./docs/hybrid-apps.md) — .NET MAUI (`HybridWebView`, `BlazorWebView`), Flutter (`webview_flutter` / `flutter_inappwebview`, `JavaScriptChannel`), Electron (context isolation, preload bridge), Tauri v2 (strict CSP, `invoke`), with native ↔ web event bridges and OS reduced-motion mirroring; `docs/frameworks-ssr.md` gains Svelte, Solid and Angular sections.

## [3.7.0] - 2026-10-07

### Added
- **Visual playground** — [`showcase/playground.html`](./showcase/playground.html) (no build, dogfoods `dist/components.js` with a CDN fallback):
  - **Compose**: stack effect layers around a card, button, heading or image — scroll reveal, 3D tilt, magnetic, spring, mask reveal, depth, swipeable, click ripple, shader background, glitch and gradient text — and reorder or remove them.
  - **Tweak**: every attribute has a live control (selects, sliders, toggles); the preview re-renders instantly, with a Replay button.
  - **Export**: HTML (CDN, no build), ES module (per-category imports with the right `define*Components()`), React (JSX via `components/jsx` types) and Vue (`isCustomElement` hint) code, copy to clipboard.
  - **Share**: the composition is encoded in the URL hash (`encodeState()` / `decodeState()`), so a link reproduces it.
  - English / 中文, keyboard accessible controls, honours `prefers-reduced-motion` (shows a notice; effects render their final state).
- Pure, tested playground core in `showcase/playground-core.js` (`PLAYGROUND_EFFECTS`, `composeMarkup()`, `playgroundSnippets()`); the component gallery links to the playground.

## [3.6.0] - 2026-10-07

### Added
- **Layout animation** — new category `use-scroll-animate/components/layout`:
  - `autoAnimate(parent, { duration, easing, scale })` and `<usa-auto-animate>` — zero-config list / grid reflow: added children fade-scale in, removed children fade out in place (as positioned ghosts), moved or resized ones glide with FLIP (sort, filter, insert, container resize); `enable()` / `disable()` / `stop()`.
  - `<usa-masonry>` — masonry grid (`columns` or `min` column width, `gap`): shortest-column placement, items glide when the width, the set of items or their sizes change (ResizeObserver); CSS multi-column before JS runs.
  - `sharedTransition(update, root?, opts)` — shared-element transitions: elements with the same `data-shared="id"` before and after `update()` morph into each other via the View Transitions API (`view-transition-name` assigned per id) with a FLIP fallback.
  - Pure helpers `flipFrames()`, `masonryLayout()`.
- Reduced motion: layout changes apply instantly, masonry does not glide, shared transitions just run `update()`.
- Showcase: new **Layout animation** gallery category (interactive add / shuffle / remove, masonry, shared-element thumbnails → detail).

## [3.5.0] - 2026-10-07

### Added
- **3D & depth** — new category `use-scroll-animate/components/depth`:
  - `<usa-cube>` — CSS 3D cube from up to six children (front, right, back, left, top, bottom): drag / swipe (via `gesture()`), arrow keys, `autoplay` (pauses on hover / focus), `show(face | index)`, `next()`, `prev()`; spring-driven, shortest-path rotation; only the front face is exposed to assistive tech; `usa:change`.
  - `<usa-depth>` — layered depth parallax: `data-depth` (-1…1) layers shift and scale from `source="pointer | orientation | scroll"` (combinable), `strength`, optional scene `rotate`; `requestPermission()` for iOS motion sensors.
  - `deviceTilt(cb, { range, smooth })`, `orientationToTilt()`, `requestOrientationPermission()`, `supportsOrientation()` — device-orientation tilt helpers.
- The 3D ring carousel stays `<usa-carousel-3d>` (in `components/cards`) and is cross-linked from the new category.
- Reduced motion: the cube switches faces instantly with no drag-rotate or autoplay; depth layers stay flat.
- Showcase: new **3D & depth** gallery category (cube, depth scene, gyroscope demo).

## [3.4.0] - 2026-10-07

### Added
- **Canvas & WebGL** — new category `use-scroll-animate/components/webgl` (no three.js; one tiny single-quad runner):
  - `<usa-shader>` — GPU shader backgrounds behind content: presets `gradient`, `plasma`, `waves`, `aurora`, or your own GLSL in `<script type="x-shader/x-fragment">` (uniforms `u_time`, `u_resolution`, `u_mouse`, `v_uv`); `speed`.
  - `<usa-distort>` — hover image distortion with RGB split around the pointer.
  - `<usa-liquid>` — liquid / ripple images: clicks send up to four water ripples through the image, hover wobbles; `strength`.
  - `glQuad(canvas, fragment)` (returns `{ render, resize, texture, dispose }` or `null`), `supportsWebGL()`, `fragmentSource()`, `SHADERS`.
- **Graceful fallback**: without WebGL, when a shader fails to compile, or for a cross-origin image without CORS, the canvas is removed and `data-fallback="webgl | image | no-image"` is set — `<usa-shader>` keeps its CSS gradient, images stay visible (`<usa-distort>` falls back to a CSS hover zoom).
- Performance: renders only while in view and the tab is visible, DPR capped at 2, contexts released on disconnect.
- Reduced motion: a single static frame, no animation loop.
- Showcase: new **Canvas & WebGL** gallery category (shader presets, distortion, liquid image, live `glQuad()` demo) with a generated demo photo in `showcase/assets/`.

## [3.3.0] - 2026-10-07

### Added
- **SVG** — new category `use-scroll-animate/components/svg`:
  - `<usa-draw>` — line drawing for every stroke of the SVG inside (normalised `pathLength`, no `getTotalLength()`): `trigger` (`view` · `hover` · `click` · `scrub`), `duration`, `stagger`, `fill`, `repeat`; `progress`, `play()`, `usa:complete`.
  - `<usa-morph>` — path morph through `paths="A | B | C"` on `click` (keyboard accessible) · `hover` · `view` · `auto`; same-structure paths morph point by point, others switch at the midpoint.
  - `<usa-mask-reveal>` — clip-path mask reveals: `circle`, `diamond`, `star`, `iris`, `wipe`, `wipe-up`, origin `at`, `trigger`, `repeat`.
  - `<usa-anim-icon>` — animated stroke icons (`bell`, `heart`, `check`, `arrow`, `star`, `gear`, `search`, `download`) on hover / focus, click, view or loop; decorative unless `label` is set.
  - Helpers: `morphTo()`, `interpolatePath()`, `pathsCompatible()`, `drawLines()`, `MASK_SHAPES`, `ANIM_ICONS`.
- Reduced motion: drawings appear complete, morphs switch instantly (`auto` does not cycle), masks are not applied, icons stay still.
- Showcase: new **SVG** gallery category (draw, morph, mask, icons, `morphTo()` demo).

## [3.2.0] - 2026-10-07

### Added
- **Gestures** — new category `use-scroll-animate/components/gesture`:
  - `gesture(el, handlers, options)` — one Pointer Events recognizer for **pan** (`dx`, `dy`, `vx`, `vy`, `first`, `last`), **swipe** (direction + velocity), **pinch** (two pointers, or Ctrl/⌘ + wheel / trackpad pinch), **long-press**, **tap** and **double-tap**; `axis` lock keeps native scrolling on the other axis. Release velocities go straight into springs: `spring.set(0, vx)`. Pure helpers `swipeDirection()` and `pinchScale()` are exported.
  - `<usa-swipeable>` — swipe-to-dismiss / swipe actions: follows the finger (rubber-banded past `distance`), flies out on a swipe, springs home otherwise; `axis`, `distance`, `preset`, `dismiss`; Delete / arrow keys; cancelable `usa:swipe`, `usa:dismiss`.
  - `<usa-pinch-zoom>` — pinch / Ctrl + wheel zoom, pan while zoomed, double-tap toggle, springs back inside bounds; `min`, `max`, `double-tap`; `+` / `-` / `0` keys; `usa:zoom`.
- Reduced motion: no follow or fly-out animation (events still fire), zoom changes instantly.
- Showcase: new **Gestures** gallery category with a live `gesture()` + spring demo.

## [3.1.0] - 2026-10-07

### Added
- **Timeline & choreography** — new category `use-scroll-animate/components/timeline`:
  - `timeline()` — one playhead for many WAAPI animations: `.to(target, keyframes | preset, { at, duration, easing, stagger })`, `.label()`, `.call()`, `play()`, `reverse()`, `pause()`, `seek(ms | label)`, `progress(p)`, `scrub(section, { smooth })` and `cancel()`. Positions: `'>'` (chain, default), `'<'` (with previous), `'-=200'` (overlap), `'+=100'` (gap), `'<+=50'`, `'label+=100'` or absolute ms (`resolvePosition()` is exported).
  - `TIMELINE_PRESETS`: `fade`, `fade-up/down/left/right`, `scale`, `blur`, `rotate`, `clip-up`, `clip-right`.
  - `<usa-timeline>` — declarative: `data-tl` children become steps (`data-at`, `data-duration`, `data-label`); `trigger` (`view` · `click` · `manual`), `scrub`, `overlap`, `stagger`, `repeat`; `usa:complete`.
- Reduced motion: timelines jump to their end state, scrub is disabled; without WAAPI the final frames are applied.
- Showcase: new **Timeline & choreography** gallery category (declarative demo + interactive play / reverse / scrub slider).

## [3.0.0] - 2026-10-07

3.0 removes what 2.9 deprecated. Every change has a drop-in replacement — see **[Upgrading to 3.0](./docs/upgrading-3.md)** (run your app on 2.9 first: it warns once wherever old usage is found).

### ⚠ Breaking changes
- **`variant` no longer selects a component's kind.** `<usa-spinner>`, `<usa-check>`, `<usa-dialog>` and `<usa-acrylic>` use **`kind`** (`<usa-spinner kind="windows">`, `<usa-dialog kind="drawer-end">`, `<usa-acrylic kind="mica">`); `variant` on every element now only selects a style variant (`minimal`, `neon`, `glass`, `brutalist`, `fluent`, `material`). The `spinner.variant` property is removed (use `.kind`); internal state attributes are now `data-kind`.
- **Removed the legacy transform-based parallax** of the scroll engine: the `parallax` option of `observe()` / `animate()`, the `data-sa-parallax-x|y|rotate|scale|speed` attributes (also on `<scroll-animate>`) and the `ParallaxOptions` type. Use `parallax(el, { speed })` (writes `translate` + `--sa-parallax`, composes with entrance animations) or `progressVar`.
- **Node ≥ 20** for SSR imports (`engines`); Node 18 is end-of-life.
- CDN snippets in docs and the showcase now point at `use-scroll-animate@3`.

### Changed
- The scroll core is smaller without the legacy parallax path (`progress` tracking now only runs for `onProgress` / `progressVar`).
- `examples/vanilla` uses `parallax()`.

### Migration
| 2.x | 3.0 |
|---|---|
| `<usa-spinner variant="dots">` | `<usa-spinner kind="dots">` |
| `<usa-check variant="error">` | `<usa-check kind="error">` |
| `<usa-dialog variant="sheet">` | `<usa-dialog kind="sheet">` |
| `<usa-acrylic variant="mica">` | `<usa-acrylic kind="mica">` |
| `spinner.variant = 'ring'` | `spinner.kind = 'ring'` |
| `observe(el, { parallax: { y: 80 } })` / `data-sa-parallax-y="80"` | `parallax(el, { speed: 0.2 })` or `progressVar: '--p'` + CSS |

## [2.9.0] - 2026-10-07

### Added
- **React wrappers** `use-scroll-animate/components/react`: `createUsaComponents(React)` returns a typed wrapper for every `<usa-*>` element (`UsaButton`, `UsaCard`, `UsaToggle`, …) that sets properties (`checked`, `value`, `state`, `open`, …), forwards `ref` and maps `onUsaChange` / `onUsaDragEnd`-style props to `usa:*` events (works on React 18 and 19). `USA_TAGS`, `eventName()`, `pascal()`.
- **Vue integration** `use-scroll-animate/components/vue`: `isUsaElement` (`compilerOptions.isCustomElement`) and `UsaPlugin` (`app.use(UsaPlugin, { categories })`).
- **JSX types** `use-scroll-animate/components/jsx`: `UsaIntrinsicElements` / `UsaTag` / `UsaAttributes` to type raw `<usa-*>` tags in React, Preact or Solid JSX.
- **Lazy per-component registration** `use-scroll-animate/components/lazy`: `lazyDefine()` watches the DOM and dynamically imports only the categories whose tags are used (one chunk per category); `defineUsed(root)`, `loadCategory(cat)`, `categoryOfTag(tag)`.
- **Accessibility audit**: automated sweep that mounts every `<usa-*>` element in normal, reduced-motion and motion-`off` modes and checks roles / focusability of interactive elements and `aria-hidden` on decorative layers; [`docs/accessibility.md`](./docs/accessibility.md) (motion, keyboard map, roles & states, transparency).
- **Guides**: [`docs/frameworks-ssr.md`](./docs/frameworks-ssr.md) — Next.js (App Router), Astro (incl. MPA view transitions), Vue / Nuxt, Svelte, Solid, Angular, lazy loading.
- **Theme tokens** documented: `--usa-accent`, `--usa-accent-text`, `--usa-surface`, `--usa-text`, `--usa-radius`, `--usa-border`, `--usa-shadow`, `--usa-blur`, `--usa-font`, `--usa-motion`.
- **Perf benchmark** `npm run bench` (`scripts/bench.mjs`, jsdom: define + mount/unmount N of every element) and size budgets for the new entries.
- **Showcase**: every card's parameter controls now flow into the generated code (HTML / ESM / React / Vue / desktop tabs) so what you tweak is what you copy; category navigation covers all 11 categories.

### Changed
- `COMPONENT_CATEGORIES` lives in a dependency-free module (re-exported unchanged) so the lazy loader and framework helpers do not pull in every component.

### Deprecated (removed in 3.0)
- `variant` as the **kind** selector of `<usa-spinner>`, `<usa-check>`, `<usa-dialog>` and `<usa-acrylic>` → use the new `kind` attribute / `.kind` property (`<usa-spinner kind="windows">`). `variant` is reserved for style variants. Old usage keeps working in 2.x with a one-time console warning.
- The transform-writing `parallax` option of `observe()` / `data-sa-parallax-*` attributes → use `parallax(el, { speed })` (CSS-variable based, composes with entrance transforms) or `progressVar`. One-time console warning.
- See [docs/upgrading-3.md](./docs/upgrading-3.md).

### Deferred
- Pixel-based visual regression tests need real browsers (Playwright) in CI; deferred to a later release (the jsdom suite covers behaviour, ARIA and reduced motion).

## [2.8.0] - 2026-10-07

### Added
- **Text effects** (in `components/text`): `<usa-wave-text>` (travelling letter wave), `<usa-glitch>` (RGB-split slice glitch, always / hover), `<usa-gradient-text>` (flowing multi-colour gradient fill), `<usa-handwriting>` (text draws itself stroke by stroke, then fills; `usa:complete`), `<usa-scroll-highlight>` (words light up as you read down the page, or `mode="marker"` highlighter sweep). Animated copies are `aria-hidden` with a plain screen-reader copy.
- **Backgrounds** (in `components/background`): `<usa-grid-glow>` (line grid lit around the pointer), `<usa-blobs>` (fluid morphing colour blobs), `<usa-water-ripple>` (interactive canvas water ripples, `drop(x, y)`), `<usa-dot-network>` (dot grid that swells and links to the pointer). Canvas effects run only while visible and the tab is shown, DPR ≤ 2.
- **Windows Fluent preset** `fluentPreset({ reveal, mica, selector })` (in `components/background`): `fluent` variant page-wide (Segoe UI Variable, Windows 11 accent, radii), Mica-style window tint, Acrylic on `.usa-acrylic` / `[data-acrylic]`, and **Reveal highlight** on buttons / `[data-fluent-reveal]`; returns an undo function.
- **WinUI 3 + WebView2 sample app** in [`examples/webview2-winui/`](./examples/webview2-winui/) (Windows App SDK, native Mica backdrop, `SetVirtualHostNameToFolderMapping`, `components.umd.js` + `fluentPreset()`), documented in `docs/windows-apps.md`.
- Reduced motion: wave / glitch / gradient flow stop, handwriting and highlights appear complete, backgrounds are static, no Reveal tracking; reduced transparency keeps materials solid.
- Showcase: the new text and background demos in their categories, plus a `fluentPreset()` card.

## [2.7.0] - 2026-10-07

### Added
- **Page & app-wide effects** — new category `use-scroll-animate/components/page` (+ `components/page.css`):
  - **Page transitions** on the View Transitions API: `pageTransition(update, { effect })` for SPA route changes — `fade`, `slide` / `slide-left` / `slide-right` / `slide-up`, `circle` (reveal from the click point), `blinds`, `pixel` (stepped dissolve), `zoom`; `enableMpaTransitions(effect)` for multi-page sites (`@view-transition { navigation: auto }`); `themeTransition(apply)` circle-reveal theme switch. Falls back to an instant update (optional cross-fade) without View Transitions.
  - `<usa-cursor mode="dot | trail | magnetic | glow">` custom cursors (fine pointers only, `hide-native`).
  - `smoothScroll()` (inertial wheel smoothing, touch/keyboard stay native) and `scrollToTarget()` (spring timing).
  - `<usa-fullpage>` full-screen snapping sections with keyboard paging and dot navigation.
  - `<usa-loading-bar>` + `loadingBar.start() / set() / done() / track(promise)` top loading bar (the scroll progress bar remains `<usa-scroll-progress>`).
  - `<usa-back-to-top>` with a reading-progress ring, spring scroll and focus return.
  - `<usa-ambient effect="particles | snow | stars | noise | gradient">` page-wide ambient layer (scroll-driven gradient, canvas paused in hidden tabs).
  - `<usa-splash>` launch / splash screen (`fade`, `scale`, `slide-up`, `circle` exit; `min` duration; `manual` + `done()`).
  - `<usa-auto-skeleton loading>` automatic skeletons from the existing markup.
  - **Global motion intensity**: `setMotionIntensity('off' | 'low' | 'normal' | 'high', persist?)`, `restoreMotionIntensity()`, `getMotionIntensity()`, `configureComponents({ motionIntensity })` and the `<usa-motion-switch>` control. It scales every component animation (and `spring()`), sets `--usa-motion` / `data-usa-motion` on `<html>`, and `off` behaves like `prefers-reduced-motion`.
  - Reduced motion: transitions update instantly, no cursor / smooth scrolling / ambient animation, instant jumps.
- Showcase: **Page & app-wide** category with live page-transition, theme reveal, cursor, ambient, splash, loading-bar, auto-skeleton, fullpage and motion-intensity demos.

## [2.6.0] - 2026-10-07

### Added
- **Style variants** for every component: `variant="minimal | neon | glass | brutalist | fluent | material"` on any `<usa-*>` element, `data-usa-variant` on any ancestor, or `setVariant()` for the whole app. Variants set shared design tokens (`--usa-accent`, `--usa-accent-text`, `--usa-surface`, `--usa-text`, `--usa-radius`, `--usa-border`, `--usa-shadow`, `--usa-blur`, `--usa-font`) that the components read (existing `<usa-toggle>`, `<usa-progress>`, cards, checkbox… now use `--usa-accent`). `fluent` follows the Windows 11 palette (light/dark), `material` Material 3. `defineComponents()` injects the token sheet; it is also in `components.css`.
- **UI components** — new category `use-scroll-animate/components/ui` (+ `components/ui.css`):
  - `<usa-tabs>` (sliding spring indicator, `line` / `pill`, roving tabindex, panels slide in from the direction of travel),
  - `<usa-drawer>` (left / right / top / bottom, spring in, drag / swipe to close, backdrop, Esc, focus return),
  - `<usa-bottom-sheet>` (snap points, inertia, drag-down-to-dismiss, grabber),
  - `<usa-pull-refresh>` (rubber-band pull, `usa:refresh` with `detail.done()`, `aria-busy` + status),
  - `<usa-fab>` (speed dial: up / down / left / right / radial, staggered spring, `aria-expanded`, inert while closed),
  - `<usa-navbar>` (auto-hide on scroll down, show on scroll up, `shrink`, page or `target` scroller),
  - `<usa-slider>` (form-associated `role="slider"`, spring thumb, value bubble, full keyboard),
  - `<usa-rating>` (hover preview, spring pop, number keys, `readonly`, form value),
  - `<usa-tooltip>` (spring-in, flips to stay on screen, `aria-describedby`),
  - `<usa-popover>` (click-to-open, spring from the trigger, Esc / outside click, focus return),
  - `<usa-badge>` (spring bump on change, `99+`, `dot`, `pulse`),
  - `<usa-avatar-stack>` (overlap that spreads on hover, `+N`).
  - All respect `prefers-reduced-motion` (instant open/close, no bumps, pulses or spreading).
- Showcase: **UI components & variants** category with live demos and per-card variant pickers, plus a `setVariant()` card.

## [2.5.0] - 2026-10-07

### Added
- **Click & tap** — new category `use-scroll-animate/components/click` (+ `components/click.css`):
  - **Button click deformation (按钮点击形变)** — `<usa-button>` around a native `<button>` / `<a>` (or acting as a button itself), spring-driven:
    - `deform="squash"` (squash on press, stretch-and-settle on release), `"wobble"` (elastic border-radius wobble), `"gooey"` (liquid droplets squeeze out from the press point and merge back, SVG goo filter), `"dent"` (the surface dents toward the pressed point: 3D tilt + inner shade). Combinable: `deform="squash wobble"`.
    - **Shape morph** `shape="pill | circle | icon"` / `morphTo(shape)`: the outline springs between pill, circle and icon-only, label (`[data-label]`) and icon (`[data-icon]`) cross-fade.
    - **Submit morph** `morph="submit"`: click → `loading` (shrinks to a spinner, `aria-busy`, live "Loading…" status) → `success` (drawn check) or `error` (shake + cross) → back to `idle` after `reset` ms. Drive with `state` or `event.detail.done(ok)` from `usa:submit`.
  - `<usa-icon-morph>`: point-interpolated, spring-driven icon morphs — `play ↔ pause`, `menu ↔ close`, `plus ↔ minus`, `check`, `arrow-right` (any pair); `toggle` + `labels` make it an accessible button. `MORPH_ICONS`, `morphPath()`.
  - `<usa-click effect="…">` (combinable): enhanced `ripple`, `burst` particles (`shape`: circle, square, star, heart, emoji), `confetti`, `squish`, `press-spring`, `shake` (also on `invalid` form fields).
  - `<usa-like>` (heart pop + burst, `aria-pressed`, count), `<usa-hold>` (hold-to-confirm progress ring; pointer, Space, Enter), `<usa-double-tap>` (heart at the tap point; `L` key), `<usa-checkbox>` (form-associated, spring box, self-drawing check, `indeterminate`).
  - Functions: `burst(x, y, opts)`, `confetti(opts)`, `shake(el)`, `haptic(pattern)` (`navigator.vibrate` where supported); `haptic` attribute on the elements.
  - Reduced motion: no deformation, particles or shaking (an outline flash instead); shape, icon and state changes are instant; statuses are still announced.
- Showcase: **Click & tap** category with button-deformation, shape-morph, submit, icon-morph, like, hold, double-tap, checkbox and confetti demos.

## [2.4.0] - 2026-10-07

### Added
- **Card effects** — new category `use-scroll-animate/components/cards` (+ `components/cards.css`):
  - `<usa-card effect="…">` with ten **combinable** effects (`effect="lift sheen"`): `flip` (hover or `trigger="click"`, `axis="y|x"`, `[data-front]` / `[data-back]`, `aria-pressed`), `holo` (holographic foil following the pointer), `glass` (frosted backdrop blur; solid under `prefers-reduced-transparency` / forced colours), `border-glow`, `conic-border` (rotating gradient border), `lift` (spring rise + slight tilt), `spotlight`, `sheen` (light sweep), `parallax-layers` (`[data-depth]` children) and `expand` (card → detail view with FLIP + spring; Esc / backdrop / `[data-close]` collapse). Pointer position is exposed as `--usa-card-x/-y` and `--usa-card-nx/-ny`.
  - `<usa-card-stack>`: swipeable deck (pointer, touch, arrow keys) with a spring fan-out, `loop`, `usa:swipe` / `usa:empty`.
  - `<usa-sticky-stack>`: cards stick while scrolling and covered cards shrink and dim.
  - `<usa-carousel-3d>`: items on a 3D ring rotated by drag, keys, clicks or `autoplay`, spring-driven, `aria-current` on the front item.
  - Reduced motion: no pointer tracking, tilt, parallax or sweeps; flips and expansions cross-fade; the carousel switches flat and instantly.
- Showcase: **Card effects** category (effect picker, flip, expand, swipe deck, 3D carousel) and a live sticky-stack section. The gallery now allows several demo cards per element.

## [2.3.0] - 2026-10-07

### Added
- **Spring & physics** — new category `use-scroll-animate/components/physics` (+ `components/physics.css`):
  - **Spring core**: a damped-spring solver (`stiffness`, `damping`, `mass`, initial `velocity`) with presets `gentle`, `wobbly`, `stiff`, `bouncy` (plus `default`, `slow`, `molasses`). `springEasing()` converts a spring into a CSS `linear()` easing + duration for WAAPI/CSS (cubic-bezier fallback where `linear()` is unsupported); `spring(el, keyframes, preset)` animates with it; `createSpring()` is an interruptible, velocity-preserving spring value for gestures. Helpers `projectInertia()` (flick projection), `snapTo()` (grid / points) and `rubberBand()` (iOS-style resistance).
  - `<usa-spring>`: `bounce-in`, `pop`, `drop` entrances with true spring timing, `jelly` and `rubber-band` attention effects; `trigger="view|hover|click|manual"`, `preset` or `stiffness`/`damping`/`mass`, `repeat`.
  - `<usa-draggable>`: drag with mouse, touch, pen or arrow keys; `spring-back`, `inertia`, `snap` (grid or points), `bounds="parent"` with rubber-banding, `axis`; events `usa:drag-start` / `usa:drag-end` / `usa:settle`.
  - `<usa-overscroll>`: elastic scroll container — pulling past an edge (touch, trackpad, wheel) stretches with rubber-band resistance and springs back.
  - Reduced motion: entrances fade, attention effects and overscroll stretch are skipped, springs jump to their target.
- Showcase: new **Spring & physics** category in the component gallery with live demos (effect / preset pickers, drag areas, elastic list, `spring()` playground).
- `npm run sync:exports` regenerates the per-category `exports` from `scripts/categories.mjs` (single list used by Rollup, the CSS bundle and a sync test).

## [2.2.0] - 2026-10-07

### Added
- **Animated components** — `use-scroll-animate/components`: 30 framework-agnostic, dependency-free `<usa-*>` custom elements (Custom Elements + CSS + Web Animations API) that run in browsers and in Windows desktop apps rendering with a web view (Electron, Tauri, WebView2 in WinUI 3 / WPF / WinForms, PWAs). Organised in six categories, each its own subpath export:
  - **Entrance & scroll** (`/components/reveal`): `<usa-reveal>` (12 effects, `repeat`), `<usa-stagger>`, `<usa-scroll-progress>` (page or `target`, `role="progressbar"`), `<usa-scrolly>` (sticky scrollytelling with `usa:step`).
  - **Text** (`/components/text`): `<usa-typewriter>`, `<usa-split-text>`, `<usa-scramble>`, `<usa-counter>` (`Intl.NumberFormat`, animated `.value`), `<usa-shimmer-text>`, `<usa-text-rotate>`. Animated text keeps a visually hidden plain copy for screen readers.
  - **Interaction** (`/components/interaction`): `<usa-ripple>`, `<usa-magnetic>`, `<usa-tilt>` (glare, `--usa-tilt-x/y`), `<usa-spotlight>` (Fluent Reveal highlight), `<usa-press>`, `<usa-toggle>` (`role="switch"`, form-associated).
  - **Loading & feedback** (`/components/feedback`): `<usa-spinner>` (`fluent` WinUI ring, `windows` orbiting dots, `ring`, `dots`, `pulse`, `bars`), `<usa-skeleton>`, `<usa-progress>` (Fluent indeterminate, paused / error states), `<usa-toaster>` + `toast()`, `<usa-check>`.
  - **Background & decoration** (`/components/background`): `<usa-aurora>`, `<usa-particles>` (canvas, runs only while visible), `<usa-grain>`, `<usa-marquee>`, `<usa-acrylic>` (Acrylic / Mica, solid under `prefers-reduced-transparency` / forced colours).
  - **Transitions** (`/components/transitions`): `<usa-dialog>` (native `<dialog>`; modal, drawers, sheet), `<usa-accordion>` (native `<details>`), `<usa-flip-list>`, `<usa-view-switch>`, and the helpers `viewTransition()` (View Transitions API with fallback), `flip()` and `connectedAnimation()` (WinUI-style shared-element animation).
- `defineComponents(categories?)`, `define<Category>Components()`, one `define*()` per element (custom tag names supported), `COMPONENT_CATEGORIES`, `configureComponents({ injectStyles, reducedMotion })`. Typed via `HTMLElementTagNameMap`.
- Every component honours `prefers-reduced-motion`, animates `transform` / `opacity` (and `filter` for blurs), batches layout reads/writes per frame, pauses loops off-screen / in hidden tabs, and is SSR-safe (no DOM access at import; `define*()` is a no-op on the server).
- Styles are injected per component as constructable stylesheets (CSP `style-src 'self'` friendly) or loaded as files: `use-scroll-animate/components.css` and `use-scroll-animate/components/<category>.css`.
- **No-build bundle** `dist/components.umd.js` (IIFE/UMD, global `UsaComponents`) registers every element on load.
- Docs: [`docs/components.md`](./docs/components.md) (every element, attribute, method and event, by category) and [`docs/windows-apps.md`](./docs/windows-apps.md) (Electron, Tauri, WinUI 3 / WPF / WinForms with WebView2, PWA, CSP, native Mica). README sections in English, 中文 and 日本語.
- **Showcase**: new component gallery `showcase/components.html` with category navigation, search, live demos of every element, per-card code tabs (HTML / ES module / React / Vue / Electron·Tauri·WebView2), English / 中文, dark / light; linked from the Animation Store and deployed by the existing Pages workflow.
- Size budgets for the bundle, the CSS file, each category and single-component imports (`size-budget.json`); `check:exports` covers the new entries and stylesheets.

### Changed
- `package.json` `sideEffects` is now `["*.css"]` (was `false`) so bundlers keep the optional stylesheet imports; all JS stays side-effect free.

## [2.1.0] - 2026-10-07

### Added
- **Showcase site** (`showcase/`): an "Animation Store" where every preset, feature (stagger, exit, parallax, progressVar, native engine, sequence, combined presets, spring easings) and framework adapter (React, Vue, Svelte, Solid, `<scroll-animate>`) is a product card with a live preview. Opening a card expands it (View Transitions API, FLIP fallback) into a detail view with a tweakable live demo (duration, easing, delay, distance, once/repeat, exit), a scroll test, and generated code for Vanilla / React / Vue / Svelte / Solid / HTML element / CDN with copy buttons. Search, category filters, favorites (localStorage), deep links (`#preset-name`), dark/light theme, English/中文, `prefers-reduced-motion` respected. No build step: it imports the library from `dist/` (dogfooding), falling back to the CDN build.
- **GitHub Pages workflow** (`.github/workflows/pages.yml`): builds `dist/` and deploys `showcase/` + `demo/` on every push to `main`.

## [2.0.1] - 2026-10-07

Bug-fix release; no API changes.

### Fixed
- Native engine (`engine: 'css'` / `'auto'`): elements that left the DOM (pruned by `watch()` / `init()`) stayed referenced by the instance until `destroy()`, which then cancelled their animations and rewrote their styles. They are now released when pruned.

### Changed (maintenance)
- Test for function easings no longer depends on the test DOM lacking `CSS.supports`.
- Dependabot ignores semver-major npm updates (TypeScript 7 breaks the Rollup build, jsdom 30 drops Node 20); majors are adopted deliberately.

## [2.0.0] - 2026-10-07

2.0 collects the 1.6–1.9 roadmap (native scroll timeline, Svelte/Solid/Web Component entries, exit animations and `parallax()`, docs and demo) and removes what 1.9 deprecated. See **MIGRATION from 1.x** below.

### ⚠ Breaking changes
- **`engine` defaults to `'auto'`**: presets run on the native scroll-driven timeline (`animation-timeline: view()`) where supported — scroll-linked instead of time-based. `'auto'` still picks the JS engine when an element sets `duration`, `delay`, `offset` or `stagger` itself. Set `defaultEngine: 'js'` for 1.x behaviour.
- **Removed** the `createReactHooks` / `createVueComposables` re-exports from the main entry: import them from `use-scroll-animate/react` / `use-scroll-animate/vue`.
- **ESM-first package** (`"type": "module"`): `import` → `dist/*.js` + `dist/*.d.ts`, `require` → `dist/*.cjs` + `dist/*.d.cts` for every entry; `main` is `dist/index.cjs`.
- **Removed legacy build artefacts**: the `module` field, `dist/index.esm.js`, `dist/index.mjs`, `dist/*.d.mts`, the per-file `dist/types/*` declarations, and `use-scroll-animate/dist/*` deep imports (only the documented entry points resolve). `dist/index.umd.js` and `dist/element.umd.js` keep their CDN URLs.
- **ES2020 output** (was ES2018): optional chaining / nullish coalescing are no longer down-levelled. Every browser that has `Animation.commitStyles()` (Chrome 84, Firefox 75, Safari 13.1), which the library already relied on, supports ES2020. Together with the removed re-exports: UMD 7.55 → 6.99 kB gz, core-only import 5.63 → 5.40 kB gz.
- `engines.node >= 18` declared (only relevant for SSR imports).

### Added
- **Native scroll-driven engine** (1.6): new `engine: 'auto' | 'js' | 'css'` option (`defaultEngine` config, `data-sa-engine` attribute). With `'auto'`/`'css'`, browsers that support `animation-timeline: view()` run the preset on a native `ViewTimeline` (scroll-linked, off the main thread); others fall back to the JS engine (default `'auto'`, see Breaking changes). New `viewRange` option (`data-sa-view-range`) and `supportsScrollTimeline()` helper.
- **Svelte actions** (1.7): `use-scroll-animate/svelte` exports `scrollAnimate` and `scrollStagger` (`use:` actions with `update`/`destroy`; no `svelte` import).
- **Solid primitives** (1.7): `use-scroll-animate/solid` exports the `scrollAnimate` / `scrollStagger` directives (typed via `JSX.Directives`) and `useScrollAnimate()` ref primitive. `solid-js` is an optional peer dependency.
- **`<scroll-animate>` Web Component** (1.7): `use-scroll-animate/element` exports `defineScrollAnimate(tagName?, instance?)`; attributes mirror `data-sa-*`, and it dispatches `sa:enter`/`sa:leave`/`sa:start`/`sa:complete`/`sa:progress` events. `dist/element.umd.js` registers it on load for CDN use.
- **Subpath exports** (1.7): `./react`, `./vue`, `./svelte`, `./solid`, `./element` (ESM + CJS, each with types). Entries share code through `dist/chunks/`, so importing several never duplicates the core. Optional peer dependencies: `solid-js`, `svelte`.
- **Exit animations** (1.8): `exit: true | preset | presets | { from, to }` (`data-sa-exit`, `exit` attribute on `<scroll-animate>`) plays the entrance (or the given animation) in reverse when the element leaves the viewport and replays the entrance on re-entry; implies `repeat` unless set. Scroll-linked over the `exit` range with the native engine; class swap in class-name mode; skipped under reduced motion.
- **`parallax(target, { speed, axis, progressVar, root, respectReducedMotion })`** (1.8): standalone parallax helper on the scroll-progress scale used by `progressVar`. Writes the progress to `--sa-parallax` and the offset to the individual `translate` property (composes with `transform`/entrance animations); no offset under reduced motion; listens only while targets are visible; returns a stop function. < 1 kB gzipped when tree-shaken.
- **Size budgets** (1.6): `size-budget.json` defines a gzip budget per entry (UMD bundle and tree-shaken imports); `npm run size:check` fails when one is exceeded and runs in CI.
- **Docs** (1.9): `docs/API.md` (full API reference), `docs/migration-from-aos.md`, `docs/migration-from-gsap-scrolltrigger.md`, `docs/deprecations.md` (now "Upgrading to 2.0"), and `demo/index.html` — a no-build preset playground (every preset clickable, scroll-triggered cards, parallax) that loads the UMD bundle.

### Changed
- The default instance export is annotated `/* @__PURE__ */`, so bundlers drop the core when only standalone helpers such as `parallax` are imported (1.8).
- Size budgets for the UMD bundle and "import everything" raised from 7.5 to 8 kB gzip for exit + parallax (1.8).
- Build (1.7): ESM/CJS entries are small files that import shared chunks from `dist/chunks/`; the UMD bundles stay single files.
- Build uses Rollup's ESM config (`rollup.config.mjs`); `@rollup/plugin-commonjs` dropped (no CommonJS inputs). `npm run build` cleans `dist/` first.

### Fixed
- Class-name mode: `destroy()` now clears pending completion timers, so `onComplete` no longer fires after the instance was destroyed. Other instances' timers are unaffected.

### Repository
- Dependabot (npm + GitHub Actions, weekly, grouped), issue templates (bug report, feature request) and a pull-request template.

### MIGRATION from 1.x

1. **React / Vue imports**
   ```diff
   - import { createReactHooks } from 'use-scroll-animate';
   + import { createReactHooks } from 'use-scroll-animate/react';
   - import { createVueComposables } from 'use-scroll-animate';
   + import { createVueComposables } from 'use-scroll-animate/vue';
   ```
   (1.9 already logged a dev-only warning for these.)
2. **Engine**: if you rely on time-based entrances (`duration`/`delay` set globally via `defaultDuration`/`defaultDelay`, `onComplete` timing, `threshold`-based triggering), keep 1.x behaviour with
   ```js
   ScrollAnimate.configure({ defaultEngine: 'js' });      // default instance
   createScrollAnimate({ defaultEngine: 'js' });          // own instances
   ```
   or per element `engine: 'js'` / `data-sa-engine="js"`. Elements that set `duration`, `delay`, `offset` or `stagger` themselves already stay on JS.
3. **Deep imports**: replace `use-scroll-animate/dist/index.js`, `dist/index.mjs`, `dist/index.esm.js` or `dist/types/...` with `use-scroll-animate` (or a subpath entry). Type-only imports come from the package name: `import type { AnimateOptions } from 'use-scroll-animate'`.
4. **CommonJS** consumers: `require('use-scroll-animate')` keeps working (now `dist/index.cjs`). If you referenced `dist/index.js` as CommonJS by path, it is ESM now.
5. **`<script>` / CDN**: no change — `https://unpkg.com/use-scroll-animate/dist/index.umd.js` (global `ScrollAnimate`) and `dist/element.umd.js`.
6. **Old browsers**: if you must support browsers without ES2020 (pre-2020 Safari/Chrome), transpile `use-scroll-animate` in your bundler, or stay on 1.x.

## [1.5.0] - 2026-10-07

### Added
- `watch(root?)` instance method: automatically observes `[data-sa]` elements added to the DOM later; returns a stop function, and `destroy()` stops all watchers.
- `progressVar` option and `data-sa-progress-var` attribute: expose scroll progress (0–1) as a CSS custom property.

### Fixed
- Stopping `staggerChildren` or cancelling a triggered `sequence()` before the content entered the viewport left it at `opacity: 0`; it is now restored (also affects React/Vue `useScrollStagger` unmounting off-screen).

### Tests / CI
- 47 new tests covering reduced motion, SSR, unmount cleanup and lifecycle; CI job timeout and `npm pack --dry-run`.

## [1.4.0] - 2026-10-06

### Added

- **True scroll progress** (`progressMode: 'scroll'`, `data-sa-progress="scroll"`, opt-in): `onProgress` and parallax receive 0→1 as the element travels through the viewport (top enters at the bottom → bottom leaves at the top), including elements taller than the screen. Uses one shared, passive, rAF-throttled scroll listener that is only attached while tracked elements are on screen. New helper `getScrollProgress(el, root?)`.
- **`staggerChildren(container, options, instance?)`** for vanilla JS, and **`observeChildren: true`** for it and `useScrollStagger`: a `MutationObserver` animates children added later. Children added before the reveal join the stagger; children added after it animate when they enter the viewport, staggered per batch.
- **Vue `useScrollStagger`** composable (`{ staggerRef }`).
- **`sequence(steps, options)`** timeline helper: chain animations across targets with `gap` (negative = overlap), `at` (absolute start), per-step `stagger`, optional `trigger` element to auto-play once; `play()` returns a Promise, plus `cancel()` and `duration()`.
- **New presets**: `scale-up`, `blur-in-up`, `flip-up`, `flip-down`, `rotate-left`, `rotate-right`, `clip-up`, `clip-down`, `clip-left`, `clip-right`, `clip-circle`.
- **`autoUnregister`** config (default `true`): finished `once` elements that don't need parallax/`onProgress` are removed from the registry right after they animate, freeing memory. They are tracked in a `WeakSet`, so `init()`/`observe()`/`refresh()` never re-hide or replay them; `unobserve()` forgets them.
- **`exports` map**: `import` → `dist/index.mjs` + `dist/index.d.mts`, `require` → `dist/index.js` + `dist/index.d.ts` (bundled declarations). `main`, `module`, `unpkg`, `types` (old `dist/types/*` still shipped) and `dist/*` deep imports are kept for backward compatibility. Added `"type": "commonjs"`.
- **GitHub Actions CI** (Node 20/22/24): typecheck, test, build, exports smoke test, publint + are-the-types-wrong, bundle size summary.
- Scripts: `check:exports`, `lint:package`, `size`.

### Fixed

- Presets that don't animate `opacity` (`slide-*`, `scale-x`, `scale-y`, `pulse`, `swing`, and custom `{ from, to }` without opacity) stayed invisible after `observe()`, because the `opacity: 0` applied while waiting to enter was never cleared.

### Changed

- `getObservedElements()` no longer lists finished `once` elements (see `autoUnregister`; set it to `false` for the previous behaviour).
- `useScrollStagger` (React) now delegates to `staggerChildren`; behaviour without `observeChildren` is unchanged.

### Fixed (audit, #1)

- **Parallax never worked after the entrance animation**: the `fill: 'both'` animation kept overriding the inline `transform`, and with the default `once: true` the progress observer was disconnected on first entry. Finished animations now commit their end state and are cancelled; the progress observer stays active.
- **`repeat` did not re-hide elements** (the old filling animation kept them visible) and stacked a new `Animation` on every entry. Running animations are now tracked, cancelled and replaced.
- **SSR**: `init()` / `observe()` threw `ReferenceError: document is not defined` on the server. All entry points are now no-ops without a DOM.
- **No IntersectionObserver**: elements were hidden and then `observe()` threw, leaving content invisible. Content is now shown immediately.
- **Reduced motion** was ignored by the React/Vue integrations and by parallax. Elements are no longer hidden and no motion is applied when `prefers-reduced-motion: reduce` is set (callbacks still fire).
- **`offset`** discarded the right/left sides of `rootMargin` and produced an invalid margin (`--20px`, which throws) for negative offsets.
- **`threshold` arrays** (including `data-sa-threshold="0,0.5"`) were truncated to the first value.
- **Custom easing functions** only interpolated `translateY`; every other transform (scale, rotate, translateX, combined presets) jumped at 50%. Uses CSS `linear()` where supported, and generic value interpolation otherwise.
- **`stagger`** delays grew with every registered sibling, so items scrolled into view later waited seconds. Stagger is now relative to the batch of siblings revealed together.
- **`refresh()`** re-hid and replayed elements that had already animated.
- **`unobserve()` / `destroy()`** left never-animated elements permanently invisible.
- **Detached elements** were kept in the registry forever (memory leak in SPAs); they are now pruned.
- **`useClassNames`** never applied `hiddenClass` on observe (only after a `repeat` leave).
- **React hooks** used stale callbacks from the first render and ignored `once`, `offset` and easing functions; Vue composable likewise. Both now delegate to the core engine.
- Malformed `data-sa-easing` JSON or invalid easing strings no longer throw; numeric `data-sa-parallax-x/y` values are treated as px; NaN numeric attributes are ignored.
- Vanilla example used TypeScript syntax and a non-existent `ScrollAnimate.createScrollAnimate`.

### Changed (audit, #1)

- **Performance**: IntersectionObservers are shared between elements with the same root/threshold/rootMargin instead of one (or two, with a 101-step threshold list) per element.
- Removed the `browser` field from `package.json` (it made webpack resolve the minified UMD build instead of the ESM build); added `unpkg`, `jsdelivr`, `files`, `sideEffects`, repository metadata, and real `test`/`typecheck` scripts.
- `ParallaxOptions` is now exported from the package entry.
- Preset end keyframes use explicit units (`translateY(0px)`, `rotateX(0deg)`); visually identical.
- `tsconfig` uses `moduleResolution: "bundler"` (TypeScript 6 rejects `node`/`node10`).
- Added a Vitest + jsdom test suite (25 tests).
- README: accurate size, full option/attribute table, instance API, UMD, React & Vue usage.

## [1.3.0] - 2025-03-25

### Added

- **Custom Easing Curves**: Support for passing a `cubic-bezier` array (e.g., `[0.34, 1.56, 0.64, 1]`) to the `easing` option.
- **Easing Functions**: Support for passing a custom JavaScript function `(t: number) => number` to the `easing` option for complete control over animation timing.
- **New Physics Presets**: Added `soft-spring` and `heavy-bounce` easing presets.
- **HTML Data Attribute Support**: Added support for parsing JSON-style arrays in `data-sa-easing` (e.g., `data-sa-easing="[0.1, 0.7, 1.0, 0.1]"`).

### Changed

- Updated `EasingType` to include `number[]` and `(t: number) => number`.
- Refactored `runAnimation` to handle custom easing functions by generating intermediate keyframes.
- Enhanced `resolveEasing` to handle array-based cubic-bezier definitions.

## [1.2.0] - 2025-03-25

### Added

- **Once Control**: New `once` option to automatically stop observing an element after its animation has triggered, saving system resources.
- **Viewport Offset**: New `offset` option to specify how many pixels an element must enter the viewport before the animation starts.
- **New Animation Presets**: Added `shimmer`, `pulse`, and `swing`.
- **Multi-language Documentation**: Added Chinese (`README_zh.md`) and Japanese (`README_ja.md`) documentation.
- **Fallback Support**: Added a fallback mechanism for browsers that do not support the Web Animations API.

### Fixed

- **Memory Leak**: Improved `IntersectionObserver` cleanup by using `disconnect()` instead of `unobserve()` in key areas.
- **Stagger Bug**: Fixed an issue where `stagger` animation indices were incorrectly calculated when DOM elements were added dynamically.
- **Type Safety**: Improved TypeScript definitions for better developer experience.

## [1.1.0] - 2025-03-25

### Added

- **Multiple Animations**: Support for applying multiple animation presets simultaneously (e.g., `["fade-in-up", "zoom-in"]`).
- **Parallax Effect**: New `parallax` option for creating scroll-driven parallax effects (`x`, `y`, `rotate`, `scale`, `speed`).
- **Scroll Progress Listener**: New `onProgress` callback that provides real-time scroll progress (0 to 1) for an element.
- **New Animation Presets**: Added `skew-in`, `scale-x`, `scale-y`.
- **Threshold Array Support**: `threshold` option now accepts an array of numbers for more granular progress tracking.

## [1.0.0] - 2025-03-25

### Added

- Initial release of `use-scroll-animate`.
- 16 built-in animation presets.
- Core `ScrollAnimate` singleton.
- HTML `data-sa` attribute API.
- React and Vue 3 integrations.
- Zero dependencies.
- ~2.9KB gzipped UMD bundle.
