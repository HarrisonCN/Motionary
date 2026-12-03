import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { rubberBand } from '../physics/spring';
import { grabWeights, outlinePoints, ringStep, smoothPath, type Pt } from './spatial-kit-27';
import css from './spatial-kit-27.css?raw';

const SVG = 'http://www.w3.org/2000/svg';

/**
 * A panel with a soft, jelly body. Its outline is a ring of point masses on springs: grab the panel near its edge and
 * pull, and the edge stretches out after your finger (the pull gets harder the further it goes), the content leans
 * after it, and on release the whole outline wobbles back into shape. A press in the middle squashes it a little. The
 * content stays ordinary, selectable and clickable; only a press within `grip` px of the edge pulls. `poke()` and
 * `wobble()` set it moving from script. Under reduced motion the outline stays still.
 *
 * Attributes: `stretch` (furthest pull, px; 56), `grip` (edge band that pulls, px; 26), `radius` (corner radius, px;
 * 24), `stiffness` (spring, 80–600; 260), `damping` (2–30; 9), `label` (names the panel as a region), `haptics`.
 * Colours: `--usa-soft-fill`, `--usa-soft-edge`.
 * Events: `usa:stretch` ({ distance }) while pulled, `usa:release` ({ distance }), `usa:rest` when still again.
 * Methods: `poke(strength?)`, `wobble()`.
 */
export interface UsaSoftbodyPanelElement extends UsaElement {
  poke(strength?: number): void;
  wobble(): void;
}

