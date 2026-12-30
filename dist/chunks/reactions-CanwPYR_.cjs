'use strict';

var base = require('./base-Gf7P220y.cjs');

var css = "usa-reactions{position:relative;display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px;font:600 13px/1 system-ui,sans-serif}.usa-rx-row{display:inline-flex;flex-wrap:wrap;gap:6px}.usa-rx-pill,.usa-rx-add{position:relative;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px 0 9px;border:0;border-radius:999px;background:var(--usa-rx-bg,color-mix(in srgb,currentColor 5%,transparent));box-shadow:inset 0 0 0 1px color-mix(in srgb,currentColor 10%,transparent);color:inherit;font:inherit;cursor:pointer;transition:background .2s,box-shadow .2s,transform .16s cubic-bezier(.3,1.5,.5,1)}.usa-rx-pill:hover,.usa-rx-add:hover{background:var(--usa-rx-bg,color-mix(in srgb,currentColor 8%,transparent))}.usa-rx-pill:active,.usa-rx-add:active{transform:scale(.94)}.usa-rx-pill[hidden]{display:none}.usa-rx-pill[aria-pressed=true]{background:color-mix(in srgb,var(--usa-rx-accent,#2456E8) 11%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--usa-rx-accent,#2456E8) 45%,transparent);color:var(--usa-rx-accent,#2456E8)}.usa-rx-emo{display:inline-block;font-size:15px;line-height:1}.usa-rx-n{display:inline-block;min-width:1ch;font-variant-numeric:tabular-nums}.usa-rx-old{position:absolute;right:11px}.usa-rx-add{width:30px;padding:0;justify-content:center;color:color-mix(in srgb,currentColor 62%,transparent)}.usa-rx-add svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round}.usa-rx-add .usa-rx-eye{fill:currentColor;stroke:none}.usa-rx-add[aria-expanded=true]{color:var(--usa-rx-accent,#2456E8)}.usa-rx-float{position:absolute;left:50%;top:2px;font-size:16px;line-height:1;pointer-events:none}.usa-rx-picker{position:absolute;bottom:calc(100% + 8px);left:0;display:flex;gap:2px;padding:5px;border-radius:999px;background:#fff;color:#15171b;box-shadow:0 0 0 .5px rgb(18 19 22/.1),0 2px 4px rgb(18 19 22/.04),0 16px 32px -12px rgb(18 19 22/.34);transform-origin:16px 100%;z-index:5}.usa-rx-picker[hidden]{display:none}.usa-rx-picker button{border:0;background:none;font-size:20px;line-height:1;width:34px;height:34px;border-radius:50%;cursor:pointer;transition:transform .22s cubic-bezier(.3,1.6,.5,1),background .16s}.usa-rx-picker button:hover,.usa-rx-picker button:focus-visible{background:rgb(18 19 22/.05);transform:scale(1.22) translateY(-2px)}.usa-rx-pill:focus-visible,.usa-rx-add:focus-visible,.usa-rx-picker button:focus-visible{outline:2px solid var(--usa-rx-accent,#2456E8);outline-offset:2px}@media (prefers-reduced-motion:reduce){.usa-rx-pill,.usa-rx-add,.usa-rx-picker button{transition:none}.usa-rx-picker button:hover{transform:none}}";

/**
 * `<usa-reactions>` (7.4) — an emoji reaction bar (Slack / iMessage style).
 * `emojis` ("👍,❤️,😂,🎉") with optional `counts` ("3,1,0,0"). Clicking a pill
 * toggles your reaction: the count rolls up / down, the emoji pops and a few
 * copies float up. A ＋ button opens a small picker that springs open. Each
 * pill is a `button` with `aria-pressed` and a label ("❤️ 2 reactions").
 * `usa:react` (`{ emoji, on, count }`). Reduced motion: no pop, roll or float.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, a reaction that lands. The emoji pops on a spring
 * with a small tilt that settles; the old count rolls out as the new one rolls in, up when you add and down when
 * you take back; a few copies drift up on gentle curves and fade; the picker unfolds from the ＋ button with its
 * emoji coming in one after another, and each grows a little under the pointer.
 */
