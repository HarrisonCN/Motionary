import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { paperSize, easelMax, borderOf, el, liveNote, fieldPress, fieldFollow, fieldDrag, sliderKey, ariaSlider, fclamp } from './dark-kit-18';
import css from './dark-kit-18.css?raw';

/**
 * An enlarging easel. Two blades set the size of the picture on the paper and the borders round it: the side blade sets
 * the width and the bottom blade the height (each is a slider: the arrow keys a millimetre, Page Up / Down a
 * centimetre), and the corner where they meet drags both at once. The picture stays centred, the read out gives its
 * size and the border each side, and the blades follow on `spring.alive` and stand still. A blade cannot leave less
 * than `min-border` mm of border.
 *
 * Attributes: `paper` (5x7, 8x10, 11x14, a4, or `203x254` in mm; 8x10), `width` and `height` (mm of picture; the paper
 * less 15 mm each side), `min-border` (mm, 5), `label` (Easel), `disabled`, `haptics`. Event: `usa:change` ({ width,
 * height, border }), `border` being [side, top] in mm. Properties: `width`, `height`, `border`.
 */
export interface UsaEnlargingEaselElement extends UsaElement {
  readonly width: number;
  readonly height: number;
  readonly border: [number, number];
}

export function defineEnlargingEasel(tag = 'usa-enlarging-easel'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class EnlargingEasel extends Base {
    static get observedAttributes(): string[] {
      return ['paper', 'width', 'height', 'min-border', 'label', 'disabled', 'haptics'];
    }
    private _api: { w: () => number; h: () => number; p: [number, number] } | null = null;
    get width(): number {
      return this._api?.w() ?? 0;
    }
    get height(): number {
      return this._api?.h() ?? 0;
    }
    get border(): [number, number] {
      const p = this._api?.p ?? paperSize(this.str('paper', '8x10'));
      return [borderOf(p[0], this.width), borderOf(p[1], this.height)];
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Easel');
      const [pw, ph] = paperSize(this.str('paper', '8x10'));
      const minB = fclamp(this.num('min-border', 5), 0, 40);
      const maxW = easelMax(pw, minB), maxH = easelMax(ph, minB);
      const MIN = 40;
      let w = Math.round(fclamp(this.num('width', pw - 30), MIN, maxW));
      let h = Math.round(fclamp(this.num('height', ph - 30), MIN, maxH));
      const root = el('div', 'usa-dark usa-enlarging-easel');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const base = el('div', 'usa-enlarging-easel-base');
      // the drawing keeps the paper's proportions at 180 px wide
      base.style.setProperty('--bh', `${Math.round((180 * ph) / pw)}px`);
      const paper = el('span', 'usa-enlarging-easel-paper');
      const image = el('span', 'usa-enlarging-easel-image');
      image.setAttribute('aria-hidden', 'true');
      paper.append(image);
      const bw = el('span', 'usa-enlarging-easel-blade');
      bw.dataset.axis = 'w';
      const bh = el('span', 'usa-enlarging-easel-blade');
      bh.dataset.axis = 'h';
      const corner = el('span', 'usa-enlarging-easel-corner');
      corner.setAttribute('aria-hidden', 'true');
      for (const b of [bw, bh]) {
        b.tabIndex = disabled ? -1 : 0;
        if (disabled) b.setAttribute('aria-disabled', 'true');
      }
      base.append(paper, bw, bh, corner);
      const read = el('span', 'usa-dark-read usa-dark-mono');
      const status = liveNote();
      root.append(base, read, status);
      this.append(root);

      const wTo = fieldFollow(this, (x) => base.style.setProperty('--w', `${Math.round((x / pw) * 10000) / 100}%`), w);
      const hTo = fieldFollow(this, (x) => base.style.setProperty('--h', `${Math.round((x / ph) * 10000) / 100}%`), h);
      const text = () => `${w} × ${h} mm, borders ${borderOf(pw, w)} and ${borderOf(ph, h)} mm`;
      const draw = () => {
        ariaSlider(bw, `${label}: picture width`, w, MIN, maxW, `${w} mm wide, ${borderOf(pw, w)} mm each side`);
        ariaSlider(bh, `${label}: picture height`, h, MIN, maxH, `${h} mm high, ${borderOf(ph, h)} mm top and bottom`);
        read.textContent = `${w} × ${h} mm · border ${borderOf(pw, w)} / ${borderOf(ph, h)} mm`;
      };
      const set = (nw: number, nh: number) => {
        if (disabled) return;
        const a = Math.round(fclamp(nw, MIN, maxW)), b = Math.round(fclamp(nh, MIN, maxH));
        if (a === w && b === h) return;
        w = a;
        h = b;
        wTo.to(w);
        hTo.to(h);
        draw();
        tick(this, 3);
        status.textContent = text();
        this.emit('change', { width: w, height: h, border: [borderOf(pw, w), borderOf(ph, h)] });
      };
      this._api = { w: () => w, h: () => h, p: [pw, ph] };
      draw();

      fieldPress(this, '.usa-enlarging-easel-blade', { keys: [] });
      // drag the corner or a blade: the picture is centred, so the blade is half the picture from the middle
      const dragOf = (axis: 'w' | 'h' | 'both') => (x: number, y: number, phase: string, r: DOMRect) => {
        if (phase === 'end') return;
        const mmX = (Math.abs(x - r.width / 2) * 2 * pw) / Math.max(1, r.width);
        const mmY = (Math.abs(y - r.height / 2) * 2 * ph) / Math.max(1, r.height);
        set(axis === 'h' ? w : mmX, axis === 'w' ? h : mmY);
      };
      // which blade the drag started on decides what it moves (listened before the drag itself, so it is known first)
      let dragAxis: 'w' | 'h' | 'both' = 'both';
      this.listen(base, 'pointerdown', (e: PointerEvent) => {
        const t = e.target as Element | null;
        dragAxis = t === bw ? 'w' : t === bh ? 'h' : 'both';
      });
      fieldDrag(this, base, (x, y, phase, r) => dragOf(dragAxis)(x, y, phase, r), () => !disabled);
      for (const [b, axis] of [[bw, 'w'], [bh, 'h']] as const) {
        this.listen(b, 'keydown', (e: KeyboardEvent) => {
          if (disabled) return;
          const now = axis === 'w' ? w : h;
          const n = sliderKey(now, e.key, MIN, axis === 'w' ? maxW : maxH, 1, 10);
          if (n === null) return;
          e.preventDefault();
          if (axis === 'w') set(n, h);
          else set(w, n);
        });
      }
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'dark-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
