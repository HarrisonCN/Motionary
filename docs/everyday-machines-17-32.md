# Everyday machines (17.32)

Twelve widgets after machines met every day: a pocket calculator, a take-a-number dispenser, a scoreboard, a stopwatch, an elevator panel, a vending machine, a crossing light, a thermostat, noughts and crosses, a peg board, a drum pad and a music box. They are registered with `defineWidgets('17.32')` (or one at a time from `motionary/widgets/<name>`); every element registers its `mo-*` name itself and the `usa-*` names stay available. Each one reads the look tokens (`--mo-kit-*`), works by pointer, touch, keyboard and screen reader, and moves without travel or flips under reduced motion. No runtime dependency, network request, third-party code, font, image or sound file is bundled (the drums, bells and clicks are made with Web Audio when `sound` is set).

## Scope

All twelve are original Motionary designs after everyday machines. No other library, site or post was used as a reference, so there is no `inspiration` credit on these Store cards. Each one is also a real control, not a picture of one:

- the calculator, the ticket dispenser, the scoreboard and the stopwatch are working devices with their own state and keyboard;
- the elevator panel schedules its stops the way lifts do (keep going while there are calls ahead, then turn round);
- the vending machine takes coins, sells, refuses and gives change, counting in cents;
- the crossing light runs its phases on timers, with a walk countdown;
- the thermostat is a round `slider` with a room that drifts toward the target;
- noughts and crosses can be played against a computer that never loses;
- the peg board and the music box are editors whose content is plain text;
- the drum pad and the music box are instruments.

## Widgets

