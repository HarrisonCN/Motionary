import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { GLOW_COLORS, envelope, glowLook, parseColorList, parseGlowState, type GlowState } from './inspired-kit-21';
import css from './inspired-kit-21.css?raw';

/**
 * A soft, moving rim of colour around a card, a chat box or the whole screen that shows what a voice assistant is
 * doing: a thin edge of colours turning slowly, an inner glow and an outer haze. `idle` hides it; `listening` makes
 * it breathe with `level` (feed it your microphone level, 0–1, as often as you like: it rises fast and falls back
 * slowly, like a meter); `thinking` turns it fast and shimmers; `speaking` pulses with `level`, or on its own when
 * no level is given. With `fixed` it lines the edges of the viewport. The colours turn on a registered custom
 * property, so they cost no script per frame. It never takes pointer input or focus. Under reduced motion the
 * colours stand still and the states change without fading.
 *
 * Attributes: `state` (idle, listening, thinking, speaking; idle), `level` (0–1), `colors` (2–8 colours), `fixed`,
 * `label` (announced with the state when given, e.g. "Assistant: listening"). Thickness: `--usa-glow-thickness`,
 * corner radius: `--usa-glow-radius`. Events: `usa:change` ({ state }). Properties: `state`, `level` (set them
 * directly to update without re-rendering).
 */
export interface UsaEdgeGlowElement extends UsaElement {
  state: GlowState;
  level: number;
}

const STATE_WORDS: Record<GlowState, string> = { idle: 'idle', listening: 'listening', thinking: 'thinking', speaking: 'speaking' };

export function defineEdgeGlow(tag = 'usa-edge-glow'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class EdgeGlow extends Base {
    static get observedAttributes(): string[] {
      return ['state', 'level', 'colors', 'fixed', 'label'];
    }
    private _state: GlowState = 'idle';
    private _level = -1;
    private _seen: { state?: string | null; level?: string | null } = {};
    private _api: { state: (s: GlowState, user: boolean) => void; level: (n: number) => void } | null = null;
    get state(): GlowState {
      return this._state;
    }
    set state(v: GlowState) {
      const s = parseGlowState(v);
      if (this._api) this._api.state(s, true);
      else this._state = s;
    }
    get level(): number {
      return Math.max(0, this._level);
    }
    set level(v: number) {
      const n = Math.min(1, Math.max(0, Number(v) || 0));
      if (this._api) this._api.level(n);
      else this._level = n;
    }
    /** `state` and `level` update the running glow in place; the other attributes re-render it. */
    changed(name: string): void {
      if (this._api && name === 'state') {
        this._seen.state = this.getAttribute('state');
        return this._api.state(parseGlowState(this._seen.state), true);
      }
      if (this._api && name === 'level') {
        this._seen.level = this.getAttribute('level');
        return this._api.level(Math.min(1, Math.max(0, this.num('level', 0))));
      }
      super.changed(name);
    }
    mount(): void {
      // the attributes win only when they changed: a state or level set as a property survives a re-render
      const sa = this.getAttribute('state');
      if (sa !== this._seen.state) {
        this._seen.state = sa;
        if (sa !== null) this._state = parseGlowState(this.str('state', 'idle'));
      }
      const la = this.getAttribute('level');
      if (la !== this._seen.level) {
        this._seen.level = la;
        if (la !== null) this._level = Math.min(1, Math.max(0, this.num('level', 0)));
      }
      const colors = parseColorList(this.getAttribute('colors'), GLOW_COLORS);
      const label = this.getAttribute('label');

      const root = make('div', 'usa-xk usa-glow');
      root.setAttribute('aria-hidden', 'true');
      root.toggleAttribute('data-fixed', this.flag('fixed'));
      root.style.setProperty('--g-colors', [...colors, colors[0]].join(', '));
      for (const part of ['halo', 'inner', 'ring']) root.append(make('span', `usa-glow-${part}`));
      this.append(root);
      let status: HTMLElement | null = null;
      if (label) {
        status = make('span', 'usa-sr');
        status.setAttribute('role', 'status');
        this.append(status);
      }

      let shown = this._level < 0 ? 0 : this._level;
      let stop: (() => void) | undefined;
      const rest = () => {
        stop?.();
        stop = undefined;
      };
      const apply = (level: number) => {
        const look = glowLook(this._state, level);
        root.dataset.state = this._state;
        root.toggleAttribute('data-level', this._level >= 0);
        root.toggleAttribute('data-still', this.reduced);
        root.style.setProperty('--g-op', String(look.opacity));
        root.style.setProperty('--g-spread', `${look.spread}px`);
        root.style.setProperty('--g-turn', `${look.turn}s`);
        root.style.setProperty('--g-inner', String(look.inner));
        root.style.setProperty('--g-level', String(Math.round(level * 1000) / 1000));
      };
      // the level follows its target like a meter: quick up, slow down
      const follow = () => {
        if (stop) return;
        if (this.reduced) {
          shown = Math.max(0, this._level);
          apply(shown);
          return;
        }
        stop = onFrame((_t, dt) => {
          const target = Math.max(0, this._level);
          shown = envelope(shown, target, dt);
          apply(shown);
          if (Math.abs(shown - target) < 0.002) {
            shown = target;
            apply(shown);
            rest();
          }
        }, this);
      };
      const setState = (s: GlowState, user: boolean) => {
        if (s === this._state && root.dataset.state === s) return;
        this._state = s;
        apply(shown);
        if (status) status.textContent = s === 'idle' ? '' : `${label}: ${STATE_WORDS[s]}`;
        if (user) this.emit('change', { state: s });
      };
      this._api = {
        state: setState,
        level: (n) => {
          this._level = n;
          follow();
        },
      };
      apply(shown);
      if (status && this._state !== 'idle') status.textContent = `${label}: ${STATE_WORDS[this._state]}`;
      this.onCleanup(() => {
        rest();
        root.remove();
        status?.remove();
        this._api = null;
      });
    }
  }, { id: 'inspired-kit-21', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
