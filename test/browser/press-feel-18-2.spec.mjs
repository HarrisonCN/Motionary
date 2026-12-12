// 18.2 "Press feel II: cards, navigation and menus" in real browsers: the tab, filter chip, expand-cards head, FAB main
// button, navbar link and an expand card sink while held and settle back to scale 1 after the release; a 17 page and
// reduced motion add no press animation.
import { test, expect } from '@playwright/test';
import { openFixture, define, mount, expectNoErrors } from './helpers.mjs';

const TAGS = ['usa-tabs', 'usa-filter-chips', 'usa-expand-cards', 'usa-fab', 'usa-navbar', 'usa-card'];
const HTML = `<div style="display:grid;gap:24px;padding:24px;max-width:480px">
  <usa-tabs id="tb"><div><button data-tab>One</button><button data-tab>Two</button></div><div data-panel>a</div><div data-panel>b</div></usa-tabs>
  <usa-filter-chips id="fc" options="a,b"></usa-filter-chips>
  <usa-expand-cards id="xc" trigger="click"><div data-title="A">a</div><div data-title="B">b</div></usa-expand-cards>
  <usa-fab id="fab"><button>+</button><button>A</button></usa-fab>
  <usa-navbar id="nb" style="position:static"><a href="#x" id="nl">Home</a></usa-navbar>
  <usa-card id="cd" effect="expand" style="padding:24px"><p>Card</p><div data-detail>more</div></usa-card>
</div>`;
const PARTS = {
  tab: ['#tb [data-tab]:nth-of-type(2)', 0.97],
  chip: ['#fc .usa-fchip:nth-of-type(2)', 0.96],
  head: ['#xc .usa-xc-panel:nth-of-type(2) .usa-xc-head', 0.98],
  fab: ['#fab .usa-fab-main', 0.96],
  link: ['#nl', 0.97],
};

async function setup(page, { era, reducedMotion } = {}) {
  await openFixture(page, reducedMotion ? { reducedMotion } : undefined);
  if (era) await page.evaluate((era) => document.documentElement.setAttribute('data-mo-era', era), era);
  await define(page, ...TAGS);
  await mount(page, HTML);
  await page.evaluate(() => {
    window.__press = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (kf, o) {
      if (Array.isArray(kf) && kf.some((k) => 'scale' in k)) window.__press.push({ el: this, kf: kf.map((k) => String(k.scale)) });
      return animate.call(this, kf, o);
    };
  });
}
const pressesOn = (page, sel) => page.evaluate((sel) => {
  const el = document.querySelector(sel);
  return window.__press.filter((p) => p.el === el).map((p) => p.kf.join('>'));
}, sel);
async function pointerPress(page, sel) {
  const box = await page.locator(sel).first().boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
}

test.describe('18.2 press feel: cards, navigation and menus', () => {
  for (const [name, [part, sink]] of Object.entries(PARTS)) {
    test(`${name}: sinks while held, settles back after the release`, async ({ page }) => {
      await setup(page);
      await pointerPress(page, part);
      await expect(page.locator(part).first()).toHaveAttribute('data-mo-press', '');
      expect(await pressesOn(page, part)).toEqual([`1>${sink}`]);
      await page.mouse.up();
      await expect.poll(() => pressesOn(page, part)).toEqual([`1>${sink}`, `${sink}>1`]);
      await expectNoErrors(page);
    });
  }

  test('card (expand): sinks to 98.5 % while held; a drag out does not land', async ({ page }) => {
    await setup(page);
    await pointerPress(page, '#cd');
    await expect(page.locator('#cd')).toHaveAttribute('data-mo-press', '');
    await page.mouse.move(2, 2);
    await expect(page.locator('#cd')).not.toHaveAttribute('data-mo-press', '');
    await page.mouse.up();
    await expect.poll(() => pressesOn(page, '#cd')).toEqual(['1>0.985', '0.985>1']);
    await expectNoErrors(page);
  });

  test('data-mo-era="17": no press animation, behaviour as before', async ({ page }) => {
    await setup(page, { era: '17' });
    for (const [part] of Object.values(PARTS)) {
      await pointerPress(page, part);
      await page.mouse.up();
      expect(await pressesOn(page, part)).toEqual([]);
    }
    await expect(page.locator('#tb [data-tab]').nth(1)).toHaveAttribute('aria-selected', 'true');
    await expectNoErrors(page);
  });

  test('prefers-reduced-motion: nothing moves', async ({ page }) => {
    await setup(page, { reducedMotion: 'reduce' });
    for (const [part] of Object.values(PARTS)) {
      await pointerPress(page, part);
      await page.mouse.up();
      expect(await pressesOn(page, part)).toEqual([]);
    }
    await expectNoErrors(page);
  });
});
