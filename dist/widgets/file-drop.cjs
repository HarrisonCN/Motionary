'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');

var css = "usa-file-drop{--usa-fd-c:#2456E8;display:flex;flex-direction:column;gap:10px;width:var(--usa-fd-w,300px);max-width:100%;font:500 13px/1.35 system-ui,sans-serif}.usa-fd-zone{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:124px;padding:18px 16px;border-radius:16px;background:color-mix(in srgb,var(--usa-fd-c) 4%,transparent);color:color-mix(in srgb,currentColor 70%,transparent);cursor:pointer;text-align:center;outline-offset:3px;transition:background .3s,transform .45s cubic-bezier(.3,1.25,.5,1),box-shadow .3s,color .3s}.usa-fd-zone:hover{background:color-mix(in srgb,var(--usa-fd-c) 7%,transparent)}.usa-fd-ants{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.usa-fd-ants rect{fill:none;stroke:color-mix(in srgb,currentColor 28%,transparent);stroke-width:1.5;stroke-dasharray:6 6;transition:stroke .3s}usa-file-drop[data-over] .usa-fd-zone{background:color-mix(in srgb,var(--usa-fd-c) 10%,transparent);color:var(--usa-fd-c);transform:scale(1.015);box-shadow:0 10px 28px -14px color-mix(in srgb,var(--usa-fd-c) 55%,transparent)}usa-file-drop[data-over] .usa-fd-ants rect{stroke:var(--usa-fd-c);animation:usa-fd-march 1s linear infinite}.usa-fd-icon{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:color-mix(in srgb,var(--usa-fd-c) 10%,transparent);color:var(--usa-fd-c);transition:transform .45s cubic-bezier(.3,1.4,.5,1),background .3s}.usa-fd-icon svg{width:24px;height:24px;overflow:visible;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.usa-fd-arrow{transition:transform .35s cubic-bezier(.3,1.4,.5,1)}.usa-fd-zone:hover .usa-fd-arrow{transform:translateY(-1.5px)}usa-file-drop[data-over] .usa-fd-icon{transform:translateY(-4px);background:color-mix(in srgb,var(--usa-fd-c) 16%,transparent)}usa-file-drop[data-over] .usa-fd-arrow{animation:usa-fd-bob .9s cubic-bezier(.45,0,.55,1) infinite}.usa-fd-label{font-weight:550;letter-spacing:-.003em}.usa-fd-zone:focus-visible{outline:2px solid var(--usa-fd-c)}.usa-fd-list{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none}.usa-fd-item{--usa-fd-p:0;position:relative;display:grid;grid-template-columns:1fr auto 18px;align-items:center;gap:5px 8px;padding:9px 10px 9px 12px;border-radius:11px;background:color-mix(in srgb,currentColor 5%,transparent);box-shadow:inset 0 0 0 .5px color-mix(in srgb,currentColor 9%,transparent)}.usa-fd-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.usa-fd-size{opacity:.55;font-size:12px;font-variant-numeric:tabular-nums}.usa-fd-bar{grid-column:1/3;height:3px;border-radius:3px;background:color-mix(in srgb,currentColor 12%,transparent);overflow:hidden;transition:opacity .3s .15s}.usa-fd-fill{display:block;height:100%;border-radius:inherit;background:var(--usa-fd-c);transform-origin:0 50%;transform:scaleX(var(--usa-fd-p));transition:transform .3s cubic-bezier(.2,.8,.3,1),background .3s}.usa-fd-item[data-done] .usa-fd-fill{background:#2FA36B}.usa-fd-item[data-done] .usa-fd-bar{opacity:.0}.usa-fd-check{grid-row:1/3;grid-column:3;width:18px;height:18px;fill:none;stroke-linecap:round;stroke-linejoin:round}.usa-fd-check circle{transform-box:fill-box;fill:color-mix(in srgb,#2FA36B 14%,transparent);stroke:none;transform-origin:50% 50%;transform:scale(.4);opacity:0;transition:transform .45s cubic-bezier(.3,1.5,.5,1) .1s,opacity .2s .1s}.usa-fd-check path{stroke:#2FA36B;stroke-width:1.9;stroke-dasharray:12;stroke-dashoffset:12;transition:stroke-dashoffset .38s cubic-bezier(.5,0,.3,1) .22s}.usa-fd-item[data-done] .usa-fd-check circle{transform:none;opacity:1}.usa-fd-item[data-done] .usa-fd-check path{stroke-dashoffset:0}@keyframes usa-fd-march{to{stroke-dashoffset:-12}}@keyframes usa-fd-bob{50%{transform:translateY(-3px)}}@media (prefers-reduced-motion:reduce){usa-file-drop *{animation:none!important;transition:none!important}usa-file-drop[data-over] .usa-fd-zone,usa-file-drop[data-over] .usa-fd-icon{transform:none}}";

