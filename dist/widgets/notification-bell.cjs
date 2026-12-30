'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');

var css = "usa-notification-bell{position:relative;display:inline-block;font:400 13px/1.4 system-ui,sans-serif;--usa-nb-c:#2456E8}.usa-nb-btn{position:relative;display:grid;place-items:center;width:42px;height:42px;border:0;border-radius:50%;background:var(--usa-nb-bg,color-mix(in srgb,currentColor 7%,transparent));color:var(--usa-nb-fg,currentColor);cursor:pointer;transition:background .2s,transform .14s}.usa-nb-btn:hover{background:var(--usa-nb-bg,color-mix(in srgb,currentColor 11%,transparent))}.usa-nb-btn:active{transform:scale(.94)}.usa-nb-bell{width:22px;height:22px;overflow:visible;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;transform-origin:50% 14%}.usa-nb-badge{position:absolute;top:3px;right:3px;min-width:17px;height:17px;padding:0 4.5px;box-sizing:border-box;border-radius:9px;background:linear-gradient(rgb(255 255 255/.18),rgb(255 255 255/0) 60%),#E5484D;box-shadow:0 0 0 2px var(--usa-nb-ring,#fff),0 2px 4px -1px rgb(229 72 77/.5);color:#fff;font:700 10px/17px system-ui,sans-serif;font-variant-numeric:tabular-nums;text-align:center}.usa-nb-badge:empty{display:none}.usa-nb-panel{position:absolute;top:calc(100% + 8px);right:0;width:min(290px,86vw);border-radius:14px;background:#fff;color:#15171b;box-shadow:0 0 0 .5px rgb(18 19 22/.1),0 2px 4px rgb(18 19 22/.04),0 18px 38px -14px rgb(18 19 22/.32);overflow:hidden;z-index:20;transform-origin:calc(100% - 21px) 0}.usa-nb-panel[hidden]{display:none}.usa-nb-panel header{display:flex;justify-content:space-between;align-items:center;padding:11px 12px 10px 14px;border-bottom:1px solid rgb(18 19 22/.06)}.usa-nb-panel header strong{font-weight:650;letter-spacing:-.005em}.usa-nb-read{border:0;border-radius:7px;padding:5px 7px;margin:-5px -4px;background:none;color:var(--usa-nb-c);font:600 12px/1 system-ui,sans-serif;cursor:pointer;transition:background .18s}.usa-nb-read:hover{background:color-mix(in srgb,var(--usa-nb-c) 9%,transparent)}.usa-nb-list{max-height:228px;margin:0;padding:4px;list-style:none;overflow:auto}.usa-nb-item{display:flex;align-items:flex-start;justify-content:space-between;gap:9px;padding:9px 10px;border-radius:9px;color:color-mix(in srgb,currentColor 72%,transparent)}.usa-nb-item[data-unread]{background:color-mix(in srgb,var(--usa-nb-c) 6%,transparent);color:inherit;font-weight:600}.usa-nb-item[data-unread]::before{content:\"\";flex:0 0 7px;height:7px;margin-top:6px;border-radius:50%;background:var(--usa-nb-c);box-shadow:0 0 0 3px color-mix(in srgb,var(--usa-nb-c) 16%,transparent)}.usa-nb-item time{opacity:.5;font-size:11px;font-weight:500;white-space:nowrap;font-variant-numeric:tabular-nums}.usa-nb-text{flex:1;min-width:0}.usa-nb-empty{margin:18px;text-align:center;opacity:.5}.usa-nb-btn:focus-visible,.usa-nb-read:focus-visible{outline:2px solid var(--usa-nb-c);outline-offset:2px}@media (prefers-reduced-motion:reduce){.usa-nb-btn,.usa-nb-read{transition:none}}";

