import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { hasModule, runtimeModule } from './runtime-link';
import type { OrbView, SpatialInstrumentsApi } from '../../runtime/spatial-instruments';
import { ORB_STATES, levelFollow, orbMotion, orbNoise, smoothPath, type OrbState } from './spatial-kit-27';
import css from './spatial-kit-27.css?raw';

const SVG = 'http://www.w3.org/2000/svg';
const WORDS: Record<OrbState, string> = { idle: 'Ready', listening: 'Listening', thinking: 'Thinking', speaking: 'Speaking', error: 'Something went wrong' };
let seq = 0;

/**
 * A liquid orb for a voice or AI assistant. Its surface swells and churns differently in each state: calm when idle,
 * rising with the voice while listening, swirling while thinking, pulsing with the reply while speaking, and settling
 * to a still warm red on an error. Feed it a live `level` (0–1, for example from an audio meter) and it follows it like
 * a VU meter, quick up and slow down. Every change between states is blended, never cut.
 *
 * It is a real button: press it (or Enter / Space) to start or stop; with `toggle` it reports pressed / not pressed.
 * The state is also written out as text in a status line, so it never depends on colour or motion alone.
 *
 * With the `spatial-instruments` runtime module it renders a shaded 3D orb in WebGL (Fresnel rim, thin-film sheen,
 * paused off screen, recovers from a lost context); without it, an SVG orb with the same motion. Under reduced motion
 * the orb holds still and only its colour and the text change.
 *
 * Attributes: `state` (idle, listening, thinking, speaking, error), `level` (0–1), `toggle`, `pressed`, `label`
 * (Assistant), `size` (px, 80–360; 160), `states` (the words for the five states, comma-separated, for another
 * language; Ready,Listening,Thinking,Speaking,Something went wrong), `haptics`.
 * Events: `usa:press` ({ pressed, state }).
 * Properties: `state`, `level`, `pressed` (read and write, no re-render).
 */
export interface UsaFluidOrbElement extends UsaElement {
  state: OrbState;
  level: number;
  pressed: boolean;
}

