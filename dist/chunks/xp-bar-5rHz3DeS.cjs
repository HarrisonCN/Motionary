'use strict';

var base = require('./base-Gf7P220y.cjs');

var css = "usa-xp-bar{display:flex;align-items:center;gap:11px;width:var(--usa-xp-w,300px);max-width:100%;font:600 13px/1 system-ui,sans-serif}.usa-xp-lvl{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:linear-gradient(rgb(255 255 255/.2),rgb(255 255 255/0) 60%),var(--usa-xp-accent,#2456E8);color:#fff;font-size:15px;font-weight:750;font-variant-numeric:tabular-nums;box-shadow:inset 0 1px 0 rgb(255 255 255/.28),0 0 0 3px color-mix(in srgb,var(--usa-xp-accent,#2456E8) 18%,transparent),0 4px 10px -4px color-mix(in srgb,var(--usa-xp-accent,#2456E8) 70%,transparent);transition:background .3s,box-shadow .3s}.usa-xp-track{position:relative;flex:1;min-width:0;height:10px;border-radius:99px;background:var(--usa-xp-track,color-mix(in srgb,currentColor 9%,transparent));box-shadow:inset 0 1px 1px rgb(18 19 22/.08);overflow:hidden}.usa-xp-fill{display:block;height:100%;border-radius:inherit;background:linear-gradient(100deg,transparent 30%,rgb(255 255 255/.45) 45%,transparent 60%) 100% 0/250% 100% no-repeat,linear-gradient(90deg,color-mix(in srgb,var(--usa-xp-accent,#2456E8) 78%,#fff),var(--usa-xp-accent,#2456E8));box-shadow:inset 0 1px 0 rgb(255 255 255/.3),2px 0 6px -1px color-mix(in srgb,var(--usa-xp-accent,#2456E8) 55%,transparent);transform-origin:0 50%;transform:scaleX(0)}.usa-xp-flash{position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgb(255 255 255/.85),transparent);opacity:0;pointer-events:none}.usa-xp-num{flex:none;font-variant-numeric:tabular-nums;font-weight:600;color:color-mix(in srgb,currentColor 62%,transparent)}usa-xp-bar[data-levelup] .usa-xp-lvl{background:linear-gradient(rgb(255 255 255/.25),rgb(255 255 255/0) 60%),#F2B23E;box-shadow:inset 0 1px 0 rgb(255 255 255/.35),0 0 0 3px rgb(242 178 62/.28),0 4px 12px -4px rgb(242 178 62/.8)}.usa-xp-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}@media (prefers-reduced-motion:reduce){.usa-xp-lvl{transition:none}}";

/**
 * `<usa-xp-bar>` (7.5) — an experience bar: `level`, `xp`, `per` (XP per
 * level, default 100). `add(n)` fills the bar smoothly; when it overflows the
 * bar fills to the end, the level badge pops (“Level up!”) and the bar restarts
 * with the remainder — several levels in a row if needed. A `progressbar`
 * labelled "Level 3, 40 of 100 XP"; level-ups are announced politely.
 * `usa:xp` (`{ level, xp, gained }`), `usa:levelup` (`{ level }`).
 * Reduced motion: the bar and level change at once, no pop.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, XP poured in. The fill springs to its new length
 * with a soft lit edge and a sheen that runs along it while it moves; on a level-up the bar rushes to the end,
 * a flash sweeps the track, the badge dips and pops on a spring as a gold ring spreads from it, and the bar
 * refills from empty with what is left over.
 */
