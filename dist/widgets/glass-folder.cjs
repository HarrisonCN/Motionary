'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var scenes18 = require('../chunks/scenes-18-D075h4ME.cjs');

const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>';
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="11" width="11" height="8" rx="2"/><path d="M9 11V8.6a3 3 0 0 1 6 0V11"/></svg>';
function defineGlassFolder(tag = 'usa-glass-folder') {
    const ctor = base.defineElement(tag, (Base) => class GlassFolder extends Base {
        constructor() {
            super(...arguments);
            this._set = null;
        }
        static get observedAttributes() {
            return ['label', 'count', 'tone', 'papers', 'open', 'locked'];
        }
        get open() {
            return this.flag('open');
        }
        set open(v) {
            this.toggleAttribute('open', !!v);
        }
        changed(name) {
            if (this._set && name === 'open')
                return this._set(this.open, false);
            super.changed(name);
        }
        mount() {
            const tone = scenes18.folderTone(this.str('tone', 'light'));
            const locked = this.flag('locked');
            const label = this.str('label', 'Field notes');
            const count = Math.max(0, Math.round(this.num('count', 4)));
            const n = Math.max(1, Math.min(5, Math.round(this.num('papers', 3))));
            const root = moments.make('div', 'usa-scene usa-gf');
            root.dataset.tone = tone;
            if (locked)
                root.toggleAttribute('data-locked', true);
            const pocket = moments.make('button', 'usa-gf-pocket');
            pocket.type = 'button';
            const back = moments.make('span', 'usa-gf-back');
            back.setAttribute('aria-hidden', 'true');
            const papers = moments.make('span', 'usa-gf-papers');
            papers.setAttribute('aria-hidden', 'true');
            const photos = scenes18.FOLDER_PHOTOS[tone];
            const sheets = [];
            for (let i = 0; i < n; i++) {
                const p = moments.make('i', 'usa-gf-paper');
                p.style.background = photos[i % photos.length];
                p.style.zIndex = String(i + 1);
                papers.append(p);
                sheets.push(p);
            }
            const front = moments.make('span', 'usa-gf-front');
            const name = moments.make('b', 'usa-gf-name', label);
            const sub = moments.make('small', 'usa-gf-sub', locked ? 'Locked' : `${count} ${count === 1 ? 'item' : 'items'}`);
            front.append(name, sub);
            pocket.append(back, papers, front);
            const act = moments.make('button', 'usa-gf-act');
            act.type = 'button';
            act.innerHTML = locked ? LOCK : PLUS;
            act.setAttribute('aria-label', locked ? `Unlock ${label}` : `Add to ${label}`);
            root.append(pocket, act);
            this.append(root);
            let open = false;
            let hover = false;
            const place = () => {
                const k = locked ? (hover ? 0.12 : 0) : open ? 1 : hover ? 0.42 : 0;
                scenes18.folderFan(n, k).forEach((c, i) => sheets[i].style.setProperty('--t', `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg)`));
                root.toggleAttribute('data-open', open && !locked);
            };
            const set = (v, user) => {
                if (locked) {
                    if (user) {
                        root.removeAttribute('data-shake');
                        void root.offsetWidth;
                        if (!this.reduced)
                            root.toggleAttribute('data-shake', true);
                        this.emit('locked', {});
                    }
                    return;
                }
                if (v === open)
                    return;
                open = v;
                pocket.setAttribute('aria-expanded', String(open));
                place();
                if (user) {
                    this.open = open;
                    this.emit('toggle', { open });
                }
            };
            pocket.setAttribute('aria-label', `${label}, ${locked ? 'locked' : `${count} ${count === 1 ? 'item' : 'items'}`}`);
            if (!locked)
                pocket.setAttribute('aria-expanded', 'false');
            this._set = set;
            const near = (v) => {
                hover = v;
                place();
            };
            this.listen(pocket, 'pointerenter', () => near(true));
            this.listen(pocket, 'pointerleave', () => near(false));
            this.listen(pocket, 'focus', () => near(true));
            this.listen(pocket, 'blur', () => near(false));
            this.listen(pocket, 'click', () => set(!open, true));
            this.listen(root, 'animationend', () => root.removeAttribute('data-shake'));
            this.listen(act, 'click', () => this.emit('action', { action: locked ? 'unlock' : 'add' }));
            place();
            if (this.open)
                set(true, false);
            this.onCleanup(() => {
                this._set = null;
                root.remove();
            });
        }
    }, { id: 'scenes-18', text: scenes18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassFolder = defineGlassFolder;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/glass-folder.cjs.map