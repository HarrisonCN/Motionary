# Life & breath · 生命与呼吸 (18.0, previewed in 17.33)

The design direction of 18.0, in the maintainer's words: **生命与呼吸 — life and breath.** A resting interface should
feel like something alive that is waiting for you: it breathes slowly, together, and only where it matters; when you
touch it, it answers like an object with weight; when nobody is there, it rests.

18.0 的设计方向是"生命与呼吸"：静止的界面像一个在等你的活物，缓慢、一起、只在该动的地方呼吸；你碰它时，它像有重量的
实物那样回应；没人在的时候，它就休息。

Colour does not change: the stages, the one accent and the type stay as in [design-spec.md](./design-spec.md).
See it live: [showcase/life.html](../showcase/life.html), seven chapters driven by the breath core.
What is breaking and how to keep 17: [deprecations-v18.md](./deprecations-v18.md) · [migrating-to-v18.md](./migrating-to-v18.md).

## Seven rules · 七条

1. **One breath for the page.** 5.5 s: a soft 40 % inhale and a 60 % exhale that lets go quickly and settles slowly.
   Every idle loop follows it, so a page breathes together instead of flickering out of step.
   整页一个呼吸：5.5 秒，吸气 40%，呼气 60%，所有空闲循环跟着它走。
2. **At rest only volume, depth and light change** — never position. Surfaces scale by 0.6 %, small marks by 1.5 %,
   light by ±3 %, shadows by ±8 %. If you notice it, it is too much.
   静止时只变体积、纵深和光，不挪位置。能一眼看出来就是过头了。
3. **One thing breathes at a time:** the element the user is working with. The rest stays still until it is used.
   同一时间只有一个东西在呼吸。
4. **Answer like an object with weight.** A press sinks a little before it releases; motion settles on `spring.alive`
   (about 3 % overshoot), never linear, never bouncy.
   按下先微微下沉再弹起，落在约 3% 回弹的 alive 弹簧上。
5. **No metronomes.** A row of items arrives with small, deterministic differences (gaps ±12 %, durations ±6 %).
   一排东西进场带一点确定的错落，不像节拍器。
6. **Rest when nobody is there.** After 45 s without input the breath gets shallower; after 3 minutes it stops; any
   input wakes it with one soft inhale. A hidden tab sleeps at once.
   没人操作 45 秒变浅，3 分钟停下，任何输入一口气醒来；标签页隐藏立刻睡。
7. **Reduced motion means still.** With `prefers-reduced-motion: reduce` nothing breathes.
   开启"减少动态效果"时什么都不呼吸。

## The 18 tokens

`MOTION_TOKENS_18` in `motionary/components/tokens` (`MOTION_TOKENS_2_18` / `motionTokenSetForEra('18')` for Motion
Tokens 2.0): durations 180 / 360 / 720 / 1100 / 2200 ms, `duration.breath` 5500 ms, `easing.standard` = the exhale
`cubic-bezier(0.3, 0.2, 0.1, 1)`, `easing.inhale` `cubic-bezier(0.45, 0, 0.55, 1)`, `spring.alive` 140 / 18 / 1. The full
table: [deprecations-v18.md#motion-tokens](./deprecations-v18.md#motion-tokens).

## The page breath: `motionary/runtime/breath`

A basic-tier runtime module ([reference](./runtime/breath.md)). Opt-in in 17.33; the built-in loops use it from 18.0.

```js
import { use } from 'motionary/runtime';
import { breath, getBreath } from 'motionary/runtime/breath';
use(breath);
const b = getBreath();                 // one per page, shared by every copy of the runtime

// CSS loops: line up once, nothing is written per frame
b.align(document.querySelector('.live-dot'));
// .live-dot { animation: pulse var(--mo-breath-period) var(--mo-breath-delay) infinite; }

// script loops: phase, value (0 empty → 1 full) and depth (1 awake, 0.5 resting, 0 asleep / still)
b.subscribe(({ value, depth }) => { orb.style.scale = String(1 + 0.012 * (value - 0.5) * depth); });

b.focus(card);                         // the one element that breathes now; b.breathes(card) → true
b.configure({ rest: false });          // keep breathing while idle (tests, kiosks)
```

- `align(el, multiple)` sets `--mo-breath-period` (`period × multiple`) and a negative `--mo-breath-delay`, so a CSS
  animation started now is in phase with the shared breath. Use a whole `multiple` (or `1 / n` for fast loops).
- Rest keeps the period and lowers the depth, so CSS loops (which cannot change speed in place) and script loops stay
  in step. Use `html[data-mo-breath="rest"]` / `"sleep"` to soften or pause CSS loops.
- The maths is pure and exported for tests and workers: `breathCurve`, `breathPhase`, `restLevel`, `alignDelay`,
  `organicJitter`, `breathScale`.

## The 18 era is the default since 18.0

A page without `data-mo-era` gets the 18 tokens, the 18 variance in `staggerChildren()`, the eight loaders on the page
breath and the 18 press on `<usa-button>`. Keep the 17 feel on a page with

```html
<html data-mo-era="17">
```

or `setMotionEra('17')` from `motionary/components/tokens` (applies the 17 tokens and sets the attribute; returns an
undo function). In 17.33 to 17.34, `data-mo-era="18"` previewed all this. Press anticipation for the other component
families lands in 18.x, one family at a time: the form controls in 18.1, cards, navigation and menus in 18.2. Rest states follow the same way: the data and status family (progress, badge, toast, bar chart, live activity) in 18.3.

## Plan

| Version | What |
|---|---|
| 17.33 | Opt-in: `motionary/runtime/breath`, the 18 tokens, `data-mo-era` / `setMotionEra()`, `staggerChildren({ variance })`, `doctor --v18`, `migrate --to 18`, these docs. No default changes. |
| 18.0 | The defaults change ([deprecations-v18.md](./deprecations-v18.md)): the 18 tokens, the stagger variance, loaders on the page breath, the 18 press on `<usa-button>`; `data-mo-era="17"` keeps the 17 feel. Nothing is removed. |
| 18.1 | Press feel I: the form controls (switch, checkbox, segmented, slider thumb, number stepper, select / combobox) sink while held and settle on `spring.alive`. |
| 18.2 | Press feel II: tabs, filter chips, expand-cards panel heads, menu items, the FAB, navbar links and buttons, and click-flip / expand cards sink while held and settle on `spring.alive`. |
| 18.3 | Rest states I: the live part of the progress, badge, toast, chart and live-activity families breathes with the page (light, volume or shadow only) and rests, sleeps and stops with it; one at a time. |
| 18.4 | Rest states II: the surfaces (the `<usa-aurora>` backdrop, `<usa-carousel>`, `<usa-liquid-glass>` and the lead `<usa-card>` of a group) breathe with the page while on screen, never off screen, and at most 6 parts breathe at once. |
| 18.5 | The breath tools and the hand-over: `npx motionary doctor --breath`, the showcase chapter (`showcase/life.html`), and [MOTION.md](./MOTION.md), the rules on one page for people and agents. |
