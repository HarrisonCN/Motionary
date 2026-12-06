'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var benchKit31$1 = require('../chunks/bench-kit-31-DAB5m6G6.cjs');
var benchKit31 = require('../chunks/bench-kit-31-C01TK8vl.cjs');

let audio = null;
function definePianoKeys(tag = 'usa-piano-keys') {
    const ctor = base.defineElement(tag, (Base) => class PianoKeys extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['from', 'keys', 'sound', 'label', 'disabled', 'haptics'];
        }
        get held() {
            return this._api?.held() ?? [];
        }
        play(note, ms = 300) {
            const m = typeof note === 'number' ? Math.round(note) : benchKit31$1.parseNote(note, -1);
            if (m >= 0)
                this._api?.play(m, Math.max(30, Number(ms) || 300));
        }
        mount() {
            const disabled = this.flag('disabled');
            const sound = this.flag('sound');
            const layout = benchKit31$1.keyLayout(benchKit31$1.parseNote(this.getAttribute('from'), 60), this.num('keys', 13));
            const whites = layout.filter((k) => !k.black).length;
            const root = moments.make('div', 'usa-bench usa-piano');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Piano'));
            root.style.setProperty('--whites', String(whites));
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const keys = layout.map((k, i) => {
                const b = moments.make('button', k.black ? 'usa-piano-key usa-piano-black' : 'usa-piano-key');
                b.type = 'button';
                b.style.setProperty('--x', String(k.x));
                b.dataset.midi = String(k.midi);
                b.setAttribute('aria-label', benchKit31$1.noteName(k.midi).replace('#', '♯'));
                b.setAttribute('aria-pressed', 'false');
                b.tabIndex = i === 0 && !disabled ? 0 : -1;
                if (disabled)
                    b.disabled = true;
                if (!k.black && k.midi % 12 === 0)
                    b.append(moments.make('span', 'usa-piano-c', benchKit31$1.noteName(k.midi)));
                return root.appendChild(b);
            });
            this.append(root);
            const voices = new Map();
            const down = new Set();
            const start = (m) => {
                if (!sound)
                    return;
                if (!audio) {
                    const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext;
                    try {
                        audio = AC ? new AC() : null;
                    }
                    catch {
                        audio = null;
                    }
                }
                if (!audio)
                    return;
                try {
                    void audio.resume?.()?.catch?.(() => undefined);
                    const a = audio;
                    const t = a.currentTime;
                    const o = a.createOscillator();
                    const g = a.createGain();
                    o.type = 'triangle';
                    o.frequency.value = benchKit31$1.noteFreq(m);
                    g.gain.setValueAtTime(0.0001, t);
                    g.gain.exponentialRampToValueAtTime(0.22, t + 0.012);
                    g.gain.exponentialRampToValueAtTime(0.08, t + 0.4);
                    o.connect(g);
                    g.connect(a.destination);
                    o.start(t);
                    voices.set(m, {
                        stop: () => {
                            try {
                                const e = a.currentTime;
                                g.gain.cancelScheduledValues(e);
                                g.gain.setValueAtTime(Math.max(0.0001, g.gain.value || 0.08), e);
                                g.gain.exponentialRampToValueAtTime(0.0001, e + 0.25);
                                o.stop(e + 0.3);
                            }
                            catch {
                                /* already stopped */
                            }
                        },
                    });
                }
                catch {
                    /* no sound; the key still goes down */
                }
            };
            const keyOf = (m) => keys.find((k) => Number(k.dataset.midi) === m);
            const press = (m) => {
                const k = keyOf(m);
                if (!k || disabled || down.has(m))
                    return;
                down.add(m);
                k.setAttribute('aria-pressed', 'true');
                k.toggleAttribute('data-down', true);
                start(m);
                microKit16.tick(this, 6);
                this.emit('note', { note: benchKit31$1.noteName(m), midi: m, freq: benchKit31$1.noteFreq(m) });
            };
            const release = (m) => {
                if (!down.delete(m))
                    return;
                const k = keyOf(m);
                k?.setAttribute('aria-pressed', 'false');
                k?.removeAttribute('data-down');
                voices.get(m)?.stop();
                voices.delete(m);
                this.emit('release', { note: benchKit31$1.noteName(m), midi: m });
            };
            const timers = new Set();
            const play = (m, ms) => {
                press(m);
                const t = window.setTimeout(() => {
                    timers.delete(t);
                    release(m);
                }, ms);
                timers.add(t);
            };
            this._api = { play, held: () => [...down].sort((a, b) => a - b).map(benchKit31$1.noteName) };
            // pointer: each pointer holds one key, and sliding over the row hands it on to the next key
            const pointers = new Map();
            const keyAt = (e) => {
                const hit = (document.elementFromPoint?.(e.clientX, e.clientY) ?? e.target);
                const k = hit?.closest?.('.usa-piano-key');
                return k && root.contains(k) ? Number(k.dataset.midi) : -1;
            };
            this.listen(root, 'pointerdown', (e) => {
                if (disabled || e.button !== 0)
                    return;
                const k = e.target.closest?.('.usa-piano-key');
                if (!k)
                    return;
                const m = Number(k.dataset.midi);
                pointers.set(e.pointerId, m);
                root.setPointerCapture?.(e.pointerId);
                press(m);
                e.preventDefault();
            });
            this.listen(root, 'pointermove', (e) => {
                const was = pointers.get(e.pointerId);
                if (was === undefined)
                    return;
                const m = keyAt(e);
                if (m < 0 || m === was)
                    return;
                release(was);
                pointers.set(e.pointerId, m);
                press(m);
            });
            const lift = (e) => {
                const m = pointers.get(e.pointerId);
                pointers.delete(e.pointerId);
                if (m !== undefined)
                    release(m);
            };
            this.listen(root, 'pointerup', lift);
            this.listen(root, 'pointercancel', lift);
            // a click with no pointer and no key of ours (a screen reader, or a script) plays the key briefly
            let keyedAt = -1e9;
            this.listen(root, 'click', (e) => {
                const k = e.target.closest?.('.usa-piano-key');
                if (k && e.detail === 0 && performance.now() - keyedAt > 600)
                    play(Number(k.dataset.midi), 300);
            });
            const focusKey = (i) => {
                const n = Math.max(0, Math.min(keys.length - 1, i));
                keys.forEach((k, j) => (k.tabIndex = j === n ? 0 : -1));
                keys[n].focus();
            };
            // the letter row plays like a piano; arrows move; Enter / Space press the focused key while held
            const letters = new Map();
            this.listen(root, 'keydown', (e) => {
                if (disabled || e.metaKey || e.ctrlKey || e.altKey)
                    return;
                keyedAt = performance.now();
                const i = keys.indexOf(document.activeElement);
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
                    focusKey(i + (e.key === 'ArrowRight' ? 1 : -1));
                else if (e.key === 'Home' || e.key === 'End')
                    focusKey(e.key === 'Home' ? 0 : keys.length - 1);
                else if ((e.key === ' ' || e.key === 'Enter') && i >= 0) {
                    if (!e.repeat)
                        press(Number(keys[i].dataset.midi));
                }
                else {
                    const j = benchKit31$1.KEY_ROW.indexOf(e.key.toLowerCase());
                    if (j < 0 || j >= layout.length)
                        return;
                    if (!e.repeat && !letters.has(e.key.toLowerCase())) {
                        letters.set(e.key.toLowerCase(), layout[j].midi);
                        press(layout[j].midi);
                    }
                }
                e.preventDefault();
            });
            this.listen(root, 'keyup', (e) => {
                keyedAt = performance.now();
                const i = keys.indexOf(document.activeElement);
                if ((e.key === ' ' || e.key === 'Enter') && i >= 0)
                    release(Number(keys[i].dataset.midi));
                const m = letters.get(e.key.toLowerCase());
                if (m !== undefined) {
                    letters.delete(e.key.toLowerCase());
                    release(m);
                }
            });
            this.listen(root, 'focusout', (e) => {
                if (root.contains(e.relatedTarget))
                    return;
                letters.clear();
                [...down].forEach((m) => !pointers.size && release(m));
            });
            this.onCleanup(() => {
                timers.forEach((t) => clearTimeout(t));
                voices.forEach((v) => v.stop());
                voices.clear();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'bench-kit-31', text: benchKit31.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePianoKeys = definePianoKeys;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/piano-keys.cjs.map