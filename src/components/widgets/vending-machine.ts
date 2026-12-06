import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { changeCoins, money, parseItems, vendCheck, type VendItem } from './machine-kit-32';
import css from './machine-kit-32.css?raw';

/**
 * A vending machine. Put coins in, then choose a slot, either by pressing it behind the glass or by typing its code on
 * the keypad (a letter, then a number). With enough money the spiral turns, the item drops into the tray and the change
 * falls into the coin cup; with too little the display says how much more; an empty slot says Sold out. Coin return
 * gives the money back. Take empties the tray. Every part is a real `button`; the display is a live region. Under
 * reduced motion the item lands in the tray without falling.
 *
 * Attributes: `items` (`Water:1.5|Cola:2|Juice:2.5:0`, name:price[:stock], stock 3 when left out), `cols` (slots to a
 * row, 3), `coins` (the coins it takes, `0.5 1 2`), `currency` (a sign before prices, none), `label` (Vending machine),
 * `disabled`, `haptics`. Colours `--usa-vending-body`, `--usa-vending-glass`, `--usa-vending-display`.
 * Events: `usa:credit` ({ coin, credit }), `usa:vend` ({ code, name, price, change, coins }), `usa:refuse`
 * ({ code, reason, need }) with `reason` `short` or `empty`, `usa:refund` ({ amount, coins }), `usa:take` ({ items }).
 * Properties: `credit`, `items` (the slots with their stock), `tray` (names waiting in the tray). Methods:
 * `insert(coin)`, `choose(code)`, `refund()`, `take()`.
 */
export interface UsaVendingMachineElement extends UsaElement {
  readonly credit: number;
  readonly items: VendItem[];
  readonly tray: string[];
  insert(coin: number): void;
  choose(code: string): void;
  refund(): void;
  take(): void;
}

const ITEMS = 'Water:1.5|Cola:2|Juice:2.5|Crisps:1|Gum:0.5|Chocolate:2:0';