| Element | What it does | Attributes | Events |
|---|---|---|---|
| `mo-calculator` | A pocket calculator. Operations run left to right (2 + 3 × 4 = 20), `=` again repeats the last step, ÷ 0 shows Error, `%` and `±` act on the display, ⌫ deletes a digit, at most 12 digits. Keys are `button`s (the held operator shows `aria-pressed`); the display is a live `output`. From the keyboard: digits, `+ - * /`, Enter or `=`, Escape clears, Backspace deletes, `%`. `value`, `display`, `press(key)`, `clear()` | `value`, `label`, `sound`, `disabled`, `haptics` | `usa:input` `{ key, display }`, `usa:result` `{ value, display, expression }` |
| `mo-ticket-dispenser` | A take-a-number machine and its now-serving sign. Take a number slides a ticket out of the slot and says how many are ahead; Call next moves the sign on with a flash (and a chime with `sound`). Numbers pad to `digits` and wrap after the largest. `serving`, `issued`, `waiting`, `take()`, `call()` | `prefix` (A), `digits` (3), `next` (1), `serving` (0), `per` (2 minutes each), `take-label`, `call-label`, `label`, `sound`, `disabled`, `haptics` | `usa:take` `{ number, label, ahead, minutes }`, `usa:call` `{ number, label, waiting }` |
| `mo-scoreboard` | Two teams with flip-card digits: a button per point value and a minus for each team, a period counter, the leader marked. Only the digit that changes flips; scores are read out. `home`, `away`, `period`, `add(side, points)`, `setScore(home, away)`, `nextPeriod()`, `reset()` | `home-label` (Home), `away-label` (Away), `home-score`, `away-score`, `points` (`1 2 3`, at most 4), `period` (1), `periods` (4; 0 hides it), `width` (2), `label`, `disabled`, `haptics` | `usa:score` `{ side, by, home, away, lead }`, `usa:period` `{ period }` |
| `mo-stopwatch` | Start / Stop, Lap while running and Reset while stopped; a sweep hand once a minute; laps newest first with the fastest and slowest marked. The face is a `timer` that reads out when it stops. It keeps time on the clock, so it stays right off screen. `running`, `elapsed`, `laps`, `start()`, `stop()`, `lap()`, `reset()` | `label`, `start-label`, `stop-label`, `lap-label`, `reset-label`, `disabled`, `haptics` | `usa:start` `{ elapsed }`, `usa:stop` `{ elapsed }`, `usa:lap` `{ lap, time, split }`, `usa:reset` |
| `mo-elevator-panel` | A panel of floor buttons beside a shaft with the car. Pressed floors light (`aria-pressed`) until the car stops there; the car keeps its direction while there are calls ahead, then turns round, and opens its doors at every stop. Open holds the doors, Close shuts them early; floor and direction are read out. `floor`, `index`, `direction`, `doorOpen`, `calls`, `call(floor)`, `openDoor()`, `closeDoor()` | `floors` (`B1 1 2 3 4 5`, lowest first), `floor` (1), `travel-ms` (900), `door-ms` (1600), `label`, `sound`, `disabled`, `haptics` | `usa:call` `{ floor, index }`, `usa:arrive` `{ floor, index }`, `usa:door` `{ open, floor }` |
| `mo-vending-machine` | Coins in, then a slot pressed behind the glass or typed on the keypad (letter then number). Enough money drops the item into the tray and the change into the cup; too little says how much more; an empty slot says Sold out. Coin return, Take. `credit`, `items`, `tray`, `insert(coin)`, `choose(code)`, `refund()`, `take()` | `items` (`Water:1.5\|Cola:2\|Juice:2.5:0`, name:price[:stock]), `cols` (3), `coins` (`0.5 1 2`), `currency`, `label`, `disabled`, `haptics` | `usa:credit` `{ coin, credit }`, `usa:vend` `{ code, name, price, change, coins }`, `usa:refuse` `{ code, reason, need }`, `usa:refund` `{ amount, coins }`, `usa:take` `{ items }` |
| `mo-traffic-light` | A crossing: the cars' light, the walk signal with a countdown, and Push to cross (`aria-pressed` while waiting). A push lights Wait; after `wait` seconds the light goes yellow, then red with the walking figure, then green again. With `auto` it keeps cycling and a push only cuts the green short. `phase`, `walk`, `waiting`, `request()` | `times` (green, yellow, walk seconds; `8 2 6`), `wait` (1.5), `auto`, `label`, `push-label`, `disabled`, `haptics` | `usa:request`, `usa:change` `{ phase, walk }`, `usa:count` `{ left }` |
| `mo-thermostat` | A round dial (`slider`) for the target. Drag round it, or arrows by `step`, Page Up / Down by a degree, Home / End. The room drifts toward the target and the ring glows warm while heating, cool while cooling. A button switches °C / °F. `value`, `room`, `mode`, `unit`, `setUnit(unit)` | `value` (21), `room` (18), `min` (10), `max` (30), `step` (0.5), `rate` (3° a minute), `unit` (C), `label`, `disabled`, `haptics` | `usa:input` `{ value }`, `usa:change` `{ value }`, `usa:mode` `{ mode, room }` |
| `mo-tic-tac-toe` | Noughts and crosses for two, or against a computer that plays perfect minimax. Squares are `button`s named by row, column and mark; arrows move, Enter or Space plays; three in a row light up; a tally keeps wins and draws. `board`, `turn`, `winner`, `tally`, `play(cell)`, `restart()` | `computer` (`o` or `x`), `think-ms` (350), `label`, `restart-label`, `disabled`, `haptics` | `usa:move` `{ cell, row, column, player, by }`, `usa:end` `{ winner, line }` |
| `mo-peg-board` | Pick a colour (a radio group; digit keys too), then tap holes or draw across them; a fast stroke fills every hole it crosses; a stroke that starts on a peg of the picked colour pulls pegs out. Holes are `button`s; arrows move, Space or Enter sets, Delete pulls. The picture is plain text. `value`, `filled`, `color`, `pick(color)`, `clear()` | `cols` (12), `rows` (8), `colors` (up to 9), `value`, `label`, `clear-label`, `disabled`, `haptics` | `usa:change` `{ value, filled }` |
| `mo-drum-pad` | A grid of pads that sound on the press. Keys 1 2 3 4 / Q W E R / A S D F / Z X C V play them while the pads have focus (`aria-keyshortcuts`); with `sound` each pad plays a drum synthesized on the spot. `pads`, `hits`, `hit(pad)` | `pads` (`kick\|snare\|hat\|…`, up to 16), `cols` (4), `label`, `sound`, `disabled`, `haptics` | `usa:hit` `{ pad, index, key }` (`key` is `''` unless played from the keyboard) |
| `mo-music-box` | A pin drum (one row a note, highest on top; one column a step) and a crank. Pins are `button`s with `aria-pressed` (arrows move, Space or Enter set); the crank is a `slider` of the step: drag it round (a step every 45°) or use the arrows; Play turns it at `tempo` and loops. Each pin under the comb rings a bell with `sound`. `step`, `playing`, `pins`, `play()`, `stop()`, `turn(steps)`, `toggle(row, step)` | `notes` (`C5 D5 E5 G5 A5 C6`), `steps` (16), `pins`, `tempo` (100), `label`, `sound`, `disabled`, `haptics` | `usa:step` `{ step, notes }`, `usa:change` `{ pins }`, `usa:play`, `usa:stop` |

