# MOTION.md — the 18 rules on one page

For people and for coding agents that add or review motion in a Motionary 18 project. Short on purpose: the full
reasoning is in [life-and-breath.md](./life-and-breath.md), what changed in [deprecations-v18.md](./deprecations-v18.md).

## The rules

1. **One breath for the page.** Idle loops and rest states follow `getBreath()` from `motionary/runtime/breath`
   (period 5500 ms). Never start a second private clock for a "living" effect.
2. **At rest, change only volume, light or shadow.** Never position. At most 0.6 % volume, ±3 % light, ±8 % shadow.
3. **Rest, then sleep.** 45 s without input: half depth (`html[data-mo-breath="rest"]`). 3 min or a hidden tab:
   everything stops (`sleep`). Any input wakes it.
4. **Press first anticipates, then settles.** Pressable parts sink 2–4 % over 70 ms while held (marked `data-mo-press`
   while pressed) and land on `spring.alive` on release. Space and Enter do the same. A cancelled pointer (dragged out)
   does not land.
5. **One thing at a time.** `getBreath().focus(el)` names the one element that breathes; the others stay still.
   `breathe="on"` opts an element out of that rule.
6. **On screen only, and a cap.** A part that is off screen does not breathe, and at most 6 parts breathe on a page at
   once (the rest wait for a free place).
7. **Reduced motion keeps everything still.** Under `prefers-reduced-motion: reduce` nothing presses down and nothing
   breathes. Do not override it.

## Who does what (18.1 to 18.11)

| Group | Components | Marker |
|---|---|---|
| Press, forms (18.1) | switch, checkbox / radio, segmented, slider thumb, number stepper, select, combobox | `data-mo-press` while held |
| Press, surfaces (18.2) | tabs, filter chips, expand-cards head, menu items, FAB, navbar links and buttons, click cards | `data-mo-press` while held |
| Rest, data and status (18.3) | progress (still filling), badge `pulse`, newest toast, bar chart `live`, live activity | `data-mo-rest="progress \| badge \| toast \| chart \| activity"` |
| Rest, surfaces (18.4) | aurora backdrop, carousel, liquid glass, first card of a group | `data-mo-rest="background \| gallery \| glass \| card"` |
| Field kit (18.6) | all twelve press (group `field`); compass tip, barometer glass, star-finder stars, lit lantern flame, campfire embers, firefly jar breathe in light | `data-mo-press`; `data-mo-rest="glow"` |
| Drafting table (18.11) | the caliper, compass and slide rule follow the hand on springs and press nothing; the polish on the caliper's beam, the light on the compass hinge and the slide rule's cursor glass breathe in light | `data-mo-rest="glow"` |
| Sewing room (18.10) | all twelve press (group `sewing`); the sewing machine's lamp and the iron's soleplate while it is hot breathe in light | `data-mo-press`; `data-mo-rest="glow"` |
| Darkroom (18.9) | all twelve press (group `darkroom`); the enlarger timer's display, the safelight while it is on and the step wedge's light box breathe in light | `data-mo-press`; `data-mo-rest="glow"` |
| Post office (18.8) | all twelve press (group `post`); the wax seal's candle flame, the franking meter's display and the tube's lit lamp breathe in light | `data-mo-press`; `data-mo-rest="glow"` |

A part that is finished, paused, errored or lacks its switch attribute (a badge without `pulse`, a chart without
`live`) stays still. That is on purpose.

## Checking a project

```bash
npx motionary doctor --breath src      # which components press / breathe, by family; exit 0
npx motionary doctor --breath --json   # the same for tools and CI
npx motionary doctor --v18 src         # what 18.0 itself changed in your code
```

`doctor --breath` lists every pressable or breathing component in HTML, JSX, Vue and Svelte source (both `<mo-*>` and
`<usa-*>` names), which of them stay still, and pages that have more than 6 parts that can breathe. In a running page,
`document.querySelectorAll('[data-mo-rest]')` is the list of what breathes now.

## Keep the 17 feel

`<html data-mo-era="17">` (or `setMotionEra('17')` from `motionary/components/tokens`) keeps the 17 behaviour: no press
sink, no rest breath, the 17 tokens. 18.x never removes this switch.

## For agents

- Prefer the component's own behaviour; do not add `transform` or `animation` to a marked part, the helper owns it.
- Do not set `data-mo-press` or `data-mo-rest` yourself, and do not add keyframes that move position at rest.
- Add a test for the 17 era (`data-mo-era="17"` unchanged) and one for reduced motion when you add a family. Use
  `pressFeel()` (`src/components/physics/press-feel.ts`) or `restFeel()` (`src/components/physics/rest-feel.ts`).
- Run `npx motionary doctor --breath` on the page you changed and read the over-the-cap line.
