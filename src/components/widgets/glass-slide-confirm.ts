import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { glassSlideToConfirm, type GlassSlideToConfirmHandle } from './lg/slide';
import { h } from './lg/dom';
import { hugeicon } from './lg/hugeicons';
import { iconOf, injectLg, keepText, numIn, oneOf, ownClass, tuck } from './lg/kit';
import { glassBreath } from './lg/breath';

/**
 * Liquid Glass UI's GlassSlideToConfirm (MIT, github.com/bilalgursen/liquid-glass): a slide-to-confirm track whose
 * thumb is a liquid glass lens. Drag the thumb to the end to run one deliberate action; let go early and it springs
 * back. While held the glass clears, bends the fill and the label it passes, stretches with its speed, and the track
 * swells around it like a membrane; the fill trails it on a bridge that thins as they pull apart. At the end the track
 * draws in to a ring around the thumb with a spinner, then the glass takes the fill's colour and the chevron bends into
 * a check. It is a slider: arrows move a tenth, Home returns, End confirms, holding Space or Enter glides it there.
 *
 * Attributes: `label` (else the text), `pending-label`, `success-label`, `error-label`, `threshold` (0.5–1; 0.9),
 * `reset-after` (ms; 0 stays confirmed), `hint` (`false`: no nudge), `shimmer` (`false`: plain label), `icon` (a
 * Hugeicons name, or a child with `slot="icon"`), `size` (sm | md | lg | xl), `fill` (`false`: a bare track), `color`
 * (the fill's colour), `mirror` (the held thumb's rim mirrors the page around it), `duration` (demo work in ms when
 * there is no `action`; 1400), `fail`, `disabled`, `demo` (compact | alarm: the docs demos; with no label the compact
 * one). Events: `usa:confirm` (the work starts), `usa:success`, `usa:error` ({ error }), `usa:reset`. Property
 * `action`; method `reset()`.
 */
export interface UsaGlassSlideConfirmElement extends UsaElement {
  action: (() => unknown) | null;
  reset(): void;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export function defineGlassSlideConfirm(tag = 'usa-glass-slide-confirm'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassSlideConfirm extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'pending-label', 'success-label', 'error-label', 'threshold', 'reset-after', 'hint', 'shimmer', 'icon', 'size', 'fill', 'color', 'mirror', 'duration', 'fail', 'disabled', 'demo'];
    }
    action: (() => unknown) | null = null;
    private _slide: GlassSlideToConfirmHandle | null = null;
    reset(): void {
      this._slide?.reset();
    }
    mount(): void {
      injectLg();
      this.onCleanup(glassBreath(this));
      const iconChild = iconOf(this);
      this.onCleanup(tuck(this));
      const text = this.str('label', keepText(this));
      const demo = oneOf(this.getAttribute('demo'), ['compact', 'alarm', 'none'] as const, text ? 'none' : 'compact');
      const alarm = demo === 'alarm';
      const compact = demo === 'compact';
      const named = this.getAttribute('icon');
      const icon = iconChild ?? (named ? hugeicon(named) : null) ?? (alarm ? h('span', { class: 'size-7 rounded-md bg-current' }) : null);
      const duration = numIn(this.getAttribute('duration'), 0, 60000, 1400);
      const slide = glassSlideToConfirm({
        label: text || (alarm ? 'Slide to stop' : 'Send'),
        size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'] as const, compact || alarm ? 'xl' : 'md'),
        pendingLabel: this.getAttribute('pending-label') ?? (compact ? 'Sending' : undefined),
        successLabel: this.getAttribute('success-label') ?? (compact ? 'Sent' : alarm ? 'Stopped' : undefined),
        errorLabel: this.getAttribute('error-label') ?? undefined,
        threshold: numIn(this.getAttribute('threshold'), 0.5, 1, 0.9),
        resetAfter: numIn(this.getAttribute('reset-after'), 0, 600000, compact || alarm ? 2600 : 0),
        hint: this.getAttribute('hint') !== 'false',
        shimmer: this.getAttribute('shimmer') !== 'false',
        fill: alarm ? false : this.getAttribute('fill') !== 'false',
        fillClassName: alarm ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' : undefined,
        mirror: alarm || this.flag('mirror'),
        disabled: this.flag('disabled'),
        icon,
        className: compact ? `max-w-64 ${ownClass(this)}` : ownClass(this),
        onConfirm: async () => {
          if (this.action) return this.action();
          if (alarm) return undefined;
          await wait(duration);
          if (this.flag('fail')) throw new Error('[motionary] glass-slide-confirm: could not confirm (fail is set)');
          return undefined;
        },
        onConfirmError: (error) => this.emit('error', { error }),
        onStateChange: (state) => {
          if (state === 'pending') {
            tick(this, 6);
            this.emit('confirm');
          } else if (state === 'success') {
            tick(this, 10);
            this.emit('success');
          } else this.emit('reset');
        },
      });
      this._slide = slide;
      const color = this.getAttribute('color');
      if (color && !alarm) {
        for (const part of slide.el.querySelectorAll<HTMLElement>('[data-glass-slide="fill"],[data-glass-slide="done"]')) {
          part.style.backgroundColor = color;
          part.style.color = '#fff';
        }
      }
      let out: HTMLElement = slide.el;
      let timer = 0;
      if (alarm) {
        // An alarm laid on its side: your own clock on the left, Snooze and the slide stacked on the right. Snooze is a
        // plain button, no glass: flat orange. The track is bare, and the held thumb's rim picks up the orange above it.
        const time = h('p', { class: 'mt-1 text-7xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white' }, clock());
        timer = window.setInterval(() => (time.textContent = clock()), 1000);
        out = h(
          'div',
          { 'data-mo-lg': '', class: '@container w-full max-w-2xl' },
          h(
            'div',
            { class: 'flex flex-col items-center gap-8 @lg:flex-row @lg:justify-between' },
            h(
              'div',
              { class: 'flex flex-col items-center @lg:items-start' },
              h(
                'p',
                { class: 'flex items-center gap-2 text-lg text-neutral-600 dark:text-neutral-400' },
                hugeicon('alarmclock', 'mo:size-5'),
                h('span', {}, h('span', { class: 'font-light' }, 'Time to'), ' ', h('span', { class: 'font-display' }, 'wake up')),
              ),
              time,
            ),
            h(
              'div',
              { class: 'flex w-full max-w-72 flex-col gap-3' },
              h(
                'button',
                {
                  type: 'button',
                  class: 'h-24 w-full cursor-pointer rounded-full bg-orange-500 text-xl font-semibold text-white transition-transform duration-150 outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 motion-safe:active:scale-[0.97]',
                },
                'Snooze',
              ),
              slide.el,
            ),
          ),
        );
      }
      this.append(out);
      this.onCleanup(() => {
        clearInterval(timer);
        slide.destroy();
        out.remove();
        this._slide = null;
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
