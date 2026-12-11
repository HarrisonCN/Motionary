# A quiet room (17.34)

Twelve calm widgets to keep on a page: a candle, a lava lamp, a breathing guide, a heart monitor, a houseplant, a wind chime, a lighthouse, a cup of tea, a pendulum clock, an aquarium, the moon's phase and a pinwheel. They are registered with `defineWidgets('17.34')` (or one at a time from `motionary/widgets/<name>`); every element registers its `mo-*` name itself and the `usa-*` names stay available. Each one reads the look tokens (`--mo-kit-*`), works by pointer, touch, keyboard and screen reader, and stops its loops under reduced motion. No runtime dependency, network request, third-party code, font, image or sound file is bundled (the bells and beeps are made with Web Audio when `sound` is set).

## Scope

All twelve are original Motionary designs. No other library, site or post was used as a reference, so there is no `inspiration` credit on these Store cards. Each one is a real control with its own physics or arithmetic, not a picture of one:

- the candle burns down in real time and its flame leans away from a draft;
- the lava lamp heats wax at the bottom and cools it at the top, and buoyancy does the rest;
- the breathing guide runs box, 4-7-8 and calm patterns, and announces each step;
- the heart monitor draws a heartbeat from five waves and alarms outside its limits;
- the houseplant's soil dries over time, and its leaves show how it is;
- the wind chime rings every tube a stroke crosses, each tube a damped pendulum;
- the lighthouse flashes real light characteristics from sea charts;
- the tea cools by Newton's law after steeping at the right temperature;
- the pendulum clock has to be wound, and it strikes the hours;
- the aquarium's fish wander, chase food and dart from a tap;
- the moon phase is worked out from the lunar month;
- the pinwheel keeps its spin and slows on air drag.

## The page breath (18)

The new widgets follow the 18.0 rhythm while the default feel stays 17: every idle loop here (the flicker, the steam, the weed, the sea, the breeze) takes its tempo from one place:

| The page | The loops |
|---|---|
| runs `motionary/runtime/breath` (`use(breath)`, then `getBreath()`) | follow the shared breath: 5.5 s, 40 % in, lined up with every other breathing element on the page (`align()`) |
| is marked `<html data-mo-era="18">` without the runtime | breathe at the same 5.5 s on the same clock, so they line up the moment the runtime starts |
| neither (the default) | keep their own laps, as in 17 |
| prefers reduced motion | stand still |

The attribute `breath` on any of the twelve picks the rhythm by hand: `auto` (the table above), `page` (the 18 breath even without `data-mo-era`) or `own` (always its own lap). `getBreath().configure({ sync: false })` sends every widget back to its own lap. While the page rests (`data-mo-breath="rest"`) the loops move half as far; while it sleeps they hold.