/** A damped spring from 0 to 1 at `n + 1` even steps, ending exactly at 1. */
function rxSpring(n = 18, zeta = 0.42) {
    const w = 11;
    const wd = w * Math.sqrt(1 - zeta * zeta);
    const out = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
    }
    return out;
}
const SMILE = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="10" r="6.4"/><path d="M6.6 11.6a3 3 0 0 0 4.8 0"/><path d="M15.6 2.6v4.2M13.5 4.7h4.2"/><circle class="usa-rx-eye" cx="7" cy="8.6" r=".6"/><circle class="usa-rx-eye" cx="11" cy="8.6" r=".6"/></svg>';
/** Parse "👍,❤️" + "3,1" into ordered [emoji, count] pairs (7.4). */
function parseReactions(emojis, counts = '') {
    const c = counts.split(',').map((n) => Math.max(0, parseInt(n, 10) || 0));
    return emojis.split(',').map((e) => e.trim()).filter(Boolean).map((e, i) => [e, c[i] || 0]);
}
function defineReactions(tag = 'usa-reactions') {
    return base.defineElement(tag, (Base) => {
        class UsaReactions extends Base {
            constructor() {
                super(...arguments);
                this._c = new Map();
                this._mine = new Set();
            }
            static get observedAttributes() {
                return ['emojis', 'counts', 'picker'];
            }
            get counts() {
                return Object.fromEntries(this._c);
            }
            get mine() {
                return Array.from(this._mine);
            }
            mount() {
                this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
                this.setAttribute('role', 'group');
                if (!this.hasAttribute('aria-label'))
                    this.setAttribute('aria-label', 'Reactions');
                this._c = new Map(parseReactions(this.str('emojis', '👍,❤️,😂,🎉'), this.str('counts', '')));
                this.insertAdjacentHTML('beforeend', '<span class="usa-rx-row" data-usa-part></span><button type="button" class="usa-rx-add" data-usa-part aria-label="Add reaction" aria-expanded="false">' + SMILE + '</button><span class="usa-rx-picker" data-usa-part hidden></span>');
                const picker = this.querySelector('.usa-rx-picker');
                for (const e of this.str('picker', '👍,❤️,😂,🎉,😮,😢,🔥,👀').split(',').map((s) => s.trim()).filter(Boolean)) {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.textContent = e;
                    b.setAttribute('aria-label', `React ${e}`);
                    this.listen(b, 'click', () => (this.toggle(e, true), this.pick(false)));
                    picker.appendChild(b);
                }
                this.listen(this.querySelector('.usa-rx-add'), 'click', () => this.pick(picker.hidden === true));
                this.listen(this, 'keydown', (e) => e.key === 'Escape' && this.pick(false));
                this.render(null);
            }
            pick(open) {
                const p = this.querySelector('.usa-rx-picker');
                p.hidden = !open;
                this.querySelector('.usa-rx-add').setAttribute('aria-expanded', String(open));
                const add = this.querySelector('.usa-rx-add');
                p.style.transformOrigin = `${(add.offsetLeft + add.offsetWidth / 2).toFixed(0)}px 100%`;
                if (open && !this.reduced) {
                    // the picker unfolds from the ＋ button; its emoji come in one after another
                    const k = rxSpring(16, 0.6);
                    this.motion(p, k.map((v, i, a) => ({ transform: `translateY(${(8 * (1 - v)).toFixed(2)}px) scale(${(0.6 + 0.4 * v).toFixed(4)})`, opacity: Math.min(1, (i / (a.length - 1)) * 3) })), { duration: 380, easing: 'linear' });
                    Array.from(p.children).forEach((b, i) => this.motion(b, k.map((v) => ({ transform: `translateY(${(6 * (1 - v)).toFixed(2)}px) scale(${(0.5 + 0.5 * v).toFixed(4)})`, opacity: Math.min(1, v * 1.4) })), { duration: 360, delay: 40 + i * 22, easing: 'linear', fill: 'backwards' }));
                }
            }
            toggle(emoji, on) {
                const has = this._mine.has(emoji);
                const want = on ?? !has;
                if (want === has)
                    return;
                const n = Math.max(0, (this._c.get(emoji) || 0) + (want ? 1 : -1));
                this._c.set(emoji, n);
                want ? this._mine.add(emoji) : this._mine.delete(emoji);
                this.render(emoji, want);
                this.emit('react', { emoji, on: want, count: n });
            }
            render(changed, up = true) {
                const row = this.querySelector('.usa-rx-row');
                for (const [e, n] of this._c) {
                    let b = Array.from(row.children).find((x) => x.dataset.e === e);
                    if (!b) {
                        b = document.createElement('button');
                        b.setAttribute('type', 'button');
                        b.className = 'usa-rx-pill';
                        b.dataset.e = e;
                        b.innerHTML = '<span class="usa-rx-emo" aria-hidden="true"></span><span class="usa-rx-n" aria-hidden="true"></span>';
                        b.querySelector('.usa-rx-emo').textContent = e;
                        this.listen(b, 'click', () => this.toggle(e));
                        row.appendChild(b);
                    }
                    b.hidden = n === 0 && !this._mine.has(e);
                    b.setAttribute('aria-pressed', String(this._mine.has(e)));
                    b.setAttribute('aria-label', `${e} ${n} reaction${n === 1 ? '' : 's'}`);
                    const num = b.querySelector('.usa-rx-n');
                    num.textContent = String(n);
                    if (changed === e && !this.reduced) {
                        const k = rxSpring();
                        // the emoji pops with a small tilt that settles
                        this.motion(b.querySelector('.usa-rx-emo'), k.map((v, i, a) => {
                            const t = i / (a.length - 1);
                            const sc = up ? 0.55 + 0.45 * v : 1 - 0.18 * Math.sin(Math.PI * t);
                            return { transform: `scale(${sc.toFixed(4)}) rotate(${(up ? -14 * (1 - v) : 0).toFixed(2)}deg)` };
                        }), { duration: 520, easing: 'linear' });
                        // the old count rolls out while the new one rolls in
                        const ghost = document.createElement('span');
                        ghost.className = 'usa-rx-n usa-rx-old';
                        ghost.setAttribute('aria-hidden', 'true');
                        ghost.textContent = String(up ? n - 1 : n + 1);
                        num.after(ghost);
                        const out = this.motion(ghost, [{ transform: 'none', opacity: 1 }, { transform: `translateY(${up ? -100 : 100}%)`, opacity: 0 }], { duration: 220, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
                        if (out)
                            out.finished.then(() => ghost.remove(), () => ghost.remove());
                        else
                            ghost.remove();
                        this.motion(num, rxSpring(14, 0.7).map((v, i, a) => ({ transform: `translateY(${((up ? 100 : -100) * (1 - v)).toFixed(1)}%)`, opacity: Math.min(1, (i / (a.length - 1)) * 2.5) })), { duration: 340, delay: 40, easing: 'linear', fill: 'backwards' });
                        if (up)
                            this.float(b, e);
                    }
                }
            }
            float(b, e) {
                // a few copies drift up on gentle curves, each its own way, and fade
                const paths = [[-16, -44, 0.9], [4, -54, 1], [18, -40, 0.8]];
                paths.forEach(([dx, dy, sc], i) => {
                    const s = document.createElement('span');
                    s.className = 'usa-rx-float';
                    s.setAttribute('aria-hidden', 'true');
                    s.textContent = e;
                    b.appendChild(s);
                    const n = 20;
                    const frames = [];
                    for (let j = 0; j <= n; j++) {
                        const t = j / n;
                        const rise = 1 - Math.pow(1 - t, 2.2);
                        const x = dx * Math.sin(t * Math.PI * 0.5) + 3 * Math.sin(t * Math.PI * 2 + i);
                        frames.push({ transform: `translate(calc(-50% + ${x.toFixed(2)}px), ${(dy * rise).toFixed(2)}px) scale(${(0.5 + (sc - 0.5) * Math.min(1, t * 3)).toFixed(3)})`, opacity: t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) / 0.45) });
                    }
                    const a = this.motion(s, frames, { duration: 820 + i * 60, delay: i * 70, easing: 'linear', fill: 'backwards' });
                    if (a)
                        a.finished.then(() => s.remove(), () => s.remove());
                    else
                        s.remove();
                });
            }
        }
        return UsaReactions;
    }, { id: 'reactions', text: css });
}

exports.defineReactions = defineReactions;
exports.parseReactions = parseReactions;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/chunks/reactions-CanwPYR_.cjs.map