/**
 * 18.1 "Press feel I: form controls" — the 18 press, shared by the form controls.
 *
 * Rule 4 of Life & breath: a press sinks a little before it lets go and settles on `spring.alive` (about 3 %
 * overshoot). `<usa-button>` got it in 18.0; from 18.1 the switch, checkbox, segmented control, slider thumb, number
 * stepper buttons and the select / combobox triggers use this helper.
 *
 * - Pointer: the part sinks while held (70 ms ease-in) and settles on `spring.alive` after the release. A cancelled
 *   pointer (`pointercancel`, or leaving the control while held) eases back without the overshoot: no landing.
 * - Keyboard: the keys a control activates with (Space / Enter by default) sink on keydown and settle on keyup.
 * - Visual only: it animates the individual `scale` property (so it composes with the control's own transforms) and
 *   never touches values, events or their timing.
 * - `data-mo-era="17"` keeps the 17 behaviour (nothing is added) and `prefers-reduced-motion: reduce` keeps it still.
 * - `data-mo-press` sits on the part while it is held, for styling.
 */
import { motionEra } from './era';
import { springEasing } from '../physics/spring';

/** `spring.alive` (stiffness 140, damping 18, mass 1: about 3 % overshoot), the same values as `MOTION_TOKENS_18`. */
export const PRESS_FEEL_SPRING = { stiffness: 140, damping: 18, mass: 1 } as const;
/** How long the sink takes (the same 70 ms as `<usa-button>`'s 18.0 press). */
export const PRESS_FEEL_SINK_MS = 70;
/** The default sink for small control parts (a thumb, a box, a segment): 4 %, so a 20 px part moves visibly. */
export const PRESS_FEEL_SINK = 0.96;
/** The attribute on a part while it is held. */
export const PRESS_FEEL_ATTR = 'data-mo-press';

/** The parts of a component element this helper needs (every Motionary element has them). */
export interface PressFeelHost {
  readonly reduced: boolean;
  listen(target: EventTarget, type: string, fn: (e: any) => void, options?: AddEventListenerOptions): void;
  motion(el: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions): Animation | null;
}

export interface PressFeelOptions {
  /** The scale the part sinks to (default `PRESS_FEEL_SINK`). */
  sink?: number;
  /** Keys that press the control (default Space and Enter; `[]` for text fields and sliders). */
  keys?: readonly string[];
  /** Where the events are heard (default the host). */
  on?: EventTarget;
}

/** Whether the 18 press runs: the 18 era (the default since 18.0) with motion allowed. */
export function pressFeelActive(reduced: boolean, root?: Element | null): boolean {
  return !reduced && motionEra(root) !== '17';
}

/**
 * Give `host` the 18 press. `pick(e)` returns the part to sink for an event (or `null` for none, e.g. disabled).
 * Returns nothing; the listeners are removed with the element.
 */
export function pressFeel(host: PressFeelHost, pick: (e: Event) => Element | null | undefined, opts: PressFeelOptions = {}): void {
  const sink = String(opts.sink ?? PRESS_FEEL_SINK);
  const keys = opts.keys ?? [' ', 'Enter'];
  const on = opts.on ?? (host as unknown as EventTarget);
  let part: Element | null = null;
  let dip: Animation | null = null;
  let pointer: number | undefined;
  let key = '';

  const down = (e: Event) => {
    const t = pick(e);
    if (!t || !pressFeelActive(host.reduced)) return;
    if (part) up(false);
    part = t;
    part.setAttribute(PRESS_FEEL_ATTR, '');
    dip = host.motion(t, [{ scale: '1' }, { scale: sink }], { duration: PRESS_FEEL_SINK_MS, easing: 'ease-in', fill: 'forwards' });
  };
  const up = (land: boolean) => {
    const t = part;
    const d = dip;
    if (!t) return;
    part = dip = null;
    pointer = undefined;
    key = '';
    t.removeAttribute(PRESS_FEEL_ATTR);
    const after = () => {
      if (part === t) return; // pressed again meanwhile
      d?.cancel();
      if (!pressFeelActive(host.reduced)) return;
      if (land) host.motion(t, [{ scale: sink }, { scale: '1' }], { ...springEasing(PRESS_FEEL_SPRING) });
      else host.motion(t, [{ scale: sink }, { scale: '1' }], { duration: PRESS_FEEL_SINK_MS * 2, easing: 'ease-out' });
    };
    // a quick tap still shows the whole sink before it lets go
    if (land && d && d.playState === 'running' && d.finished) d.finished.then(after, after);
    else after();
  };

  host.listen(on, 'pointerdown', (e: PointerEvent) => {
    if (e.isPrimary === false || (e.button ?? 0) !== 0) return;
    down(e);
    if (part) pointer = e.pointerId;
  });
  host.listen(on, 'pointerup', (e: PointerEvent) => part && !key && (pointer === undefined || e.pointerId === pointer) && up(true));
  host.listen(on, 'pointercancel', () => part && !key && up(false));
  host.listen(on, 'pointerleave', (e: PointerEvent) => part && !key && (pointer === undefined || e.pointerId === pointer) && up(false));
  if (keys.length) {
    host.listen(on, 'keydown', (e: KeyboardEvent) => {
      if (e.repeat || !keys.includes(e.key) || part) return;
      down(e);
      if (part) key = e.key;
    });
    host.listen(on, 'keyup', (e: KeyboardEvent) => part && key === e.key && up(true));
    host.listen(on, 'focusout', () => part && key && up(false));
  }
}
