import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { createSpring } from '../physics/spring';
import { filmStops, fresnel } from './spatial-kit-27';
import css from './spatial-kit-27.css?raw';

/**
 * A pearlescent surface whose colour comes from thin-film optics rather than a fixed rainbow. The sheet is coloured by
 * the same formula as a soap bubble or a pearl: the film's thickness and the angle you look from decide which colours
 * reflect. Tilt it (move a pointer over it, drag it with a finger, or focus it and use the arrow keys) and the hues
 * slide across, with a soft specular glint and a brighter rim where the surface turns away (Fresnel). When nobody is
 * touching it the film drifts slowly while it is on screen. The content inside stays plain and readable on a solid
 * backing; the film itself is decoration and hidden from assistive tech. Under reduced motion it does not drift or tilt.
 *
 * Attributes: `thickness` (film thickness in nm, 200–1200; 420), `strength` (how much colour, 0–1; 0.7), `tilt`
 * (largest tilt in degrees, 0–20; 8), `still` (no idle drift), `label` (an accessible name when it is focusable).
 * Colours: `--usa-iris-base` (the sheet under the film), `--usa-iris-ink`.
 * Events: `usa:tilt` ({ x, y }, each −1…1) when a tilt comes to rest.
 * Properties: `tiltX`, `tiltY` (read). Methods: `tiltTo(x, y)`.
 */
export interface UsaIridescentSurfaceElement extends UsaElement {
  readonly tiltX: number;
  readonly tiltY: number;
  tiltTo(x: number, y: number): void;
}