/** A damped swing in degrees at `n + 1` even steps: `amp` · e^(−ζωt) · sin(ω_d t), ending at 0. */
function bellSwing(amp, n = 24, cycles = 2.6, zeta = 0.16, lag = 0) {
    const w = cycles * 2 * Math.PI;
    const wd = w * Math.sqrt(1 - zeta * zeta);
    const out = [];
    for (let i = 0; i <= n; i++) {
        const t = Math.max(0, i / n - lag);
        out.push(i === n ? 0 : amp * Math.exp(-zeta * w * t * 1.6) * Math.sin(wd * t) || 0);
    }
    return out;
}
/** Positions of a damped spring from 0 to 1 at `n` even steps (a small overshoot, then it settles). */
function bellPop(n = 12, zeta = 0.55) {
    const w = 9;
    const wd = w * Math.sqrt(1 - zeta * zeta);
    const out = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
    }
    return out;
}
function defineNotificationBell(tag = 'usa-notification-bell') {
    return base.defineElement(tag, (Base) => {
        class UsaNotificationBell extends Base {
            constructor() {
                super(...arguments);
                this._n = [];
                this._open = false;
            }
            static get observedAttributes() {
                return ['label'];
            }
            get unread() {
                return this._n.filter((n) => !n.read).length;
            }
            get notices() {
                return this._n.map((n) => ({ ...n }));
            }
            get open() {
                return this._open;
            }
            set open(v) {
                this.toggle(!!v);
            }
            mount() {
                this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
                const seed = Array.from(this.querySelectorAll(':scope > li'));
                this._n = seed.map((li, i) => ({ id: `n${i}`, text: li.textContent || '', time: li.dataset.time, read: li.hasAttribute('data-read') }));
                seed.forEach((li) => li.remove());
                this.insertAdjacentHTML('beforeend', '<button type="button" class="usa-nb-btn" data-usa-part aria-expanded="false"><svg class="usa-nb-bell" viewBox="0 0 24 24" aria-hidden="true"><g class="usa-nb-body"><path d="M12 3.2a5.8 5.8 0 0 0-5.8 5.8v3.9L4.4 16h15.2l-1.8-3.1V9A5.8 5.8 0 0 0 12 3.2z"/></g><path class="usa-nb-clapper" d="M10 18.4a2 2 0 0 0 4 0"/></svg><b class="usa-nb-badge"></b></button><div class="usa-nb-panel" data-usa-part role="region" hidden><header><strong>Notifications</strong><button type="button" class="usa-nb-read">Mark all read</button></header><ul class="usa-nb-list"></ul><p class="usa-nb-empty">You’re all caught up</p></div>');
                this.querySelector('.usa-nb-panel').setAttribute('aria-label', this.str('label', 'Notifications'));
                this.listen(this.querySelector('.usa-nb-btn'), 'click', () => this.toggle());
                this.listen(this.querySelector('.usa-nb-read'), 'click', () => this.markAllRead());
                this.listen(this, 'keydown', (e) => e.key === 'Escape' && this._open && (this.toggle(false), this.querySelector('.usa-nb-btn').focus()));
                this.listen(document, 'pointerdown', (e) => this._open && !this.contains(e.target) && this.toggle(false));
                this.render(null);
            }
            toggle(force) {
                const on = force ?? !this._open;
                this._open = on;
                const p = this.querySelector('.usa-nb-panel');
                if (!p)
                    return;
                p.hidden = !on;
                this.querySelector('.usa-nb-btn').setAttribute('aria-expanded', String(on));
                // the list opens out of the bell, on a spring
                if (on && !this.reduced)
                    this.motion(p, bellPop(14, 0.7).map((k, i, a) => ({ transform: `translateY(${(-10 * (1 - k)).toFixed(2)}px) scale(${(0.94 + 0.06 * k).toFixed(4)})`, opacity: Math.min(1, (i / (a.length - 1)) * 2.5) })), { duration: 340, easing: 'linear' });
            }
            ring() {
                if (this.reduced)
                    return;
                // the body swings from its crown; the clapper swings the other way a beat late and strikes
                this.motion(this.querySelector('.usa-nb-bell'), bellSwing(16).map((d) => ({ transform: `rotate(${d.toFixed(2)}deg)` })), { duration: 900, easing: 'linear' });
                const clap = this.querySelector('.usa-nb-clapper');
                if (clap)
                    this.motion(clap, bellSwing(-9, 24, 2.6, 0.16, 0.06).map((d) => ({ transform: `translateX(${(d * 0.3).toFixed(2)}px)` })), { duration: 900, easing: 'linear' });
            }
            notify(n) {
                const item = typeof n === 'string' ? { text: n } : { ...n };
                item.id = item.id || `n${Date.now().toString(36)}${this._n.length}`;
                item.read = !!item.read;
                this._n.unshift(item);
                this.ring();
                this.render(item.id);
                this.emit('notify', { notice: { ...item } });
            }
            markAllRead() {
                if (!this.unread)
                    return;
                this._n.forEach((n) => (n.read = true));
                this.render(null);
                this.emit('read', {});
            }
            render(added) {
                const list = this.querySelector('.usa-nb-list');
                list.textContent = '';
                for (const n of this._n) {
                    const li = document.createElement('li');
                    li.className = 'usa-nb-item';
                    if (!n.read)
                        li.dataset.unread = '';
                    li.innerHTML = '<span class="usa-nb-text"></span><time></time>';
                    li.querySelector('.usa-nb-text').textContent = n.text;
                    li.querySelector('time').textContent = n.time || '';
                    list.appendChild(li);
                    if (n.id === added && !this.reduced)
                        this.motion(li, bellPop(14, 0.68).map((k, i, a) => ({ transform: `translateY(${(-14 * (1 - k)).toFixed(2)}px)`, opacity: Math.min(1, (i / (a.length - 1)) * 2.2) })), { duration: 380, easing: 'linear' });
                }
                this.querySelector('.usa-nb-empty').hidden = this._n.length > 0;
                const u = this.unread;
                const badge = this.querySelector('.usa-nb-badge');
                const had = badge.textContent !== '';
                badge.textContent = u ? (u > 99 ? '99+' : String(u)) : '';
                this.querySelector('.usa-nb-btn').setAttribute('aria-label', `${this.str('label', 'Notifications')}${u ? `, ${u} unread` : ''}`);
                if (!this.reduced && added)
                    this.motion(badge, bellPop().map((k) => ({ transform: `scale(${(0.4 + 0.6 * k).toFixed(4)})` })), { duration: 420, delay: 120, easing: 'linear', fill: 'backwards' });
                else if (!this.reduced && had && !u)
                    this.motion(badge, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.3 }, { transform: 'scale(0)', opacity: 0 }], { duration: 240, easing: 'cubic-bezier(.4,0,.8,.4)' });
            }
        }
        return UsaNotificationBell;
    }, { id: 'notification-bell', text: css });
}

exports.defineNotificationBell = defineNotificationBell;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/notification-bell.cjs.map