What has to keep time keeps its own time: the pendulum swings once a second with the seconds hand, the lighthouse flashes its characteristic, the heart beats at its rate and the breathing guide counts its seconds. Only the ambience around them (the light on the wall, the sea, the baseline's wander) breathes.

## Widgets

| Element | What it does | Attributes | Events |
|---|---|---|---|
| `mo-candle` | A candle in a dish; the candle is a toggle button (`aria-pressed`). Press to blow it out (smoke rises) or light it. The wax burns down over `burn` minutes and it goes out when gone. A quick pointer pass leans the flame away from the draft. `lit`, `wax`, `light()`, `blowOut()` | `out`, `burn` (60), `height` (1), `breath`, `label`, `disabled`, `haptics` | `usa:light`, `usa:out` `{ reason }` (`blown` or `burnt`) |
| `mo-lava-lamp` | A cone of coloured water. Switch on and the bulb warms the wax until it rises, cools at the top and sinks; off, it settles. An SVG goo filter merges the blobs. It pauses off screen. `on`, `toggle(on?)` | `off`, `blobs` (5), `seed` (7), `speed` (1), `breath`, `label`, `disabled`, `haptics` | `usa:power` `{ on }`, `usa:warm` |
| `mo-breath-guide` | Pick a pattern (a radio group) and press Start: the disc fills, holds and empties with the seconds counted down and a ring for each step; each step is announced. Idle, it breathes with the page. `running`, `pattern`, `start()`, `stop()` | `pattern` (`box`, `478`, `calm`, `sigh` or seconds), `rounds` (4), `breath`, `label`, `disabled`, `haptics` | `usa:phase` `{ phase, round, seconds }`, `usa:done` `{ rounds }` |
| `mo-heart-monitor` | A sweeping trace on a canvas and the rate beside it. The rate is a `spinbutton` (arrows, Page Up / Down by ten, Home / End) with − and +; outside the limits it turns red, LOW or HIGH blinks and an alarm is read out. `sound` beeps each beat. `bpm`, `alarm` | `bpm` (72), `low` (50), `high` (120), `sound`, `breath`, `label`, `disabled`, `haptics` | `usa:change` `{ bpm }`, `usa:alarm` `{ state, bpm }`, `usa:beat` `{ bpm }` |
| `mo-houseplant` | A pot, a stem and leaves. The soil dries over `dry-hours` (times `speed`); leaves droop and dull below 0.35, go limp when dry, and lift after Water. Over 1 it is soggy and drains. A `meter` shows the moisture. `moisture`, `state`, `water(amount?)` | `moisture` (0.7), `dry-hours` (72), `speed` (1), `leaves` (7), `name`, `breath`, `disabled`, `haptics` | `usa:water` `{ moisture }`, `usa:thirsty` `{ moisture }` |
| `mo-wind-chime` | Tubes on a bar (a `toolbar` of buttons named by note). A sweep rings every tube it crosses; a tap or Enter rings one. Each swings as a damped pendulum; `wind` adds a breeze on the breath that now and then rings one. `ring(index)` | `notes` (`C5 D5 E5 G5 A5`), `wind` (0), `sound`, `breath`, `label`, `disabled`, `haptics` | `usa:ring` `{ note, index, by }` |
| `mo-lighthouse` | A tower at dusk whose lantern shows a chart characteristic (F, Fl, Fl(n), LFl, Oc, Oc(n), Iso, Q, VQ in W R G Y), spelled out in words; presets are a radio group. `light`, `on` | `light` (`Fl(2) W 10s`), `presets` (codes with `\|`, or `none`), `breath`, `label`, `disabled` | `usa:change` `{ code, words }` |
| `mo-tea-cup` | Pick a tea (a radio group) and Pour: the water goes in at that tea's temperature, the cup colours as it steeps, then it cools toward the room and the steam thins. Sip takes a fifth. `temp`, `level`, `tea`, `pour()`, `sip()` | `tea` (black), `room` (21), `speed` (1), `breath`, `label`, `disabled`, `haptics` | `usa:pour` `{ tea, temp }`, `usa:steeped` `{ tea, seconds }`, `usa:sip` `{ temp, word, level }`, `usa:cool` `{ temp }` |
| `mo-pendulum-clock` | A wall clock (an `img` named with the time) and a seconds pendulum. It strikes the hours and the half hour (announced; a bell with `sound`). The spring (a `meter`) runs down over `run` minutes; then it stops and is slow until set. `time`, `wound`, `running`, `wind()`, `set(time)` | `time` (`HH:MM[:SS]`), `run` (60), `wound` (1), `sound`, `breath`, `label`, `disabled`, `haptics` | `usa:wind` `{ wound }`, `usa:strike` `{ count, hour, minute }`, `usa:stop` |
| `mo-aquarium` | A tank of fish that wander, chase the nearest flake after Feed and dart from a tap on the glass (Tap the glass does it from the keyboard). It pauses off screen. `flakes`, `feed(count?)`, `tap(x?, y?)` | `fish` (5), `seed` (3), `colors`, `breath`, `label`, `disabled`, `haptics` | `usa:feed` `{ flakes }`, `usa:eat` `{ fish, left }`, `usa:tap` `{ x, y }` |
| `mo-moon-phase` | The moon on a day (a `slider` of days from today): the lit part, the phase, how much is lit, the age, the next full and new moons. Drag across it, arrows a day, Page Up / Down a week, Home today. `date`, `age`, `lit`, `phase` | `date`, `locale`, `breath`, `label`, `disabled` | `usa:change` `{ date, age, lit, phase }` |
| `mo-pinwheel` | Paper blades on a stick (a `button`). Drag and let go or flick it: it keeps the spin and slows on drag; hold Blow, or Space / Enter on it, to speed it up. Turns a minute shown, rest announced. `rpm`, `angle`, `spin(degPerSec)` | `blades` (4), `friction` (0.9), `colors`, `breath`, `label`, `disabled`, `haptics` | `usa:spin` `{ rpm }`, `usa:stop` |

```html
<html data-mo-era="18"> <!-- or run motionary/runtime/breath -->
<mo-candle burn="30"></mo-candle>
<mo-breath-guide pattern="478" rounds="4"></mo-breath-guide>
<mo-wind-chime notes="C5 D5 E5 G5 A5" wind="0.4" sound></mo-wind-chime>
<mo-lighthouse light="Oc(2) R 8s"></mo-lighthouse>
<mo-tea-cup tea="green"></mo-tea-cup>
<mo-moon-phase date="2027-01-01"></mo-moon-phase>
```

## Helpers

The pure functions behind them are exported from `motionary/components/widgets`:

- **The breath:** `quietBreathMode(pref, reduced, era, shared)`, `quietBreathAt(mode, nowMs, lapMs, pageState)`, `breathDepthOf(state)`, `pageBreath()`, `linkQuietBreath(host, el, lapMs)`, `quietSeeded(seed)`.
- **Candle:** `waxAfter(height, ms, burnMinutes)`, `flameLean(vx)`.
- **Lava lamp:** `lavaInit(count, seed)`, `lavaStep(blobs, dtMs, power)`.
- **Breathing guide:** `parseBreathPattern(text)`, `guideAt(ms, pattern, rounds)`.
- **Heart monitor:** `ecgAt(phase)`, `heartBeatMs(bpm)`, `heartAlarm(bpm, low, high)`.
- **Houseplant:** `soilAfter(moisture, ms, dryHours, speed)`, `soilWord(m)`, `leafDroop(m)`.
- **Wind chime:** `parseChimes(text)`, `chimeStep(state, dtMs, push)`, `crossedTubes(x0, x1, xs)`.
- **Lighthouse:** `parseLight(code)`, `lightOn(ms, light)`, `lightWords(light)`.
- **Tea:** `TEAS`, `teaTemp(t0, room, minutes, k)`, `steamLevel(temp)`, `steepShade(seconds, steep)`, `sipWord(temp)`.
- **Clock:** `parseClockTime(text)`, `clockAngles(h, m, s)`, `strikeCount(h, m)`, `clockPendulumAngle(ms, amp)`.
- **Aquarium:** `fishStep(fish, dtMs, rnd, food, scare)`.
- **Moon:** `SYNODIC`, `moonAge(t)`, `moonLit(age)`, `moonPhaseName(age)`, `nextMoon(t, fraction)`, `moonShadePath(age, r)`.
- **Pinwheel:** `spinDecay(vel, dtMs, friction)`, `rpmOf(degPerSec)`, `flickSpeed(samples)`, `angleFrom(cx, cy, x, y)`.

`heartBeatMs` and `clockPendulumAngle` are named for their widgets because `beatMs` and `pendulumAngle` were taken.

## Notes

- **Accuracy:** the moon uses an average lunar month from a known new moon, so its dates are good to about a day; it is not an almanac. Tea temperatures and steeping times are common brewing guidance. The heart trace is a drawing of a normal beat, not a medical signal.
- **Sound:** the wind chime, the heart monitor and the pendulum clock share the one `AudioContext` of the 17.32 machines, made only on the first sound after a press with `sound` set.
- **Timers:** the candle, the plant, the tea and the clock keep time with timers and timestamps, so they stay right in a background tab. The lava lamp, the trace, the fish and the pinwheel draw on animation frames and pause off screen. Every timer stops on cleanup.

Demo page: `showcase/quiet-room.html` (it runs the page breath, with a switch back to 17). Every demo there has a "</> Code" drawer, and each part is a Store card with HTML, ES module, React, Vue and desktop code.
