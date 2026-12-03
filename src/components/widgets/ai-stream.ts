import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { inlineParts, settledText, streamWords, type Inline } from './spatial-kit-27';
import css from './spatial-kit-27.css?raw';

export type AiStreamState = 'idle' | 'thinking' | 'streaming' | 'done' | 'error' | 'stopped';
const TAGS: Record<Inline['kind'], string> = { text: 'span', code: 'code', strong: 'strong', em: 'em', break: 'br' };

/**
 * The answer panel of an AI assistant, built for text that arrives in bursts. Feed it chunks with `push()` as they
 * come off the network; it reveals them as a steady flow of words (catching up quickly when it falls behind, never
 * waiting on a slow chunk), each word easing in. While nothing has arrived it shows a thinking state with the time
 * spent; while streaming, a caret and a Stop button; afterwards, Copy and Retry. `code`, **bold**, *italic* and line
 * breaks are formatted; nothing in the text is ever treated as HTML.
 *
 * Screen readers hear finished sentences as they complete (not every word), then "Response complete". Under reduced
 * motion words appear without easing.
 *
 * Text already inside the element is shown as a finished answer.
 * Attributes: `speed` (words per second at a steady pace, 5–200; 40), `label` (Assistant response), and the words it
 * shows or speaks: `thinking-label` (Thinking), `stop-label` (Stop), `copy-label` (Copy), `copied-label` (Copied),
 * `retry-label` (Retry), `stopped-label` (Stopped), `done-label` (Response complete), `error-label` (The response could
 * not be completed.).
 * Events: `usa:state` ({ state }), `usa:done` ({ text }), `usa:stop` ({ text }), `usa:copy` ({ text }), `usa:retry`.
 * Properties: `state`, `text` (read). Methods: `start()`, `push(chunk)`, `finish()`, `fail(message?)`, `stop()`,
 * `reset()`.
 */
export interface UsaAiStreamElement extends UsaElement {
  readonly state: AiStreamState;
  readonly text: string;
  start(): void;
  push(chunk: string): void;
  finish(): void;
  fail(message?: string): void;
  stop(): void;
  reset(): void;
}

interface Api {
  state: () => AiStreamState;
  text: () => string;
  start: () => void;
  append: (c: string) => void;
  finish: () => void;
  fail: (m?: string) => void;
  stop: () => void;
  reset: () => void;
  pace: (n: number) => void;
}