const size = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`);
/** Positions of a damped spring from 0 to 1 at `n` even steps (a small overshoot, then it settles). */
function dropSpring(n = 14, zeta = 0.62) {
    const w = 9.5;
    const wd = w * Math.sqrt(1 - zeta * zeta);
    const out = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
    }
    return out;
}
const TRAY = '<svg viewBox="0 0 32 32" aria-hidden="true"><path class="usa-fd-tray" d="M5 19v5.5A2.5 2.5 0 0 0 7.5 27h17a2.5 2.5 0 0 0 2.5-2.5V19"/><g class="usa-fd-arrow"><path d="M16 20V5.5"/><path d="M10.5 11 16 5.5 21.5 11"/></g></svg>';
function defineFileDrop(tag = 'usa-file-drop') {
    return base.defineElement(tag, (Base) => {
        class UsaFileDrop extends Base {
            constructor() {
                super(...arguments);
                this._files = [];
                this._depth = 0;
            }
            static get observedAttributes() {
                return ['label', 'accept', 'multiple', 'simulate'];
            }
            get files() {
                return this._files.slice();
            }
            mount() {
                this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
                const label = this.str('label', 'Drop files here or browse');
                this.insertAdjacentHTML('afterbegin', `<div class="usa-fd-zone" data-usa-part role="button" tabindex="0"><svg class="usa-fd-ants" aria-hidden="true"><rect x="1" y="1" width="calc(100% - 2px)" height="calc(100% - 2px)" rx="14"/></svg><span class="usa-fd-icon" aria-hidden="true">${TRAY}</span><span class="usa-fd-label"></span><input type="file" hidden></div><ul class="usa-fd-list" data-usa-part aria-live="polite"></ul>`);
                const zone = this.querySelector('.usa-fd-zone');
                zone.querySelector('.usa-fd-label').textContent = label;
                zone.setAttribute('aria-label', label);
                const input = zone.querySelector('input');
                if (this.str('accept', ''))
                    input.accept = this.str('accept', '');
                input.multiple = this.flag('multiple');
                this.listen(zone, 'click', (e) => e.target !== input && input.click());
                this.listen(zone, 'keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        input.click();
                    }
                });
                this.listen(input, 'change', () => input.files && this.addFiles(input.files));
                this.listen(zone, 'dragenter', (e) => {
                    e.preventDefault();
                    this._depth++;
                    this.toggleAttribute('data-over', true);
                });
                this.listen(zone, 'dragover', (e) => e.preventDefault());
                this.listen(zone, 'dragleave', () => {
                    this._depth = Math.max(0, this._depth - 1);
                    if (!this._depth)
                        this.removeAttribute('data-over');
                });
                this.listen(zone, 'drop', (e) => {
                    e.preventDefault();
                    this._depth = 0;
                    this.removeAttribute('data-over');
                    if (e.dataTransfer?.files?.length)
                        this.addFiles(e.dataTransfer.files);
                });
            }
            addFiles(list) {
                const ul = this.querySelector('.usa-fd-list');
                const files = Array.from(list).slice(0, this.flag('multiple') ? undefined : 1);
                if (!this.flag('multiple'))
                    this.clear();
                const start = this._files.length;
                files.forEach((f, i) => {
                    this._files.push(f);
                    const li = document.createElement('li');
                    li.className = 'usa-fd-item';
                    li.innerHTML = '<span class="usa-fd-name"></span><span class="usa-fd-size"></span><span class="usa-fd-bar"><span class="usa-fd-fill"></span></span><svg class="usa-fd-check" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.2"/><path d="M4.8 8.3l2.2 2.2 4.3-4.6"/></svg>';
                    li.querySelector('.usa-fd-name').textContent = f.name;
                    li.querySelector('.usa-fd-size').textContent = size(f.size);
                    li.setAttribute('aria-label', `${f.name}, ${size(f.size)}`);
                    ul.appendChild(li);
                    // set down in the list on a spring, one after another
                    if (!this.reduced)
                        this.motion(li, dropSpring().map((k, j, a) => ({ transform: `translateY(${(-18 * (1 - k)).toFixed(2)}px) scale(${(0.96 + 0.04 * k).toFixed(4)})`, opacity: Math.min(1, (j / (a.length - 1)) * 2.5) })), { duration: 440, delay: i * 70, easing: 'linear', fill: 'backwards' });
                });
                this.emit('files', { files });
                if (this.flag('simulate'))
                    files.forEach((_, i) => this.simulate(start + i));
            }
            simulate(i) {
                let p = 0;
                const tick = () => {
                    if (!this.isConnected)
                        return;
                    p = Math.min(1, p + 0.12 + Math.random() * 0.15);
                    this.setProgress(i, p);
                    if (p < 1)
                        setTimeout(tick, 160);
                };
                setTimeout(tick, 200);
            }
            setProgress(index, value) {
                const li = this.querySelectorAll('.usa-fd-item')[index];
                if (!li)
                    return;
                const v = Math.max(0, Math.min(1, value));
                li.style.setProperty('--usa-fd-p', String(v));
                li.toggleAttribute('data-done', v >= 1);
                li.setAttribute('aria-label', `${this._files[index]?.name || ''}, ${Math.round(v * 100)}%`);
            }
            clear() {
                this._files = [];
                this.querySelector('.usa-fd-list')?.replaceChildren();
            }
        }
        return UsaFileDrop;
    }, { id: 'file-drop', text: css });
}

exports.defineFileDrop = defineFileDrop;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/file-drop.cjs.map