'use strict';

var base = require('./base-Gf7P220y.cjs');

var css = "usa-leaderboard{display:block;width:var(--usa-lb-w,320px);max-width:100%;font:500 14px/1.2 system-ui,sans-serif}.usa-lb-list{margin:0;padding:0;list-style:none;display:grid;gap:4px}.usa-lb-row{display:grid;grid-template-columns:28px 32px 1fr auto auto;align-items:center;gap:9px;padding:7px 12px 7px 8px;border-radius:12px;background:var(--usa-lb-bg,color-mix(in srgb,currentColor 4%,transparent));position:relative}.usa-lb-row[data-me]{background:var(--usa-lb-bg,color-mix(in srgb,var(--usa-lb-accent,#2456E8) 7%,transparent));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--usa-lb-accent,#2456E8) 50%,transparent)}.usa-lb-rank{text-align:center;font-weight:700;font-size:16px;line-height:1;font-variant-numeric:tabular-nums}.usa-lb-row:nth-child(n+4) .usa-lb-rank{font-size:14px;color:color-mix(in srgb,currentColor 55%,transparent)}.usa-lb-av{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:linear-gradient(160deg,#6E95F8,#2456E8) center/cover;box-shadow:inset 0 0 0 .5px rgb(255 255 255/.3),0 1px 2px rgb(18 19 22/.14);color:#fff;font-weight:650;font-size:13px}.usa-lb-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:550}.usa-lb-delta{display:inline-block;padding:3px 6px;border-radius:99px;font:700 10.5px/1 system-ui,sans-serif;font-style:normal;font-variant-numeric:tabular-nums}.usa-lb-delta:empty{display:none}.usa-lb-row[data-move=up] .usa-lb-delta{color:#1E8A55;background:rgb(47 163 107/.13)}.usa-lb-row[data-move=down] .usa-lb-delta{color:#C93B40;background:rgb(229 72 77/.12)}.usa-lb-score{font-variant-numeric:tabular-nums;font-weight:700;letter-spacing:-.01em}.usa-lb-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}";

