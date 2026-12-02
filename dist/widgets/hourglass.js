import { f as defineElement, o as onFrame } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { h as hostSprings, t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { w as css, c as clockLabel, n as hourglassFlip, s as sandLevels } from '../chunks/desk-kit-25-DSxl0c8P.js';

let seq = 0;
function defineHourglass(tag = 'usa-hourglass') {
    const ctor = defineElement(tag, (Base) => class Hourglass extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['duration', 'autostart', 'label', 'disabled', 'feel', 'haptics'];
        }
        get remaining() {
            return this._api?.remaining() ?? 0;
        }
        get running() {
            return this._api?.running() ?? false;
        }
        flip() {
            this._api?.flip();
        }
        reset() {
            this._api?.reset();
        }
        mount() {
            const dur = Math.max(1000, Math.round(this.num('duration', 60) * 1000));
            const disabled = this.flag('disabled');
            const root = make('div', 'usa-desk usa-hour');
            const glass = make('button', 'usa-hour-glass');
            glass.type = 'button';
            glass.setAttribute('aria-label', this.str('label', 'Flip the hourglass'));
            if (disabled)
                glass.disabled = true;
            const bulb = (pos) => {
                const b = make('span', 'usa-hour-bulb');
                b.setAttribute(`data-${pos}`, '');
                const sand = make('span', 'usa-hour-sand');
                b.append(sand);
                return { b, sand };
            };
            const top = bulb('top');
            const bottom = bulb('bottom');
            const neck = make('span', 'usa-hour-neck');
            neck.append(make('span', 'usa-hour-stream'));
            [top.b, neck, bottom.b].forEach((el) => el.setAttribute('aria-hidden', 'true'));
            glass.append(top.b, neck, bottom.b);
            const time = make('span', 'usa-hour-time');
            time.id = `usa-hour-${++seq}`;
            glass.setAttribute('aria-describedby', time.id);
            root.append(glass, time);
            this.append(root);
            // `ran` ms of sand had run at `since` (performance.now()) while `running`
            let ran = this.flag('autostart') ? 0 : dur;
            let since = 0;
            let running = false;
            const elapsed = () => Math.min(dur, Math.max(0, ran + (running ? performance.now() - since : 0)));
            let shown = '';
            const draw = () => {
                const e = elapsed();
                const l = sandLevels(e / dur);
                top.sand.style.setProperty('--fill', String(l.top));
                bottom.sand.style.setProperty('--fill', String(l.bottom));
                const label = clockLabel(dur - e);
                if (label !== shown)
                    time.textContent = shown = label;
                root.toggleAttribute('data-running', running);
            };
            const turn = hostSprings(this, { r: 0 }, (v) => glass.style.setProperty('--r', `${Math.round(v.r * 10) / 10}deg`));
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            // the frame loop draws the sand; a timer ends the run, so it ends on time even off screen
            let timer = 0;
            const finish = () => {
                timer = 0;
                ran = dur;
                running = false;
                stopLoop();
                draw();
                tick(this, [10, 40, 10]);
                this.emit('done', { duration: dur });
            };
            const halt = () => {
                stopLoop();
                if (timer)
                    clearTimeout(timer);
                timer = 0;
            };
            const run = () => {
                halt();
                if (ran >= dur)
                    return draw();
                since = performance.now();
                running = true;
                timer = window.setTimeout(finish, dur - ran);
                loop = onFrame(draw, this);
                draw();
            };
            const flip = () => {
                if (disabled)
                    return;
                ran = hourglassFlip(elapsed(), dur);
                running = false;
                tick(this, 8);
                this.emit('flip', { remaining: Math.round(dur - ran) });
                // the glass turns over; it is upside down already, then springs upright
                if (!this.reduced) {
                    turn.jump({ r: -180 });
                    turn.set({ r: 0 }, { spring: 'bouncy' });
                }
                run();
            };
            this._api = {
                flip,
                reset: () => {
                    halt();
                    ran = dur;
                    running = false;
                    draw();
                },
                remaining: () => Math.round(dur - elapsed()),
                running: () => running,
            };
            this.listen(glass, 'click', flip);
            draw();
            if (ran < dur)
                run();
            this.onCleanup(() => {
                halt();
                turn.stop();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'desk-kit-25', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineHourglass };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.27.0/dist/widgets/hourglass.js.map