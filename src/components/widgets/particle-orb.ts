import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { ORB_STAGES, ORB_WORDS, orbStage, orbPoint, stageAfter, fitCanvas, ctx2d, sclamp, type OrbStage, type P3 } from './scenes-kit-18';
import css from './scenes-18.css?raw';

/**
 * An AI working orb made of points (18.7, after a scene in Dario's @dariosolenne clip, 2026-12-19). A few hundred
 * points turn slowly in space and flow from one shape to the next as the work moves on: three tilted rings while it
 * reads, a loose cloud while it searches, a sphere while it weighs, a tight core while it shapes, a twisted ribbon while
 * it writes, a sphere that swells with the voice while it listens. Status chips around it light up for the current
 * stage, the stage word sits underneath, and a row of dots lets you jump to any stage.
 *
 * Attributes: `stage` (reading | searching | weighing | shaping | writing | listening), `autoplay` (cycle the stages),
 * `period` (ms per stage, 3200), `points` (120–900, 480), `chips` ("Reading your notes|Looking through files|…", one per
 * stage, empty to hide). Colour `--usa-orb-ink`.
 * Events: `usa:stage` ({ stage, index }). Property: `stage`.
 */
export interface UsaParticleOrbElement extends UsaElement {
  stage: OrbStage;
}

const CHIPS = 'Reading your notes|Looking through files|Comparing two drafts|> outline --short|Writing the reply|Listening';

