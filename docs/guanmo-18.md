# 观默 18.0 动效集 · guanmo 18.0 moments

Demos rebuilt for 18.0 from 24 clips that 观默 (@guanmo_ai) shared on X between 2026-12-01 and 2026-12-09, each one a
`<mo-*>` widget registered with `defineWidgets('18.0')` and its own entry `motionary/widgets/<name>`. Demo page:
[`showcase/guanmo-18.html`](../showcase/guanmo-18.html).

观默在 𝕏 上分享的 24 段动效视频，做成了 18.0 的组件。演示页：`showcase/guanmo-18.html`。

Every part is an original implementation made from watching the clips: no code, art or wording was copied.
全部是看视频后的原创实现，没有使用原作的代码、素材或文字。

Everything that loops runs on the 18 page breath (5.5 s) or a division of it, and shares the page clock, so a wall of
tiles moves together. Under reduced motion the loops stand still, toggles snap and timed runs step without moving.

## Sources and widgets · 来源与组件

| Post | Date | Widget | What it is |
|---|---|---|---|
| https://x.com/guanmo_ai/status/2130259846138069012 | 2026-12-08 | `<mo-line-loop>` | 42 looping line icons on frosted tiles (`LINE_LOOPS`), one coral dot each, pure CSS motion. |
| https://x.com/guanmo_ai/status/2129921384818352435 | 2026-12-07 | `<mo-light-loader>` | 36 wireframe solids (`LIGHT_LOADERS`) turning on a canvas, lit by a roaming light; `tint` amber · violet · ice · rose. |
| https://x.com/guanmo_ai/status/2129392128258355465 | 2026-12-06 | `<mo-pixel-status>` | An agent status label: a 7 × 7 pixel glyph for 12 states (`PIXEL_STATES`), a shimmering word and dots. |
| https://x.com/guanmo_ai/status/2130241727214895336 | 2026-12-08 | `<mo-agent-run>` | An AI run as a timeline of stages with line-loop icons and times, then Done with the total. |
| https://x.com/guanmo_ai/status/2129222007753445725 | 2026-12-05 | `<mo-dot-matrix-gen>` | An image-generation pill with an 8 × 8 LED matrix that settles from noise into a picture (about 12 s). |
| https://x.com/guanmo_ai/status/2128824136134795512 | 2026-12-04 | `<mo-agent-desk>` | A three-pane agents app (tasks, stages, tool calls) that runs by itself; optional `sound`. |
| https://x.com/guanmo_ai/status/2129155066925850709 | 2026-12-05 | `<mo-moment-tile>`, `<mo-moment-grid set="light">` | The light "36 interactions" wall. |
| https://x.com/guanmo_ai/status/2128702081917751416, https://x.com/guanmo_ai/status/2128463722331177437 | 2026-12-04, 2026-12-03 | `<mo-moment-tile>`, `<mo-moment-grid set="dark">` | The dark "36 interactions" wall with a soft glow. |
| https://x.com/guanmo_ai/status/2129120337367642416 | 2026-12-05 | `<mo-light-study>` | Five studies of light in motion: capsules, toolbar, route, scan-type, waveform. |
| https://x.com/guanmo_ai/status/2130514020985602087 | 2026-12-09 | `<mo-drop-control>` | A glass that fills one drop at a time; press to add a drop, full empties it; optional `sound`. |
| https://x.com/guanmo_ai/status/2130483318890090613 | 2026-12-09 | `<mo-cable-connect>` | Drag a plug on a hanging cable into its socket (or Space); connected glows. |
| https://x.com/guanmo_ai/status/2130452616408612902 | 2026-12-09 | `<mo-warm-moment>` | Eight warm lights (`WARM_MOMENTS`): lamp, candle, sunrise, kettle, window, firefly, bulb, fire; press to switch. |
| https://x.com/guanmo_ai/status/2130243236702904529 | 2026-12-08 | `<mo-fluff-mascot>` | A furry mascot with five moods (`FLUFF_MOODS`); `react('happy')` after a right answer. |
| https://x.com/guanmo_ai/status/2130212534192128022 | 2026-12-08 | `<mo-jelly-switch>` | A switch whose knob stretches while it slides and wobbles when it lands. |
| https://x.com/guanmo_ai/status/2130105831379116212 | 2026-12-08 | `<mo-tick-gauge>` | A ring of ticks that lights up, a counting number and a row of rising bars. |
| https://x.com/guanmo_ai/status/2130090480344191283 | 2026-12-08 | `<mo-peel-button>` | A button with a protective film: drag the corner to peel it, then press. |
| https://x.com/guanmo_ai/status/2129977059137237222 | 2026-12-07 | `<mo-refract-bar>` | A glass tab bar where a drop stretches and flows to the chosen tab. |
| https://x.com/guanmo_ai/status/2129864239968116824 | 2026-12-07 | `<mo-glance-card>` | 20 watch glance cards (`GLANCE_CARDS`), black and orange, a number and a small moving chart each. |
| https://x.com/guanmo_ai/status/2129428115331989640 | 2026-12-06 | `<mo-flow-edge>` | A flowing rainbow edge around any content while work is running; `idle` stops it. |
| https://x.com/guanmo_ai/status/2129138960614215973 | 2026-12-05 | `<mo-ribbon-player>` | A glass player over a slowly flowing ribbon; a player UI only, it plays no audio. |
| https://x.com/guanmo_ai/status/2129085861199286280 | 2026-12-05 | `<mo-download-glow>` | A download card: the percent counts up while a comet runs the bar, then Open. |
| https://x.com/guanmo_ai/status/2128776573021196763 | 2026-12-04 | `<mo-bunny-state>` | A bunny for loading, failed, empty and success (`BUNNY_STATES`). |
| https://x.com/guanmo_ai/status/2127766164717678971 | 2026-12-01 | `<mo-paw-refresh>` | Pull to refresh with a pink cat paw that reaches down and taps twice. |