export function defineFluidOrb(tag = 'usa-fluid-orb'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class FluidOrb extends Base {
    static get observedAttributes(): string[] {
      return ['state', 'level', 'toggle', 'pressed', 'label', 'size', 'states'];
    }
    private _api: { state: (s: string) => void; level: (l: number) => void; press: (p: boolean) => void } | null = null;
    private _level = 0;
    get state(): OrbState {
      const s = this.str('state', 'idle');
      return (ORB_STATES as readonly string[]).includes(s) ? (s as OrbState) : 'idle';
    }
    set state(v: OrbState) {
      this.setAttribute('state', String(v));
    }
    get level(): number {
      return this._level;
    }
    set level(v: number) {
      // level changes many times a second: it never touches the attribute or the DOM tree
      const n = Number(v);
      this._level = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;
      this._api?.level(this._level);
    }
    get pressed(): boolean {
      return this.flag('pressed');
    }
    set pressed(v: boolean) {
      this.setFlag('pressed', !!v);
    }
    changed(name: string): void {
      if (this._api && name === 'state') this._api.state(this.str('state', 'idle'));
      else if (this._api && name === 'level') this.level = this.num('level', 0);
      else if (this._api && name === 'pressed') this._api.press(this.toggleOn());
      else super.changed(name);
    }
    private toggleOn(): boolean {
      return this.flag('toggle') && this.flag('pressed');
    }
    mount(): void {
      const size = Math.min(360, Math.max(80, this.num('size', 160)));
      const toggle = this.flag('toggle');
      const label = this.str('label', 'Assistant');
      const names = this.str('states', '').split(',').map((w) => w.trim());
      const words = Object.fromEntries(ORB_STATES.map((k, i) => [k, names[i] || WORDS[k]])) as Record<OrbState, string>;
      this._level = Math.max(0, Math.min(1, this.num('level', 0)));

      const root = make('div', 'usa-sp usa-orb');
      root.style.setProperty('--size', `${size}px`);
      const btn = make('button', 'usa-orb-button') as HTMLButtonElement;
      btn.type = 'button';
      const canvas = make('canvas', 'usa-orb-canvas') as HTMLCanvasElement;
      canvas.setAttribute('aria-hidden', 'true');
      // the SVG orb, used without WebGL
      const id = `usa-orb-${++seq}`;
      const svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('class', 'usa-orb-svg');
      svg.setAttribute('viewBox', '-140 -140 280 280');
      svg.setAttribute('aria-hidden', 'true');
      const defs = document.createElementNS(SVG, 'defs');
      const grad = document.createElementNS(SVG, 'radialGradient');
      grad.setAttribute('id', id);
      grad.setAttribute('cx', '38%');
      grad.setAttribute('cy', '32%');
      grad.setAttribute('r', '75%');
      const stops = ['0', '0.55', '1'].map((o) => {
        const s = document.createElementNS(SVG, 'stop');
        s.setAttribute('offset', o);
        grad.append(s);
        return s;
      });
      defs.append(grad);
      const blob = document.createElementNS(SVG, 'path');
      blob.setAttribute('fill', `url(#${id})`);
      blob.setAttribute('class', 'usa-orb-blob');
      const sheen = document.createElementNS(SVG, 'path');
      sheen.setAttribute('class', 'usa-orb-sheen');
      svg.append(defs, blob, sheen);
      btn.append(canvas, svg);
      const status = make('p', 'usa-orb-state');
      status.setAttribute('role', 'status');
      root.append(btn, status);
      this.append(root);

      // ----- motion state: every number eases towards the state's target
      let state: OrbState = this.state;
      let target = orbMotion(state, this._level);
      const cur = { ...target };
      let level = 0;
      let phase = 0;
      let view: OrbView | null = null;
      let lost = false;
      let visible = false;

      const name = () => {
        btn.setAttribute('aria-label', `${label}: ${words[state]}`);
        status.textContent = words[state];
        root.dataset.state = state;
      };
      const press = (p: boolean) => {
        if (toggle) btn.setAttribute('aria-pressed', String(p));
        else btn.removeAttribute('aria-pressed');
        root.toggleAttribute('data-pressed', p);
      };
      const paintSvg = () => {
        const n = 36;
        const r = 100;
        const pts = Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2;
          const x = Math.cos(a);
          const y = Math.sin(a);
          const k = 1 + (this.reduced ? 0 : orbNoise(x, y, 0.3, phase, cur.swirl) * cur.amp);
          return { x: x * r * k, y: y * r * k };
        });
        blob.setAttribute('d', smoothPath(pts, 1));
        const h = cur.hue;
        stops[0].setAttribute('stop-color', `hsl(${(h + 30).toFixed(0)} 90% 74%)`);
        stops[1].setAttribute('stop-color', `hsl(${h.toFixed(0)} 78% 52%)`);
        stops[2].setAttribute('stop-color', `hsl(${(h - 20).toFixed(0)} 70% 30%)`);
        // a thin film crescent on the upper left, shifting colour as it churns
        sheen.setAttribute('d', 'M-70 -40 A80 80 0 0 1 40 -78 A70 70 0 0 0 -70 -40Z');
        sheen.style.fill = `hsl(${(h + 160 + Math.sin(phase * 0.6) * 40).toFixed(0)} 90% 80% / .45)`;
      };
      const draw = () => {
        if (view && !lost) view.render({ time: phase, amp: this.reduced ? 0 : cur.amp, speed: 1, swirl: cur.swirl, hue: cur.hue });
        else paintSvg();
      };

      const ease = (a: number, b: number, k: number) => a + (b - a) * k;
      const easeHue = (a: number, b: number, k: number) => {
        const d = ((((b - a) % 360) + 540) % 360) - 180;
        return a + d * k;
      };
      const loop = (_t: number, dtMs: number) => {
        const dt = Math.min(0.1, dtMs / 1000);
        level = levelFollow(level, this._level, dt);
        target = orbMotion(state, level);
        const k = 1 - Math.exp(-dt / 0.35);
        cur.amp = ease(cur.amp, target.amp, Math.min(1, k * 2.5));
        cur.speed = ease(cur.speed, target.speed, k);
        cur.swirl = ease(cur.swirl, target.swirl, k);
        cur.hue = easeHue(cur.hue, target.hue, k);
        phase += dt * cur.speed;
        draw();
      };
      let stopLoop: (() => void) | null = null;
      const run = () => {
        if (this.reduced) {
          // no motion: jump to the state's look and draw once
          Object.assign(cur, orbMotion(state, 0));
          draw();
          return;
        }
        if (visible && !stopLoop) stopLoop = onFrame(loop, root);
      };

      const useGl = () => {
        if (view || root.dataset.renderer === 'svg' || !hasModule('spatial-instruments')) return;
        const api = runtimeModule<SpatialInstrumentsApi>(this, 'spatial-instruments');
        try {
          if (!api?.createOrb) throw new Error('[motionary] the spatial-instruments runtime module is older than 17.27; update motionary/runtime');
          view = api.createOrb(canvas);
          root.dataset.renderer = 'webgl';
          this.dataset.renderer = 'webgl';
        } catch {
          view = null;
          root.dataset.renderer = 'svg';
          this.dataset.renderer = 'svg';
        }
      };
      if (!hasModule('spatial-instruments')) {
        root.dataset.renderer = 'svg';
        this.dataset.renderer = 'svg';
      }
      const resize = () => {
        const r = btn.getBoundingClientRect();
        view?.resize(r.width || size, r.height || size);
        if (this.reduced) draw();
      };
      this.listen(canvas, 'webglcontextlost', (e: Event) => {
        e.preventDefault();
        lost = true;
        root.dataset.renderer = 'svg';
        this.dataset.renderer = 'svg';
        draw();
      });
      this.listen(canvas, 'webglcontextrestored', () => {
        if (!view) return;
        lost = false;
        root.dataset.renderer = 'webgl';
        this.dataset.renderer = 'webgl';
        resize();
        draw();
      });
      this.inView((on) => {
        visible = on;
        if (on) {
          useGl();
          resize();
          run();
        } else {
          stopLoop?.();
          stopLoop = null;
        }
      });

      this._api = {
        state: (s) => {
          const next = (ORB_STATES as readonly string[]).includes(s) ? (s as OrbState) : 'idle';
          if (next === state) return;
          state = next;
          name();
          run();
        },
        level: () => undefined,
        press,
      };
      this.listen(btn, 'click', () => {
        const next = toggle ? !this.flag('pressed') : true;
        if (toggle) this.setFlag('pressed', next);
        tick(this, 10);
        this.emit('press', { pressed: next, state });
      });

      name();
      press(toggle && this.flag('pressed'));
      draw();
      this.onCleanup(() => {
        stopLoop?.();
        view?.dispose();
        view = null;
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'spatial-kit-27', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