export function defineParticleOrb(tag = 'usa-particle-orb'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ParticleOrb extends Base {
    static get observedAttributes(): string[] {
      return ['stage', 'autoplay', 'period', 'points', 'chips'];
    }
    private _go: ((i: number, user: boolean) => void) | null = null;
    private _stage: OrbStage = 'reading';
    get stage(): OrbStage {
      return this._stage;
    }
    set stage(v: OrbStage) {
      if (this._go) this._go(ORB_STAGES.indexOf(orbStage(v)), false);
      else this.setAttribute('stage', String(v));
    }
    changed(name: string): void {
      if (this._go && name === 'stage') return this._go(ORB_STAGES.indexOf(orbStage(this.str('stage', ''))), false);
      super.changed(name);
    }
    mount(): void {
      const N = Math.round(sclamp(this.num('points', 480), 120, 900));
      const period = Math.max(800, this.num('period', 3200));
      const auto = this.flag('autoplay');
      const chipText = this.str('chips', CHIPS).split('|');
      const root = make('div', 'usa-scene usa-po');
      const stageBox = make('div', 'usa-po-stage');
      const canvas = document.createElement('canvas');
      canvas.className = 'usa-po-field';
      canvas.setAttribute('aria-hidden', 'true');
      stageBox.append(canvas);
      const chips: HTMLElement[] = [];
      ORB_STAGES.forEach((s, i) => {
        const t = (chipText[i] || '').trim();
        if (!t) return;
        const c = make('span', `usa-po-chip usa-po-chip-${i}`, t);
        c.dataset.stage = s;
        c.setAttribute('aria-hidden', 'true');
        if (t.startsWith('>')) c.toggleAttribute('data-code', true);
        stageBox.append(c);
        chips.push(c);
      });
      const word = make('p', 'usa-po-word');
      word.setAttribute('aria-live', 'polite');
      const dots = make('div', 'usa-po-dots');
      dots.setAttribute('role', 'group');
      dots.setAttribute('aria-label', 'Stages');
      const dotBtns = ORB_STAGES.map((s, i) => {
        const b = make('button', 'usa-po-dot') as HTMLButtonElement;
        b.type = 'button';
        b.append(make('i', ''), make('span', '', ORB_WORDS[s]));
        b.setAttribute('aria-label', `${ORB_WORDS[s]} stage`);
        this.listen(b, 'click', () => go(i, true));
        dots.append(b);
        return b;
      });
      root.append(stageBox, word, dots);
      this.append(root);

      // ---- points
      const pos: P3[] = [];
      const vel: P3[] = [];
      const targets = (s: OrbStage) => Array.from({ length: N }, (_, i) => orbPoint(s, i, N));
      let idx = Math.max(0, ORB_STAGES.indexOf(orbStage(this.str('stage', 'reading'))));
      let tgt = targets(ORB_STAGES[idx]);
      for (let i = 0; i < N; i++) {
        pos.push([...tgt[i]] as P3);
        vel.push([0, 0, 0]);
      }
      const ctx = ctx2d(canvas);
      let W = 0, H = 0, dpr = 0;
      let angle = 0;
      const draw = (t: number) => {
        const b = stageBox.getBoundingClientRect();
        if (b.width !== W || b.height !== H) {
          W = b.width;
          H = b.height;
          dpr = fitCanvas(canvas, W, H);
        }
        if (!ctx || !dpr) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        const R = Math.min(W, H) * 0.36;
        const cx = W / 2, cy = H / 2;
        const ca = Math.cos(angle), sa = Math.sin(angle);
        const tilt = 0.32, ct = Math.cos(tilt), st = Math.sin(tilt);
        const swell = ORB_STAGES[idx] === 'listening' ? 1 + Math.abs(Math.sin(t / 180) * Math.sin(t / 470)) * 0.16 : 1;
        const ink = getComputedStyle(root).getPropertyValue('--usa-orb-ink').trim() || '236,238,242';
        for (let i = 0; i < N; i++) {
          const [x0, y0, z0] = pos[i];
          const x1 = x0 * ca + z0 * sa;
          const z1 = -x0 * sa + z0 * ca;
          const y2 = y0 * ct - z1 * st;
          const z2 = y0 * st + z1 * ct;
          const p = 2.6 / (2.6 + z2);
          const sx = cx + x1 * R * p * swell;
          const sy = cy - y2 * R * p * swell;
          const a = 0.25 + ((z2 + 1) / 2) * 0.7;
          ctx.fillStyle = `rgba(${ink},${a.toFixed(3)})`;
          const r = 0.6 + ((z2 + 1) / 2) * 0.9;
          ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
        }
      };
      const step = (dt: number) => {
        const k = 22, c = 7.5, h = dt / 1000;
        for (let i = 0; i < N; i++) {
          const p = pos[i], v = vel[i], g = tgt[i];
          for (let a = 0; a < 3; a++) {
            v[a] += (-k * (p[a] - g[a]) - c * v[a]) * h;
            p[a] += v[a] * h;
          }
        }
        angle += h * 0.35;
      };
      const paintStage = () => {
        const s = ORB_STAGES[idx];
        this._stage = s;
        word.textContent = `${ORB_WORDS[s]}…`;
        root.dataset.stage = s;
        for (const c of chips) c.toggleAttribute('data-on', c.dataset.stage === s);
        dotBtns.forEach((b, i) => {
          b.toggleAttribute('data-on', i === idx);
          b.setAttribute('aria-pressed', String(i === idx));
        });
      };
      let started = 0;
      let manual = false;
      const go = (i: number, user: boolean) => {
        const next = ((Math.round(i) % ORB_STAGES.length) + ORB_STAGES.length) % ORB_STAGES.length;
        if (user) manual = true;
        if (next === idx) return;
        idx = next;
        tgt = targets(ORB_STAGES[idx]);
        if (this.reduced) for (let n = 0; n < N; n++) pos[n] = [...tgt[n]] as P3;
        paintStage();
        if (this.reduced) draw(0);
        this.emit('stage', { stage: ORB_STAGES[idx], index: idx });
      };
      this._go = go;
      let stop: (() => void) | null = null;
      const run = (on: boolean) => {
        stop?.();
        stop = null;
        if (!on || this.reduced) return draw(0);
        let last = -1;
        stop = onFrame((t: number) => {
          const dt = last < 0 ? 16 : Math.min(48, t - last);
          last = t;
          if (!started) started = t - idx * period;
          if (auto && !manual) {
            const s = stageAfter(t - started, period);
            if (s !== idx) go(s, false);
          }
          step(dt);
          draw(t);
        }, root);
      };
      this.inView((v) => run(v));
      paintStage();
      draw(0);
      this.onCleanup(() => {
        stop?.();
        this._go = null;
        root.remove();
      });
    }
  }, { id: 'scenes-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
