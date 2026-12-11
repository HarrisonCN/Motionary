'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');

var css = ".usa-pr{--pull:0px;--k:0;position:relative;display:block;height:100%;overflow:hidden;border-radius:inherit}.usa-pr-list{position:relative;z-index:1;height:100%;overflow:auto;overscroll-behavior:contain;touch-action:pan-x pan-down;transform:translateY(var(--pull));background:inherit}.usa-pr-head{position:absolute;z-index:2;left:50%;top:0;width:76px;translate:-50% calc(-100% + var(--pull) * .92);transform-origin:50% 0;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(200,60,100,.25))}.usa-pr-head svg{display:block;width:100%;height:auto;overflow:visible}.usa-pr-arm{fill:#ffb3c8}.usa-pr-hand{transform-origin:60px 90px;transform:scale(calc(.86 + var(--k) * .14))}.usa-pr-toes ellipse{transform-box:fill-box;transform-origin:50% 100%;transition:transform .2s}.usa-pr-toes ellipse:nth-child(1){transform:translate(calc(var(--k) * -4px),calc(var(--k) * 2px))}.usa-pr-toes ellipse:nth-child(4){transform:translate(calc(var(--k) * 4px),calc(var(--k) * 2px))}.usa-pr[data-ready] .usa-pr-toes ellipse{scale:1.12}.usa-pr[data-busy] .usa-pr-head{animation:usa-pr-pat .55s cubic-bezier(.4,0,.6,1) 2}.usa-pr-btn{position:absolute;z-index:3;top:8px;left:50%;translate:-50% 0;padding:8px 14px;border:0;border-radius:999px;background:#ff8fab;color:#fff;font:600 13px/1 system-ui,sans-serif;cursor:pointer;opacity:0;pointer-events:none}.usa-pr-btn:focus-visible{opacity:1;pointer-events:auto;outline:2px solid #ff8fab;outline-offset:2px}.usa-pr-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}@keyframes usa-pr-pat{0%,100%{translate:-50% calc(-100% + var(--pull) * .92);scale:1}45%{translate:-50% calc(-100% + var(--pull) * .92 + 14px);scale:1.06 .94}}@media (prefers-reduced-motion:reduce){.usa-pr[data-busy] .usa-pr-head{animation:none}.usa-pr-toes ellipse{transition:none}}";