/** A damped spring from 0 to 1 at `n + 1` even steps, ending exactly at 1. */
function xpSpring(n = 20, zeta = 0.62) {
    const w = 9;
    const wd = w * Math.sqrt(1 - zeta * zeta);
    const out = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
    }
    return out;
}
/** Apply `gain` XP to (level, xp) with `per` XP per level (7.5). */
function levelFor(level, xp, gain, per = 100) {
    const p = Math.max(1, per);
    let total = Math.max(0, xp + gain);
    let ups = 0;
    while (total >= p) {
        total -= p;
        ups++;
    }
    return { level: level + ups, xp: total, ups };
}
function defineXpBar(tag = 'usa-xp-bar') {
    return base.defineElement(tag, (Base) => {
        class UsaXpBar extends Base {
            constructor() {
                super(...arguments);
                this._busy = false;
            }
            static get observedAttributes() {
                return ['level', 'xp', 'per'];
            }
            get level() {
                return Math.max(1, Math.floor(this.num('level', 1)));
            }
            set level(v) {
                this.setAttribute('level', String(v));
            }
            get xp() {
                return Math.max(0, this.num('xp', 0));
            }
            set xp(v) {
                this.setAttribute('xp', String(v));
            }
            get per() {
                return Math.max(1, this.num('per', 100));
            }
            mount() {
                this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
                this.insertAdjacentHTML('beforeend', '<b class="usa-xp-lvl" data-usa-part aria-hidden="true"></b><span class="usa-xp-track" data-usa-part><i class="usa-xp-fill"></i><i class="usa-xp-flash"></i></span><span class="usa-xp-num" data-usa-part aria-hidden="true"></span><span class="usa-xp-live" data-usa-part aria-live="polite"></span>');
                this.setAttribute('role', 'progressbar');
                this.setAttribute('aria-valuemin', '0');
                this.paint(false);
            }
            changed() {
                if (!this._busy && this.querySelector('.usa-xp-fill'))
                    this.paint(false);
            }
            paint(animate, from) {
                const per = this.per;
                const xp = Math.min(this.xp, per);
                this.querySelector('.usa-xp-lvl').textContent = String(this.level);
                this.querySelector('.usa-xp-num').textContent = `${Math.round(xp)} / ${per} XP`;
                this.setAttribute('aria-valuemax', String(per));
                this.setAttribute('aria-valuenow', String(Math.round(xp)));
                this.setAttribute('aria-label', `Level ${this.level}, ${Math.round(xp)} of ${per} XP`);
                const fill = this.querySelector('.usa-xp-fill');
                const to = `scaleX(${(xp / per).toFixed(4)})`;
                if (animate && !this.reduced && from !== undefined) {
                    // the fill springs to its new length; a sheen runs along it while it moves
                    const k1 = xp / per;
                    this.motion(fill, xpSpring().map((v) => ({ transform: `scaleX(${Math.max(0, from + (k1 - from) * v).toFixed(4)})` })), { duration: 700, easing: 'linear' });
                    this.dataset.filling = '';
                    this.motion(fill, [{ backgroundPosition: '100% 0, 0 0' }, { backgroundPosition: '-60% 0, 0 0' }], { duration: 700, easing: 'cubic-bezier(.3,.6,.4,1)' })?.finished.then(() => delete this.dataset.filling, () => delete this.dataset.filling);
                }
                fill.style.transform = to;
            }
            add(n) {
                const per = this.per;
                const start = this.level;
                const r = levelFor(start, Math.min(this.xp, per), Number(n) || 0, per);
                const fill = this.querySelector('.usa-xp-fill');
                const fromK = Math.min(this.xp, per) / per;
                this._busy = true;
                this.level = r.level;
                this.xp = r.xp;
                this._busy = false;
                if (!fill)
                    return;
                if (r.ups && !this.reduced) {
                    // the bar rushes to the end, a flash sweeps the track, the badge dips and pops as a gold ring spreads
                    this.motion(fill, [{ transform: `scaleX(${fromK.toFixed(4)})` }, { transform: 'scaleX(1)' }], { duration: 340, easing: 'cubic-bezier(.5,0,.9,.6)' });
                    this.motion(this.querySelector('.usa-xp-flash'), [{ transform: 'translateX(-100%)', opacity: 0 }, { transform: 'translateX(-30%)', opacity: 1, offset: 0.4 }, { transform: 'translateX(100%)', opacity: 0 }], { duration: 520, delay: 300, easing: 'ease-out', fill: 'backwards' });
                    const lvl = this.querySelector('.usa-xp-lvl');
                    const k = xpSpring(22, 0.38);
                    this.motion(lvl, k.map((v, i, a) => ({ transform: `scale(${(i / (a.length - 1) < 0.12 ? 1 - 1.2 * (i / (a.length - 1)) : 0.86 + 0.14 * v).toFixed(4)})` })), { duration: 640, delay: 320, easing: 'linear' });
                    this.motion(lvl, [{ boxShadow: '0 0 0 0 rgb(242 178 62/.6)' }, { boxShadow: '0 0 0 14px rgb(242 178 62/0)' }], { duration: 700, delay: 360, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards', composite: 'add' });
                    this.dataset.levelup = '';
                    setTimeout(() => {
                        delete this.dataset.levelup;
                    }, 1300);
                    setTimeout(() => this.isConnected && this.paint(true, 0), 420);
                    this.paint(false);
                    fill.style.transform = 'scaleX(1)';
                }
                else
                    this.paint(true, fromK);
                if (r.ups) {
                    this.querySelector('.usa-xp-live').textContent = `Level up! Level ${r.level}`;
                    this.emit('levelup', { level: r.level });
                }
                this.emit('xp', { level: r.level, xp: r.xp, gained: n });
            }
        }
        return UsaXpBar;
    }, { id: 'xp-bar', text: css });
}

exports.defineXpBar = defineXpBar;
exports.levelFor = levelFor;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/chunks/xp-bar-5rHz3DeS.cjs.map