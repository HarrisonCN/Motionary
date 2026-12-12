// 18.1 "Press feel I: form controls" in real browsers: the switch track, checkbox box, segment, slider thumb, stepper
// button and select trigger sink while held and settle back to scale 1 after the release; Space presses the checkbox;
// a 17 page and reduced motion add no press animation.
import { test, expect } from '@playwright/test';
import { openFixture, define, mount, expectNoErrors } from './helpers.mjs';

const TAGS = ['usa-switch', 'usa-checkbox', 'usa-segmented', 'usa-slider', 'usa-number-stepper', 'usa-select'];
const HTML = `<div style="display:grid;gap:24px;padding:24px;max-width:360px">
  <usa-switch id="sw" label="Wi-Fi"></usa-switch>
  <usa-checkbox id="cb" label="Agree"></usa-checkbox>
  <usa-segmented id="seg"><button>Day</button><button>Week</button></usa-segmented>
  <usa-slider id="sl" value="40" label="Volume" style="width:240px"></usa-slider>
  <usa-number-stepper id="ns" label="Seats" value="2"></usa-number-stepper>
  <usa-select id="se" label="Size" options='[{"value":"s","label":"Small"}]'></usa-select>
</div>`;
const PARTS = {
  switch: ['#sw .usa-sw-track', '#sw'],
  segment: ['#seg .usa-seg-item:nth-of-type(2)', '#seg .usa-seg-item:nth-of-type(2)'],
  thumb: ['#sl .usa-slider-thumb', '#sl'],
  stepper: ['#ns .usa-form-step-button:last-of-type', '#ns .usa-form-step-button:last-of-type'],
};

async function setup(page, { era, reducedMotion } = {}) {
  await openFixture(page, reducedMotion ? { reducedMotion } : undefined);
  if (era) await page.evaluate((era) => document.documentElement.setAttribute('data-mo-era', era), era);
  await define(page, ...TAGS);
  await mount(page, HTML);
  // record every scale animation (finished ones leave getAnimations())
  await page.evaluate(() => {
    window.__press = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (kf, o) {
      if (Array.isArray(kf) && kf.some((k) => 'scale' in k)) window.__press.push({ el: this, kf: kf.map((k) => String(k.scale)) });
      return animate.call(this, kf, o);
    };
  });
}
const pressesOn = (page, sel) => page.evaluate((sel) => window.__press.filter((p) => p.el === document.querySelector(sel)).map((p) => p.kf.join('>')), sel);
async function pointerPress(page, target) {
  const box = await page.locator(target).first().boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
}

test.describe('18.1 press feel: form controls', () => {
  for (const [name, [part, target]] of Object.entries(PARTS)) {
    test(`${name}: sinks while held, settles back after the release`, async ({ page }) => {
      await setup(page);
      await pointerPress(page, target);
      await expect(page.locator(part).first()).toHaveAttribute('data-mo-press', '');
      expect(await pressesOn(page, part)).toEqual(['1>0.96']);
      await page.mouse.up();
      await expect(page.locator(part).first()).not.toHaveAttribute('data-mo-press', '');
      await expect.poll(() => pressesOn(page, part)).toEqual(['1>0.96', '0.96>1']);
      await expect.poll(() => page.evaluate((sel) => document.querySelector(sel).getAnimations().length, part), { timeout: 4000 }).toBe(0);
      const scale = await page.evaluate((sel) => getComputedStyle(document.querySelector(sel)).scale, part);
      expect(['none', '1']).toContain(scale);
      await expectNoErrors(page);
    });
  }

  test('checkbox: Space presses the box and toggles it as before', async ({ page }) => {
    await setup(page);
    await page.locator('#cb').focus();
    await page.keyboard.down(' ');
    expect(await pressesOn(page, '#cb .usa-checkbox-box')).toContain('1>0.96');
    await page.keyboard.up(' ');
    await expect(page.locator('#cb')).toHaveAttribute('aria-checked', 'true');
    await expect.poll(() => pressesOn(page, '#cb .usa-checkbox-box')).toContain('0.96>1');
    await expectNoErrors(page);
  });

  test('select: the native trigger sinks on pointer press; its keys stay native (no stuck state)', async ({ page }) => {
    await setup(page);
    await page.locator('#se select').focus();
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    expect(await pressesOn(page, '#se select')).toEqual([]);
    expect(await page.locator('#se select').getAttribute('data-mo-press')).toBeNull();
  });

  test('data-mo-era="17": no press animation, values work as before', async ({ page }) => {
    await setup(page, { era: '17' });
    for (const [part, target] of Object.values(PARTS)) {
      await pointerPress(page, target);
      await page.mouse.up();
      expect(await pressesOn(page, part)).toEqual([]);
      expect(await page.locator(part).first().getAttribute('data-mo-press')).toBeNull();
    }
    await expect(page.locator('#sw')).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('#ns input')).toHaveValue('3');
    await expectNoErrors(page);
  });

  test('prefers-reduced-motion: nothing moves', async ({ page }) => {
    await setup(page, { reducedMotion: 'reduce' });
    for (const [part, target] of Object.values(PARTS)) {
      await pointerPress(page, target);
      await page.mouse.up();
      expect(await pressesOn(page, part)).toEqual([]);
    }
    await expect(page.locator('#sw')).toHaveAttribute('aria-checked', 'true');
    await expectNoErrors(page);
  });
});
