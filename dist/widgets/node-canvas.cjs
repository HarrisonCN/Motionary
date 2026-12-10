'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var spatialKit27$1 = require('../chunks/spatial-kit-27-BrcKbb8m.cjs');
var spatialKit27 = require('../chunks/spatial-kit-27-vVjmeWcS.cjs');

const SVG = 'http://www.w3.org/2000/svg';
function defineNodeCanvas(tag = 'usa-node-canvas') {
    const ctor = base.defineElement(tag, (Base) => class NodeCanvas extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
            this._quiet = false;
        }
        static get observedAttributes() {
            return ['graph', 'grid', 'label', 'fit-label', 'input-label', 'output-label', 'wire-label', 'invalid-label', 'self-label', 'duplicate-label', 'loop-label', 'connected-label', 'removed-label', 'cancelled-label', 'connecting-label', 'pick-label'];
        }
        get graph() {
            return this._api?.get() ?? spatialKit27$1.parseGraph(this.str('graph'));
        }
        set graph(g) {
            const clean = spatialKit27$1.parseGraph(JSON.stringify(g ?? {}));
            if (this._api)
                this._api.set(clean);
            else
                this.setAttribute('graph', JSON.stringify(clean));
        }
        connect(edge) {
            return this._api?.connect(edge) ?? false;
        }
        disconnect(edge) {
            this._api?.disconnect(edge);
        }
        fit() {
            this._api?.fit();
        }
        changed(name) {
            if (name === 'graph' && this._quiet)
                return;
            if (name === 'graph' && this._api)
                return void this._api.set(spatialKit27$1.parseGraph(this.str('graph')));
            super.changed(name);
        }
        mount() {
            const grid = Math.max(0, Math.min(80, this.num('grid', 16)));
            const words = {
                fit: this.str('fit-label', 'Fit'),
                input: this.str('input-label', 'Input {port} of {node}'),
                output: this.str('output-label', 'Output {port} of {node}'),
                wire: this.str('wire-label', 'Connection from {from} {out} to {to} {in}. Press Delete to remove.'),
                invalid: this.str('invalid-label', 'Those ports cannot be connected'),
                self_: this.str('self-label', 'A node cannot connect to itself'),
                duplicate: this.str('duplicate-label', 'Already connected'),
                loop: this.str('loop-label', 'That connection would make a loop'),
                connected: this.str('connected-label', 'Connected {from} {out} to {to} {in}'),
                removed: this.str('removed-label', 'Removed the connection from {from} to {to}'),
                cancelled: this.str('cancelled-label', 'Connection cancelled'),
                connecting: this.str('connecting-label', 'Connecting from {node} {port}. Choose an input, or press Escape.'),
                pick: this.str('pick-label', 'Choose an output first, then this input'),
            };
            const root = moments.make('div', 'usa-sp usa-nodes');
            const viewport = moments.make('div', 'usa-nodes-view');
            viewport.tabIndex = 0;
            viewport.setAttribute('role', 'group');
            viewport.setAttribute('aria-roledescription', 'canvas');
            viewport.setAttribute('aria-label', this.str('label', 'Node editor'));
            const world = moments.make('div', 'usa-nodes-world');
            const svg = document.createElementNS(SVG, 'svg');
            svg.setAttribute('class', 'usa-nodes-wires');
            const ghost = document.createElementNS(SVG, 'path');
            ghost.setAttribute('class', 'usa-nodes-ghost');
            svg.append(ghost);
            world.append(svg);
            viewport.append(world);
            const tools = moments.make('div', 'usa-nodes-tools');
            const fitBtn = moments.make('button', 'usa-nodes-btn', words.fit);
            fitBtn.type = 'button';
            const zoomText = moments.make('span', 'usa-nodes-zoom', '100%');
            tools.append(fitBtn, zoomText);
            const live = moments.make('p', 'usa-sp-sr');
            live.setAttribute('aria-live', 'polite');
            root.append(viewport, tools, live);
            this.append(root);
            let graph = spatialKit27$1.parseGraph(this.str('graph'));
            let view = { x: 24, y: 24, scale: 1, rotate: 0 };
            const nodeEls = new Map();
            const wireEls = new Map();
            const say = (t) => {
                live.textContent = '';
                live.textContent = t;
            };
            const titleOf = (id) => graph.nodes.find((n) => n.id === id)?.title ?? id;
            const write = () => {
                this._quiet = true;
                try {
                    this.setAttribute('graph', JSON.stringify(graph));
                }
                finally {
                    this._quiet = false;
                }
                this.emit('change', { graph: structuredCloneSafe(graph) });
            };
            const applyView = () => {
                world.style.transform = `translate(${view.x.toFixed(2)}px, ${view.y.toFixed(2)}px) scale(${view.scale.toFixed(4)})`;
                zoomText.textContent = `${Math.round(view.scale * 100)}%`;
                root.style.setProperty('--grid-step', `${(grid || 16) * view.scale}px`);
                root.style.setProperty('--grid-x', `${view.x.toFixed(1)}px`);
                root.style.setProperty('--grid-y', `${view.y.toFixed(1)}px`);
            };
            // ----- nodes
            const portEl = (n, p, side) => {
                const b = moments.make('button', `usa-port usa-port-${side}`);
                b.type = 'button';
                b.dataset.node = n.id;
                b.dataset.port = p;
                b.dataset.side = side;
                b.setAttribute('aria-label', spatialKit27$1.fillText(side === 'in' ? words.input : words.output, { port: p, node: n.title }));
                const dot = moments.make('span', 'usa-port-dot');
                dot.setAttribute('aria-hidden', 'true');
                b.append(dot, moments.make('span', 'usa-port-name', p));
                return b;
            };
            const buildNode = (n) => {
                const el = moments.make('div', 'usa-node');
                el.dataset.id = n.id;
                el.setAttribute('role', 'group');
                el.setAttribute('aria-label', n.title);
                const head = moments.make('button', 'usa-node-title', n.title);
                head.type = 'button';
                head.setAttribute('aria-roledescription', 'movable node');
                head.setAttribute('aria-keyshortcuts', 'ArrowUp ArrowDown ArrowLeft ArrowRight');
                const body = moments.make('div', 'usa-node-ports');
                const ins = moments.make('div', 'usa-node-in');
                const outs = moments.make('div', 'usa-node-out');
                n.inputs.forEach((p) => ins.append(portEl(n, p, 'in')));
                n.outputs.forEach((p) => outs.append(portEl(n, p, 'out')));
                body.append(ins, outs);
                el.append(head, body);
                world.append(el);
                nodeEls.set(n.id, el);
                return el;
            };
            const place = (n) => {
                const el = nodeEls.get(n.id);
                if (el)
                    el.style.transform = `translate(${n.x}px, ${n.y}px)`;
            };
            // a port's centre in world coordinates (ids and port names are cleaned to letters, digits, _ and -, so they are safe in a selector)
            const portAt = (node, port, side) => {
                const b = world.querySelector(`.usa-port-${side}[data-node="${(node)}"][data-port="${(port)}"] .usa-port-dot`);
                const w = world.getBoundingClientRect();
                if (!b)
                    return { x: 0, y: 0 };
                const r = b.getBoundingClientRect();
                return { x: (r.left + r.width / 2 - w.left) / view.scale, y: (r.top + r.height / 2 - w.top) / view.scale };
            };
            const drawWires = () => {
                for (const e of graph.edges) {
                    const p = wireEls.get(spatialKit27$1.edgeKey(e));
                    if (!p)
                        continue;
                    const a = portAt(e.from, e.out, 'out');
                    const b = portAt(e.to, e.in, 'in');
                    p.setAttribute('d', spatialKit27$1.wire(a.x, a.y, b.x, b.y));
                }
            };
            const markPorts = () => {
                world.querySelectorAll('.usa-port').forEach((b) => b.removeAttribute('data-linked'));
                for (const e of graph.edges) {
                    world.querySelector(`.usa-port-out[data-node="${(e.from)}"][data-port="${(e.out)}"]`)?.setAttribute('data-linked', '');
                    world.querySelector(`.usa-port-in[data-node="${(e.to)}"][data-port="${(e.in)}"]`)?.setAttribute('data-linked', '');
                }
            };
            const buildWires = () => {
                const keep = new Set(graph.edges.map(spatialKit27$1.edgeKey));
                for (const [k, p] of wireEls)
                    if (!keep.has(k)) {
                        p.remove();
                        wireEls.delete(k);
                    }
                for (const e of graph.edges) {
                    const k = spatialKit27$1.edgeKey(e);
                    if (wireEls.has(k))
                        continue;
                    const p = document.createElementNS(SVG, 'path');
                    p.setAttribute('class', 'usa-wire');
                    p.setAttribute('tabindex', '0');
                    p.setAttribute('role', 'button');
                    p.setAttribute('aria-label', spatialKit27$1.fillText(words.wire, { from: titleOf(e.from), out: e.out, to: titleOf(e.to), in: e.in }));
                    p.dataset.key = k;
                    svg.insertBefore(p, ghost);
                    wireEls.set(k, p);
                }
                markPorts();
                drawWires();
            };
            const build = () => {
                for (const el of nodeEls.values())
                    el.remove();
                nodeEls.clear();
                for (const p of wireEls.values())
                    p.remove();
                wireEls.clear();
                graph.nodes.forEach((n) => place((buildNode(n), n)));
                buildWires();
            };
            // ----- connecting
            const tryConnect = (e, announce = true) => {
                const from = graph.nodes.find((n) => n.id === e.from);
                const to = graph.nodes.find((n) => n.id === e.to);
                const reject = (reason, text) => {
                    this.emit('reject', { reason, from: e.from, to: e.to });
                    if (announce)
                        say(text);
                    const el = nodeEls.get(e.to);
                    if (el && !this.reduced)
                        el.animate?.([{ transform: el.style.transform + ' translateX(0)' }, { transform: el.style.transform + ' translateX(-5px)' }, { transform: el.style.transform + ' translateX(5px)' }, { transform: el.style.transform + ' translateX(0)' }], { duration: 260 });
                    microKit16.tick(this, [8, 40, 8]);
                    return false;
                };
                if (!from || !to || !from.outputs.includes(e.out) || !to.inputs.includes(e.in))
                    return reject('invalid', words.invalid);
                if (e.from === e.to)
                    return reject('self', words.self_);
                if (graph.edges.some((x) => spatialKit27$1.edgeKey(x) === spatialKit27$1.edgeKey(e)))
                    return reject('duplicate', words.duplicate);
                // an input takes one wire: the old one goes
                const replaced = graph.edges.find((x) => x.to === e.to && x.in === e.in) ?? null;
                const rest = graph.edges.filter((x) => x !== replaced);
                if (spatialKit27$1.makesCycle(rest, e.from, e.to))
                    return reject('cycle', words.loop);
                graph = { nodes: graph.nodes, edges: [...rest, { from: e.from, out: e.out, to: e.to, in: e.in }] };
                buildWires();
                const p = wireEls.get(spatialKit27$1.edgeKey(e));
                if (p && !this.reduced) {
                    const len = p.getTotalLength?.() || 0;
                    if (len)
                        p.animate?.([{ strokeDasharray: `${len}`, strokeDashoffset: `${len}` }, { strokeDasharray: `${len}`, strokeDashoffset: '0' }], { duration: 360, easing: 'ease-out' });
                }
                microKit16.tick(this, 8);
                if (announce)
                    say(spatialKit27$1.fillText(words.connected, { from: from.title, out: e.out, to: to.title, in: e.in }));
                this.emit('connect', { edge: { ...e }, replaced });
                write();
                return true;
            };
            const drop = (e) => {
                const k = spatialKit27$1.edgeKey(e);
                if (!graph.edges.some((x) => spatialKit27$1.edgeKey(x) === k))
                    return;
                graph = { nodes: graph.nodes, edges: graph.edges.filter((x) => spatialKit27$1.edgeKey(x) !== k) };
                buildWires();
                say(spatialKit27$1.fillText(words.removed, { from: titleOf(e.from), to: titleOf(e.to) }));
                this.emit('disconnect', { edge: { ...e } });
                write();
            };
            // ----- view
            const fit = () => {
                if (!graph.nodes.length) {
                    view = { x: 24, y: 24, scale: 1, rotate: 0 };
                    return applyView();
                }
                const vr = viewport.getBoundingClientRect();
                const w = vr.width || 600;
                const h = vr.height || 360;
                let minX = Infinity;
                let minY = Infinity;
                let maxX = -Infinity;
                let maxY = -Infinity;
                for (const n of graph.nodes) {
                    const el = nodeEls.get(n.id);
                    minX = Math.min(minX, n.x);
                    minY = Math.min(minY, n.y);
                    maxX = Math.max(maxX, n.x + (el?.offsetWidth || 160));
                    maxY = Math.max(maxY, n.y + (el?.offsetHeight || 80));
                }
                const s = Math.max(0.4, Math.min(1.25, Math.min((w - 48) / (maxX - minX || 1), (h - 48) / (maxY - minY || 1))));
                view = { x: (w - (maxX - minX) * s) / 2 - minX * s, y: (h - (maxY - minY) * s) / 2 - minY * s, scale: s, rotate: 0 };
                applyView();
            };
            const zoomAt = (factor, px, py) => {
                view = spatialKit27$1.zoomAbout(view, factor, px, py, 0.4, 2.5);
                applyView();
            };
            this._api = {
                get: () => structuredCloneSafe(graph),
                set: (g) => {
                    graph = g;
                    build();
                },
                connect: (e) => tryConnect({ from: String(e?.from ?? ''), out: String(e?.out ?? ''), to: String(e?.to ?? ''), in: String(e?.in ?? '') }, false),
                disconnect: (e) => drop({ from: String(e?.from ?? ''), out: String(e?.out ?? ''), to: String(e?.to ?? ''), in: String(e?.in ?? '') }),
                fit,
            };
            let drag = null;
            const touches = new Map();
            let pinch = null;
            const local = (e) => {
                const r = viewport.getBoundingClientRect();
                return { x: e.clientX - r.left, y: e.clientY - r.top };
            };
            const toWorld = (e) => {
                const p = local(e);
                return { x: (p.x - view.x) / view.scale, y: (p.y - view.y) / view.scale };
            };
            const capture = (el, id) => {
                try {
                    el.setPointerCapture(id);
                }
                catch {
                    /* gone */
                }
            };
            this.listen(viewport, 'pointerdown', (e) => {
                if (e.pointerType === 'mouse' && e.button !== 0)
                    return;
                if (e.pointerType === 'touch') {
                    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
                    if (touches.size === 2) {
                        const [a, b] = [...touches.values()];
                        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, scale: view.scale };
                        drag = null;
                        return;
                    }
                }
                if (drag)
                    return;
                const t = e.target;
                const head = t.closest?.('.usa-node-title');
                const out = t.closest?.('.usa-port-out');
                if (head) {
                    const id = head.closest('.usa-node').dataset.id ?? '';
                    const n = graph.nodes.find((x) => x.id === id);
                    if (n)
                        drag = { kind: 'node', id, pointer: e.pointerId, x0: e.clientX, y0: e.clientY, nx: n.x, ny: n.y, on: false, el: head };
                }
                else if (out) {
                    drag = { kind: 'wire', node: out.dataset.node ?? '', port: out.dataset.port ?? '', pointer: e.pointerId, on: false, el: out, x0: e.clientX, y0: e.clientY };
                }
                else if (!t.closest?.('.usa-node, .usa-wire')) {
                    drag = { kind: 'pan', pointer: e.pointerId, x0: e.clientX, y0: e.clientY, vx: view.x, vy: view.y, on: false, el: viewport };
                }
            });
            this.listen(viewport, 'pointermove', (e) => {
                if (touches.has(e.pointerId))
                    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
                if (pinch && touches.size >= 2) {
                    const [a, b] = [...touches.values()];
                    const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
                    const r = viewport.getBoundingClientRect();
                    view = spatialKit27$1.zoomAbout(view, (pinch.scale * (d / pinch.d)) / view.scale, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, 0.4, 2.5);
                    applyView();
                    return;
                }
                if (!drag || e.pointerId !== drag.pointer)
                    return;
                const dx = e.clientX - drag.x0;
                const dy = e.clientY - drag.y0;
                if (!drag.on) {
                    if (Math.hypot(dx, dy) < 4)
                        return;
                    drag.on = true;
                    capture(drag.el, e.pointerId);
                    root.dataset.drag = drag.kind;
                }
                e.preventDefault();
                if (drag.kind === 'pan') {
                    view = { ...view, x: drag.vx + dx, y: drag.vy + dy };
                    applyView();
                }
                else if (drag.kind === 'node') {
                    const n = graph.nodes.find((x) => x.id === drag.id);
                    if (!n)
                        return;
                    n.x = drag.nx + dx / view.scale;
                    n.y = drag.ny + dy / view.scale;
                    place(n);
                    drawWires();
                }
                else {
                    const a = portAt(drag.node, drag.port, 'out');
                    const b = toWorld(e);
                    ghost.setAttribute('d', spatialKit27$1.wire(a.x, a.y, b.x, b.y));
                    // light up the input under the pointer
                    const hit = document.elementFromPoint?.(e.clientX, e.clientY)?.closest?.('.usa-port-in');
                    world.querySelectorAll('.usa-port-in[data-target]').forEach((x) => x !== hit && x.removeAttribute('data-target'));
                    hit?.setAttribute('data-target', '');
                }
            });
            const end = (e) => {
                touches.delete(e.pointerId);
                if (touches.size < 2)
                    pinch = null;
                if (!drag || e.pointerId !== drag.pointer)
                    return;
                const d = drag;
                drag = null;
                delete root.dataset.drag;
                if (d.el.hasPointerCapture?.(e.pointerId))
                    d.el.releasePointerCapture(e.pointerId);
                if (!d.on)
                    return;
                if (d.kind === 'node') {
                    const n = graph.nodes.find((x) => x.id === d.id);
                    if (!n)
                        return;
                    n.x = spatialKit27$1.snapGrid(n.x, grid);
                    n.y = spatialKit27$1.snapGrid(n.y, grid);
                    place(n);
                    drawWires();
                    this.emit('move', { id: n.id, x: n.x, y: n.y });
                    write();
                    // a drag is not a click on the title
                    d.el.toggleAttribute('data-just-moved', true);
                    setTimeout(() => d.el.removeAttribute('data-just-moved'), 0);
                }
                else if (d.kind === 'wire') {
                    ghost.setAttribute('d', '');
                    world.querySelectorAll('.usa-port-in[data-target]').forEach((x) => x.removeAttribute('data-target'));
                    if (e.type !== 'pointerup')
                        return;
                    const hit = document.elementFromPoint?.(e.clientX, e.clientY)?.closest?.('.usa-port-in');
                    if (hit?.dataset.node)
                        tryConnect({ from: d.node, out: d.port, to: hit.dataset.node, in: hit.dataset.port ?? '' });
                }
            };
            this.listen(viewport, 'pointerup', end);
            this.listen(viewport, 'pointercancel', end);
            this.listen(viewport, 'lostpointercapture', (e) => drag?.pointer === e.pointerId && end(e));
            this.listen(window, 'blur', () => {
                drag = null;
                pinch = null;
                touches.clear();
                ghost.setAttribute('d', '');
                delete root.dataset.drag;
            });
            this.listen(viewport, 'wheel', (e) => {
                if (!e.ctrlKey && !e.metaKey)
                    return;
                e.preventDefault();
                const r = viewport.getBoundingClientRect();
                zoomAt(Math.exp(-e.deltaY * 0.0025), e.clientX - r.left, e.clientY - r.top);
            }, { passive: false });
            // ----- keyboard
            let pending = null;
            const clearPending = () => {
                pending = null;
                world.querySelectorAll('.usa-port[data-pending]').forEach((x) => x.removeAttribute('data-pending'));
                root.removeAttribute('data-connecting');
            };
            this.listen(viewport, 'keydown', (e) => {
                const t = e.target;
                if (e.key === 'Escape' && pending) {
                    e.preventDefault();
                    clearPending();
                    say(words.cancelled);
                    return;
                }
                const head = t.closest?.('.usa-node-title');
                if (head) {
                    const id = head.closest('.usa-node').dataset.id ?? '';
                    const n = graph.nodes.find((x) => x.id === id);
                    const step = (grid || 8) * (e.shiftKey ? 4 : 1);
                    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
                    if (!n || !d)
                        return;
                    e.preventDefault();
                    n.x = spatialKit27$1.snapGrid(n.x + d[0], grid);
                    n.y = spatialKit27$1.snapGrid(n.y + d[1], grid);
                    place(n);
                    drawWires();
                    this.emit('move', { id: n.id, x: n.x, y: n.y });
                    write();
                    return;
                }
                if (t.classList?.contains('usa-wire') && (e.key === 'Delete' || e.key === 'Backspace')) {
                    e.preventDefault();
                    const k = t.dataset.key;
                    const edge = graph.edges.find((x) => spatialKit27$1.edgeKey(x) === k);
                    if (edge)
                        drop(edge);
                    viewport.focus();
                    return;
                }
                if (t === viewport) {
                    const pan = e.shiftKey ? 120 : 40;
                    const r = viewport.getBoundingClientRect();
                    const keys = {
                        ArrowLeft: () => ((view = { ...view, x: view.x + pan }), applyView()),
                        ArrowRight: () => ((view = { ...view, x: view.x - pan }), applyView()),
                        ArrowUp: () => ((view = { ...view, y: view.y + pan }), applyView()),
                        ArrowDown: () => ((view = { ...view, y: view.y - pan }), applyView()),
                        '+': () => zoomAt(1.2, r.width / 2, r.height / 2),
                        '=': () => zoomAt(1.2, r.width / 2, r.height / 2),
                        '-': () => zoomAt(1 / 1.2, r.width / 2, r.height / 2),
                        '0': fit,
                    };
                    const fn = keys[e.key];
                    if (fn) {
                        e.preventDefault();
                        fn();
                    }
                }
            });
            // Enter / Space on a port (or a click) starts and finishes a connection
            this.listen(world, 'click', (e) => {
                const port = e.target.closest?.('.usa-port');
                if (!port)
                    return;
                const node = port.dataset.node ?? '';
                const name = port.dataset.port ?? '';
                if (port.dataset.side === 'out') {
                    clearPending();
                    pending = { node, port: name };
                    port.toggleAttribute('data-pending', true);
                    root.toggleAttribute('data-connecting', true);
                    say(spatialKit27$1.fillText(words.connecting, { node: titleOf(node), port: name }));
                }
                else if (pending) {
                    const p = pending;
                    clearPending();
                    tryConnect({ from: p.node, out: p.port, to: node, in: name });
                }
                else
                    say(words.pick);
            });
            this.listen(svg, 'dblclick', (e) => {
                const k = e.target.dataset?.key;
                const edge = graph.edges.find((x) => spatialKit27$1.edgeKey(x) === k);
                if (edge)
                    drop(edge);
            });
            this.listen(fitBtn, 'click', fit);
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => drawWires());
                ro.observe(world);
                this.onCleanup(() => ro.disconnect());
            }
            build();
            applyView();
            this.onCleanup(() => {
                root.remove();
                nodeEls.clear();
                wireEls.clear();
                this._api = null;
            });
        }
    }, { id: 'spatial-kit-27', text: spatialKit27.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}
/** A deep copy of a plain graph (no structuredClone in older engines). */
function structuredCloneSafe(g) {
    return { nodes: g.nodes.map((n) => ({ ...n, inputs: [...n.inputs], outputs: [...n.outputs] })), edges: g.edges.map((e) => ({ ...e })) };
}

exports.defineNodeCanvas = defineNodeCanvas;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/node-canvas.cjs.map