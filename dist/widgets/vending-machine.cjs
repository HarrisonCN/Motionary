'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var machineKit32$1 = require('../chunks/machine-kit-32-DnBGaL0p.cjs');
var machineKit32 = require('../chunks/machine-kit-32-ClZ7sCQc.cjs');

const ITEMS = 'Water:1.5|Cola:2|Juice:2.5|Crisps:1|Gum:0.5|Chocolate:2:0';
function defineVendingMachine(tag = 'usa-vending-machine') {
    const ctor = base.defineElement(tag, (Base) => class VendingMachine extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['items', 'cols', 'coins', 'currency', 'label', 'disabled', 'haptics'];
        }
        get credit() {
            return this._api?.credit() ?? 0;
        }
        get items() {
            return this._api?.items() ?? machineKit32$1.parseItems(this.getAttribute('items') ?? ITEMS, this.num('cols', 3));
        }
        get tray() {
            return this._api?.tray() ?? [];
        }
        insert(coin) {
            this._api?.insert(coin);
        }
        choose(code) {
            this._api?.choose(code);
        }
        refund() {
            this._api?.refund();
        }
        take() {
            this._api?.take();
        }
        mount() {
            const disabled = this.flag('disabled');
            const cols = Math.min(6, Math.max(1, Math.round(this.num('cols', 3))));
            const items = machineKit32$1.parseItems(this.getAttribute('items') ?? ITEMS, cols);
            const coins = this.str('coins', '0.5 1 2').split(/[\s,|]+/).map(Number).filter((c) => c > 0 && Number.isFinite(c)).slice(0, 5);
            if (!coins.length)
                coins.push(1);
            const sign = this.str('currency', '').slice(0, 3);
            const cash = (n) => machineKit32$1.money(n, sign);
            let credit = 0;
            let code = '';
            const tray = [];
            const cup = [];
            const root = moments.make('div', 'usa-machine usa-vend');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Vending machine'));
            root.style.setProperty('--cols', String(cols));
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const glass = moments.make('div', 'usa-vend-glass');
            const slots = items.map((it) => {
                const b = moments.make('button', 'usa-vend-slot');
                b.type = 'button';
                b.dataset.code = it.code;
                const goods = moments.make('span', 'usa-vend-goods');
                goods.setAttribute('aria-hidden', 'true');
                const name = moments.make('span', 'usa-vend-name', it.name);
                const tagEl = moments.make('span', 'usa-vend-tag usa-machine-mono', `${it.code} · ${cash(it.price)}`);
                b.append(goods, name, tagEl);
                if (disabled)
                    b.disabled = true;
                glass.append(b);
                return { b, goods };
            });
            const side = moments.make('div', 'usa-vend-side');
            const display = moments.make('output', 'usa-vend-display usa-machine-mono');
            display.setAttribute('aria-live', 'polite');
            const pad = moments.make('div', 'usa-vend-pad');
            pad.setAttribute('role', 'group');
            pad.setAttribute('aria-label', 'Keypad');
            const rows = Math.ceil(items.length / cols);
            const padKeys = [...Array.from({ length: rows }, (_, i) => String.fromCharCode(65 + i)), ...Array.from({ length: cols }, (_, i) => String(i + 1)), 'C'];
            for (const k of padKeys) {
                const b = moments.make('button', 'usa-vend-key', k);
                b.type = 'button';
                b.dataset.key = k;
                if (k === 'C')
                    b.setAttribute('aria-label', 'Clear code');
                if (disabled)
                    b.disabled = true;
                pad.append(b);
            }
            const coinRow = moments.make('div', 'usa-vend-coins');
            coinRow.setAttribute('role', 'group');
            coinRow.setAttribute('aria-label', 'Insert a coin');
            for (const c of coins) {
                const b = moments.make('button', 'usa-vend-coin usa-machine-mono', cash(c));
                b.type = 'button';
                b.dataset.coin = String(c);
                b.setAttribute('aria-label', `Insert ${cash(c)}`);
                if (disabled)
                    b.disabled = true;
                coinRow.append(b);
            }
            const refundBtn = moments.make('button', 'usa-machine-pill', 'Coin return');
            refundBtn.type = 'button';
            if (disabled)
                refundBtn.disabled = true;
            const cupEl = moments.make('span', 'usa-vend-cup usa-machine-mono');
            cupEl.setAttribute('aria-label', 'Coin cup');
            side.append(display, pad, coinRow, refundBtn, cupEl);
            const trayEl = moments.make('div', 'usa-vend-tray');
            const trayItems = moments.make('span', 'usa-vend-tray-items');
            trayItems.setAttribute('aria-live', 'polite');
            const takeBtn = moments.make('button', 'usa-machine-pill', 'Take');
            takeBtn.type = 'button';
            trayEl.append(trayItems, takeBtn);
            root.append(glass, side, trayEl);
            this.append(root);
            const say = (text) => {
                display.textContent = text;
            };
            const idle = () => (credit > 0 ? `Credit ${cash(credit)}` : 'Insert coins');
            const draw = () => {
                items.forEach((it, i) => {
                    const s = slots[i];
                    s.goods.style.setProperty('--stock', String(Math.min(it.stock, 5)));
                    s.b.toggleAttribute('data-empty', it.stock <= 0);
                    s.b.toggleAttribute('data-afford', credit > 0 && machineKit32$1.vendCheck(credit, it) === 'ok');
                    s.b.setAttribute('aria-label', `${it.code}, ${it.name}, ${cash(it.price)}, ${it.stock > 0 ? `${it.stock} left` : 'sold out'}`);
                });
                refundBtn.disabled = disabled || credit <= 0;
                trayItems.textContent = tray.join(', ');
                takeBtn.hidden = !tray.length && !cup.length;
                cupEl.textContent = cup.length ? cup.map(cash).join(' + ') : '';
            };
            say(idle());
            draw();
            const insert = (c) => {
                if (disabled || !coins.includes(c))
                    return;
                credit = Math.round((credit + c) * 100) / 100;
                code = '';
                say(idle());
                draw();
                microKit16.tick(this, 6);
                this.emit('credit', { coin: c, credit });
            };
            const drop = (i) => {
                const g = slots[i].goods;
                if (this.reduced)
                    return;
                g.removeAttribute('data-drop');
                void g.offsetWidth;
                g.toggleAttribute('data-drop', true);
            };
            const choose = (raw) => {
                if (disabled)
                    return;
                const want = String(raw).trim().toUpperCase();
                const i = items.findIndex((it) => it.code === want);
                code = '';
                if (i < 0) {
                    say(`No slot ${want}`);
                    return;
                }
                const it = items[i];
                const verdict = machineKit32$1.vendCheck(credit, it);
                if (verdict !== 'ok') {
                    const need = Math.max(0, Math.round((it.price - credit) * 100) / 100);
                    say(verdict === 'empty' ? `${it.code} sold out` : `${it.name} ${cash(it.price)}: insert ${cash(need)} more`);
                    microKit16.tick(this, [20, 40, 20]);
                    this.emit('refuse', { code: it.code, reason: verdict, need: verdict === 'empty' ? 0 : need });
                    return;
                }
                it.stock -= 1;
                const change = Math.round((credit - it.price) * 100) / 100;
                const back = machineKit32$1.changeCoins(change, coins);
                credit = 0;
                cup.push(...back);
                tray.push(it.name);
                drop(i);
                say(change > 0 ? `Enjoy! Change ${cash(change)}` : 'Enjoy!');
                draw();
                microKit16.tick(this, [10, 30, 10, 30, 10]);
                this.emit('vend', { code: it.code, name: it.name, price: it.price, change, coins: back });
            };
            const key = (k) => {
                if (disabled)
                    return;
                if (k === 'C') {
                    code = '';
                    say(idle());
                    return;
                }
                if (/^[A-Z]$/.test(k))
                    code = k;
                else if (code)
                    code += k;
                else {
                    say('Letter first');
                    return;
                }
                if (code.length >= 2)
                    choose(code);
                else
                    say(`${code}_`);
            };
            const refund = () => {
                if (disabled || credit <= 0)
                    return;
                const amount = credit;
                const back = machineKit32$1.changeCoins(amount, coins);
                credit = 0;
                cup.push(...back);
                say(`Returned ${cash(amount)}`);
                draw();
                microKit16.tick(this, 8);
                this.emit('refund', { amount, coins: back });
            };
            const take = () => {
                if (!tray.length && !cup.length)
                    return;
                const got = tray.splice(0);
                cup.length = 0;
                draw();
                say(idle());
                this.emit('take', { items: got });
            };
            this._api = { credit: () => credit, items: () => items.map((it) => ({ ...it })), tray: () => tray.slice(), insert, choose, refund, take };
            this.listen(glass, 'click', (e) => {
                const b = e.target.closest('button');
                if (b?.dataset.code)
                    choose(b.dataset.code);
            });
            this.listen(pad, 'click', (e) => {
                const b = e.target.closest('button');
                if (b?.dataset.key)
                    key(b.dataset.key);
            });
            this.listen(coinRow, 'click', (e) => {
                const b = e.target.closest('button');
                if (b?.dataset.coin)
                    insert(Number(b.dataset.coin));
            });
            this.listen(refundBtn, 'click', refund);
            this.listen(takeBtn, 'click', take);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'machine-kit-32', text: machineKit32.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineVendingMachine = defineVendingMachine;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/vending-machine.cjs.map