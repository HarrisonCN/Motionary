import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { calcFormat, calcInit, calcKey, calcStep, type CalcState } from './machine-kit-32';
import { machineTone } from './machine-audio-32';
import css from './machine-kit-32.css?raw';

/**
 * A pocket calculator. Keys work by press, touch and the computer keyboard (digits, `+ - * /`, Enter or `=`, Escape to
 * clear, Backspace to delete a digit, `%`). It works like the one in a drawer: operations run left to right, `=` again
 * repeats the last step, ÷ 0 shows Error. The display is a live `output`, so a screen reader hears each result; the
 * keys are real `button`s, with the operator held down showing `aria-pressed`. A key press dips the key; under reduced
 * motion it only darkens.
 *
 * Attributes: `value` (the number shown at the start), `label` (Calculator), `sound` (a soft click per key), `disabled`,
 * `haptics`. Colours `--usa-calculator-body`, `--usa-calculator-screen`.
 * Events: `usa:input` ({ key, display }) on every key, `usa:result` ({ value, display, expression }) when `=` gives a
 * result.
 * Properties: `value` (the number shown), `display` (its text). Methods: `press(key)`, `clear()`.
 */
export interface UsaCalculatorElement extends UsaElement {
  readonly value: number;
  readonly display: string;
  press(key: string): void;
  clear(): void;
}

const KEYS = ['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '⌫', '='];
const SAY: Record<string, string> = { C: 'Clear', '±': 'Change sign', '%': 'Percent', '÷': 'Divide', '×': 'Times', '-': 'Minus', '+': 'Plus', '.': 'Point', '⌫': 'Delete', '=': 'Equals' };

export function defineCalculator(tag = 'usa-calculator'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Calculator extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'label', 'sound', 'disabled', 'haptics'];
    }
    private _api: { state: () => CalcState; press: (k: string) => void } | null = null;
    get display(): string {
      return this._api?.state().display ?? '0';
    }
    get value(): number {
      const n = Number(this.display);
      return Number.isFinite(n) ? n : NaN;
    }
    press(key: string): void {
      this._api?.press(key);
    }
    clear(): void {
      this._api?.press('C');
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const sound = this.flag('sound');
      const start = calcFormat(this.num('value', 0));
      let s: CalcState = { ...calcInit(), display: start === 'Error' ? '0' : start };
      let expr = '';

      const root = make('div', 'usa-machine usa-calc');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('label', 'Calculator'));
      if (disabled) root.toggleAttribute('data-disabled', true);
      const screen = make('output', 'usa-calc-screen usa-machine-mono');
      screen.setAttribute('aria-live', 'polite');
      screen.setAttribute('aria-label', 'Display');
      const memo = make('span', 'usa-calc-memo');
      memo.setAttribute('aria-hidden', 'true');
      const keys = make('div', 'usa-calc-keys');
      const btns = new Map<string, HTMLButtonElement>();
      for (const k of KEYS) {
        const b = make('button', 'usa-calc-key', k) as HTMLButtonElement;
        b.type = 'button';
        b.dataset.key = k;
        if (/[÷×+\-=]/.test(k)) b.dataset.kind = k === '=' ? 'eq' : 'op';
        else if (/[C±%⌫]/.test(k)) b.dataset.kind = 'fn';
        if (SAY[k]) b.setAttribute('aria-label', SAY[k]);
        if (k === '0') b.dataset.wide = '';
        if (disabled) b.disabled = true;
        btns.set(k, b);
        keys.append(b);
      }
      root.append(memo, screen, keys);
      this.append(root);

      const draw = () => {
        screen.textContent = s.display;
        root.toggleAttribute('data-error', s.error);
        memo.textContent = s.op && s.acc !== null ? `${s.acc} ${s.op}` : '';
        for (const op of ['÷', '×', '-', '+']) btns.get(op)!.setAttribute('aria-pressed', String(s.op === op && s.fresh));
      };
      draw();
      const flash = (k: string) => {
        const b = btns.get(k);
        if (!b) return;
        b.toggleAttribute('data-down', true);
        window.setTimeout(() => b.removeAttribute('data-down'), 110);
      };
      const press = (raw: string) => {
        if (disabled) return;
        const k = calcKey(raw);
        if (!k) return;
        const before = s;
        s = calcStep(s, k);
        if (/[÷×+\-]/.test(k)) expr = before.op && !before.fresh ? `${expr} ${before.display} ${k}` : before.op ? expr.replace(/.$/, k) : `${before.display} ${k}`;
        if (k === 'C') expr = '';
        flash(k);
        draw();
        tick(this, 6);
        if (sound) machineTone(k === '=' ? 1320 : 980, 0.04, 'square', 0.05);
        this.emit('input', { key: k, display: s.display });
        if (k === '=' && s !== before) {
          const expression = before.op ? `${expr} ${before.display}` : before.last ? `${before.display} ${before.last.op} ${before.last.b}` : before.display;
          expr = '';
          this.emit('result', { value: s.error ? NaN : Number(s.display), display: s.display, expression: expression.trim() });
        }
      };
      this._api = { state: () => s, press };

      this.listen(keys, 'click', (e: MouseEvent) => {
        const b = (e.target as HTMLElement).closest('button');
        if (b?.dataset.key) press(b.dataset.key);
      });
      this.listen(root, 'keydown', (e: KeyboardEvent) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        // Enter on a focused key presses that key, as a button does
        if (e.key === 'Enter' && (e.target as HTMLElement).closest('button')) return;
        if (e.key === ' ') return;
        const k = calcKey(e.key);
        if (!k) return;
        e.preventDefault();
        press(k);
      });

      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'machine-kit-32', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
