'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var spatialKit27$1 = require('../chunks/spatial-kit-27-BrcKbb8m.cjs');
var spatialKit27 = require('../chunks/spatial-kit-27-vVjmeWcS.cjs');

const TAGS = { text: 'span', code: 'code', strong: 'strong', em: 'em', break: 'br' };
function defineAiStream(tag = 'usa-ai-stream') {
    const ctor = base.defineElement(tag, (Base) => class AiStream extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['label', 'speed', 'thinking-label', 'stop-label', 'copy-label', 'copied-label', 'retry-label', 'stopped-label', 'done-label', 'error-label'];
        }
        changed(name) {
            // the pace can change mid-answer without losing it
            if (name === 'speed' && this._api)
                return void this._api.pace(this.num('speed', 40));
            super.changed(name);
        }
        get state() {
            return this._api?.state() ?? 'idle';
        }
        get text() {
            return this._api?.text() ?? '';
        }
        start() {
            this._api?.start();
        }
        push(chunk) {
            this._api?.append(chunk);
        }
        finish() {
            this._api?.finish();
        }
        fail(message) {
            this._api?.fail(message);
        }
        stop() {
            this._api?.stop();
        }
        reset() {
            this._api?.reset();
        }
        mount() {
            // the light DOM is kept aside and put back on teardown; its text is the starting answer
            const kept = document.createDocumentFragment();
            const initial = (this.textContent ?? '').trim();
            kept.append(...this.childNodes);
            const t = {
                thinking: this.str('thinking-label', 'Thinking'),
                stop: this.str('stop-label', 'Stop'),
                copy: this.str('copy-label', 'Copy'),
                copied: this.str('copied-label', 'Copied'),
                retry: this.str('retry-label', 'Retry'),
                stopped: this.str('stopped-label', 'Stopped'),
                done: this.str('done-label', 'Response complete'),
                error: this.str('error-label', 'The response could not be completed.'),
            };
            const root = moments.make('section', 'usa-sp usa-ai');
            root.setAttribute('aria-label', this.str('label', 'Assistant response'));
            const thinking = moments.make('div', 'usa-ai-thinking');
            const dots = moments.make('span', 'usa-ai-dots');
            dots.setAttribute('aria-hidden', 'true');
            dots.append(moments.make('i'), moments.make('i'), moments.make('i'));
            const thinkText = moments.make('span', 'usa-ai-think-text', t.thinking);
            const clock = moments.make('span', 'usa-ai-clock');
            thinking.append(dots, thinkText, clock);
            const body = moments.make('div', 'usa-ai-body');
            const caret = moments.make('span', 'usa-ai-caret');
            caret.setAttribute('aria-hidden', 'true');
            const error = moments.make('p', 'usa-ai-error');
            error.setAttribute('role', 'alert');
            const bar = moments.make('div', 'usa-ai-bar');
            const stopBtn = moments.make('button', 'usa-ai-btn usa-ai-stop', t.stop);
            const copyBtn = moments.make('button', 'usa-ai-btn usa-ai-copy', t.copy);
            const retryBtn = moments.make('button', 'usa-ai-btn usa-ai-retry', t.retry);
            for (const b of [stopBtn, copyBtn, retryBtn])
                b.type = 'button';
            bar.append(stopBtn, copyBtn, retryBtn);
            const live = moments.make('p', 'usa-sp-sr');
            live.setAttribute('aria-live', 'polite');
            root.append(thinking, body, error, bar, live);
            this.append(root);
            let state = 'idle';
            let received = '';
            let shown = 0;
            let lastChunkAt = 0;
            let finishing = false;
            let thinkStart = 0;
            let spoken = 0;
            let speed = Math.min(200, Math.max(5, this.num('speed', 40)));
            // ----- incremental rendering: only new text is added, so words already in place never restart their easing
            let rendered = [];
            let nodes = [];
            const fresh = (text) => {
                if (this.reduced || state === 'done' || !text.trim())
                    return document.createTextNode(text);
                const s = moments.make('span', 'usa-ai-new', text);
                return s;
            };
            const node = (p) => {
                const el = document.createElement(TAGS[p.kind]);
                if (p.kind === 'code')
                    el.className = 'usa-ai-code';
                if (p.kind !== 'break')
                    el.append(fresh(p.text));
                return el;
            };
            const render = (all = false) => {
                const parts = spatialKit27$1.inlineParts(received.slice(0, shown));
                let i = 0;
                while (i < parts.length && i < rendered.length && parts[i].kind === rendered[i].kind && parts[i].text === rendered[i].text)
                    i++;
                if (!all && i < rendered.length && i < parts.length && parts[i].kind === rendered[i].kind && parts[i].text.startsWith(rendered[i].text) && i === rendered.length - 1) {
                    // the last piece grew: add only its new words
                    nodes[i].append(fresh(parts[i].text.slice(rendered[i].text.length)));
                    rendered[i] = { ...parts[i] };
                    i++;
                }
                else {
                    // a marker closed (or a full redraw): rebuild from the first piece that changed
                    for (const n of nodes.splice(i))
                        n.remove();
                    rendered.splice(i);
                }
                for (; i < parts.length; i++) {
                    const n = node(parts[i]);
                    body.append(n);
                    nodes.push(n);
                    rendered.push({ ...parts[i] });
                }
                if (state === 'streaming')
                    body.append(caret);
                else
                    caret.remove();
            };
            const clear = () => {
                body.replaceChildren();
                rendered = [];
                nodes = [];
            };
            const setState = (next) => {
                if (next === state)
                    return;
                state = next;
                root.dataset.state = state;
                thinking.hidden = state !== 'thinking';
                body.setAttribute('aria-busy', String(state === 'thinking' || state === 'streaming'));
                stopBtn.hidden = !(state === 'thinking' || state === 'streaming');
                copyBtn.hidden = !received || !(state === 'done' || state === 'stopped' || state === 'error');
                retryBtn.hidden = !(state === 'done' || state === 'stopped' || state === 'error');
                error.hidden = state !== 'error';
                if (state !== 'streaming')
                    caret.remove();
                this.emit('state', { state });
            };
            const say = (text) => {
                live.textContent = '';
                live.textContent = text;
            };
            const announce = (all) => {
                const upto = all ? received.slice(0, shown) : spatialKit27$1.settledText(received.slice(0, shown));
                if (upto.length > spoken) {
                    const piece = upto.slice(spoken).trim();
                    spoken = upto.length;
                    if (piece)
                        say(piece);
                }
            };
            const done = () => {
                shown = received.length;
                render();
                announce(true);
                setState('done');
                say(t.done);
                this.emit('done', { text: received });
            };
            // ----- the reveal loop runs only while there is something to reveal
            let stopLoop = null;
            let credit = 0;
            const step = (_t, dtMs) => {
                if (state === 'thinking') {
                    clock.textContent = `${Math.floor((performance.now() - thinkStart) / 1000)}s`;
                    return;
                }
                if (state !== 'streaming')
                    return halt();
                const rest = received.slice(shown);
                const words = spatialKit27$1.streamWords(rest);
                // a word with no space after it may still be growing: hold it unless the stream has paused or finished
                const settled = finishing || performance.now() - lastChunkAt > 300;
                const ready = words.length - (settled || /\s$/.test(rest) ? 0 : 1);
                if (ready <= 0) {
                    if (finishing && !rest)
                        done();
                    return;
                }
                // steady pace, plus a catch-up term that clears a backlog in about half a second
                credit += (Math.min(100, dtMs) / 1000) * (speed + ready * 2);
                let take = Math.floor(credit);
                if (take <= 0)
                    return;
                credit -= take;
                take = Math.min(take, ready);
                shown += words.slice(0, take).join('').length;
                render();
                announce(false);
                if (finishing && shown >= received.length)
                    done();
            };
            const halt = () => {
                stopLoop?.();
                stopLoop = null;
            };
            const go = () => {
                if (!stopLoop)
                    stopLoop = base.onFrame(step, root);
            };
            const api = {
                state: () => state,
                text: () => received,
                start: () => {
                    clear();
                    received = '';
                    shown = 0;
                    spoken = 0;
                    finishing = false;
                    error.textContent = '';
                    thinkStart = performance.now();
                    clock.textContent = '0s';
                    setState('thinking');
                    say(t.thinking);
                    go();
                },
                append: (chunk) => {
                    if (state === 'done' || state === 'stopped' || state === 'error')
                        return;
                    const c = typeof chunk === 'string' ? chunk : String(chunk ?? '');
                    if (!c)
                        return;
                    if (state === 'idle')
                        api.start();
                    received += c;
                    lastChunkAt = performance.now();
                    setState('streaming');
                    if (this.reduced) {
                        shown = received.length;
                        render();
                        announce(false);
                        return;
                    }
                    go();
                },
                finish: () => {
                    if (state === 'done' || state === 'error' || state === 'stopped')
                        return;
                    finishing = true;
                    if (this.reduced || state === 'idle' || state === 'thinking' || shown >= received.length) {
                        halt();
                        done();
                    }
                    else
                        go();
                },
                fail: (message) => {
                    if (state === 'done' || state === 'stopped')
                        return;
                    halt();
                    shown = received.length;
                    render();
                    error.textContent = String(message ?? '').trim() || t.error;
                    setState('error');
                },
                stop: () => {
                    if (state !== 'thinking' && state !== 'streaming')
                        return;
                    halt();
                    // what already arrived is kept and shown in full
                    shown = received.length;
                    render();
                    announce(true);
                    setState('stopped');
                    say(t.stopped);
                    this.emit('stop', { text: received });
                },
                pace: (n) => {
                    speed = Math.min(200, Math.max(5, Number.isFinite(n) ? n : 40));
                },
                reset: () => {
                    halt();
                    clear();
                    received = '';
                    shown = 0;
                    spoken = 0;
                    finishing = false;
                    error.textContent = '';
                    setState('idle');
                },
            };
            this._api = api;
            this.listen(stopBtn, 'click', () => api.stop());
            this.listen(retryBtn, 'click', () => this.emit('retry', {}));
            let copiedTimer = 0;
            this.listen(copyBtn, 'click', async () => {
                const text = received;
                let ok = false;
                try {
                    await navigator.clipboard?.writeText(text);
                    ok = !!navigator.clipboard;
                }
                catch {
                    ok = false;
                }
                copyBtn.textContent = ok ? t.copied : `${t.copy} ✕`;
                say(copyBtn.textContent);
                clearTimeout(copiedTimer);
                copiedTimer = window.setTimeout(() => (copyBtn.textContent = t.copy), 1600);
                if (ok)
                    this.emit('copy', { text });
            });
            // the starting state
            state = 'stopped'; // forces the first setState to run
            if (initial) {
                received = initial;
                shown = initial.length;
                spoken = initial.length;
                setState('done');
                render(true);
            }
            else
                setState('idle');
            this.onCleanup(() => {
                halt();
                clearTimeout(copiedTimer);
                root.remove();
                this.append(kept);
                this._api = null;
            });
        }
    }, { id: 'spatial-kit-27', text: spatialKit27.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineAiStream = defineAiStream;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/ai-stream.cjs.map