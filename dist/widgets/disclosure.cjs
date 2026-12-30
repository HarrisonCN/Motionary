'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var spring = require('../chunks/spring-DBfvaO3n.cjs');

var css = "usa-disclosure{display:block;--usa-disclosure-accent:#2456E8}usa-disclosure>details{border-bottom:1px solid color-mix(in srgb,currentColor 13%,transparent);overflow:hidden}usa-disclosure>details>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 4px;font-weight:600;letter-spacing:-.005em;transition:color .2s}usa-disclosure>details>summary::-webkit-details-marker{display:none}usa-disclosure>details>summary::after{content:\"\";flex:none;width:7px;height:7px;margin-right:6px;border-right:1.8px solid currentColor;border-bottom:1.8px solid currentColor;border-radius:0 0 1.5px 0;rotate:45deg;translate:0 -2px;opacity:.6;transition:rotate .42s cubic-bezier(.3,1.25,.5,1),translate .42s cubic-bezier(.3,1.25,.5,1),opacity .2s,color .2s}usa-disclosure>details>summary:hover{color:var(--usa-disclosure-accent)}usa-disclosure>details>summary:hover::after{opacity:1}usa-disclosure>details[open]>summary::after{rotate:225deg;translate:0 2px;opacity:1;color:var(--usa-disclosure-accent)}usa-disclosure>details>summary:focus-visible{outline:2px solid var(--usa-disclosure-accent);outline-offset:2px;border-radius:6px}usa-disclosure>details>:not(summary){padding:0 4px 14px;color:color-mix(in srgb,currentColor 78%,transparent);line-height:1.55}usa-disclosure[variant=\"cards\"]>details{border:1px solid color-mix(in srgb,currentColor 13%,transparent);border-radius:12px;margin-bottom:8px;padding:0 12px;box-shadow:0 1px 2px rgb(18 19 22/.04);transition:box-shadow .3s,border-color .3s}usa-disclosure[variant=\"cards\"]>details[open]{border-color:color-mix(in srgb,var(--usa-disclosure-accent) 40%,transparent);box-shadow:0 1px 2px rgb(18 19 22/.05),0 10px 26px -12px color-mix(in srgb,var(--usa-disclosure-accent) 35%,transparent)}@media (prefers-reduced-motion:reduce){usa-disclosure>details>summary::after,usa-disclosure>details>summary{transition:none}}";

function defineDisclosure(tag = 'usa-disclosure') {
    return base.defineElement(tag, (Base) => {
        class UsaDisclosure extends Base {
            constructor() {
                super(...arguments);
                this._anims = new WeakMap();
                this._body = new WeakMap();
            }
            static get observedAttributes() {
                return ['multiple', 'spring'];
            }
            get items() {
                return Array.from(this.children).filter((c) => c.localName === 'details');
            }
            mount() {
                this.listen(this, 'click', (e) => {
                    const s = e.target.closest('summary');
                    const d = s?.parentElement;
                    if (!s || !d || d.parentElement !== this)
                        return;
                    e.preventDefault();
                    this.set(d, !d.open);
                });
            }
            set(d, open) {
                if (open && !this.flag('multiple'))
                    for (const o of this.items)
                        if (o !== d && o.open)
                            this.set(o, false);
                if (d.open === open && !this._anims.get(d))
                    return;
                const summary = d.querySelector('summary');
                const closedH = summary ? summary.offsetHeight : 0;
                const startH = d.offsetHeight;
                this._anims.get(d)?.cancel();
                if (open)
                    d.open = true;
                const endH = open ? d.scrollHeight : closedH;
                const sp = spring.springEasing(this.str('spring', 'gentle'));
                const a = this.reduced ? null : this.motion(d, [{ height: `${startH}px` }, { height: `${endH}px` }], { duration: Math.min(sp.duration, 700), easing: sp.easing, fill: 'forwards' });
                const body = Array.from(d.children).filter((c) => c.localName !== 'summary');
                // opening, the content follows a beat behind; closing, it lets go first
                this._body.get(d)?.forEach((x) => x?.cancel());
                this._body.set(d, this.reduced
                    ? []
                    : body.map((b) => this.motion(b, open ? [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'translateY(1px)', offset: 0.7 }, { opacity: 1, transform: 'none' }] : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-4px)' }], open ? { duration: 380, delay: 70, easing: 'cubic-bezier(.25,.7,.35,1)', fill: 'backwards' } : { duration: 150, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' })));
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
                }
                else
                    done();
                this.emit('toggle', { index: this.items.indexOf(d), open });
            }
            toggle(i, force) {
                const d = this.items[i];
                if (d)
                    this.set(d, force ?? !d.open);
            }
            openAll() {
                this.items.forEach((d) => (d.open = true));
            }
            closeAll() {
                this.items.forEach((d) => this.set(d, false));
            }
        }
        return UsaDisclosure;
    }, { id: 'disclosure', text: css });
}

exports.defineDisclosure = defineDisclosure;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.11.0/dist/widgets/disclosure.cjs.map