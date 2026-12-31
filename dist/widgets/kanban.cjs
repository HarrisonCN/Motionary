'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var shared = require('../chunks/shared-Cy83NvQG.cjs');

var css = "usa-kanban{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(150px,1fr);gap:12px;max-width:100%;overflow-x:auto;padding:4px;scroll-snap-type:x proximity;scrollbar-width:thin;scroll-padding:4px;font:500 13px/1.4 Inter,'SF Pro Text',system-ui,sans-serif;-webkit-font-smoothing:antialiased}.usa-kb-col{scroll-snap-align:start;display:flex;flex-direction:column;gap:8px;min-height:88px;padding:10px;border-radius:16px;background:color-mix(in srgb,currentColor 5%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,currentColor 6%,transparent);margin:0;list-style:none;transition:background-color .22s ease,box-shadow .22s ease}.usa-kb-col.usa-kb-over{background:color-mix(in srgb,#2456E8 7%,color-mix(in srgb,currentColor 4%,transparent));box-shadow:inset 0 0 0 1px color-mix(in srgb,#2456E8 22%,transparent)}.usa-kb-col>h1,.usa-kb-col>h2,.usa-kb-col>h3,.usa-kb-col>h4{margin:2px 4px 2px;font-size:11.5px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:color-mix(in srgb,currentColor 58%,transparent)}.usa-kb-card{padding:11px 12px;border-radius:11px;background:var(--usa-kb-card,#fff);color:#14161b;box-shadow:0 0 0 1px rgba(15,23,42,.05),0 1px 2px rgba(15,23,42,.06),0 2px 6px -2px rgba(15,23,42,.08);cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;outline-offset:2px;transform-origin:50% 40%;transition:box-shadow .2s ease,transform .14s cubic-bezier(.3,.7,.4,1)}@media (hover:hover){.usa-kb-card:hover{box-shadow:0 0 0 1px rgba(15,23,42,.07),0 2px 4px rgba(15,23,42,.07),0 6px 14px -6px rgba(15,23,42,.16)}}.usa-kb-card.usa-kb-press{transform:scale(.985)}.usa-kb-card:focus-visible{outline:2px solid #2456E8}.usa-kb-lifted{cursor:grabbing;transition:none;box-shadow:0 0 0 1px rgba(15,23,42,.05),0 12px 24px -6px rgba(15,23,42,.22),0 30px 48px -18px rgba(15,23,42,.3)}.usa-kb-held{outline:2px solid #2456E8;box-shadow:0 0 0 1px rgba(15,23,42,.05),0 10px 22px -8px rgba(36,86,232,.35),0 20px 36px -18px rgba(15,23,42,.28)}.usa-kb-ph{border-radius:11px;background:color-mix(in srgb,#2456E8 6%,transparent);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,#2456E8 30%,transparent),inset 0 2px 6px -2px color-mix(in srgb,#2456E8 22%,transparent)}.usa-kb-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}@media (prefers-reduced-motion:reduce){.usa-kb-col,.usa-kb-card{transition:none}.usa-kb-card.usa-kb-press{transform:none}}";

/**
 * `<usa-kanban>` (6.8) — a kanban board with drag-sort. Children are the
 * columns (any element; a `[data-title]` attribute or its first heading is
 * the title); the column's `[data-card]` children (or `<li>`s) are cards.
 * Drag a card (pointer or touch): it lifts and tilts toward the drag
 * direction, a placeholder opens where it will land, and the other cards
 * glide out of the way (FLIP). Keyboard: Space / Enter picks a card up,
 * arrows move it (← → between columns, ↑ ↓ within), Space drops, Esc cancels;
 * moves are announced politely. Event `usa:move` (`{ card, from, to, index }`).
 * Reduced motion: no tilt or glide.
 *
 * 18.11 redo (ninth batch, "The bar" in docs/design-spec.md): a card sinks a
 * touch under the finger, then lifts on a spring and follows the finger
 * exactly; its tilt is a damped spring on the drag speed, so it leans into a
 * fast move and swings back when you stop. The column under the card lights
 * up, the slot is a soft recessed well, and the other cards glide out of the
 * way on a spring that can be caught mid-way. On release the card flies into
 * its slot, its lean and its shadow settling as it lands. Cobalt by default.
 * Usage (tag, attributes, events, `--usa-kb-card`) is unchanged.
 */