```html
<mo-calculator></mo-calculator>
<mo-ticket-dispenser prefix="A" next="24" serving="20"></mo-ticket-dispenser>
<mo-scoreboard home-label="Lions" away-label="Bears" points="1 2 3"></mo-scoreboard>
<mo-stopwatch></mo-stopwatch>

<mo-elevator-panel floors="B1 1 2 3 4 5" floor="1"></mo-elevator-panel>
<mo-vending-machine items="Water:1.5|Cola:2|Juice:2.5" currency="$"></mo-vending-machine>
<mo-traffic-light times="8 2 6"></mo-traffic-light>
<mo-thermostat value="21" room="18"></mo-thermostat>

<mo-tic-tac-toe computer="o"></mo-tic-tac-toe>
<mo-peg-board cols="12" rows="8"></mo-peg-board>
<mo-drum-pad sound></mo-drum-pad>
<mo-music-box sound tempo="100"></mo-music-box>
```

## Helpers

The pure functions behind them are exported from `motionary/components/widgets`:

- **Calculator:** `calcInit()`, `calcStep(state, key)`, `calcRun(keys)`, `calcKey(key)`, `calcFormat(n)`.
- **Ticket dispenser:** `ticketLabel(n, prefix, digits)`, `queueAhead(mine, serving, perMinutes)`.
- **Scoreboard:** `scoreDigits(n, width)`, `parseScorePoints(text)`, `scoreLead(home, away)`.
- **Stopwatch:** `stopwatchFace(ms)`, `lapMarks(laps)`.
- **Elevator:** `parseFloors(text)`, `nextStop(at, dir, requests)`.
- **Vending machine:** `parseItems(text, cols)`, `vendCheck(credit, item)`, `changeCoins(amount, coins)`, `money(n, sign)`.
- **Traffic light:** `parseTimes(text)`, `lightPhase(ms, times)`.
- **Thermostat:**
  - `thermoAngle(value, min, max)`, `thermoValue(dx, dy, min, max, step)`, `thermoDrift(current, target, ms, perMinute)`, `thermoMode(current, target, band)` and `tempIn(c, unit)`.
  - `thermoAngle` and `thermoValue` are named for the thermostat because `dialAngle` was taken.
- **Tic-tac-toe:** `tttWinner(board)`, `tttTurn(board)`, `tttBest(board, player)`.
- **Peg board:** `pegEncode(grid, cols)`, `pegDecode(text, cols, rows, colours)`, `pegLine(a, b, cols)`.
- **Drum pad:** `PAD_KEYS`, `padKey(key)`, `drumVoice(name)`, `parsePads(text)`.
- **Music box:** `pinsEncode(pins)`, `pinsDecode(text, notes, steps)`, `stepMs(tempo)`, `pinsAt(pins, step)`.

## Notes

- **Sound:** one `AudioContext` is shared by every sounding widget on the page and made only on the first sound after a press with `sound` set, so it always follows a user gesture. Without `sound` nothing makes audio.
- **Timers:** the stopwatch, the crossing light, the elevator and the music box keep time with timers and timestamps, not animation frames, so they stay right in a background tab. Every timer stops on cleanup.
- **Money:** the vending machine counts in cents, so prices like 0.1 and 0.2 add up exactly, and gives change largest coin first from the coins it takes.

Demo page: `showcase/everyday-machines.html`, also the first tab of the home Collections section. Every demo there has a "</> Code" drawer, and each part is a Store card with HTML, ES module, React, Vue and desktop code.
