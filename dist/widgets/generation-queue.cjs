'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var spatialKit27$1 = require('../chunks/spatial-kit-27-BrcKbb8m.cjs');
var spatialKit27 = require('../chunks/spatial-kit-27-vVjmeWcS.cjs');

const STATE_TEXT = { queued: 'Queued', running: 'Running', done: 'Done', failed: 'Failed', cancelled: 'Cancelled' };
const STATE_KEYS = ['queued', 'running', 'done', 'failed', 'cancelled'];
const cleanId = (v, i) => String(v ?? '').replace(/[^\w.:-]/g, '').slice(0, 64) || `job-${i + 1}`;
/** Jobs from untrusted input: anything malformed is dropped or defaulted, never thrown. */
function cleanJobs(input) {
    let raw = input;
    if (typeof raw === 'string') {
        try {
            raw = JSON.parse(raw || '[]');
        }
        catch {
            return [];
        }
    }
    if (!Array.isArray(raw))
        return [];
    const seen = new Set();
    const out = [];
    raw.slice(0, 200).forEach((j, i) => {
        if (!j || typeof j !== 'object')
            return;
        const o = j;
        let id = cleanId(o.id, i);
        while (seen.has(id))
            id += '-1';
        seen.add(id);
        const state = spatialKit27$1.JOB_STATES.includes(String(o.state)) ? o.state : 'queued';
        const p = Number(o.progress);
        out.push({
            id,
            title: String(o.title ?? id).slice(0, 200),
            state,
            progress: Number.isFinite(p) ? Math.max(0, Math.min(1, p)) : 0,
            detail: o.detail == null ? '' : String(o.detail).slice(0, 200),
        });
    });
    return out;
}
function defineGenerationQueue(tag = 'usa-generation-queue') {
    const ctor = base.defineElement(tag, (Base) => class GenerationQueue extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
            this._quiet = false;
        }
        static get observedAttributes() {
            return ['jobs', 'label', 'states', 'cancel-label', 'retry-label', 'remove-label', 'empty-label', 'progress-label', 'move-label', 'moved-label', 'removed-label'];
        }
        get jobs() {
            return this._api?.get() ?? cleanJobs(this.str('jobs'));
        }
        set jobs(v) {
            const next = cleanJobs(v);
            if (this._api)
                this._api.set(next);
            else
                this.setAttribute('jobs', JSON.stringify(next));
        }
        addJob(job) {
            const cur = this.jobs;
            this.jobs = [...cur, { ...job, id: job.id ?? `job-${Date.now().toString(36)}` }];
        }
        updateJob(id, patch) {
            this.jobs = this.jobs.map((j) => (j.id === id ? { ...j, ...patch, id } : j));
        }
        removeJob(id) {
            this.jobs = this.jobs.filter((j) => j.id !== id);
        }
        changed(name) {
            if (name === 'jobs' && this._quiet)
                return;
            if (name === 'jobs' && this._api)
                return void this._api.set(cleanJobs(this.str('jobs')));
            super.changed(name);
        }
        mount() {
            const names = this.str('states', '').split(',').map((w) => w.trim());
            const stateText = Object.fromEntries(STATE_KEYS.map((k, i) => [k, names[i] || STATE_TEXT[k]]));
            const w = {
                cancel: this.str('cancel-label', 'Cancel'),
                retry: this.str('retry-label', 'Retry'),
                remove: this.str('remove-label', 'Remove'),
                empty: this.str('empty-label', 'Nothing in the queue'),
                progress: this.str('progress-label', 'Overall progress'),
                move: this.str('move-label', 'Move {title}, position {n} of {total}'),
                moved: this.str('moved-label', 'Moved {title} to position {n} of {total}'),
                removed: this.str('removed-label', '{title} removed'),
            };
            const root = moments.make('section', 'usa-sp usa-queue');
            root.setAttribute('aria-label', this.str('label', 'Generation queue'));
            const head = moments.make('div', 'usa-queue-head');
            const summary = moments.make('p', 'usa-queue-summary');
            const total = moments.make('span', 'usa-queue-total');
            total.setAttribute('role', 'progressbar');
            total.setAttribute('aria-label', w.progress);
            total.setAttribute('aria-valuemin', '0');
            total.setAttribute('aria-valuemax', '100');
            const totalFill = moments.make('span', 'usa-queue-fill');
            total.append(totalFill);
            head.append(summary, total);
            const list = moments.make('ol', 'usa-queue-list');
            const empty = moments.make('p', 'usa-queue-empty', w.empty);
            const live = moments.make('p', 'usa-sp-sr');
            live.setAttribute('aria-live', 'polite');
            root.append(head, list, empty, live);
            this.append(root);
            let jobs = cleanJobs(this.str('jobs'));
            const rows = new Map();
            const say = (t) => {
                live.textContent = '';
                live.textContent = t;
            };
            const write = () => {
                this._quiet = true;
                try {
                    this.setAttribute('jobs', JSON.stringify(jobs));
                }
                finally {
                    this._quiet = false;
                }
                this.emit('change', { jobs: jobs.map((j) => ({ ...j })) });
            };
            const makeRow = (j) => {
                const li = moments.make('li', 'usa-queue-row');
                li.dataset.id = j.id;
                const handle = moments.make('button', 'usa-queue-handle');
                handle.type = 'button';
                handle.setAttribute('aria-keyshortcuts', 'ArrowUp ArrowDown');
                const thumb = moments.make('span', 'usa-queue-thumb');
                thumb.setAttribute('aria-hidden', 'true');
                const text = moments.make('div', 'usa-queue-text');
                const title = moments.make('span', 'usa-queue-title');
                const detail = moments.make('span', 'usa-queue-detail');
                text.append(title, detail);
                const badge = moments.make('span', 'usa-queue-badge');
                const bar = moments.make('span', 'usa-queue-bar');
                bar.setAttribute('role', 'progressbar');
                bar.setAttribute('aria-valuemin', '0');
                bar.setAttribute('aria-valuemax', '100');
                const fill = moments.make('span', 'usa-queue-fill');
                bar.append(fill);
                const act = moments.make('button', 'usa-queue-act');
                const extra = moments.make('button', 'usa-queue-act usa-queue-x');
                act.type = extra.type = 'button';
                li.append(handle, thumb, text, badge, bar, act, extra);
                const r = { li, title, detail, badge, bar, fill, handle, act, extra };
                rows.set(j.id, r);
                return r;
            };
            const fillRow = (j, i) => {
                const r = rows.get(j.id) ?? makeRow(j);
                r.li.dataset.state = j.state;
                r.title.textContent = j.title;
                r.detail.textContent = j.detail ?? '';
                r.detail.hidden = !j.detail;
                r.badge.textContent = stateText[j.state];
                const pct = j.state === 'done' ? 100 : j.state === 'running' ? Math.round((j.progress ?? 0) * 100) : 0;
                r.fill.style.transform = `scaleX(${pct / 100})`;
                r.bar.setAttribute('aria-valuenow', String(pct));
                r.bar.setAttribute('aria-label', `${j.title} · ${w.progress}`);
                r.bar.hidden = j.state !== 'running';
                r.handle.setAttribute('aria-label', spatialKit27$1.fillText(w.move, { title: j.title, n: i + 1, total: jobs.length }));
                const live = j.state === 'queued' || j.state === 'running';
                r.act.textContent = live ? w.cancel : j.state === 'done' ? w.remove : w.retry;
                r.act.dataset.action = live ? 'cancel' : j.state === 'done' ? 'remove' : 'retry';
                r.act.setAttribute('aria-label', `${r.act.textContent} ${j.title}`);
                r.extra.hidden = !(j.state === 'failed' || j.state === 'cancelled');
                r.extra.textContent = '×';
                r.extra.dataset.action = 'remove';
                r.extra.setAttribute('aria-label', `${w.remove} ${j.title}`);
                return r;
            };
            // FLIP: rows that moved glide from where they were
            const tops = () => new Map([...rows].map(([id, r]) => [id, r.li.getBoundingClientRect().top]));
            const glide = (before) => {
                if (this.reduced)
                    return;
                for (const [id, r] of rows) {
                    const was = before.get(id);
                    const now = r.li.getBoundingClientRect().top;
                    if (was === undefined) {
                        r.li.animate?.([{ opacity: 0, transform: 'translateY(-6px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
                    }
                    else if (Math.abs(was - now) > 0.5) {
                        r.li.animate?.([{ transform: `translateY(${was - now}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
                    }
                }
            };
            const paint = (animate = true) => {
                const before = animate ? tops() : new Map();
                const keep = new Set(jobs.map((j) => j.id));
                for (const [id, r] of rows)
                    if (!keep.has(id)) {
                        r.li.remove();
                        rows.delete(id);
                    }
                jobs.forEach((j, i) => {
                    const r = fillRow(j, i);
                    if (list.children[i] !== r.li)
                        list.insertBefore(r.li, list.children[i] ?? null);
                });
                const s = spatialKit27$1.queueSummary(jobs);
                const parts = ['running', 'queued', 'failed', 'done'].filter((k) => s[k]).map((k) => `${s[k]} ${stateText[k].toLowerCase()}`);
                summary.textContent = parts.join(' · ') || w.empty;
                totalFill.style.transform = `scaleX(${s.progress})`;
                total.setAttribute('aria-valuenow', String(Math.round(s.progress * 100)));
                total.hidden = !jobs.length;
                empty.hidden = !!jobs.length;
                if (animate)
                    glide(before);
            };
            const set = (next) => {
                const prev = new Map(jobs.map((j) => [j.id, j.state]));
                jobs = next;
                for (const j of jobs) {
                    const was = prev.get(j.id);
                    if (was && was !== j.state && (j.state === 'done' || j.state === 'failed'))
                        say(`${j.title}: ${stateText[j.state]}`);
                }
                paint();
                write();
            };
            this._api = { get: () => jobs.map((j) => ({ ...j })), set };
            const index = (id) => jobs.findIndex((j) => j.id === id);
            const reorder = (id, to, focus) => {
                const from = index(id);
                if (from < 0)
                    return;
                const t = Math.max(0, Math.min(jobs.length - 1, to));
                if (t === from)
                    return;
                jobs = spatialKit27$1.moveItem(jobs, from, t);
                paint();
                write();
                const j = jobs[t];
                say(spatialKit27$1.fillText(w.moved, { title: j.title, n: t + 1, total: jobs.length }));
                microKit16.tick(this, 6);
                this.emit('reorder', { order: jobs.map((x) => x.id), id, from, to: t });
                rows.get(id)?.handle.focus();
            };
            this.listen(list, 'click', (e) => {
                const b = e.target.closest?.('button[data-action]');
                const li = b?.closest('li');
                if (!b || !li?.dataset.id || li.hasAttribute('data-just-dragged'))
                    return;
                const id = li.dataset.id;
                const j = jobs[index(id)];
                if (!j)
                    return;
                const action = b.dataset.action;
                // the events can be cancelled to keep the queue as it is
                const go = action === 'cancel' ? this.emit('cancel', { id }) : action === 'retry' ? this.emit('retry', { id }) : this.emit('remove', { id });
                if (!go)
                    return;
                if (action === 'cancel')
                    set(jobs.map((x) => (x.id === id ? { ...x, state: 'cancelled' } : x)));
                else if (action === 'retry')
                    set(jobs.map((x) => (x.id === id ? { ...x, state: 'queued', progress: 0 } : x)));
                else if (action === 'remove') {
                    const i = index(id);
                    set(jobs.filter((x) => x.id !== id));
                    // keep focus in the list
                    const next = jobs[Math.min(i, jobs.length - 1)];
                    (next ? rows.get(next.id)?.handle : null)?.focus();
                    say(spatialKit27$1.fillText(w.removed, { title: j.title }));
                }
            });
            this.listen(list, 'keydown', (e) => {
                const h = e.target.closest?.('.usa-queue-handle');
                const id = h?.closest('li')?.dataset.id;
                if (!h || !id)
                    return;
                const i = index(id);
                const to = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: jobs.length - 1 }[e.key];
                if (to === undefined)
                    return;
                e.preventDefault();
                reorder(id, to);
            });
            // pointer drag on the handle; capture only after the row really moves
            let drag = null;
            this.listen(list, 'pointerdown', (e) => {
                const h = e.target.closest?.('.usa-queue-handle');
                const li = h?.closest('li');
                if (!h || !li?.dataset.id || drag || (e.pointerType === 'mouse' && e.button !== 0))
                    return;
                drag = { id: li.dataset.id, pointer: e.pointerId, y0: e.clientY, from: index(li.dataset.id), h: li.getBoundingClientRect().height || 56, on: false };
            });
            this.listen(list, 'pointermove', (e) => {
                if (!drag || e.pointerId !== drag.pointer)
                    return;
                const dy = e.clientY - drag.y0;
                const r = rows.get(drag.id);
                if (!r)
                    return;
                if (!drag.on) {
                    if (Math.abs(dy) < 4)
                        return;
                    drag.on = true;
                    root.toggleAttribute('data-dragging', true);
                    r.li.toggleAttribute('data-lifted', true);
                    try {
                        r.handle.setPointerCapture(e.pointerId);
                    }
                    catch {
                        /* gone */
                    }
                }
                e.preventDefault();
                r.li.style.transform = `translateY(${dy}px)`;
                const to = spatialKit27$1.dropIndex(drag.from, dy, drag.h, jobs.length);
                // the others make room
                jobs.forEach((j, i) => {
                    if (j.id === drag.id)
                        return;
                    const shift = drag.from < to && i > drag.from && i <= to ? -drag.h : drag.from > to && i >= to && i < drag.from ? drag.h : 0;
                    const row = rows.get(j.id);
                    if (row)
                        row.li.style.transform = shift ? `translateY(${shift}px)` : '';
                });
            });
            const end = (e) => {
                if (!drag || e.pointerId !== drag.pointer)
                    return;
                const d = drag;
                drag = null;
                if (!d.on)
                    return;
                root.removeAttribute('data-dragging');
                const r = rows.get(d.id);
                if (r) {
                    r.li.removeAttribute('data-lifted');
                    r.li.toggleAttribute('data-just-dragged', true);
                    setTimeout(() => r.li.removeAttribute('data-just-dragged'), 0);
                    if (r.handle.hasPointerCapture?.(e.pointerId))
                        r.handle.releasePointerCapture(e.pointerId);
                }
                const to = e.type === 'pointerup' ? spatialKit27$1.dropIndex(d.from, e.clientY - d.y0, d.h, jobs.length) : d.from;
                const before = tops();
                for (const row of rows.values())
                    row.li.style.transform = '';
                if (to !== d.from) {
                    jobs = spatialKit27$1.moveItem(jobs, d.from, to);
                    paint(false);
                    write();
                    const j = jobs[to];
                    say(spatialKit27$1.fillText(w.moved, { title: j.title, n: to + 1, total: jobs.length }));
                    microKit16.tick(this, 6);
                    this.emit('reorder', { order: jobs.map((x) => x.id), id: d.id, from: d.from, to });
                }
                glide(before);
            };
            this.listen(list, 'pointerup', end);
            this.listen(list, 'pointercancel', end);
            this.listen(list, 'lostpointercapture', end);
            // the window losing focus mid-drag puts the row back where it was
            this.listen(window, 'blur', () => drag && end({ pointerId: drag.pointer, type: 'blur', clientY: 0 }));
            paint(false);
            this.onCleanup(() => {
                root.remove();
                rows.clear();
                this._api = null;
            });
        }
    }, { id: 'spatial-kit-27', text: spatialKit27.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGenerationQueue = defineGenerationQueue;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.28.0/dist/widgets/generation-queue.cjs.map