/** Sort rows by score desc, then name (7.5). */
const rankRows = (rows) => [...rows].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
const MEDAL = ['🥇', '🥈', '🥉'];
/** A damped spring from 0 to 1 at `n + 1` even steps, ending exactly at 1. */
function lbSpring(n = 22, zeta = 0.7, w = 8) {
    const wd = w * Math.sqrt(1 - zeta * zeta);
    const out = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
    }
    return out;
}
function defineLeaderboard(tag = 'usa-leaderboard') {
    return base.defineElement(tag, (Base) => {
        class UsaLeaderboard extends Base {
            constructor() {
                super(...arguments);
                this._rows = [];
            }
            static get observedAttributes() {
                return ['label', 'limit', 'me'];
            }
            get rows() {
                return rankRows(this._rows).map((r) => ({ ...r }));
            }
            set rows(v) {
                this._rows = (v || []).map((r) => ({ ...r, score: Number(r.score) || 0 }));
                if (this.isConnected)
                    this.render();
            }
            mount() {
                this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
                const seed = Array.from(this.querySelectorAll(':scope > li'));
                if (seed.length)
                    this._rows = seed.map((li) => ({ name: (li.textContent || '').trim(), score: Number(li.dataset.score) || 0, avatar: li.dataset.avatar }));
                seed.forEach((li) => li.remove());
                this.insertAdjacentHTML('beforeend', '<ol class="usa-lb-list" data-usa-part></ol><span class="usa-lb-live" data-usa-part aria-live="polite"></span>');
                this.querySelector('.usa-lb-list').setAttribute('aria-label', this.str('label', 'Leaderboard'));
                this.render();
            }
            setScore(name, score) {
                const r = this._rows.find((x) => x.name === name);
                if (r)
                    r.score = score;
                else
                    this._rows.push({ name, score });
                this.render();
            }
            render() {
                const list = this.querySelector('.usa-lb-list');
                if (!list)
                    return;
                const ranked = rankRows(this._rows).slice(0, this.num('limit', 10));
                const old = new Map();
                Array.from(list.children).forEach((li) => {
                    const h = li;
                    old.set(h.dataset.name, { li: h, top: h.getBoundingClientRect().top, rank: Number(h.dataset.rank), score: Number(h.dataset.score) });
                });
                const me = this.str('me', '');
                const moves = [];
                const later = [];
                ranked.forEach((r, i) => {
                    const prev = old.get(r.name);
                    old.delete(r.name);
                    const li = prev?.li || document.createElement('li');
                    if (!prev) {
                        li.className = 'usa-lb-row';
                        li.innerHTML = '<b class="usa-lb-rank" aria-hidden="true"></b><span class="usa-lb-av" aria-hidden="true"></span><span class="usa-lb-name"></span><i class="usa-lb-delta" aria-hidden="true"></i><span class="usa-lb-score"></span>';
                    }
                    li.dataset.name = r.name;
                    li.dataset.rank = String(i + 1);
                    li.dataset.score = String(r.score);
                    li.toggleAttribute('data-me', r.name === me);
                    li.querySelector('.usa-lb-rank').textContent = MEDAL[i] || String(i + 1);
                    const av = li.querySelector('.usa-lb-av');
                    av.textContent = r.avatar ? '' : Array.from(r.name)[0] || '?';
                    av.style.backgroundImage = r.avatar ? `url("${r.avatar}")` : '';
                    li.querySelector('.usa-lb-name').textContent = r.name;
                    li.setAttribute('aria-label', `${i + 1}. ${r.name}, ${r.score} points`);
                    const sc = li.querySelector('.usa-lb-score');
                    const delta = li.querySelector('.usa-lb-delta');
                    list.appendChild(li);
                    if (prev && prev.rank !== i + 1) {
                        const d = prev.rank - (i + 1);
                        delta.textContent = d > 0 ? `▲${d}` : `▼${-d}`;
                        li.dataset.move = d > 0 ? 'up' : 'down';
                        moves.push(`${r.name} ${d > 0 ? 'up' : 'down'} to ${i + 1}`);
                        this.emit('rank', { name: r.name, from: prev.rank, to: i + 1 });
                    }
                    else if (prev) {
                        delete li.dataset.move;
                        delta.textContent = '';
                    }
                    if (prev)
                        later.push([li, prev.top, delta]);
                    this.roll(sc, prev ? prev.score : r.score, r.score);
                });
                old.forEach(({ li }) => li.remove());
                // measure only once every row is in its new place (measuring while rows are still being moved gave wrong distances)
                for (const [li, top0, delta] of later) {
                    if (!this.reduced) {
                        const dy = top0 - li.getBoundingClientRect().top;
                        const climb = li.dataset.move === 'up';
                        // the climber lifts off and moves on a firm spring; the rows it passes slide aside more softly
                        if (dy) {
                            const k = climb ? lbSpring(24, 0.62, 9) : lbSpring(20, 0.85, 7);
                            this.motion(li, k.map((v, j, a) => {
                                const t = j / (a.length - 1);
                                const lift = climb ? Math.sin(Math.PI * Math.min(1, t * 1.25)) : 0;
                                return { transform: `translateY(${(dy * (1 - v)).toFixed(2)}px) scale(${(1 + 0.025 * lift).toFixed(4)})`, boxShadow: `0 ${(10 * lift).toFixed(1)}px ${(24 * lift).toFixed(1)}px -10px rgb(18 19 22/${(0.32 * lift).toFixed(3)})`, zIndex: climb ? 2 : 0 };
                            }), { duration: climb ? 640 : 560, easing: 'linear' });
                        }
                        if (li.dataset.move) {
                            // only the climber gets a tint: rows it passed just show their chip, so one change reads as one change
                            if (climb)
                                this.motion(li, [{ backgroundColor: 'rgb(36 86 232/.14)' }, { backgroundColor: 'rgb(36 86 232/0)' }], { duration: 1400, delay: 200, easing: 'ease-out', composite: 'add' });
                            this.motion(delta, lbSpring(16, 0.5, 11).map((v) => ({ transform: `scale(${(0.4 + 0.6 * v).toFixed(4)})`, opacity: Math.min(1, v * 1.6) })), { duration: 420, delay: 260, easing: 'linear', fill: 'backwards' });
                        }
                    }
                }
                if (moves.length)
                    this.querySelector('.usa-lb-live').textContent = moves.join('; ');
            }
            roll(el, from, to) {
                if (this.reduced || from === to || typeof requestAnimationFrame !== 'function')
                    return void (el.textContent = to.toLocaleString());
                const t0 = performance.now();
                const f = (now) => {
                    const k = Math.min(1, (now - t0) / 800);
                    el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 4))).toLocaleString();
                    if (k < 1)
                        base.raf(f);
                };
                base.raf(f);
            }
        }
        return UsaLeaderboard;
    }, { id: 'leaderboard', text: css });
}

exports.defineLeaderboard = defineLeaderboard;
exports.rankRows = rankRows;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/chunks/leaderboard-BxEW4vZd.cjs.map