## API

| Widget | Attributes | Events · methods |
|---|---|---|
| `<mo-line-loop>` | `name`, `label`, `size` (112), `speed` (1), `bare`, `paused` | property `name` |
| `<mo-light-loader>` | `name`, `tint`, `label`, `size` (140), `speed`, `bare` | property `name` |
| `<mo-pixel-status>` | `state`, `label`, `pixel` (3), `bare` | `usa:change` `{ state }`; property `state` |
| `<mo-agent-run>` | `prompt`, `stages` (`Name:seconds[:loop]\|…`), `autoplay`, `loop`, `speed`, `done-label` | `usa:stage` `{ index, name }`, `usa:done` `{ seconds }`; `start()`, `reset()` |
| `<mo-dot-matrix-gen>` | `scene`, `stages`, `duration` (12), `autoplay`, `loop`, `done-label`, `idle-label`, `dot` | `usa:stage` `{ index, name }`, `usa:done` `{ seconds, scene }`; `generate()` |
| `<mo-agent-desk>` | `tasks` (JSON), `speed`, `sound`, `paused` | `usa:stage` `{ task, index, name }`, `usa:done` `{ task, seconds }` |
| `<mo-moment-tile>` | `name`, `theme`, `pressed`, `label`, `size` (120), `bare`, `haptics` | `usa:press` `{ name }`, `usa:change` `{ name, pressed, count }`; properties `pressed`, `count` |
| `<mo-moment-grid>` | `set` (light · dark), `columns` (6), `haptics` | — |
| `<mo-light-study>` | `name`, `text`, `caption` | `usa:change` `{ tool }` (toolbar) |
| `<mo-drop-control>` | `value`, `max` (8), `label`, `unit`, `sound`, `haptics` | `usa:change` `{ value, max }` |
| `<mo-cable-connect>` | `connected`, `label`, `idle-label`, `sound`, `haptics` | `usa:change` `{ connected }` |
| `<mo-warm-moment>` | `name`, `off`, `label`, `size`, `haptics` | `usa:change` `{ name, on }` |
| `<mo-fluff-mascot>` | `mood`, `size`, `label` | `usa:mood` `{ mood }`; `react(mood, ms?)` |
| `<mo-jelly-switch>` | `checked`, `disabled`, `label`, `haptics` | `usa:change` `{ checked }` |
| `<mo-tick-gauge>` | `value`, `max`, `label`, `unit`, `bars`, `days`, `sound`, `duration` | `usa:settle` `{ value }` |
| `<mo-peel-button>` | `label`, `done-label`, `peeled`, `haptics` | `usa:peel` `{}`, `usa:press` `{ label }`; `reset()` |
| `<mo-refract-bar>` | `tabs` (`Label:icon\|…`), `value`, `haptics` | `usa:change` `{ index, label }` |
| `<mo-glance-card>` | `name`, `value`, `label`, `unit`, `progress`, `size` | — |
| `<mo-flow-edge>` | `idle`, `radius`, `width`, `glow`, `colors` | — (wraps its children) |
| `<mo-ribbon-player>` | `track`, `artist`, `duration`, `time`, `playing` | `usa:play`, `usa:pause`, `usa:seek`, `usa:skip`, `usa:ended` |
| `<mo-download-glow>` | `file`, `size`, `duration`, `autoplay`, `label`, `done-label`, `haptics` | `usa:progress` `{ percent }`, `usa:done` `{ file }`, `usa:open` `{ file }`; `start()`, `reset()` |
| `<mo-bunny-state>` | `state`, `label`, `size` | `usa:change` `{ state }` |
| `<mo-paw-refresh>` | `threshold`, `duration`, `label`, `haptics` | `usa:refresh` `{}` (cancelable), `usa:done` `{}`; `refresh()`, `done()` |

The pure helpers behind them are exported from `motionary/components/widgets`: `lineLoopSvg`, `loopPeriod`,
`loopDelay`, `lightLoaderWires`, `pixelFrame`, `agentStages`, `agentStageAt`, `matrixFrame`, `momentInfo`, `drawMoment`,
`cablePath`, `furStrokes`, `refractTabs`, `glanceInfo`, `playerClock`, `downloadEase` and friends, so the timing and geometry can be reused or tested without a DOM.
