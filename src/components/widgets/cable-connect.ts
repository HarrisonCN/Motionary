import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { machineTone } from './machine-audio-32';
import css from './cable-connect-18.css?raw';

/**
 * Plug it in (18.0, after 观默 @guanmo_ai, 2026-12-09): a plug on a soft cable that hangs with real sag. Drag the plug
 * to the socket and it snaps in with a click, the socket lights and the status reads Connected; let go anywhere else and
 * it swings back on the cable. Pull it out the same way. The plug is a button: Enter or Space plugs it in or out.
 * Under reduced motion the plug moves without the swing.
 *
 * Attributes: `connected`, `label` (Connected), `idle-label` (Drag to connect), `sound`, `haptics`.
 * Events: `usa:change` ({ connected }) when it is plugged in or pulled out.
 * Properties: `connected`.
 */
export interface UsaCableConnectElement extends UsaElement {
  connected: boolean;
}

const NS = 'http://www.w3.org/2000/svg';
const HOME = { x: 92, y: 96 };
const SOCKET = { x: 262, y: 60 };
const ANCHOR = { x: 22, y: 60 };

export function cablePath(a: { x: number; y: number }, p: { x: number; y: number }, slack = 1): string {
  const d = Math.hypot(p.x - a.x, p.y - a.y);
  const sag = Math.max(6, (300 - d) * 0.22 * slack);
  const mx = (a.x + p.x) / 2;
  const my = Math.max(a.y, p.y) + sag;
  return `M${a.x} ${a.y} C${a.x + (mx - a.x) * 0.6} ${my} ${p.x - (p.x - mx) * 0.6 - 18} ${my} ${p.x - 14} ${p.y}`;
}

export function defineCableConnect(tag = 'usa-cable-connect'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class CableConnect extends Base {
    static get observedAttributes(): string[] {
      return ['connected', 'label', 'idle-label', 'sound', 'haptics'];
    }
    get connected(): boolean {
      return this.flag('connected');
    }
    set connected(v: boolean) {
      this.toggleAttribute('connected', !!v);
    }
    private _go: ((on: boolean, user: boolean) => void) | null = null;
    changed(name: string): void {
      if (name === 'connected' && this._go) return this._go(this.connected, false);
      super.changed(name);
    }
    mount(): void {
      const root = make('div', 'usa-cbc');
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 300 140');
      svg.setAttribute('class', 'usa-cbc-svg');
      svg.setAttribute('aria-hidden', 'true');
      const cord = document.createElementNS(NS, 'path');
      cord.setAttribute('class', 'usa-cbc-cord');
      const glow = document.createElementNS(NS, 'path');
      glow.setAttribute('class', 'usa-cbc-glow');
      svg.append(glow, cord);
      const base = make('span', 'usa-cbc-base');
      const socket = make('span', 'usa-cbc-socket');
      socket.append(make('i', ''), make('i', ''));
      const plug = make('button', 'usa-cbc-plug') as HTMLButtonElement;
      plug.type = 'button';
      plug.append(make('span', 'usa-cbc-pins'));
      const status = make('span', 'usa-cbc-status');
      status.setAttribute('aria-live', 'polite');
      const stage = make('div', 'usa-cbc-stage');
      stage.append(svg, base, socket, plug);
      root.append(stage, status);
      this.append(root);
      const on = this.str('label', 'Connected');
      const off = this.str('idle-label', 'Drag to connect');
      let pos = this.connected ? { ...SOCKET } : { ...HOME };
      let vel = { x: 0, y: 0 };
      let target = { ...pos };
      let state = this.connected;
      let stop: (() => void) | null = null;
      let dragging = false;
      const draw = () => {
        const d = cablePath(ANCHOR, pos, state ? 0.55 : 1);
        cord.setAttribute('d', d);
        glow.setAttribute('d', d);
        plug.style.left = `${(pos.x / 300) * 100}%`;
        plug.style.top = `${(pos.y / 140) * 100}%`;
      };
      const paint = () => {
        root.toggleAttribute('data-on', state);
        status.textContent = state ? on : off;
        plug.setAttribute('aria-label', state ? `Plug: ${on}. Pull out` : 'Plug: press to connect');
        plug.setAttribute('aria-pressed', String(state));
      };
      const settle = () => {
        stop?.();
        stop = null;
        if (this.reduced) {
          pos = { ...target };
          return draw();
        }
        stop = onFrame((_t: number, dt: number) => {
          const s = Math.min(0.05, (dt || 16) / 1000);
          vel.x += ((target.x - pos.x) * 180 - vel.x * 14) * s;
          vel.y += ((target.y - pos.y) * 180 - vel.y * 14) * s;
          pos = { x: pos.x + vel.x * s, y: pos.y + vel.y * s };
          draw();
          if (Math.hypot(target.x - pos.x, target.y - pos.y) < 0.2 && Math.hypot(vel.x, vel.y) < 2) {
            pos = { ...target };
            vel = { x: 0, y: 0 };
            draw();
            stop?.();
            stop = null;
          }
        }, root);
      };
      const go = (v: boolean, user: boolean) => {
        const was = state;
        state = v;
        target = v ? { ...SOCKET } : { ...HOME };
        paint();
        settle();
        if (was === v) return;
        if (user) {
          if (v !== this.connected) this.connected = v;
          tick(this, v ? [8, 30, 14] : 10);
          if (this.flag('sound')) machineTone(v ? 1320 : 520, 0.12, 'square', 0.05);
          this.emit('change', { connected: v });
        }
      };
      this._go = go;
      const toLocal = (e: PointerEvent) => {
        const r = stage.getBoundingClientRect();
        return { x: ((e.clientX - r.left) / Math.max(1, r.width)) * 300, y: ((e.clientY - r.top) / Math.max(1, r.height)) * 140 };
      };
      let moved = false;
      this.listen(plug, 'pointerdown', (e: PointerEvent) => {
        dragging = true;
        moved = false;
        plug.setPointerCapture?.(e.pointerId);
        stop?.();
        stop = null;
        if (state) {
          state = false;
          paint();
        }
      });
      this.listen(plug, 'pointermove', (e: PointerEvent) => {
        if (!dragging) return;
        const p = toLocal(e);
        moved = moved || Math.hypot(p.x - pos.x, p.y - pos.y) > 3;
        pos = { x: Math.max(30, Math.min(286, p.x)), y: Math.max(14, Math.min(130, p.y)) };
        root.toggleAttribute('data-near', Math.hypot(pos.x - SOCKET.x, pos.y - SOCKET.y) < 40);
        draw();
      });
      const drop = () => {
        if (!dragging) return;
        dragging = false;
        root.removeAttribute('data-near');
        if (!moved) {
          state = this.connected;
          return paint();
        }
        const near = Math.hypot(pos.x - SOCKET.x, pos.y - SOCKET.y) < 40;
        state = this.connected;
        go(near, true);
      };
      this.listen(plug, 'pointerup', drop);
      this.listen(plug, 'pointercancel', drop);
      this.listen(plug, 'click', (e: MouseEvent) => {
        if (moved) {
          moved = false;
          return void e.preventDefault();
        }
        go(!this.connected, true);
      });
      paint();
      draw();
      this.onCleanup(() => {
        stop?.();
        this._go = null;
        root.remove();
      });
    }
  }, { id: 'cable-connect-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
