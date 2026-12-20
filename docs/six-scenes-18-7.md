# Six scenes (18.7)

Six widgets rebuilt from a 24-second clip that Dario ([@dariosolenne](https://x.com/dariosolenne/status/2134290350441173488)) shared on X on 2026-12-19: a grid of six small interface scenes. Every part is an original implementation made from watching the clip, with no code, art or wording from it. They are on the library home page (`showcase/library.html`, section "Rebuilt") with every other rebuilt piece.

```js
import { defineWidgets } from 'motionary/components/widgets';
defineWidgets('18.7'); // registers the six below, as mo-* (and the usa-* aliases)
```

Or one at a time: `import { defineGlassFolder } from 'motionary/widgets/glass-folder'; defineGlassFolder();`

| Element | What it is | Attributes | Events |
|---|---|---|---|
| `<mo-glass-folder>` | A frosted glass pocket with papers behind it. Point at it and the papers lift and fan out like a hand of cards; press to keep them open. A locked folder gives a small shake. | `label`, `count`, `tone` (light, frost, dark), `papers` (1–5), `open`, `locked` | `usa:toggle` `{ open }`, `usa:action` `{ action }`, `usa:locked` |
| `<mo-sand-player>` | A glass player over a raked sand garden with two stones. While it plays a slow swell runs out through the rings round each stone. Plays no sound itself. | `track`, `artist`, `duration`, `time`, `volume`, `queue` ("Title\|3:42;…"), `playing` | `usa:play`, `usa:pause`, `usa:seek`, `usa:volume`, `usa:skip`, `usa:ended` |
| `<mo-frost-card>` | A weather card with ice ferns growing on its glass and a clear spot where the pointer warms it. Scrub the road-surface chart (pointer or arrow keys) to read any hour. | `temp`, `feels`, `label`, `place`, `series` (°C an hour), `start` (hour), `at`, `scene` (meadow, none) | `usa:scrub` `{ index, hour, temp, ice }` |
| `<mo-studio-rail>` | An app sidebar beside a slim rail; the active section becomes a white tab joined to the rail and slides to the next pick on a spring. Projects, storage, the user; folds to icons. | `name`, `role`, `items` ("id:Label:badge\|…"), `value`, `projects` ("Name:count:color\|…"), `storage`, `user`, `user-role`, `collapsed`, `backdrop` | `usa:select` `{ id }`, `usa:collapse` `{ collapsed }`, `usa:action` |
| `<mo-fluted-glass>` | A picture through reeded glass: each flute bends its strip and catches a highlight; the lenses lean after the pointer on a damped follow. | `src`, `alt`, `flutes` (8–60), `bend` (0–1), `caption` | — |
| `<mo-particle-orb>` | An AI orb of a few hundred points that flows between six shapes as the work moves on (reading, searching, weighing, shaping, writing, listening), with status chips and stage dots. | `stage`, `autoplay`, `period`, `points`, `chips` ("…\|…") | `usa:stage` `{ stage, index }` |

## Motion and access

- Pressed parts and sliding tabs land on `spring.alive` (about 3 % overshoot); the orb's points and the reeded glass follow on damped springs.
- Canvas scenes (sand, frost, flutes, orb) draw only while on screen, at the device pixel ratio capped at 2.
- Under `prefers-reduced-motion: reduce` nothing loops: the garden, frost, flutes and orb draw one still frame and stage changes jump.
- Every control is a real button, slider or range input with a label; the chart is a `role="slider"` with spoken values; the orb's stage word is a polite live region.

## Helpers

`scenes-kit-18.ts` holds the pure maths, also exported from `motionary/components/widgets`: `folderFan`, `sandRings`, `parseQueue`, `parseFrostSeries`, `seriesAt`, `seriesPath`, `iceWord`, `hourLabel`, `frostBranch`, `parseRail`, `parseProjects`, `railKey`, `fluteShift`, `fluteShade`, `ORB_STAGES`, `orbPoint`, `fibSphere`, `stageAfter`.
