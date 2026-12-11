import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { GEN_STAGES, formatSeconds, matrixFrame, matrixScene, parseStages, stageAt, totalSeconds } from './agent-kit-18';
import css from './dot-matrix-gen-18.css?raw';

/**
 * An image-generation pill: a round 8 × 8 LED matrix, the stage word with a light running across it (Imagining,
 * Sketching, Denoising, Refining, Upscaling), a thin progress bar and the time. The LEDs flicker as noise, drift toward
 * a picture and settle into it at the end (a heart by default), when the word becomes Done. Press the pill (or call
 * `generate()`) to run it again. The run takes 12 s by default. Under reduced motion the LEDs step once per stage
 * instead of flickering.
 *
 * Attributes: `scene` (`heart` · `star` · `smile` · `sun` · `flower` · `bolt`), `stages` (`Name:seconds` joined by `|`),
 * `duration` (seconds; scales the stages, 12), `autoplay`, `loop`, `done-label` (Done), `idle-label` (Generate, shown before
 * the first run), `dot` (LED px, 4).
 * Colours `--usa-dot-matrix-gen-ink`, `--usa-dot-matrix-gen-led`, `--usa-dot-matrix-gen-bg`.
 * Events: `usa:stage` ({ index, name }), `usa:done` ({ seconds, scene }).
 * Method: `generate()`.
 */
export interface UsaDotMatrixGenElement extends UsaElement {
  generate(): void;
}

export function defineDotMatrixGen(tag = 'usa-dot-matrix-gen'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class DotMatrixGen extends Base {
    static get observedAttributes(): string[] {
      return ['scene', 'stages', 'duration', 'autoplay', 'loop', 'done-label', 'idle-label', 'dot'];
    }
    private _go: (() => void) | null = null;
    generate(): void {
      this._go?.();
    }
    mount(): void {
      const raw = parseStages(this.getAttribute('stages'), GEN_STAGES);
      const want = this.num('duration', 12);
      const k = Number.isFinite(want) && want > 0 ? Math.min(120, Math.max(1, want)) / totalSeconds(raw) : 1;
      const stages = raw.map((s) => ({ ...s, seconds: s.seconds * k }));
      const total = totalSeconds(stages);
      const sceneName = String(this.getAttribute('scene') || 'heart').toLowerCase();
      const scene = matrixScene(sceneName);
      const root = make('button', 'usa-dm') as HTMLButtonElement;
      root.type = 'button';
      root.style.setProperty('--dm-dot', `${Math.max(2, Math.min(10, this.num('dot', 4)))}px`);
      const grid = make('span', 'usa-dm-grid');
      grid.setAttribute('aria-hidden', 'true');
      const leds = Array.from({ length: 64 }, () => grid.appendChild(document.createElement('i')));
      const text = make('span', 'usa-dm-text');
      const stage = make('span', 'usa-dm-stage', stages[0].name);
      const meta = make('span', 'usa-dm-meta', '0%');
      const bar = make('span', 'usa-dm-bar');
      bar.append(document.createElement('b'));
      text.append(stage, bar, meta);
      root.append(grid, text);
      root.setAttribute('aria-live', 'polite');
      this.append(root);
      const doneWord = this.str('done-label', 'Done');
      const paint = (v: number[]) => v.forEach((x, i) => leds[i].style.setProperty('--v', x.toFixed(2)));
      paint(matrixFrame(scene, 0, 0));
      let stop: (() => void) | null = null;
      let wait: ReturnType<typeof setTimeout> | undefined;
      let shown = -1;
      const show = (elapsed: number, frame: number): boolean => {
        const { index } = stageAt(stages, elapsed);
        const p = Math.min(1, elapsed / total);
        root.style.setProperty('--p', p.toFixed(3));
        if (index !== shown) {
          shown = index;
          if (index < stages.length) {
            stage.textContent = stages[index].name;
            this.emit('stage', { index, name: stages[index].name });
          } else {
            stage.textContent = doneWord;
            root.removeAttribute('data-busy');
            this.emit('done', { seconds: Math.round(total * 10) / 10, scene: sceneName });
          }
        }
        meta.textContent = index < stages.length ? `${Math.floor(p * 100)}% · ${formatSeconds(elapsed)}` : formatSeconds(total);
        paint(matrixFrame(scene, this.reduced ? index / stages.length : p, frame));
        return index >= stages.length;
      };
      const go = () => {
        stop?.();
        clearTimeout(wait);
        shown = -1;
        root.toggleAttribute('data-busy', true);
        let t0 = -1;
        stop = onFrame((t: number) => {
          if (t0 < 0) t0 = t;
          const el = (t - t0) / 1000;
          if (show(el, this.reduced ? stageAt(stages, el).index : Math.floor(el * 12))) {
            stop?.();
            stop = null;
            if (this.flag('loop')) wait = setTimeout(go, 2750);
          }
        }, root);
      };
      this._go = go;
      this.listen(root, 'click', () => go());
      if (this.flag('autoplay')) {
        let played = false;
        this.inView((on) => {
          if (on && !played) {
            played = true;
            go();
          }
        });
      } else {
        stage.textContent = this.str('idle-label', 'Generate');
      }
      this.onCleanup(() => {
        stop?.();
        clearTimeout(wait);
        this._go = null;
        root.remove();
      });
    }
  }, { id: 'dot-matrix-gen-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