export function defineAiStream(tag = 'usa-ai-stream'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class AiStream extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'speed', 'thinking-label', 'stop-label', 'copy-label', 'copied-label', 'retry-label', 'stopped-label', 'done-label', 'error-label'];
    }
    private _api: Api | null = null;
    changed(name: string): void {
      // the pace can change mid-answer without losing it
      if (name === 'speed' && this._api) return void this._api.pace(this.num('speed', 40));
      super.changed(name);
    }
    get state(): AiStreamState {
      return this._api?.state() ?? 'idle';
    }
    get text(): string {
      return this._api?.text() ?? '';
    }
    start(): void {
      this._api?.start();
    }
    push(chunk: string): void {
      this._api?.append(chunk);
    }
    finish(): void {
      this._api?.finish();
    }
    fail(message?: string): void {
      this._api?.fail(message);
    }
    stop(): void {
      this._api?.stop();
    }
    reset(): void {
      this._api?.reset();
    }
    mount(): void {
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
      const root = make('section', 'usa-sp usa-ai');
      root.setAttribute('aria-label', this.str('label', 'Assistant response'));
      const thinking = make('div', 'usa-ai-thinking');
      const dots = make('span', 'usa-ai-dots');
      dots.setAttribute('aria-hidden', 'true');
      dots.append(make('i'), make('i'), make('i'));
      const thinkText = make('span', 'usa-ai-think-text', t.thinking);
      const clock = make('span', 'usa-ai-clock');
      thinking.append(dots, thinkText, clock);
      const body = make('div', 'usa-ai-body');
      const caret = make('span', 'usa-ai-caret');
      caret.setAttribute('aria-hidden', 'true');
      const error = make('p', 'usa-ai-error');
      error.setAttribute('role', 'alert');
      const bar = make('div', 'usa-ai-bar');
      const stopBtn = make('button', 'usa-ai-btn usa-ai-stop', t.stop) as HTMLButtonElement;
      const copyBtn = make('button', 'usa-ai-btn usa-ai-copy', t.copy) as HTMLButtonElement;
      const retryBtn = make('button', 'usa-ai-btn usa-ai-retry', t.retry) as HTMLButtonElement;
      for (const b of [stopBtn, copyBtn, retryBtn]) b.type = 'button';
            bar.append(stopBtn, copyBtn, retryBtn);
      const live = make('p', 'usa-sp-sr');
      live.setAttribute('aria-live', 'polite');
      root.append(thinking, body, error, bar, live);
      this.append(root);

      let state: AiStreamState = 'idle';
      let received = '';
      let shown = 0;
      let lastChunkAt = 0;
      let finishing = false;
      let thinkStart = 0;
      let spoken = 0;
      let speed = Math.min(200, Math.max(5, this.num('speed', 40)));

      // ----- incremental rendering: only new text is added, so words already in place never restart their easing
      let rendered: Inline[] = [];
      let nodes: HTMLElement[] = [];
      const fresh = (text: string): Node => {
        if (this.reduced || state === 'done' || !text.trim()) return document.createTextNode(text);
        const s = make('span', 'usa-ai-new', text);
        return s;
      };
      const node = (p: Inline): HTMLElement => {
        const el = document.createElement(TAGS[p.kind]);
        if (p.kind === 'code') el.className = 'usa-ai-code';
        if (p.kind !== 'break') el.append(fresh(p.text));
        return el;
      };
      const render = (all = false) => {
        const parts = inlineParts(received.slice(0, shown));
        let i = 0;
        while (i < parts.length && i < rendered.length && parts[i].kind === rendered[i].kind && parts[i].text === rendered[i].text) i++;
        if (!all && i < rendered.length && i < parts.length && parts[i].kind === rendered[i].kind && parts[i].text.startsWith(rendered[i].text) && i === rendered.length - 1) {
          // the last piece grew: add only its new words
          nodes[i].append(fresh(parts[i].text.slice(rendered[i].text.length)));
          rendered[i] = { ...parts[i] };
          i++;
        } else {
          // a marker closed (or a full redraw): rebuild from the first piece that changed
          for (const n of nodes.splice(i)) n.remove();
          rendered.splice(i);
        }
        for (; i < parts.length; i++) {
          const n = node(parts[i]);
          body.append(n);
          nodes.push(n);
          rendered.push({ ...parts[i] });
        }
        if (state === 'streaming') body.append(caret);
        else caret.remove();
      };
      const clear = () => {
        body.replaceChildren();
        rendered = [];
        nodes = [];
      };

      const setState = (next: AiStreamState) => {
        if (next === state) return;
        state = next;
        root.dataset.state = state;
        thinking.hidden = state !== 'thinking';
        body.setAttribute('aria-busy', String(state === 'thinking' || state === 'streaming'));
        stopBtn.hidden = !(state === 'thinking' || state === 'streaming');
        copyBtn.hidden = !received || !(state === 'done' || state === 'stopped' || state === 'error');
        retryBtn.hidden = !(state === 'done' || state === 'stopped' || state === 'error');
        error.hidden = state !== 'error';
        if (state !== 'streaming') caret.remove();
        this.emit('state', { state });
      };
      const say = (text: string) => {
        live.textContent = '';
        live.textContent = text;
      };
      const announce = (all: boolean) => {
        const upto = all ? received.slice(0, shown) : settledText(received.slice(0, shown));
        if (upto.length > spoken) {
          const piece = upto.slice(spoken).trim();
          spoken = upto.length;
          if (piece) say(piece);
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
      let stopLoop: (() => void) | null = null;
      let credit = 0;
      const step = (_t: number, dtMs: number) => {
        if (state === 'thinking') {
          clock.textContent = `${Math.floor((performance.now() - thinkStart) / 1000)}s`;
          return;
        }
        if (state !== 'streaming') return halt();
        const rest = received.slice(shown);
        const words = streamWords(rest);
        // a word with no space after it may still be growing: hold it unless the stream has paused or finished
        const settled = finishing || performance.now() - lastChunkAt > 300;
        const ready = words.length - (settled || /\s$/.test(rest) ? 0 : 1);
        if (ready <= 0) {
          if (finishing && !rest) done();
          return;
        }
        // steady pace, plus a catch-up term that clears a backlog in about half a second
        credit += (Math.min(100, dtMs) / 1000) * (speed + ready * 2);
        let take = Math.floor(credit);
        if (take <= 0) return;
        credit -= take;
        take = Math.min(take, ready);
        shown += words.slice(0, take).join('').length;
        render();
        announce(false);
        if (finishing && shown >= received.length) done();
      };
      const halt = () => {
        stopLoop?.();
        stopLoop = null;
      };
      const go = () => {
        if (!stopLoop) stopLoop = onFrame(step, root);
      };

      const api: Api = {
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
          if (state === 'done' || state === 'stopped' || state === 'error') return;
          const c = typeof chunk === 'string' ? chunk : String(chunk ?? '');
          if (!c) return;
          if (state === 'idle') api.start();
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
          if (state === 'done' || state === 'error' || state === 'stopped') return;
          finishing = true;
          if (this.reduced || state === 'idle' || state === 'thinking' || shown >= received.length) {
            halt();
            done();
          } else go();
        },
        fail: (message) => {
          if (state === 'done' || state === 'stopped') return;
          halt();
          shown = received.length;
          render();
          error.textContent = String(message ?? '').trim() || t.error;
          setState('error');
        },
        stop: () => {
          if (state !== 'thinking' && state !== 'streaming') return;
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
        } catch {
          ok = false;
        }
        copyBtn.textContent = ok ? t.copied : `${t.copy} ✕`;
        say(copyBtn.textContent);
        clearTimeout(copiedTimer);
        copiedTimer = window.setTimeout(() => (copyBtn.textContent = t.copy), 1600);
        if (ok) this.emit('copy', { text });
      });

      // the starting state
      state = 'stopped'; // forces the first setState to run
      if (initial) {
        received = initial;
        shown = initial.length;
        spoken = initial.length;
        setState('done');
        render(true);
      } else setState('idle');
      this.onCleanup(() => {
        halt();
        clearTimeout(copiedTimer);
        root.remove();
        this.append(kept);
        this._api = null;
      });
    }
  }, { id: 'spatial-kit-27', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
