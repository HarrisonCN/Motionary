import { defineElement, type UsaElement } from '../base';
import { springEasing } from '../physics/spring';
import css from './disclosure.css?raw';

/**
 * `<usa-disclosure>` (6.2) — accordion 2.0 on native `<details>`: the
 * content springs open / closed (height + fade), the chevron flips with an
 * overshoot. Children: `<details><summary>…</summary>…</details>`.
 * Attributes: `multiple` (allow several open; default: one at a time),
 * `spring` (preset, default `gentle`), `variant="cards"`. API: `openAll()`,
 * `closeAll()`, `toggle(i, force?)`. Events: `usa:toggle` (`{ index, open }`).
 * Native semantics (keyboard, find-in-page) kept. Reduced motion: instant.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, a drawer that opens with weight and closes cleanly. The
 * height still rides the spring; opening, the content follows a beat behind and settles into place; closing, the
 * content lets go first and the height follows, so text never squeezes. The chevron turns in a small round well that
 * lights on hover and when open. Cobalt by default. Tags, attributes, events and CSS variables are unchanged.
 */
export interface UsaDisclosureElement extends UsaElement {
  toggle(i: number, force?: boolean): void;
  openAll(): void;
  closeAll(): void;
}

export function defineDisclosure(tag = 'usa-disclosure'): CustomElementConstructor | undefined {
  return defineElement(
    tag,
    (Base) => {
      class UsaDisclosure extends Base {
        static get observedAttributes(): string[] {
          return ['multiple', 'spring'];
        }
        private _anims = new WeakMap<HTMLDetailsElement, Animation>();
        private _body = new WeakMap<HTMLDetailsElement, (Animation | null)[]>();
        get items(): HTMLDetailsElement[] {
          return Array.from(this.children).filter((c): c is HTMLDetailsElement => c.localName === 'details');
        }
        mount(): void {
          this.listen(this, 'click', (e: MouseEvent) => {
            const s = (e.target as Element).closest('summary');
            const d = s?.parentElement as HTMLDetailsElement | null;
            if (!s || !d || d.parentElement !== this) return;
            e.preventDefault();
            this.set(d, !d.open);
          });
        }
        private set(d: HTMLDetailsElement, open: boolean): void {
          if (open && !this.flag('multiple')) for (const o of this.items) if (o !== d && o.open) this.set(o, false);
          if (d.open === open && !this._anims.get(d)) return;
          const summary = d.querySelector('summary');
          const closedH = summary ? summary.offsetHeight : 0;
          const startH = d.offsetHeight;
          this._anims.get(d)?.cancel();
          if (open) d.open = true;
          const endH = open ? d.scrollHeight : closedH;
          const sp = springEasing(this.str('spring', 'gentle'));
          const a = this.reduced ? null : this.motion(d, [{ height: `${startH}px` }, { height: `${endH}px` }], { duration: Math.min(sp.duration, 700), easing: sp.easing, fill: 'forwards' });
          const body = Array.from(d.children).filter((c) => c.localName !== 'summary');
          // opening, the content follows a beat behind; closing, it lets go first
          this._body.get(d)?.forEach((x) => x?.cancel());
          this._body.set(
            d,
            this.reduced
              ? []
              : body.map((b) =>
                  this.motion(
                    b,
                    open ? [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'translateY(1px)', offset: 0.7 }, { opacity: 1, transform: 'none' }] : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-4px)' }],
                    open ? { duration: 380, delay: 70, easing: 'cubic-bezier(.25,.7,.35,1)', fill: 'backwards' } : { duration: 150, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }
                  )
                )
          );
          const done = () => {
            this._anims.delete(d);
            if (!open) {
              d.open = false;
              // the faded content must not stay faded for the next opening
              this._body.get(d)?.forEach((x) => x?.cancel());
              this._body.delete(d);
            }
            a?.cancel();
          };
          if (a) {
            this._anims.set(d, a);
            a.finished.then(() => this._anims.get(d) === a && done(), () => undefined);
          } else done();
          this.emit('toggle', { index: this.items.indexOf(d), open });
        }
        toggle(i: number, force?: boolean): void {
          const d = this.items[i];
          if (d) this.set(d, force ?? !d.open);
        }
        openAll(): void {
          this.items.forEach((d) => (d.open = true));
        }
        closeAll(): void {
          this.items.forEach((d) => this.set(d, false));
        }
      }
      return UsaDisclosure as unknown as CustomElementConstructor;
    },
    { id: 'disclosure', text: css }
  );
}