const PAW = `<svg viewBox="0 0 120 150" aria-hidden="true">
<defs><radialGradient id="usa-pr-fur" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#ffe4ec"/><stop offset=".55" stop-color="#ffb3c8"/><stop offset="1" stop-color="#f2849f"/></radialGradient>
<radialGradient id="usa-pr-bean" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#ffd0dd"/><stop offset="1" stop-color="#e85d84"/></radialGradient></defs>
<path class="usa-pr-arm" d="M34 0h52v86H34z"/>
<g class="usa-pr-hand"><ellipse cx="60" cy="104" rx="40" ry="36" fill="url(#usa-pr-fur)"/>
<ellipse class="usa-pr-pad" cx="60" cy="114" rx="16" ry="13" fill="url(#usa-pr-bean)"/>
<g class="usa-pr-toes"><ellipse cx="36" cy="94" rx="8" ry="9" fill="url(#usa-pr-bean)"/><ellipse cx="51" cy="86" rx="8" ry="9.5" fill="url(#usa-pr-bean)"/><ellipse cx="69" cy="86" rx="8" ry="9.5" fill="url(#usa-pr-bean)"/><ellipse cx="84" cy="94" rx="8" ry="9" fill="url(#usa-pr-bean)"/></g>
<ellipse cx="46" cy="80" rx="14" ry="6" fill="#fff" opacity=".45"/></g></svg>`;
let seq = 0;
function definePawRefresh(tag = 'usa-paw-refresh') {
    const ctor = base.defineElement(tag, (Base) => class PawRefresh extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['threshold', 'duration', 'label', 'haptics'];
        }
        refresh() {
            this._api?.refresh();
        }
        done() {
            this._api?.done();
        }
        mount() {
            const root = moments.make('div', 'usa-pr');
            const own = Array.from(this.childNodes);
            const head = moments.make('div', 'usa-pr-head');
            head.setAttribute('aria-hidden', 'true');
            const id = ++seq;
            head.innerHTML = PAW.replace(/usa-pr-(fur|bean)/g, `usa-pr-$1-${id}`);
            const btn = moments.make('button', 'usa-pr-btn', this.str('label', 'Refresh'));
            btn.type = 'button';
            const live = moments.make('span', 'usa-pr-live');
            live.setAttribute('aria-live', 'polite');
            const list = moments.make('div', 'usa-pr-list');
            list.append(...own);
            root.append(btn, head, list, live);
            this.append(root);
            const threshold = Math.max(40, this.num('threshold', 80));
            const max = threshold * 1.8;
            let pull = 0;
            let state = 'idle';
            let start = null;
            let stop = null;
            let timer;
            const set = (v) => {
                pull = Math.max(0, v);
                root.style.setProperty('--pull', `${pull.toFixed(1)}px`);
                root.style.setProperty('--k', Math.min(1.2, pull / threshold).toFixed(3));
                root.toggleAttribute('data-ready', pull >= threshold && state === 'pull');
            };
            const animateTo = (to, ms, then) => {
                stop?.();
                stop = null;
                if (this.reduced) {
                    set(to);
                    return then?.();
                }
                const from = pull;
                let t0 = -1;
                stop = base.onFrame((t) => {
                    if (t0 < 0)
                        t0 = t;
                    const k = Math.min(1, (t - t0) / ms);
                    set(from + (to - from) * (1 - Math.pow(1 - k, 3)));
                    if (k >= 1) {
                        stop?.();
                        stop = null;
                        then?.();
                    }
                }, root);
            };
            const end = () => {
                if (state !== 'busy')
                    return;
                clearTimeout(timer);
                state = 'back';
                root.removeAttribute('data-busy');
                live.textContent = '';
                animateTo(0, 380, () => {
                    state = 'idle';
                    this.emit('done', {});
                });
            };
            const begin = () => {
                if (state === 'busy')
                    return;
                state = 'busy';
                root.toggleAttribute('data-busy', true);
                root.removeAttribute('data-ready');
                live.textContent = 'Refreshing';
                microKit16.tick(this, [8, 50, 8]);
                animateTo(threshold, 260);
                const go = this.emit('refresh', {});
                const d = this.num('duration', 1.6);
                if (go && d > 0)
                    timer = setTimeout(end, d * 1000);
            };
            this._api = { refresh: begin, done: end };
            this.listen(list, 'pointerdown', (e) => {
                if (state !== 'idle' || list.scrollTop > 0 || (e.pointerType === 'mouse' && e.button !== 0))
                    return;
                start = { y: e.clientY, id: e.pointerId };
            });
            this.listen(list, 'pointermove', (e) => {
                if (!start || e.pointerId !== start.id)
                    return;
                const dy = e.clientY - start.y;
                if (state === 'idle' && dy > 6) {
                    state = 'pull';
                    list.setPointerCapture?.(e.pointerId);
                }
                if (state !== 'pull')
                    return;
                // rubber band: the further you pull, the less it follows
                set(max * (1 - Math.exp(-Math.max(0, dy) / max)));
                e.preventDefault();
            });
            const release = () => {
                if (!start)
                    return;
                start = null;
                if (state !== 'pull')
                    return;
                if (pull >= threshold)
                    begin();
                else {
                    state = 'back';
                    animateTo(0, 300, () => (state = 'idle'));
                }
            };
            this.listen(list, 'pointerup', release);
            this.listen(list, 'pointercancel', release);
            this.listen(btn, 'click', () => begin());
            set(0);
            this.onCleanup(() => {
                stop?.();
                clearTimeout(timer);
                this._api = null;
                this.append(...Array.from(list.childNodes));
                root.remove();
            });
        }
    }, { id: 'paw-refresh-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePawRefresh = definePawRefresh;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/paw-refresh.cjs.map