export function defineVendingMachine(tag = 'usa-vending-machine'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class VendingMachine extends Base {
    static get observedAttributes(): string[] {
      return ['items', 'cols', 'coins', 'currency', 'label', 'disabled', 'haptics'];
    }
    private _api: { credit: () => number; items: () => VendItem[]; tray: () => string[]; insert: (c: number) => void; choose: (code: string) => void; refund: () => void; take: () => void } | null = null;
    get credit(): number {
      return this._api?.credit() ?? 0;
    }
    get items(): VendItem[] {
      return this._api?.items() ?? parseItems(this.getAttribute('items') ?? ITEMS, this.num('cols', 3));
    }
    get tray(): string[] {
      return this._api?.tray() ?? [];
    }
    insert(coin: number): void {
      this._api?.insert(coin);
    }
    choose(code: string): void {
      this._api?.choose(code);
    }
    refund(): void {
      this._api?.refund();
    }
    take(): void {
      this._api?.take();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const cols = Math.min(6, Math.max(1, Math.round(this.num('cols', 3))));
      const items = parseItems(this.getAttribute('items') ?? ITEMS, cols);
      const coins = (this.str('coins', '0.5 1 2').split(/[\s,|]+/).map(Number).filter((c) => c > 0 && Number.isFinite(c)) as number[]).slice(0, 5);
      if (!coins.length) coins.push(1);
      const sign = this.str('currency', '').slice(0, 3);
      const cash = (n: number) => money(n, sign);
      let credit = 0;
      let code = '';
      const tray: string[] = [];
      const cup: number[] = [];

      const root = make('div', 'usa-machine usa-vend');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('label', 'Vending machine'));
      root.style.setProperty('--cols', String(cols));
      if (disabled) root.toggleAttribute('data-disabled', true);
      const glass = make('div', 'usa-vend-glass');
      const slots = items.map((it) => {
        const b = make('button', 'usa-vend-slot') as HTMLButtonElement;
        b.type = 'button';
        b.dataset.code = it.code;
        const goods = make('span', 'usa-vend-goods');
        goods.setAttribute('aria-hidden', 'true');
        const name = make('span', 'usa-vend-name', it.name);
        const tagEl = make('span', 'usa-vend-tag usa-machine-mono', `${it.code} · ${cash(it.price)}`);
        b.append(goods, name, tagEl);
        if (disabled) b.disabled = true;
        glass.append(b);
        return { b, goods };
      });
      const side = make('div', 'usa-vend-side');
      const display = make('output', 'usa-vend-display usa-machine-mono');
      display.setAttribute('aria-live', 'polite');
      const pad = make('div', 'usa-vend-pad');
      pad.setAttribute('role', 'group');
      pad.setAttribute('aria-label', 'Keypad');
      const rows = Math.ceil(items.length / cols);
      const padKeys = [...Array.from({ length: rows }, (_, i) => String.fromCharCode(65 + i)), ...Array.from({ length: cols }, (_, i) => String(i + 1)), 'C'];
      for (const k of padKeys) {
        const b = make('button', 'usa-vend-key', k) as HTMLButtonElement;
        b.type = 'button';
        b.dataset.key = k;
        if (k === 'C') b.setAttribute('aria-label', 'Clear code');
        if (disabled) b.disabled = true;
        pad.append(b);
      }
      const coinRow = make('div', 'usa-vend-coins');
      coinRow.setAttribute('role', 'group');
      coinRow.setAttribute('aria-label', 'Insert a coin');
      for (const c of coins) {
        const b = make('button', 'usa-vend-coin usa-machine-mono', cash(c)) as HTMLButtonElement;
        b.type = 'button';
        b.dataset.coin = String(c);
        b.setAttribute('aria-label', `Insert ${cash(c)}`);
        if (disabled) b.disabled = true;
        coinRow.append(b);
      }
      const refundBtn = make('button', 'usa-machine-pill', 'Coin return') as HTMLButtonElement;
      refundBtn.type = 'button';
      if (disabled) refundBtn.disabled = true;
      const cupEl = make('span', 'usa-vend-cup usa-machine-mono');
      cupEl.setAttribute('aria-label', 'Coin cup');
      side.append(display, pad, coinRow, refundBtn, cupEl);
      const trayEl = make('div', 'usa-vend-tray');
      const trayItems = make('span', 'usa-vend-tray-items');
      trayItems.setAttribute('aria-live', 'polite');
      const takeBtn = make('button', 'usa-machine-pill', 'Take') as HTMLButtonElement;
      takeBtn.type = 'button';
      trayEl.append(trayItems, takeBtn);
      root.append(glass, side, trayEl);
      this.append(root);

      const say = (text: string) => {
        display.textContent = text;
      };
      const idle = () => (credit > 0 ? `Credit ${cash(credit)}` : 'Insert coins');
      const draw = () => {
        items.forEach((it, i) => {
          const s = slots[i];
          s.goods.style.setProperty('--stock', String(Math.min(it.stock, 5)));
          s.b.toggleAttribute('data-empty', it.stock <= 0);
          s.b.toggleAttribute('data-afford', credit > 0 && vendCheck(credit, it) === 'ok');
          s.b.setAttribute('aria-label', `${it.code}, ${it.name}, ${cash(it.price)}, ${it.stock > 0 ? `${it.stock} left` : 'sold out'}`);
        });
        refundBtn.disabled = disabled || credit <= 0;
        trayItems.textContent = tray.join(', ');
        takeBtn.hidden = !tray.length && !cup.length;
        cupEl.textContent = cup.length ? cup.map(cash).join(' + ') : '';
      };
      say(idle());
      draw();
      const insert = (c: number) => {
        if (disabled || !coins.includes(c)) return;
        credit = Math.round((credit + c) * 100) / 100;
        code = '';
        say(idle());
        draw();
        tick(this, 6);
        this.emit('credit', { coin: c, credit });
      };
      const drop = (i: number) => {
        const g = slots[i].goods;
        if (this.reduced) return;
        g.removeAttribute('data-drop');
        void g.offsetWidth;
        g.toggleAttribute('data-drop', true);
      };
      const choose = (raw: string) => {
        if (disabled) return;
        const want = String(raw).trim().toUpperCase();
        const i = items.findIndex((it) => it.code === want);
        code = '';
        if (i < 0) {
          say(`No slot ${want}`);
          return;
        }
        const it = items[i];
        const verdict = vendCheck(credit, it);
        if (verdict !== 'ok') {
          const need = Math.max(0, Math.round((it.price - credit) * 100) / 100);
          say(verdict === 'empty' ? `${it.code} sold out` : `${it.name} ${cash(it.price)}: insert ${cash(need)} more`);
          tick(this, [20, 40, 20]);
          this.emit('refuse', { code: it.code, reason: verdict, need: verdict === 'empty' ? 0 : need });
          return;
        }
        it.stock -= 1;
        const change = Math.round((credit - it.price) * 100) / 100;
        const back = changeCoins(change, coins);
        credit = 0;
        cup.push(...back);
        tray.push(it.name);
        drop(i);
        say(change > 0 ? `Enjoy! Change ${cash(change)}` : 'Enjoy!');
        draw();
        tick(this, [10, 30, 10, 30, 10]);
        this.emit('vend', { code: it.code, name: it.name, price: it.price, change, coins: back });
      };
      const key = (k: string) => {
        if (disabled) return;
        if (k === 'C') {
          code = '';
          say(idle());
          return;
        }
        if (/^[A-Z]$/.test(k)) code = k;
        else if (code) code += k;
        else {
          say('Letter first');
          return;
        }
        if (code.length >= 2) choose(code);
        else say(`${code}_`);
      };
      const refund = () => {
        if (disabled || credit <= 0) return;
        const amount = credit;
        const back = changeCoins(amount, coins);
        credit = 0;
        cup.push(...back);
        say(`Returned ${cash(amount)}`);
        draw();
        tick(this, 8);
        this.emit('refund', { amount, coins: back });
      };
      const take = () => {
        if (!tray.length && !cup.length) return;
        const got = tray.splice(0);
        cup.length = 0;
        draw();
        say(idle());
        this.emit('take', { items: got });
      };
      this._api = { credit: () => credit, items: () => items.map((it) => ({ ...it })), tray: () => tray.slice(), insert, choose, refund, take };

      this.listen(glass, 'click', (e: MouseEvent) => {
        const b = (e.target as HTMLElement).closest('button');
        if (b?.dataset.code) choose(b.dataset.code);
      });
      this.listen(pad, 'click', (e: MouseEvent) => {
        const b = (e.target as HTMLElement).closest('button');
        if (b?.dataset.key) key(b.dataset.key);
      });
      this.listen(coinRow, 'click', (e: MouseEvent) => {
        const b = (e.target as HTMLElement).closest('button');
        if (b?.dataset.coin) insert(Number(b.dataset.coin));
      });
      this.listen(refundBtn, 'click', refund);
      this.listen(takeBtn, 'click', take);

      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'machine-kit-32', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