export function defineSoftbodyPanel(tag = 'usa-softbody-panel'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class SoftbodyPanel extends Base {
    static get observedAttributes(): string[] {
      return ['stretch', 'grip', 'radius', 'stiffness', 'damping', 'label'];
    }
    private _api: { poke: (s: number) => void; wobble: () => void } | null = null;
    poke(strength = 1): void {
      this._api?.poke(Number.isFinite(strength) ? strength : 1);
    }
    wobble(): void {
      this._api?.wobble();
    }
    mount(): void {
      const reach = Math.min(200, Math.max(0, this.num('stretch', 56)));
      const grip = Math.min(80, Math.max(6, this.num('grip', 26)));
      const radius = Math.min(80, Math.max(0, this.num('radius', 24)));
      const k = Math.min(600, Math.max(80, this.num('stiffness', 260)));
      const damp = Math.min(30, Math.max(2, this.num('damping', 9)));
      const label = this.str('label');

      const root = make('div', 'usa-sp usa-soft');
      if (label) {
        root.setAttribute('role', 'region');
        root.setAttribute('aria-label', label);
      }
      const svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('class', 'usa-soft-body');
      svg.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS(SVG, 'path');
      svg.append(path);
      const content = make('div', 'usa-soft-content');
      content.append(...this.childNodes);
      root.append(svg, content);
      this.append(root);

      let W = 0;
      let H = 0;
      let rest: Pt[] = [];
      let pos: number[] = [];
      let vel: number[] = [];
      const N = 44;
      const layout = () => {
        const r = root.getBoundingClientRect();
        const w = Math.round(r.width) || 280;
        const h = Math.round(r.height) || 180;
        if (w === W && h === H && rest.length) return;
        W = w;
        H = h;
        // the body is drawn in a box with room round it for the stretch
        svg.setAttribute('viewBox', `${-reach} ${-reach} ${W + reach * 2} ${H + reach * 2}`);
        svg.style.setProperty('--pad', `${reach}px`);
        rest = outlinePoints(W, H, radius, N);
        pos = rest.flatMap((p) => [p.x, p.y]);
        vel = new Array(N * 2).fill(0);
        draw();
      };
      const draw = () => {
        const pts: Pt[] = [];
        let sx = 0;
        let sy = 0;
        for (let i = 0; i < rest.length; i++) {
          pts.push({ x: pos[i * 2], y: pos[i * 2 + 1] });
          sx += pos[i * 2] - rest[i].x;
          sy += pos[i * 2 + 1] - rest[i].y;
        }
        path.setAttribute('d', smoothPath(pts));
        // the content leans after the body, a third as far
        const n = rest.length || 1;
        content.style.transform = `translate(${((sx / n) * 0.35).toFixed(2)}px, ${((sy / n) * 0.35).toFixed(2)}px)`;
      };

      let pull: { id: number; index: number; weights: number[]; x0: number; y0: number; to: Pt[]; dist: number } | null = null;
      let stopLoop: (() => void) | undefined;
      let visible = true;
      let moving = false;
      const run = () => {
        if (stopLoop || !visible || this.reduced) return;
        moving = true;
        stopLoop = onFrame((_t, dt) => {
          const pinned = pull ? rest.map((_, i) => i).filter((i) => pull!.weights[i] > 0.02) : [];
          const at = pull ? pinned.map((i) => pull!.to[i]) : [];
          const fastest = ringStep(pos, vel, rest, Math.min(dt, 34) / 1000, k, k * 0.45, damp, pinned, at);
          draw();
          if (!pull && fastest < 2) {
            pos = rest.flatMap((p) => [p.x, p.y]);
            vel.fill(0);
            draw();
            stopLoop?.();
            stopLoop = undefined;
            if (moving) {
              moving = false;
              this.emit('rest');
            }
          }
        }, this);
      };
      const kick = (fn: (i: number, p: Pt) => [number, number]) => {
        if (this.reduced) return;
        layout();
        rest.forEach((p, i) => {
          const [vx, vy] = fn(i, p);
          vel[i * 2] += vx;
          vel[i * 2 + 1] += vy;
        });
        run();
      };
      const poke = (s: number) => {
        const f = Math.max(-3, Math.min(3, s)) * 260;
        // every point is pushed towards the middle, more at the long sides, so it squashes like jelly
        kick((_, p) => {
          const dx = p.x - W / 2;
          const dy = p.y - H / 2;
          const d = Math.hypot(dx, dy) || 1;
          return [(-dx / d) * f * 0.6, (-dy / d) * f];
        });
        tick(this, 8);
      };
      const wobble = () => kick((i) => [Math.sin(i * 0.9) * 180, Math.cos(i * 0.7) * 180]);
      this._api = { poke, wobble };

      const local = (e: PointerEvent): Pt => {
        const r = root.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };
      // a link, button or field inside the panel (not one round it)
      const control = (t: EventTarget | null) => {
        const hit = t instanceof Element ? t.closest('a,button,input,select,textarea,label,[tabindex]') : null;
        return !!hit && root.contains(hit);
      };
      this.listen(root, 'pointerdown', (e: PointerEvent) => {
        if (pull || (e.pointerType === 'mouse' && e.button !== 0)) return;
        layout();
        const p = local(e);
        const edge = Math.min(p.x, p.y, W - p.x, H - p.y);
        if (edge > grip) {
          // a press in the middle squashes it a little; the content still gets the press
          if (!control(e.target)) poke(0.6);
          return;
        }
        // a link or button in the edge band keeps its press
        if (control(e.target)) return;
        const g = grabWeights(rest, p.x, p.y, 0.16);
        pull = { id: e.pointerId, index: g.index, weights: g.weights, x0: p.x, y0: p.y, to: rest.map((q, i) => ({ x: pos[i * 2] ?? q.x, y: pos[i * 2 + 1] ?? q.y })), dist: 0 };
        try {
          root.setPointerCapture(e.pointerId);
        } catch {
          /* gone */
        }
        root.toggleAttribute('data-pulling', true);
        e.preventDefault();
        run();
      });
      this.listen(root, 'pointermove', (e: PointerEvent) => {
        if (!pull || e.pointerId !== pull.id) return;
        const p = local(e);
        const dx = p.x - pull.x0;
        const dy = p.y - pull.y0;
        const raw = Math.hypot(dx, dy);
        // the further it goes the harder it pulls back
        const dist = reach ? Math.abs(rubberBand(raw, reach * 2.2, 0.9)) : 0;
        const k2 = raw ? dist / raw : 0;
        pull.dist = Math.round(dist);
        pull.to = rest.map((q, i) => ({ x: q.x + dx * k2 * pull!.weights[i], y: q.y + dy * k2 * pull!.weights[i] }));
        if (this.reduced) return;
        this.emit('stretch', { distance: pull.dist });
        run();
      });
      const release = (e: PointerEvent) => {
        if (!pull || e.pointerId !== pull.id) return;
        const d = pull.dist;
        pull = null;
        root.removeAttribute('data-pulling');
        if (root.hasPointerCapture?.(e.pointerId)) root.releasePointerCapture(e.pointerId);
        this.emit('release', { distance: d });
        if (d > 8) tick(this, [8, 20, 6]);
        run();
      };
      this.listen(root, 'pointerup', release);
      this.listen(root, 'pointercancel', release);
      this.listen(root, 'lostpointercapture', release);
      this.listen(window, 'blur', () => pull && release({ pointerId: pull.id } as PointerEvent));

      layout();
      this.inView((on) => {
        visible = on;
        if (!on) {
          stopLoop?.();
          stopLoop = undefined;
          pos = rest.flatMap((p) => [p.x, p.y]);
          vel.fill(0);
          draw();
        }
      });
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => layout());
        ro.observe(root);
        this.onCleanup(() => ro.disconnect());
      }
      this.onCleanup(() => {
        stopLoop?.();
        stopLoop = undefined;
        this.append(...content.childNodes);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'spatial-kit-27', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
