import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { glassButton, type GlassButtonHandle } from './lg/button';
import { glassDateReel, type GlassDateReelHandle } from './lg/date-reel';
import { h, tw } from './lg/dom';
import { injectLg, numIn, oneOf, ownClass, tuck } from './lg/kit';
import { glassBreath } from './lg/breath';
import { uid } from './lg/headless';

/**
 * Liquid Glass UI's GlassDateReel (MIT, github.com/bilalgursen/liquid-glass): a date and time picker of wheels that
 * turn through one band across them. Flick a reel and it glides on and lands on an entry; drag the year past its end
 * and it stretches back; a tap above or below the band turns that entry in; the wheel turns it too. The month, the
 * day, the hour and the minute go round; the year and AM/PM end. Each reel is a spinbutton: the arrow keys step it,
 * typed digits fill it. The reels turn in, one after another, the first time the picker is seen.
 *
 * As in the docs demo, three glass buttons under the reels ("In an hour", "Tomorrow, 9:00", "Monday, 9:00") set the
 * value and the reels turn to it, and a line under them reads the value out once a reel has come to rest.
 *
 * Attributes: `label` (Send at), `value` (`2026-12-10T09:30`; tomorrow at 9:00), `mode` (datetime | date | time),
 * `min`, `max`, `minute-step` (1 | 5 | 10 | 15 | 30; 5), `hour-cycle` (12 | 24; from the locale), `locale`, `quick`
 * (`none` leaves out the buttons and the line), `name` (submits the ISO value), `intro` (`false`: no turning in),
 * `disabled`, `readonly`. Event `usa:change` ({ value }). Property `value`.
 */
export interface UsaGlassDateReelElement extends UsaElement {
  value: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
/** Tomorrow at nine, and the next Monday at nine. */
const at = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(9, 0, 0, 0);
  return iso(d);
};
const lang = () => document.documentElement.lang || undefined;
const nextMonday = () => (8 - new Date().getDay()) % 7 || 7;

/** Words in the page's language (its `lang`), chosen by CSS so the first paint is already right. */
const say = (en: string, tr: string) => [h('span', { class: '[&:lang(tr)]:hidden' }, en), h('span', { class: 'hidden [&:lang(tr)]:inline' }, tr)];

/** A locale the browser accepts, or none (the page's own): a bad tag must not throw out of Intl. */
function localeOf(tag: string | null): string | undefined {
  if (!tag) return undefined;
  try {
    return Intl.getCanonicalLocales(tag)[0];
  } catch {
    return undefined;
  }
}

export function defineGlassDateReel(tag = 'usa-glass-date-reel'): CustomElementConstructor | undefined {
  // contract-exempt: attr-unobserved(value) — the starting value; the element keeps the live value itself (set the property instead), so observing it would re-mount on every change
  const ctor = defineElement(tag, (Base) => class GlassDateReel extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'mode', 'min', 'max', 'minute-step', 'hour-cycle', 'locale', 'quick', 'name', 'intro', 'disabled', 'readonly'];
    }
    private _reel: GlassDateReelHandle | null = null;
    private _v: string | null = null;
    get value(): string {
      return this._reel ? this._reel.getValue() ?? '' : this._v ?? this.str('value', '');
    }
    set value(v: string) {
      if (this._reel) this._reel.setValue(v ? String(v) : null);
      else this._v = String(v);
    }
    mount(): void {
      injectLg();
      this.onCleanup(glassBreath(this));
      this.onCleanup(tuck(this));
      const mode = oneOf(this.getAttribute('mode'), ['datetime', 'date', 'time'] as const, 'datetime');
      const hc = this.getAttribute('hour-cycle');
      const quick = this.getAttribute('quick') !== 'none';
      const labelId = uid('mo-lg-reel');
      const start = this._v ?? this.getAttribute('value') ?? (mode === 'datetime' ? at(1) : undefined);
      const line = h('p', { 'aria-live': 'polite', class: 'h-5 text-sm text-neutral-500 tabular-nums dark:text-neutral-400' });
      const reel = glassDateReel({
        mode,
        defaultValue: start,
        minuteStep: numIn(this.getAttribute('minute-step'), 1, 30, 5),
        hourCycle: hc === '12' ? 12 : hc === '24' ? 24 : undefined,
        locale: localeOf(this.getAttribute('locale')),
        min: this.getAttribute('min') || undefined,
        max: this.getAttribute('max') || undefined,
        intro: this.getAttribute('intro') !== 'false',
        disabled: this.flag('disabled'),
        readOnly: this.flag('readonly'),
        name: this.getAttribute('name') || undefined,
        labelledBy: labelId,
        className: ownClass(this),
        onValueChange: (value) => {
          this._v = value;
          tick(this, 4);
          // Set once a reel has come to rest, so only in the browser.
          const when = value && mode !== 'time' ? new Date(value) : null;
          const l = lang();
          line.textContent = when && !Number.isNaN(when.getTime()) ? when.toLocaleString(l, { weekday: 'long', month: 'long', day: 'numeric', hour: l === 'tr' ? '2-digit' : 'numeric', minute: '2-digit' }) : value ?? '';
          this.emit('change', { value });
        },
      });
      this._reel = reel;
      const label = this.getAttribute('label');
      const title = h('span', { id: labelId, class: 'sr-only' }, ...(label ? [label] : say('Send at', 'Gönderim zamanı')));
      const buttons: GlassButtonHandle[] = [];
      let out: HTMLElement;
      if (quick) {
        const button = (en: string, tr: string, set: () => string, tinted?: string) => {
          const b = glassButton({ size: 'sm', material: tinted ? 'tinted' : 'clear', className: tinted ? tw(tinted) : undefined, label: h('span', {}, ...say(en, tr)) });
          b.el.addEventListener('click', () => reel.setValue(set()));
          buttons.push(b);
          return b.el;
        };
        out = h(
          'div',
          { 'data-mo-lg': '', class: 'flex h-[26rem] w-full max-w-xl flex-col items-center justify-center gap-5' },
          title,
          reel.el,
          h(
            'div',
            { class: 'flex flex-wrap justify-center gap-2' },
            button('In an hour', 'Bir saat sonra', () => at(0).slice(0, 11) + pad(Math.min(23, new Date().getHours() + 1)) + ':00', 'bg-orange-500 text-white'),
            button('Tomorrow, 9:00', 'Yarın, 09:00', () => at(1)),
            button('Monday, 9:00', 'Pazartesi, 09:00', () => at(nextMonday()), 'bg-purple-600 text-white'),
          ),
          line,
        );
      } else {
        out = h('div', { 'data-mo-lg': '', class: 'inline-flex' }, title, reel.el);
      }
      this.append(out);
      this.onCleanup(() => {
        buttons.forEach((b) => b.destroy());
        reel.destroy();
        out.remove();
        this._reel = null;
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
