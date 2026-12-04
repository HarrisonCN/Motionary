import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { createSpring } from '../physics/spring';
import { fillText } from './spatial-kit-27';
import { parsePoints, normalizePoints, pointsText, curveTable, composeTables, curvePath, mixTables, TONE_PRESETS, rubberBand, type CurvePoint } from './shape-kit-28';
import css from './shape-kit-28.css?raw';

/**
 * A tone curve like the one in a photo editor. The graph maps input brightness (across) to output brightness (up).
 * Drag a point to bend the curve, click the graph to add a point, drag a point well off the graph to remove it. The
 * curve is a monotone spline, so it never overshoots between points and cannot invert tones by accident. There is a
 * master curve and one per colour channel; the presets morph from the current curve on a spring.
 *
 * The curve is applied as a real SVG `feComponentTransfer` filter (a lookup table per channel, no approximation) to
 * the picture placed inside the element, and to the element named by `for`. When the picture is from the same site,
 * its brightness histogram is drawn behind the curve.
 *
 * Keyboard: every point is a slider. Up / Down move the output, Left / Right the input (Shift: ×10), Delete removes
 * the point (the two end points stay), Home / End jump between points.
 *
 * Attributes: `points` (master curve, `"0,0 0.25,0.2 1,1"`, 0–1), `points-r`, `points-g`, `points-b`, `channel`
 * (rgb | r | g | b), `for` (id of an element to filter), `histogram` (`off` to hide it), `max-points` (12), `label`;
 * words: `channels` (`rgb:RGB,r:Red,g:Green,b:Blue`), `presets` (`linear:Linear,contrast:Contrast,fade:Fade,invert:Invert`),
 * `point-label` (`Point {n}: in {x}, out {y}`), `added-label`, `removed-label`, `preset-label` (`{name} curve`).
 * Events: `usa:input` while dragging and `usa:change` after an edit, with { channel, points: { rgb, r, g, b }, tables: { r, g, b } }.
 * Properties: `filter` (read: the CSS filter value, `url(#…)`), `tables` (read). Methods: `setPoints(points, channel?)`, `preset(name)`, `reset()`.
 */
export interface UsaToneCurveElement extends UsaElement {
  readonly filter: string;
  readonly tables: { r: number[]; g: number[]; b: number[] };
  setPoints(points: string | CurvePoint[], channel?: Channel): void;
  preset(name: string): void;
  reset(): void;
}

type Channel = 'rgb' | 'r' | 'g' | 'b';
const CHANNELS: Channel[] = ['rgb', 'r', 'g', 'b'];
const SIZE = 33;
const REMOVE_DISTANCE = 0.16;
let uid = 0;

const words = (text: string, keys: readonly string[]): [string, string][] =>
  text
    .split(',')
    .map((p) => p.split(':') as [string, string])
    .filter(([k]) => keys.includes(k))
    .map(([k, w]) => [k, w || k]);

