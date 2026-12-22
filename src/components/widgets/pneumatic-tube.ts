import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { parseStations, tubeMs, el, liveNote, fieldPress, fieldGlow, fieldFollow } from './post-kit-18';
import css from './post-kit-18.css?raw';

/**
 * A pneumatic tube between counters. Pick where the capsule should go (arrow keys move between the stations, or click),
 * press Send and the capsule runs along the tube on `spring.alive`; it arrives after 600 ms plus 350 ms a stop, the lamp
 * at that station lights and the capsule stands still there. The lit lamp breathes in light on the page breath while it
 * is on screen. Under reduced motion the capsule is simply there.
 *
 * Attributes: `stations` (2–6 names, `"Counter, Sorting, Office, Vault"`), `at` (index of the station holding the
 * capsule, 0), `label` (Tube), `disabled`, `haptics`. Events: `usa:send` ({ from, to }), `usa:arrive` ({ at, station }).
 * Properties: `at`, `busy`; method `send(to)`.
 */
export interface UsaPneumaticTubeElement extends UsaElement {
  readonly at: number;
  readonly busy: boolean;
  send(to: number): boolean;
}

export function definePneumaticTube(tag = 'usa-pneumatic-tube'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class PneumaticTube extends Base {
    static get observedAttributes(): string[] {
      return ['stations', 'at', 'label', 'disabled', 'haptics'];
    }
    private _api: { at: () => number; busy: () => boolean; send: (to: number) => boolean } | null = null;
    get at(): number {
      return this._api?.at() ?? 0;
    }
    get busy(): boolean {
      return this._api?.busy() ?? false;
    }
    send(to: number): boolean {
      return this._api?.send(to) ?? false;
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Tube');
      const names = parseStations(this.str('stations', ''));
      const last = names.length - 1;
      let at = Math.max(0, Math.min(last, Math.round(this.num('at', 0))));
      let pick = at === last ? 0 : last;
      let busy = false;
      let timer = 0;
      const root = el('div', 'usa-post usa-pneumatic-tube');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const line = el('div', 'usa-pneumatic-tube-line');
      const capsule = el('span', 'usa-pneumatic-tube-capsule');
      line.append(capsule);
      line.setAttribute('aria-hidden', 'true');
      const stops = el('div', 'usa-pneumatic-tube-stops');
      stops.setAttribute('role', 'radiogroup');
      stops.setAttribute('aria-label', `${label}: send to`);
      const parts = names.map((n, i) => {
        const b = el('button', 'usa-pneumatic-tube-stop') as HTMLButtonElement;
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.disabled = disabled;
        const lamp = el('span', 'usa-pneumatic-tube-lamp');
        lamp.setAttribute('aria-hidden', 'true');
        b.append(lamp, el('span', '', n));
        stops.append(b);
        return { b, lamp };
      });
      const sendBtn = el('button', 'usa-post-btn usa-pneumatic-tube-send', 'Send') as HTMLButtonElement;
      sendBtn.type = 'button';
      sendBtn.disabled = disabled;
      const row = el('div', 'usa-post-row');
      row.append(sendBtn);
      const read = el('span', 'usa-post-read');
      const status = liveNote();
      root.append(line, stops, row, read, status);
      this.append(root);

      const pos = (i: number) => (last ? i / last : 0);
      const run = fieldFollow(this, (x) => capsule.style.setProperty('--x', String(Math.round(x * 1000) / 1000)), pos(at));
      const glows = parts.map((p, i) => fieldGlow(this, p.lamp, () => !disabled && !busy && i === at));
      const draw = () => {
        parts.forEach((p, i) => {
          p.b.setAttribute('aria-checked', String(i === pick));
          p.b.tabIndex = i === pick && !disabled ? 0 : -1;
          p.b.toggleAttribute('data-here', !busy && i === at);
          p.b.setAttribute('aria-label', `${names[i]}${!busy && i === at ? ', capsule here' : ''}`);
        });
        sendBtn.disabled = disabled || busy || pick === at;
        sendBtn.textContent = busy ? 'Sending…' : `Send to ${names[pick]}`;
        read.textContent = busy ? 'In the tube' : `Capsule at ${names[at]}`;
        for (const g of glows) g();
      };
      const send = (to: number): boolean => {
        const t = Math.round(to);
        if (disabled || busy || t === at || t < 0 || t > last) return false;
        const from = at;
        busy = true;
        run.to(pos(t));
        draw();
        tick(this, 8);
        status.textContent = `Sent to ${names[t]}`;
        this.emit('send', { from: names[from], to: names[t] });
        const arrive = () => {
          timer = 0;
          busy = false;
          at = t;
          if (pick === at) pick = at === last ? 0 : at + 1;
          draw();
          tick(this, [6, 30, 6]);
          status.textContent = `Arrived at ${names[at]}`;
          this.emit('arrive', { at, station: names[at] });
        };
        if (this.reduced) arrive();
        else timer = window.setTimeout(arrive, tubeMs(from, t));
        return true;
      };
      this._api = { at: () => at, busy: () => busy, send };
      draw();

      fieldPress(this, '.usa-post-btn');
      fieldPress(this, '.usa-pneumatic-tube-stop');
      parts.forEach((p, i) => this.listen(p.b, 'click', () => {
        if (disabled || i === pick) return;
        pick = i;
        draw();
      }));
      this.listen(stops, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        pick = (pick + d + names.length) % names.length;
        draw();
        parts[pick].b.focus();
      });
      this.listen(sendBtn, 'click', () => send(pick));
      this.onCleanup(() => {
        clearTimeout(timer);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'post-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