export function defineIridescentSurface(tag = 'usa-iridescent-surface'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class IridescentSurface extends Base {
    static get observedAttributes(): string[] {
      return ['thickness', 'strength', 'tilt', 'still', 'label'];
    }
    private _api: { at: () => { x: number; y: number }; to: (x: number, y: number) => void } | null = null;
    get tiltX(): number {
      return this._api?.at().x ?? 0;
    }
    get tiltY(): number {
      return this._api?.at().y ?? 0;
    }
    tiltTo(x: number, y: number): void {
      this._api?.to(Number(x), Number(y));
    }
    mount(): void {
      const nm = Math.min(1200, Math.max(200, this.num('thickness', 420)));
      const strength = Math.min(1, Math.max(0, this.num('strength', 0.7)));
      const maxTilt = Math.min(20, Math.max(0, this.num('tilt', 8)));
      const still = this.flag('still');

      const root = make('div', 'usa-sp usa-iris');
      root.tabIndex = 0;
      root.setAttribute('role', 'group');
      root.setAttribute('aria-roledescription', 'tiltable surface');
      const name = this.str('label');
      if (name) root.setAttribute('aria-label', name);
      const film = make('span', 'usa-iris-film');
      const glint = make('span', 'usa-iris-glint');
      const rim = make('span', 'usa-iris-rim');
      for (const n of [film, glint, rim]) n.setAttribute('aria-hidden', 'true');
      const content = make('div', 'usa-iris-content');
      content.append(...this.childNodes);
      root.append(film, rim, glint, content);
      this.append(root);

      const base = getComputedStyle(this).getPropertyValue('--usa-iris-base').trim();
      const baseHex = /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(base) ? base : '#f2f2f6';
      let x = 0;
      let y = 0;
      let drift = 0;
      const paint = () => {
        const dx = x + (still || this.reduced ? 0 : Math.sin(drift) * 0.18);
        const dy = y + (still || this.reduced ? 0 : Math.cos(drift * 0.7) * 0.14);
        const stops = filmStops(nm, dx, dy, strength, baseHex, 7);
        const angle = 115 + dx * 40 - dy * 25;
        film.style.backgroundImage = `linear-gradient(${angle.toFixed(1)}deg, ${stops.join(', ')})`;
        // the glint sits where the light would reflect; the rim brightens as the sheet turns away
        const cos = Math.cos((Math.hypot(dx, dy) * maxTilt * Math.PI) / 180);
        root.style.setProperty('--gx', `${(50 + dx * 38).toFixed(1)}%`);
        root.style.setProperty('--gy', `${(40 + dy * 38).toFixed(1)}%`);
        root.style.setProperty('--rim', String(Math.min(1, fresnel(cos, 0.04) * 6 + 0.25 * Math.hypot(dx, dy)).toFixed(3)));
        root.style.setProperty('--rx', `${(-y * maxTilt).toFixed(2)}deg`);
        root.style.setProperty('--ry', `${(x * maxTilt).toFixed(2)}deg`);
      };
      let lastEmit = '0,0';
      const rest = () => {
        const key = `${x.toFixed(2)},${y.toFixed(2)}`;
        if (key === lastEmit) return;
        lastEmit = key;
        this.emit('tilt', { x: +x.toFixed(2), y: +y.toFixed(2) });
      };
      const spring = { stiffness: 170, damping: 18 };
      const sx = createSpring({ value: 0, spring, onUpdate: (v) => ((x = v), paint()), onRest: rest });
      const sy = createSpring({ value: 0, spring, onUpdate: (v) => ((y = v), paint()), onRest: rest });
      const clampT = (v: number) => (Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0);
      const to = (nx: number, ny: number) => {
        if (this.reduced) {
          sx.jump(clampT(nx));
          sy.jump(clampT(ny));
          x = clampT(nx);
          y = clampT(ny);
          paint();
          rest();
          return;
        }
        sx.set(clampT(nx));
        sy.set(clampT(ny));
      };
      this._api = { at: () => ({ x: +x.toFixed(3), y: +y.toFixed(3) }), to };

      // pointer: a mouse tilts on hover, a finger or pen while pressed
      let pressed = -1;
      const aim = (e: PointerEvent) => {
        const r = root.getBoundingClientRect();
        if (!r.width || !r.height) return;
        to(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      };
      this.listen(root, 'pointermove', (e: PointerEvent) => {
        if (e.pointerType === 'mouse' || e.pointerId === pressed) aim(e);
      });
      this.listen(root, 'pointerdown', (e: PointerEvent) => {
        if (e.pointerType === 'mouse') return;
        pressed = e.pointerId;
        aim(e);
      });
      const leave = (e: PointerEvent) => {
        if (e.pointerType === 'mouse' || e.pointerId === pressed) {
          pressed = -1;
          to(0, 0);
        }
      };
      this.listen(root, 'pointerleave', leave);
      this.listen(root, 'pointerup', (e: PointerEvent) => e.pointerId === pressed && leave(e));
      this.listen(root, 'pointercancel', leave);
      this.listen(root, 'keydown', (e: KeyboardEvent) => {
        if (e.target !== root) return;
        const d = e.shiftKey ? 0.5 : 0.25;
        const step: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] };
        if (e.key === 'Home' || e.key === 'Escape') {
          e.preventDefault();
          to(0, 0);
          return;
        }
        const s = step[e.key];
        if (!s) return;
        e.preventDefault();
        to(sx.target + s[0], sy.target + s[1]);
      });
      this.listen(window, 'blur', () => {
        pressed = -1;
        to(0, 0);
      });

      // idle drift, only while on screen and in a visible tab
      if (!still && !this.reduced) {
        let stop: (() => void) | null = null;
        const schedule = () => {
          if (!stop)
            stop = onFrame((_t, dt) => {
              drift += Math.min(0.1, dt / 1000) * 0.35;
              if (!sx.animating && !sy.animating) paint();
            }, root);
        };
        this.inView((on: boolean) => {
          if (on) schedule();
          else {
            stop?.();
            stop = null;
          }
        });
        this.onCleanup(() => stop?.());
      }
      paint();
      this.onCleanup(() => {
        sx.stop();
        sy.stop();
        this.append(...content.childNodes);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'spatial-kit-27', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