export function defineToneCurve(tag = 'usa-tone-curve'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ToneCurve extends Base {
    static get observedAttributes(): string[] {
      return ['points', 'points-r', 'points-g', 'points-b', 'channel', 'for', 'histogram', 'max-points', 'label', 'channels', 'presets', 'point-label', 'added-label', 'removed-label', 'preset-label'];
    }
    private _api: { filter: string; tables: () => { r: number[]; g: number[]; b: number[] }; set: (p: CurvePoint[], c?: Channel) => void; preset: (n: string) => void; reset: () => void } | null = null;
    get filter(): string {
      return this._api?.filter ?? '';
    }
    get tables(): { r: number[]; g: number[]; b: number[] } {
      return this._api?.tables() ?? { r: [], g: [], b: [] };
    }
    setPoints(points: string | CurvePoint[], channel?: Channel): void {
      this._api?.set(typeof points === 'string' ? parsePoints(points) : normalizePoints(Array.isArray(points) ? points : []), channel);
    }
    preset(name: string): void {
      this._api?.preset(String(name));
    }
    reset(): void {
      this._api?.reset();
    }
    mount(): void {
      const maxPoints = Math.max(2, Math.min(24, Math.round(this.num('max-points', 12))));
      const curves: Record<Channel, CurvePoint[]> = {
        rgb: parsePoints(this.str('points', '0,0 1,1')),
        r: parsePoints(this.str('points-r', '0,0 1,1')),
        g: parsePoints(this.str('points-g', '0,0 1,1')),
        b: parsePoints(this.str('points-b', '0,0 1,1')),
      };
      let channel: Channel = (CHANNELS as string[]).includes(this.str('channel')) ? (this.str('channel') as Channel) : 'rgb';
      const T = {
        point: this.str('point-label', 'Point {n}: in {x}, out {y}'),
        added: this.str('added-label', 'Added a point'),
        removed: this.str('removed-label', 'Removed a point'),
        preset: this.str('preset-label', '{name} curve'),
      };
      const channelWords = words(this.str('channels', 'rgb:RGB,r:Red,g:Green,b:Blue'), CHANNELS);
      const presetWords = words(this.str('presets', 'linear:Linear,contrast:Contrast,fade:Fade,invert:Invert'), Object.keys(TONE_PRESETS));

      const svgNS = 'http://www.w3.org/2000/svg';
      const id = `usa-tone-${++uid}`;
      const root = make('div', 'usa-sk usa-tone');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('label', 'Tone curve'));
      const picture = make('div', 'usa-tone-picture');
      const kids = [...this.childNodes];
      picture.append(...kids);
      picture.hidden = !kids.some((n) => n.nodeType === 1);

      // the filter itself: a zero-size SVG that only holds the <filter>
      const defs = document.createElementNS(svgNS, 'svg');
      defs.setAttribute('class', 'usa-tone-defs');
      defs.setAttribute('aria-hidden', 'true');
      defs.setAttribute('width', '0');
      defs.setAttribute('height', '0');
      const filter = document.createElementNS(svgNS, 'filter');
      filter.setAttribute('id', id);
      filter.setAttribute('color-interpolation-filters', 'sRGB');
      const transfer = document.createElementNS(svgNS, 'feComponentTransfer');
      const funcs = (['R', 'G', 'B'] as const).map((c) => {
        const f = document.createElementNS(svgNS, `feFunc${c}`);
        f.setAttribute('type', 'table');
        transfer.append(f);
        return f;
      });
      filter.append(transfer);
      defs.append(filter);

      const bar = make('div', 'usa-tone-bar');
      const tabs = make('div', 'usa-tone-tabs');
      tabs.setAttribute('role', 'radiogroup');
      tabs.setAttribute('aria-label', this.str('label', 'Tone curve'));
      const tabBtns = channelWords.map(([k, w]) => {
        const b = make('button', 'usa-tone-tab', w);
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.dataset.channel = k;
        tabs.append(b);
        return b;
      });
      const presets = make('div', 'usa-tone-presets');
      const presetBtns = presetWords.map(([k, w]) => {
        const b = make('button', 'usa-sk-btn', w);
        b.type = 'button';
        b.dataset.preset = k;
        b.setAttribute('aria-label', fillText(T.preset, { name: w }));
        presets.append(b);
        return b;
      });
      bar.append(tabs, presets);

      const graph = make('div', 'usa-tone-graph');
      const plot = document.createElementNS(svgNS, 'svg');
      plot.setAttribute('class', 'usa-tone-plot');
      plot.setAttribute('viewBox', '0 0 100 100');
      plot.setAttribute('preserveAspectRatio', 'none');
      plot.setAttribute('aria-hidden', 'true');
      const hist = document.createElementNS(svgNS, 'path');
      hist.setAttribute('class', 'usa-tone-hist');
      const grid = document.createElementNS(svgNS, 'path');
      grid.setAttribute('class', 'usa-tone-grid');
      grid.setAttribute('d', 'M25 0V100M50 0V100M75 0V100M0 25H100M0 50H100M0 75H100');
      const diag = document.createElementNS(svgNS, 'path');
      diag.setAttribute('class', 'usa-tone-diag');
      diag.setAttribute('d', 'M0 100L100 0');
      const ghosts = (['r', 'g', 'b'] as const).map((c) => {
        const p = document.createElementNS(svgNS, 'path');
        p.setAttribute('class', `usa-tone-ghost usa-tone-${c}`);
        return p;
      });
      const line = document.createElementNS(svgNS, 'path');
      line.setAttribute('class', 'usa-tone-line');
      plot.append(hist, grid, diag, ...ghosts, line);
      graph.append(plot);
      const live = make('span', 'usa-sk-sr');
      live.setAttribute('aria-live', 'polite');
      root.append(defs, picture, bar, graph, live);
      this.append(root);

      // what is drawn: the curve's samples, which a preset morph mixes from the old shape to the new one
      let shown: number[] = curveTable(curves[channel], SIZE * 2);
      let handles: HTMLElement[] = [];
      let focusIndex = 0;
      const tablesNow = () => {
        const master = curveTable(curves.rgb, 256);
        return {
          r: composeTables(curveTable(curves.r, 256), master),
          g: composeTables(curveTable(curves.g, 256), master),
          b: composeTables(curveTable(curves.b, 256), master),
        };
      };
      const detail = () => {
        const t = tablesNow();
        return { channel, points: { rgb: pointsText(curves.rgb), r: pointsText(curves.r), g: pointsText(curves.g), b: pointsText(curves.b) }, tables: { r: t.r.map((v) => +v.toFixed(4)), g: t.g.map((v) => +v.toFixed(4)), b: t.b.map((v) => +v.toFixed(4)) } };
      };
      const apply = () => {
        const master = curveTable(curves.rgb, SIZE);
        (['r', 'g', 'b'] as const).forEach((c, i) => funcs[i].setAttribute('tableValues', composeTables(curveTable(curves[c], SIZE), master).map((v) => v.toFixed(4)).join(' ')));
      };
      const pct = (v: number) => `${Math.round(v * 100)}%`;
      const paint = () => {
        line.setAttribute('d', curvePath(shown, 100, 100));
        line.setAttribute('data-channel', channel);
        (['r', 'g', 'b'] as const).forEach((c, i) => ghosts[i].setAttribute('d', channel === 'rgb' && curves[c].length > 2 ? curvePath(curveTable(curves[c], SIZE), 100, 100) : ''));
        const pts = curves[channel];
        handles.forEach((h, i) => {
          const p = pts[i];
          if (!p) return;
          h.style.setProperty('--x', `${p.x * 100}%`);
          h.style.setProperty('--y', `${(1 - p.y) * 100}%`);
          const text = fillText(T.point, { n: i + 1, x: pct(p.x), y: pct(p.y) });
          h.setAttribute('aria-valuenow', String(Math.round(p.y * 100)));
          h.setAttribute('aria-valuetext', text);
          h.setAttribute('aria-label', text);
        });
        tabBtns.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.channel === channel)));
      };
      const build = (focus = -1) => {
        handles.forEach((h) => h.remove());
        handles = curves[channel].map((_, i) => {
          const h = make('span', 'usa-tone-point');
          h.setAttribute('role', 'slider');
          h.setAttribute('aria-valuemin', '0');
          h.setAttribute('aria-valuemax', '100');
          h.dataset.i = String(i);
          h.tabIndex = -1;
          graph.append(h);
          return h;
        });
        focusIndex = Math.max(0, Math.min(handles.length - 1, focus < 0 ? focusIndex : focus));
        handles.forEach((h, i) => (h.tabIndex = i === focusIndex ? 0 : -1));
        shown = curveTable(curves[channel], SIZE * 2);
        paint();
        if (focus >= 0) handles[focusIndex]?.focus();
      };
      const changed = (final: boolean) => {
        shown = curveTable(curves[channel], SIZE * 2);
        apply();
        paint();
        this.emit(final ? 'change' : 'input', detail());
      };

      // preset morph: the drawn curve slides from the old shape to the new on a spring; the filter jumps at the end
      let morph: ReturnType<typeof createSpring> | null = null;
      const toPreset = (name: string) => {
        const target = TONE_PRESETS[name];
        if (!target) return;
        const from = shown.slice();
        const to = curveTable(target, SIZE * 2);
        curves[channel] = target.map((p) => ({ ...p }));
        morph?.stop();
        build();
        if (this.reduced) {
          changed(true);
          return;
        }
        shown = from;
        morph = createSpring({
          value: 0,
          spring: { stiffness: 260, damping: 26 },
          onUpdate: (t) => {
            shown = mixTables(from, to, t);
            line.setAttribute('d', curvePath(shown, 100, 100));
          },
          onRest: () => changed(true),
        });
        morph.set(1);
        apply();
      };

      // pointer: drag a point; click empty graph to add one; pull a middle point off the graph to remove it
      const at = (e: PointerEvent): CurvePoint => {
        const r = graph.getBoundingClientRect();
        return { x: r.width ? (e.clientX - r.left) / r.width : 0, y: r.height ? 1 - (e.clientY - r.top) / r.height : 0 };
      };
      let drag: { id: number; p: CurvePoint; end: boolean; out: boolean } | null = null;
      this.listen(graph, 'pointerdown', (e: PointerEvent) => {
        if (e.button) return;
        e.preventDefault();
        let h = (e.target as HTMLElement).closest('.usa-tone-point') as HTMLElement | null;
        const pts = curves[channel];
        if (!h) {
          const q = at(e);
          if (pts.length >= maxPoints) return;
          // only add on the curve's neighbourhood or anywhere when far from other points
          const p = { x: Math.min(0.99, Math.max(0.01, q.x)), y: Math.min(1, Math.max(0, q.y)) };
          if (pts.some((o) => Math.abs(o.x - p.x) < 0.02)) return;
          pts.push(p);
          curves[channel] = normalizePoints(pts);
          const i = curves[channel].indexOf(p);
          build(i);
          live.textContent = T.added;
          h = handles[i];
          changed(false);
        }
        if (!h) return;
        const i = Number(h.dataset.i);
        focusIndex = i;
        handles.forEach((x, j) => (x.tabIndex = j === i ? 0 : -1));
        h.focus();
        const p = curves[channel][i];
        drag = { id: e.pointerId, p, end: i === 0 || i === curves[channel].length - 1, out: false };
        try {
          graph.setPointerCapture(e.pointerId);
        } catch {
          /* synthetic */
        }
        h.setAttribute('data-dragging', '');
      });
      this.listen(graph, 'pointermove', (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return;
        const q = at(e);
        const pts = curves[channel];
        const i = pts.indexOf(drag.p);
        const lo = i > 0 ? pts[i - 1].x + 0.01 : 0;
        const hi = i < pts.length - 1 ? pts[i + 1].x - 0.01 : 1;
        // end points keep their x; a middle point pulled far outside the box is marked for removal
        const outBy = Math.max(-q.x, q.x - 1, -q.y, q.y - 1, 0);
        drag.out = !drag.end && outBy > REMOVE_DISTANCE;
        if (!drag.end) drag.p.x = Math.min(hi, Math.max(lo, q.x));
        drag.p.y = Math.min(1, Math.max(0, q.y));
        const h = handles[i];
        h?.toggleAttribute('data-removing', drag.out);
        h?.style.setProperty('--pull', `${rubberBand(outBy * 100, 18).toFixed(1)}px`);
        changed(false);
      });
      const end = (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag;
        drag = null;
        const pts = curves[channel];
        const i = pts.indexOf(d.p);
        handles[i]?.removeAttribute('data-dragging');
        handles[i]?.style.removeProperty('--pull');
        if (d.out && e.type === 'pointerup' && i > 0 && i < pts.length - 1) {
          pts.splice(i, 1);
          build(Math.max(0, i - 1));
          live.textContent = T.removed;
        }
        changed(true);
      };
      this.listen(graph, 'pointerup', end);
      this.listen(graph, 'pointercancel', end);
      this.listen(graph, 'lostpointercapture', end);

      this.listen(graph, 'keydown', (e: KeyboardEvent) => {
        const h = (e.target as HTMLElement).closest('.usa-tone-point') as HTMLElement | null;
        if (!h) return;
        const pts = curves[channel];
        const i = Number(h.dataset.i);
        const p = pts[i];
        if (!p) return;
        const step = e.shiftKey ? 0.1 : 0.01;
        const endPoint = i === 0 || i === pts.length - 1;
        if (e.key === 'Home' || e.key === 'End') {
          e.preventDefault();
          build(e.key === 'Home' ? Math.max(0, i - 1) : Math.min(pts.length - 1, i + 1));
          return;
        }
        if (e.key === 'Delete' || e.key === 'Backspace') {
          if (endPoint) return;
          e.preventDefault();
          pts.splice(i, 1);
          build(i - 1);
          live.textContent = T.removed;
          changed(true);
          return;
        }
        let used = true;
        if (e.key === 'ArrowUp') p.y = Math.min(1, p.y + step);
        else if (e.key === 'ArrowDown') p.y = Math.max(0, p.y - step);
        else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !endPoint) {
          const lo = pts[i - 1].x + 0.01;
          const hi = pts[i + 1].x - 0.01;
          p.x = Math.min(hi, Math.max(lo, p.x + (e.key === 'ArrowRight' ? step : -step)));
        } else used = false;
        if (!used) return;
        e.preventDefault();
        changed(true);
      });
      this.listen(graph, 'focusin', (e: FocusEvent) => {
        const h = (e.target as HTMLElement).closest('.usa-tone-point') as HTMLElement | null;
        if (!h) return;
        focusIndex = Number(h.dataset.i);
        handles.forEach((x, j) => (x.tabIndex = j === focusIndex ? 0 : -1));
      });

      tabBtns.forEach((b) =>
        this.listen(b, 'click', () => {
          channel = b.dataset.channel as Channel;
          morph?.stop();
          focusIndex = 0;
          build();
          this.emit('change', detail());
        })
      );
      this.listen(tabs, 'keydown', (e: KeyboardEvent) => {
        const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const i = tabBtns.findIndex((b) => b.dataset.channel === channel);
        const b = tabBtns[(i + d + tabBtns.length) % tabBtns.length];
        b.focus();
        b.click();
      });
      presetBtns.forEach((b) => this.listen(b, 'click', () => toPreset(b.dataset.preset!)));

      // the filter goes on the picture inside, and on the element named by `for`
      const url = `url(#${id})`;
      picture.style.filter = url;
      const forId = this.str('for');
      const target = forId ? document.getElementById(forId) : null;
      const prevFilter = target?.style.filter ?? '';
      if (target) target.style.filter = url;

      // the brightness histogram of a same-site picture, drawn once it has loaded
      const img = picture.querySelector('img') ?? (target instanceof HTMLImageElement ? target : null);
      const histogram = () => {
        if (!img || this.str('histogram') === 'off' || !img.naturalWidth) return;
        try {
          const c = document.createElement('canvas');
          const s = Math.min(1, 160 / Math.max(img.naturalWidth, img.naturalHeight));
          c.width = Math.max(1, Math.round(img.naturalWidth * s));
          c.height = Math.max(1, Math.round(img.naturalHeight * s));
          const g = c.getContext('2d', { willReadFrequently: true });
          if (!g) return;
          g.drawImage(img, 0, 0, c.width, c.height);
          const data = g.getImageData(0, 0, c.width, c.height).data;
          const bins = new Array(64).fill(0);
          for (let i = 0; i < data.length; i += 4) bins[Math.min(63, Math.floor(((0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 256) * 64))]++;
          const max = Math.max(...bins) || 1;
          hist.setAttribute('d', `M0 100${bins.map((v, i) => `L${((i + 0.5) / 64) * 100} ${100 - Math.sqrt(v / max) * 92}`).join('')}L100 100Z`);
        } catch {
          // another site's picture: the canvas is tainted, so no histogram
        }
      };
      if (img) {
        if (img.complete) histogram();
        else this.listen(img, 'load', histogram);
      }

      apply();
      build();
      this._api = {
        filter: url,
        tables: tablesNow,
        set: (p: CurvePoint[], c?: Channel) => {
          const ch = c && (CHANNELS as string[]).includes(c) ? c : channel;
          curves[ch] = normalizePoints(p).slice(0, maxPoints);
          if (ch === channel) build();
          changed(true);
        },
        preset: toPreset,
        reset: () => {
          CHANNELS.forEach((c) => (curves[c] = [{ x: 0, y: 0 }, { x: 1, y: 1 }]));
          build();
          changed(true);
        },
      };
      this.onCleanup(() => {
        morph?.stop();
        if (target) target.style.filter = prevFilter;
        picture.style.filter = '';
        this.append(...picture.childNodes);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'shape-kit-28', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
