'use strict';

var era = require('./era-CnNTaRcw.cjs');
var spring = require('./spring-DBfvaO3n.cjs');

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
/** `spring.alive` (stiffness 140, damping 18, mass 1: about 3 % overshoot), the same values as `MOTION_TOKENS_18`. */
const PRESS_FEEL_SPRING = { stiffness: 140, damping: 18, mass: 1 };
/** How long the sink takes (the same 70 ms as `<usa-button>`'s 18.0 press). */
const PRESS_FEEL_SINK_MS = 70;
/** The default sink for small control parts (a thumb, a box, a segment): 4 %, so a 20 px part moves visibly. */
const PRESS_FEEL_SINK = 0.96;
/** The attribute on a part while it is held. */
const PRESS_FEEL_ATTR = 'data-mo-press';
/** Whether the 18 press runs: the 18 era (the default since 18.0) with motion allowed. */
function pressFeelActive(reduced, root) {
    return !reduced && era.motionEra(root) !== '17';
}
/**
 * Give `host` the 18 press. `pick(e)` returns the part to sink for an event (or `null` for none, e.g. disabled).
 * Returns nothing; the listeners are removed with the element.
 */
function pressFeel(host, pick, opts = {}) {
    const sink = String(opts.sink ?? PRESS_FEEL_SINK);
    const keys = opts.keys ?? [' ', 'Enter'];
    const on = opts.on ?? host;
    let part = null;
    let dip = null;
    let pointer;
    let key = '';
    const down = (e) => {
        const t = pick(e);
        if (!t || !pressFeelActive(host.reduced))
            return;
        if (part)
            up(false);
        part = t;
        part.setAttribute(PRESS_FEEL_ATTR, '');
        dip = host.motion(t, [{ scale: '1' }, { scale: sink }], { duration: PRESS_FEEL_SINK_MS, easing: 'ease-in', fill: 'forwards' });
    };
    const up = (land) => {
        const t = part;
        const d = dip;
        if (!t)
            return;
        part = dip = null;
        pointer = undefined;
        key = '';
        t.removeAttribute(PRESS_FEEL_ATTR);
        const after = () => {
            if (part === t)
                return; // pressed again meanwhile
            d?.cancel();
            if (!pressFeelActive(host.reduced))
                return;
            if (land)
                host.motion(t, [{ scale: sink }, { scale: '1' }], { ...spring.springEasing(PRESS_FEEL_SPRING) });
            else
                host.motion(t, [{ scale: sink }, { scale: '1' }], { duration: PRESS_FEEL_SINK_MS * 2, easing: 'ease-out' });
        };
        // a quick tap still shows the whole sink before it lets go
        if (land && d && d.playState === 'running' && d.finished)
            d.finished.then(after, after);
        else
            after();
    };
    host.listen(on, 'pointerdown', (e) => {
        if (e.isPrimary === false || (e.button ?? 0) !== 0)
            return;
        down(e);
        if (part)
            pointer = e.pointerId;
    });
    host.listen(on, 'pointerup', (e) => part && !key && (pointer === undefined || e.pointerId === pointer) && up(true));
    host.listen(on, 'pointercancel', () => part && !key && up(false));
    host.listen(on, 'pointerleave', (e) => part && !key && (pointer === undefined || e.pointerId === pointer) && up(false));
    if (keys.length) {
        host.listen(on, 'keydown', (e) => {
            if (e.repeat || !keys.includes(e.key) || part)
                return;
            down(e);
            if (part)
                key = e.key;
        });
        host.listen(on, 'keyup', (e) => part && key === e.key && up(true));
        host.listen(on, 'focusout', () => part && key && up(false));
    }
}

exports.PRESS_FEEL_SPRING = PRESS_FEEL_SPRING;
exports.pressFeel = pressFeel;
exports.pressFeelActive = pressFeelActive;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/chunks/press-feel-z4Rt9gFY.cjs.map