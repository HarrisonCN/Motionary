'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');

function defineGlassBadge(tag = 'usa-glass-badge') {
    const ctor = base.defineElement(tag, (Base) => class GlassBadge extends Base {
        static get observedAttributes() {
            return ['text', 'dot-color', 'speed', 'tint', 'color', 'width'];
        }
        mount() {
            this.onCleanup(glass33.tuck(this));
            const text = this.str('text', glass33.keepText(this)) || 'New';
            const root = moments.make('span', 'usa-lg usa-lg-badge');
            root.setAttribute('role', 'img');
            root.setAttribute('aria-label', text);
            root.style.width = `${glass33.numIn(this.getAttribute('width'), 32, 400, 64)}px`;
            root.style.setProperty('--lg-tint', String(glass33.numIn(this.getAttribute('tint'), 0, 1, 0.82)));
            const color = this.getAttribute('color');
            if (color)
                root.style.color = color;
            const track = moments.make('span', 'usa-lg-badge-track');
            track.setAttribute('aria-hidden', 'true');
            const unit = () => {
                const u = moments.make('span', 'usa-lg-badge-unit');
                const dot = moments.make('i', 'usa-lg-badge-dot');
                dot.style.background = this.str('dot-color', 'currentColor');
                u.append(moments.make('span', '', text), dot);
                return u;
            };
            // enough repeats to cover the badge twice; the loop moves by one unit
            for (let i = 0; i < 6; i++)
                track.append(unit());
            const skin = moments.make('span', 'usa-lg-glass usa-lg-badge-skin');
            root.append(track, skin);
            this.append(root);
            const glass = glass33.glassify(skin, { strength: 10, bezel: 9, dispersion: 0.18 });
            if (this.reduced) {
                root.dataset.still = '';
                track.replaceChildren(moments.make('span', 'usa-lg-badge-still', text));
                this.onCleanup(() => {
                    glass.dispose();
                    root.remove();
                });
                return;
            }
            let anim = null;
            base.raf(() => {
                const first = track.firstElementChild;
                const w = first ? first.offsetWidth : 40;
                const speed = glass33.numIn(this.getAttribute('speed'), 0.05, 4, 0.4);
                anim = track.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-w}px)` }], { duration: 1000 / speed, iterations: Infinity, easing: 'linear' });
            });
            const parent = this.parentElement;
            const rate = (r) => {
                const a = anim;
                if (a?.updatePlaybackRate)
                    a.updatePlaybackRate(r);
                else if (anim)
                    anim.playbackRate = r;
            };
            if (parent) {
                this.listen(parent, 'pointerenter', () => rate(2.6));
                this.listen(parent, 'pointerleave', () => rate(1));
            }
            this.onCleanup(() => {
                anim?.cancel();
                glass.dispose();
                root.remove();
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassBadge = defineGlassBadge;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-badge.cjs.map