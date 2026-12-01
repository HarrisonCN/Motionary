import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import { bellBadge, bellSwing } from './moments-kit-23';
import css from './moments-kit-23.css?raw';

const SVG = 'http://www.w3.org/2000/svg';

/**
 * A notifications switch shaped like a bell. Turn it on and the bell rings: it swings on its hook like a damped
 * pendulum with the clapper lagging behind. Turn it off and a slash is drawn across it while it sags. A count badge
 * pops in over it when there is something new, and `ring()` shakes it again without changing the setting. A toggle
 * button (`aria-pressed`); the count is part of its name. Under reduced motion the bell does not swing.
 *
 * Attributes: `pressed` (on), `count` (0), `label` (accessible name; Notifications), `disabled`, `feel`, `haptics`.
 * Colours: `--usa-bell-color`, `--usa-bell-badge`; size: `--usa-bell-size`.
 * Events: `usa:change` ({ pressed }). Properties: `pressed`, `count`. Method: `ring()`.
 */
export interface UsaBellToggleElement extends UsaElement {
  pressed: boolean;
  count: number;
  ring(): void;
}

export function defineBellToggle(tag = 'usa-bell-toggle'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class BellToggle extends Base {
    static get observedAttributes(): string[] {
      return ['pressed', 'count', 'label', 'disabled', 'feel', 'haptics'];
    }
    private _pressed = true;
    private _count = 0;
    private _seen: { pressed?: string | null; count?: string | null } = {};
    private _api: { set(on: boolean, user: boolean): void; count(n: number): void; ring(): void } | null = null;
    get pressed(): boolean {
      return this._pressed;
    }
    set pressed(v: boolean) {
      if (this._api) this._api.set(!!v, false);
      else this._pressed = !!v;
    }
    get count(): number {
      return this._count;
    }
    set count(v: number) {
      const n = Math.max(0, Math.floor(Number(v) || 0));
      if (this._api) this._api.count(n);
      else this._count = n;
    }
    ring(): void {
      this._api?.ring();
    }
    /** `pressed` and `count` update in place; the other attributes re-render. */
    changed(name: string): void {
      if (this._api && (name === 'pressed' || name === 'count')) {
        const v = this.getAttribute(name);
        const key = name as 'pressed' | 'count';
        if (v === this._seen[key]) return;
        this._seen[key] = v;
        if (name === 'count') return this._api.count(Math.max(0, Math.floor(this.num('count', 0))));
        return this._api.set(v !== null && v !== 'false', false);
      }
      super.changed(name);
    }
    mount(): void {
      const p = this.getAttribute('pressed');
      if (p !== this._seen.pressed) {
        this._seen.pressed = p;
        this._pressed = p === null ? true : p !== 'false';
      }
      const c = this.getAttribute('count');
      if (c !== this._seen.count) {
        this._seen.count = c;
        this._count = Math.max(0, Math.floor(this.num('count', 0)));
      }
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Notifications');

      const btn = make('button', 'usa-umk usa-bell') as HTMLButtonElement;
      btn.type = 'button';
      if (disabled) btn.disabled = true;
      const svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('viewBox', '0 0 32 32');
      svg.setAttribute('aria-hidden', 'true');
      const swing = document.createElementNS(SVG, 'g');
      swing.setAttribute('class', 'usa-bell-swing');
      const clapper = document.createElementNS(SVG, 'circle');
      clapper.setAttribute('class', 'usa-bell-clapper');
      clapper.setAttribute('cx', '16');
      clapper.setAttribute('cy', '25.5');
      clapper.setAttribute('r', '2.6');
      const body = document.createElementNS(SVG, 'path');
      body.setAttribute('class', 'usa-bell-body');
      body.setAttribute('d', 'M16 5.2c-4.4 0-7.6 3.4-7.6 7.8v5.2l-2.3 3.4c-.4.6 0 1.4.8 1.4h18.2c.8 0 1.2-.8.8-1.4l-2.3-3.4V13c0-4.4-3.2-7.8-7.6-7.8z');
      const knob = document.createElementNS(SVG, 'circle');
      knob.setAttribute('class', 'usa-bell-body');
      knob.setAttribute('cx', '16');
      knob.setAttribute('cy', '4.4');
      knob.setAttribute('r', '1.6');
      swing.append(clapper, body, knob);
      const slash = document.createElementNS(SVG, 'path');
      slash.setAttribute('class', 'usa-bell-slash');
      slash.setAttribute('d', 'M6 5 26 27');
      slash.setAttribute('pathLength', '1');
      svg.append(swing, slash);
      const badge = make('span', 'usa-bell-badge');
      badge.setAttribute('aria-hidden', 'true');
      btn.append(svg, badge);
      this.append(btn);

      // `off` draws the slash and lets the bell sag; `b` pops the badge
      const group = hostSprings(this, { off: 0, b: 0 }, (v) => {
        btn.style.setProperty('--off', String(Math.round(v.off * 1000) / 1000));
        btn.style.setProperty('--b', String(Math.round(Math.max(0, v.b) * 1000) / 1000));
      });
      group.jump({ off: this._pressed ? 0 : 1, b: this._count ? 1 : 0 });

      let stop: (() => void) | undefined;
      const still = () => {
        stop?.();
        stop = undefined;
        swing.style.transform = '';
        clapper.style.transform = '';
      };
      const ring = (amp = 18) => {
        still();
        if (this.reduced) return;
        let t0 = 0;
        stop = onFrame((t) => {
          if (!t0) t0 = t;
          const s = bellSwing(t - t0, amp);
          swing.style.transform = `rotate(${s.bell}deg)`;
          clapper.style.transform = `translateX(${Math.round((s.clapper - s.bell) * 0.12 * 100) / 100}px)`;
          if (t - t0 > 1800) still();
        }, this);
      };
      const paint = () => {
        btn.setAttribute('aria-pressed', String(this._pressed));
        const n = bellBadge(this._count);
        badge.textContent = n;
        btn.setAttribute('aria-label', n ? `${label}, ${n}` : label);
        btn.toggleAttribute('data-count', !!n);
      };
      const set = (on: boolean, user: boolean) => {
        if (on === this._pressed) return;
        this._pressed = on;
        paint();
        if (this.reduced) group.jump({ off: on ? 0 : 1 });
        else group.set({ off: on ? 0 : 1 }, { spring: on ? 'snappy' : 'settle' });
        if (on) ring();
        else still();
        if (user) tick(this, on ? [6, 30, 6, 30, 6] : 10);
        this.emit('change', { pressed: on });
      };
      const count = (n: number) => {
        const was = this._count;
        this._count = n;
        paint();
        if (!n) group.set({ b: 0 }, { spring: 'snappy' });
        else if (n > was) {
          if (this.reduced) group.jump({ b: 1 });
          else {
            group.jump({ b: was ? 0.7 : 0 });
            group.set({ b: 1 }, { spring: 'pop' });
          }
          if (this._pressed) ring(10);
        } else group.jump({ b: 1 });
      };
      this._api = { set, count, ring: () => ring() };
      this.listen(btn, 'click', () => set(!this._pressed, true));
      paint();
      this.onCleanup(() => {
        still();
        group.stop();
        btn.remove();
        this._api = null;
      });
    }
  }, { id: 'moments-kit-23', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