/** A sampled damped spring, 0 → 1, ending exactly at 1. */
function kbSpring(n = 20, zeta = 0.82, w = 12) {
    const wd = w * Math.sqrt(1 - zeta * zeta);
    const out = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
    }
    return out;
}
const KB_GLIDE = /*#__PURE__*/ kbSpring(20, 0.86, 12);
const KB_LAND = /*#__PURE__*/ kbSpring(24, 0.7, 13);
const KB_SHADOW = '0 0 0 1px rgba(15,23,42,.05),0 1px 2px rgba(15,23,42,.06),0 2px 6px -2px rgba(15,23,42,.08)';
const KB_LIFT = '0 0 0 1px rgba(15,23,42,.05),0 12px 24px -6px rgba(15,23,42,.22),0 30px 48px -18px rgba(15,23,42,.3)';
function defineKanban(tag = 'usa-kanban') {
    return base.defineElement(tag, (Base) => {
        class UsaKanban extends Base {
            constructor() {
                super(...arguments);
                this._cols = [];
                this._live = null;
                this._held = null;
                this._drag = null;
            }
            static get observedAttributes() {
                return ['label'];
            }
            get columns() {
                return this._cols;
            }
            cardsOf(col) {
                return Array.from(col.children).filter((c) => c instanceof HTMLElement && (c.hasAttribute('data-card') || c.localName === 'li'));
            }
            mount() {
                this._cols = shared.ownChildren(this);
                this.setAttribute('role', 'group');
                if (!this.hasAttribute('aria-label'))
                    this.setAttribute('aria-label', this.str('label', 'Board'));
                if (!this.querySelector(':scope > .usa-kb-live')) {
                    const l = document.createElement('span');
                    l.className = 'usa-kb-live';
                    l.setAttribute('data-usa-part', '');
                    l.setAttribute('aria-live', 'polite');
                    this.appendChild(l);
                }
                this._live = this.querySelector('.usa-kb-live');
                this._cols.forEach((col) => {
                    col.classList.add('usa-kb-col');
                    col.setAttribute('role', 'list');
                    const title = col.dataset.title || col.querySelector('h1,h2,h3,h4,h5,h6')?.textContent?.trim() || '';
                    if (title)
                        col.setAttribute('aria-label', title);
                    this.cardsOf(col).forEach((c) => this.prepCard(c));
                });
                this.listen(this, 'pointerdown', (e) => this.drag(e));
                this.listen(this, 'keydown', (e) => this.key(e));
            }
            prepCard(c) {
                c.classList.add('usa-kb-card');
                c.setAttribute('role', 'listitem');
                if (!c.hasAttribute('tabindex'))
                    c.tabIndex = 0;
                c.setAttribute('aria-roledescription', 'draggable card');
            }
            say(msg) {
                if (this._live)
                    this._live.textContent = msg;
            }
            colName(col) {
                return col.getAttribute('aria-label') || `column ${this._cols.indexOf(col) + 1}`;
            }
            /** FLIP on a spring: run `change`, then glide every card from where it is seen now. */
            flip(change) {
                const cards = this._cols.flatMap((c) => this.cardsOf(c)).filter((c) => c !== this._drag);
                const before = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));
                for (const c of cards)
                    c.getAnimations?.().forEach((a) => a.cancel());
                change();
                if (this.reduced)
                    return;
                for (const c of cards) {
                    const a = before.get(c);
                    const b = c.getBoundingClientRect();
                    const dx = a.left - b.left;
                    const dy = a.top - b.top;
                    if (dx || dy)
                        this.motion(c, KB_GLIDE.map((p) => ({ transform: `translate(${(dx * (1 - p)).toFixed(2)}px,${(dy * (1 - p)).toFixed(2)}px)` })), { duration: 420, easing: 'linear' });
                }
            }
            move(card, to, index) {
                const from = card.parentElement;
                const list = this.cardsOf(to).filter((c) => c !== card);
                const i = Math.max(0, Math.min(list.length, index));
                this.flip(() => {
                    const ref = list[i] || null;
                    if (ref)
                        to.insertBefore(card, ref);
                    else
                        to.appendChild(card);
                });
                this.emit('move', { card, from, to, index: i });
            }
            over(col) {
                for (const c of this._cols)
                    c.classList.toggle('usa-kb-over', c === col);
            }
            drag(e) {
                const card = e.target.closest?.('.usa-kb-card');
                if (!card || !this.contains(card) || e.button > 0)
                    return;
                const r = card.getBoundingClientRect();
                const ox = e.clientX - r.left;
                // a wide card leans less, so its far edge never swings far
                const maxTilt = Math.max(2.5, Math.min(8, 1300 / Math.max(r.width, 1)));
                const oy = e.clientY - r.top;
                let started = false;
                let px = e.clientX;
                let py = e.clientY;
                // springs: tilt follows the drag speed, scale lifts to 1.045
                let tilt = 0;
                let tv = 0;
                let vx = 0;
                let lastX = px;
                let scale = 1;
                let sv = 0;
                let last = 0;
                let raf = 0;
                const ph = document.createElement('div');
                ph.className = 'usa-kb-ph';
                ph.setAttribute('data-usa-part', '');
                card.classList.add('usa-kb-press');
                const frame = (now) => {
                    const dt = Math.min(0.034, last ? (now - last) / 1000 : 1 / 60);
                    last = now;
                    vx += ((px - lastX) / Math.max(dt, 1e-3) - vx) * 0.3;
                    lastX = px;
                    const target = this.reduced ? 0 : Math.max(-maxTilt, Math.min(maxTilt, vx / 140));
                    tv += (260 * (target - tilt) - 20 * tv) * dt;
                    tilt += tv * dt;
                    sv += (420 * ((this.reduced ? 1 : 1.045) - scale) - 30 * sv) * dt;
                    scale += sv * dt;
                    card.style.left = px - ox + 'px';
                    card.style.top = py - oy + 'px';
                    card.style.transform = `rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
                    raf = base.raf(frame, card);
                };
                const onMove = (ev) => {
                    if (!started) {
                        if (Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 6)
                            return;
                        started = true;
                        this._drag = card;
                        card.classList.remove('usa-kb-press');
                        card.getAnimations?.().forEach((a) => a.cancel());
                        ph.style.height = r.height + 'px';
                        card.parentElement.insertBefore(ph, card);
                        card.classList.add('usa-kb-lifted');
                        card.style.width = r.width + 'px';
                        card.style.left = r.left + 'px';
                        card.style.top = r.top + 'px';
                        card.style.position = 'fixed';
                        card.style.zIndex = '1000';
                        card.style.pointerEvents = 'none';
                        scale = 0.985;
                        raf = base.raf(frame, card);
                    }
                    ev.preventDefault();
                    px = ev.clientX;
                    py = ev.clientY;
                    const col = this._cols.find((c) => {
                        const b = c.getBoundingClientRect();
                        return ev.clientX >= b.left && ev.clientX <= b.right;
                    });
                    this.over(col || null);
                    if (!col)
                        return;
                    const cards = this.cardsOf(col).filter((c) => c !== card);
                    const at = cards.find((c) => {
                        const b = c.getBoundingClientRect();
                        return ev.clientY < b.top + b.height / 2;
                    });
                    if (ph.parentElement !== col || ph.nextElementSibling !== (at || null))
                        this.flip(() => (at ? col.insertBefore(ph, at) : col.appendChild(ph)));
                };
                const onUp = () => {
                    window.removeEventListener('pointermove', onMove);
                    window.removeEventListener('pointerup', onUp);
                    window.removeEventListener('pointercancel', onUp);
                    card.classList.remove('usa-kb-press');
                    if (!started)
                        return;
                    base.caf(raf);
                    this.over(null);
                    const to = ph.parentElement;
                    const from = card.parentElement;
                    const gx = parseFloat(card.style.left) || 0;
                    const gy = parseFloat(card.style.top) || 0;
                    const t0 = tilt;
                    const s0 = scale;
                    to.insertBefore(card, ph);
                    ph.remove();
                    card.classList.remove('usa-kb-lifted');
                    card.style.cssText = '';
                    this._drag = null;
                    const b = card.getBoundingClientRect();
                    if (!this.reduced) {
                        const dx = gx - b.left;
                        const dy = gy - b.top;
                        const k = KB_LAND.map((p) => ({ transform: `translate(${(dx * (1 - p)).toFixed(2)}px,${(dy * (1 - p)).toFixed(2)}px) rotate(${(t0 * (1 - p)).toFixed(2)}deg) scale(${(s0 + (1 - s0) * p).toFixed(4)})` }));
                        k[0].boxShadow = KB_LIFT;
                        k[k.length - 1].boxShadow = KB_SHADOW;
                        this.motion(card, k, { duration: 520, easing: 'linear' });
                    }
                    const list = this.cardsOf(to);
                    this.emit('move', { card, from, to, index: list.indexOf(card) });
                    this.say(`Moved to ${this.colName(to)}, position ${list.indexOf(card) + 1}`);
                };
                window.addEventListener('pointermove', onMove, { passive: false });
                window.addEventListener('pointerup', onUp);
                window.addEventListener('pointercancel', onUp);
            }
            key(e) {
                const card = e.target.closest?.('.usa-kb-card');
                if (!card)
                    return;
                if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    if (this._held === card) {
                        card.removeAttribute('aria-grabbed');
                        card.classList.remove('usa-kb-held');
                        this._held = null;
                        this.say(`Dropped in ${this.colName(card.parentElement)}`);
                    }
                    else {
                        this._held = card;
                        card.setAttribute('aria-grabbed', 'true');
                        card.classList.add('usa-kb-held');
                        this.say('Picked up. Use arrow keys to move, Space to drop.');
                    }
                    return;
                }
                if (e.key === 'Escape' && this._held) {
                    this._held.classList.remove('usa-kb-held');
                    this._held.removeAttribute('aria-grabbed');
                    this._held = null;
                    return;
                }
                if (this._held !== card)
                    return;
                const col = card.parentElement;
                const ci = this._cols.indexOf(col);
                const idx = this.cardsOf(col).indexOf(card);
                let to = col;
                let i = idx;
                if (e.key === 'ArrowLeft' && ci > 0)
                    (to = this._cols[ci - 1]), (i = Math.min(idx, this.cardsOf(to).length));
                else if (e.key === 'ArrowRight' && ci < this._cols.length - 1)
                    (to = this._cols[ci + 1]), (i = Math.min(idx, this.cardsOf(to).length));
                else if (e.key === 'ArrowUp')
                    i = Math.max(0, idx - 1);
                else if (e.key === 'ArrowDown')
                    i = idx + 1;
                else
                    return;
                e.preventDefault();
                this.move(card, to, i);
                card.focus({ preventScroll: true });
                this.say(`${this.colName(to)}, position ${this.cardsOf(to).indexOf(card) + 1}`);
            }
        }
        return UsaKanban;
    }, { id: 'kanban', text: css });
}

exports.defineKanban = defineKanban;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/kanban.cjs.map