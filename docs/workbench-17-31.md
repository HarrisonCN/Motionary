# Workbench (17.31)

Twelve widgets after the tools and instruments on a workbench: a piano keyboard, an abacus, a combination lock, a pan balance, a gear train, a bank of DIP switches, a sliding tile puzzle, a protractor, a zip, a bookshelf, a chess clock and a spirit level. They are registered with `defineWidgets('17.31')` (or one at a time from `motionary/widgets/<name>`); every element registers its `mo-*` name itself and the `usa-*` names stay available. Each one reads the look tokens (`--mo-kit-*`), works by pointer, touch, keyboard and screen reader, and moves without travel or settles at once under reduced motion. No runtime dependency, network request, third-party code, font, image or sound file is bundled (the piano's tone is made with Web Audio when `sound` is set).

## Scope

All twelve are original Motionary designs after everyday objects. No other library, site or post was used as a reference, so there is no `inspiration` credit on these Store cards. Each one is also a real control, not a picture of one:

- the piano is a row of note buttons with a computer-keyboard mapping and optional sound;
- the abacus, the combination lock and the DIP switches are number inputs (rods are sliders, wheels are spin buttons, rockers are switches);
- the balance is a weighing puzzle whose state is announced;
- the gear train, the protractor and the spirit level are sliders with their own physics;
- the sliding puzzle is a game in a grid that can always be solved;
- the zip and the bookshelf disclose content;
- the chess clock keeps time on a timer, so it stays right off screen.

## Widgets

| Element | What it does | Attributes | Events |
|---|---|---|---|
| `mo-piano-keys` | A piano keyboard. Each key is a `button` named by its note; it goes down when pressed, with a soft triangle-wave tone when `sound` is set, and a finger slid across the keys plays them in turn (each pointer keeps its own key). The row A W S E D F T G Y H U J K O L P plays it from a computer keyboard, several keys at once; arrows move between keys. `play(note, ms?)`, `held`. Size `--usa-piano-key`, `--usa-piano-height` | `from` (C4), `keys` (13, at most 61), `sound`, `label`, `disabled`, `haptics` | `usa:note` `{ note, midi, freq }`, `usa:release` `{ note, midi }` |
| `mo-abacus` | A soroban: one bead above the bar worth five and four below worth one each per rod. Tap a bead and it moves with the beads it pushes; the number below follows; Clear sweeps every bead away. Each rod is a `slider` 0–9 (Up / Down, Page Up / Down, Home / End, a digit key sets it, Left / Right move rods, Escape clears). `value`, `clear()` | `rods` (1–13; 5), `value`, `label`, `clear-label`, `disabled`, `haptics` | `usa:change` `{ value, digits }`, `usa:clear` |
| `mo-combination-lock` | A luggage lock with number wheels (`spinbutton`s). Drag, scroll or use the arrow keys and a wheel clicks from digit to digit and settles on the nearest; a digit key sets a wheel and moves on. When the wheels show `code` the shackle springs up; turn a wheel away or press the shackle and it locks. Without `code` it is a code entry. `value`, `open`, `lock()` | `wheels` (3–8; 4), `value`, `code`, `label`, `disabled`, `haptics` | `usa:change` `{ value }`, `usa:unlock` `{ value }`, `usa:lock` `{ value }` |
| `mo-balance-scale` | A pan balance with a tray of weights. Drag a weight to a pan or tap it to move it tray → left → right → tray; the beam tips toward the heavier side with a small overshoot and the pans stay level. With `mystery` an unknown box sits on the left pan and shows its weight once balanced. Keyboard: Left / Right put the focused weight on a pan, Down returns it. `left`, `right`, `balanced`, `place(index, side)`, `reset()` | `weights` (`1\|2\|2\|5\|10`; at most 12), `unit` (g), `mystery`, `max-tilt` (16), `label`, `disabled`, `haptics` | `usa:change` `{ left, right, tilt, balanced }`, `usa:balance` `{ left, right }` |
| `mo-gear-train` | Meshing gears drawn as SVG. Turn the driver by its crank and each gear turns at its tooth ratio, neighbours the other way; a flick coasts until friction stops it, and `rpm` runs a motor. The driver is a `slider` (angle): arrows 15°, Page Up / Down 90°, Home resets. `angle`, `ratios`, `turn(degrees)` | `teeth` (2–5 counts; `24 12 36`), `rpm` (0), `label`, `disabled`, `haptics` | `usa:turn` `{ angle, turns }`, `usa:change` `{ angle, turns }` |
| `mo-dip-switch` | A red bank of DIP switches. Each rocker is a `switch` (switch 1 is the lowest bit); a tap or Space flips one, a stroke along the bank sets every rocker it crosses the same way, and the value is shown in binary, hex and decimal. Left / Right, Home / End move; Up turns on, Down off. `value`, `bits`, `flip(index)` | `bits` (1–16; 8), `value`, `label`, `on-label` (ON), `disabled`, `haptics` | `usa:change` `{ value, bits }` |
| `mo-sliding-puzzle` | A sliding tile puzzle: a `group` of `button`s, each named by its number, row and column. Tap or swipe a tile beside the gap and it slides; the arrow keys push a tile into the gap. Tiles at home are marked and moves are counted. Shuffle only makes legal moves from the solved board, so it can always be solved; the first board comes from `seed`, so it is the same on every load and on the server. `board`, `moves`, `solved`, `shuffle()`, `move(tile)` | `size` (2–6; 4), `moves` (120), `seed` (1), `solved`, `label`, `shuffle-label`, `disabled`, `haptics` | `usa:move` `{ tile, moves, home }`, `usa:solve` `{ moves }`, `usa:shuffle` |
| `mo-protractor` | A clear protractor with a swinging arm (a `slider` 0–180). Drag the arm or anywhere on the half disc; the swept angle fills in and the reading names its kind (acute, right, obtuse, straight). Snaps to `step` and ticks every 10°. Arrows by `step` (Shift 10), Page Up / Down 15, Home / End. `value` | `value` (45), `step` (1), `label`, `disabled`, `haptics` | `usa:input` `{ angle, kind }`, `usa:change` `{ angle, kind }` |
| `mo-zipper` | A zip over its own children. Pull the tab (a vertical `slider` 0–100%) and the teeth part above it in a V; past `commit` it runs open and the flaps fall away, short of it it zips back. The content is `inert` until open. Down / Up by 10%, Page Up / Down by 25%, Enter / Space open or close. `progress`, `opened`, `open()`, `close()` | `teeth` (8–40; 18), `commit` (0.5–1; 0.85), `open`, `label`, `disabled`, `haptics` | `usa:input` `{ progress }`, `usa:open`, `usa:close` |
| `mo-bookshelf` | A shelf with a book for each child (its `title` or `data-title` on the spine). Height, thickness and colour come from the title, so they never change between loads. Tap a spine (`button` with `aria-expanded`) and the book slides up and tips out while its neighbours lean in, and its content opens below; tap again to put it back. Arrows, Home, End move; Escape closes. `index`, `show(index)`, `close()` | `open` (index), `label`, `haptics` | `usa:open` `{ index, title }`, `usa:close` `{ index, title }` |
| `mo-chess-clock` | A two-sided game clock. Press your plunger to end your move: your time stops and gains the increment, the other side starts. Only the side to move can press (anyone, before the start). A side that runs out shows its flag; under ten seconds the face shows tenths; Pause and Reset buttons; turns are announced. `running`, `left`, `right`, `press(side)`, `pause()`, `reset()` | `time` (`5+3`, `90s`; 5), `left-label` (White), `right-label` (Black), `pause-label`, `reset-label`, `label`, `disabled`, `haptics` | `usa:switch` `{ running, left, right }`, `usa:flag` `{ side }`, `usa:pause` `{ left, right }`, `usa:reset` |
| `mo-spirit-level` | A spirit level (a `slider` of its tilt, −45…45°). Drag an end up or down and the bubble runs to the high end with a liquid lag; between the lines it lights up and reads Level. With `sensor`, a button asks for the motion sensor and the level follows the device's tilt, portrait or landscape. Arrows by `step`, Page Up / Down by 5, Home levels it. `value`, `level` | `value` (3), `step` (0.5), `range` (10), `tolerance` (0.5), `sensor`, `sensor-label`, `label`, `disabled`, `haptics` | `usa:input` `{ angle, level }`, `usa:level` `{ angle }`, `usa:sensor` `{ on }` |

```html
<mo-piano-keys from="C4" keys="13" sound label="Piano"></mo-piano-keys>
<mo-abacus rods="5" value="2026"></mo-abacus>
<mo-combination-lock wheels="4" value="1234" code="2468"></mo-combination-lock>
<mo-balance-scale weights="1|2|2|5|10" mystery="7" unit="g"></mo-balance-scale>

<mo-gear-train teeth="24 12 36 18"></mo-gear-train>
<mo-dip-switch bits="8" value="42"></mo-dip-switch>
<mo-sliding-puzzle size="3" seed="7"></mo-sliding-puzzle>
<mo-protractor value="60"></mo-protractor>

<mo-zipper><p>Inside the zip.</p></mo-zipper>
<mo-bookshelf>
  <div title="Notes">…</div>
  <div title="Recipes">…</div>
</mo-bookshelf>
<mo-chess-clock time="3+2"></mo-chess-clock>
<mo-spirit-level value="3" sensor></mo-spirit-level>
```

## Helpers

The pure helpers behind them are exported from `motionary/components/widgets`:

- **Piano:** `noteName(midi)`, `parseNote(name, fallback)`, `noteFreq(midi)`, `isBlack(midi)`, `keyLayout(from, count)`, `KEY_ROW`.
- **Abacus:** `rodBeads(digit)`, `beadTouch(digit, bead)`, `abacusDigits(value, rods)`, `abacusValue(digits)`.
- **Lock:** `wheelStep(digit, steps)`, `wheelDrag(dy, cell)`, `lockMatch(digits, code)`.
- **Balance:** `parseWeights(text)`, `beamTilt(left, right, max)`, `panSums(weights, where)`.
- **Gears:** `parseTeeth(text)`, `gearRatios(teeth)`, `gearRadius(teeth, module)`, `gearPath(teeth, r)`, `gearPhase(teeth, i)`.
- **DIP switch:** `bitsOf(value, n)`, `valueOfBits(bits)`, `bitText(value, n)`.
- **Puzzle:**
  - `solvedBoard(n)`, `puzzleSolved(board)`, `canSlide(board, i)`, `slideTile(board, i)`, `arrowTile(board, key)`, `shuffleBoard(n, moves, rnd)`, `benchSeeded(seed)` and `tilesHome(board)`.
  - `puzzleSolved`, `slideTile` and `benchSeeded` are renamed on export because `isSolved`, `slide` and `seeded` were taken.
- **Protractor:** `protractorAngle(dx, dy)`, `snapAngle(a, step)`, `angleKind(a)`.
- **Zip:** `zipperGap(progress, i, count, spread)`, `zipperSettle(progress, commit)`.
- **Bookshelf:** `hashText(text)`, `spineLook(title)`, `spineLean(i, open)`.
- **Chess clock:** `clockFace(ms)`, `parseControl(text)`.
- **Spirit level:** `bubbleAt(angle, range)`, `isLevel(angle, tolerance)`, `deviceTilt(beta, gamma, turn)`.

## Notes

- **Sound:** the piano makes one `AudioContext`, shared by every piano on the page, only on the first press with `sound`, so it always follows a user gesture. Notes still sounding fade out on cleanup. Without `sound` it makes no audio.
- **Motion sensor:** the spirit level asks for motion-sensor permission only when its button is pressed, never on load. Where the browser has no sensor, the button is not shown.
- **Remounting:** the zip and the bookshelf move or mark their children while mounted and put them back exactly on cleanup, so moving the element in the page leaves the markup as it was.

Demo page: `showcase/workbench.html`, also the first tab of the home Collections section. Every demo there has a "</> Code" drawer, and each part is a Store card with HTML, ES module, React, Vue and desktop code.
