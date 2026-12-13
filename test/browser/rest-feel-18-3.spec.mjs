// 18.3 "Rest states I: data and status" in real browsers: a live progress bar, pulsing badge, the newest bar of a live
// chart and a running activity breathe with the page (a CSS loop on the page breath); rest and sleep (html[data-mo-breath])
// keep or pause the loop; a 17 page and reduced motion have no loop at all.
import { test, expect } from '@playwright/test';
import { openFixture, define, mount, expectNoErrors } from './helpers.mjs';

const TAGS = ['usa-progress', 'usa-badge', 'usa-bar-chart', 'usa-coffee-timer'];
const HTML = `<div style="display:grid;gap:24px;padding:24px;max-width:480px">
  <usa-progress id="pg" value="40"></usa-progress>
  <usa-badge id="bd" value="3" pulse>Inbox</usa-badge>
  <usa-bar-chart id="ch" live values="3,5,8" labels="a,b,c"></usa-bar-chart>
  <usa-coffee-timer id="ac" running></usa-coffee-timer>
</div>`;
const PARTS = {
  progress: ['#pg .usa-progress-bar', 'mo-rest-light', '#pg'],
  badge: ['#bd .usa-badge-count', 'mo-rest-badge', '#bd'],
  chart: ['#ch .usa-bc-item:last-child .usa-bc-bar', 'mo-rest-light', '#ch .usa-bc-item:last-child .usa-bc-bar'],
  activity: ['#ac', 'mo-rest-activity', '#ac'],
};

async function setup(page, { era, reducedMotion } = {}) {
  await openFixture(page, reducedMotion ? { reducedMotion } : undefined);
  if (era) await page.evaluate((era) => document.documentElement.setAttribute('data-mo-era', era), era);
  await define(page, ...TAGS);
  await mount(page, HTML);
}
const anim = (page, sel) => page.evaluate((sel) => {
  const cs = getComputedStyle(document.querySelector(sel));
  return { name: cs.animationName, state: cs.animationPlayState, iter: cs.animationIterationCount };
}, sel);

test.describe('18.3 rest states: data and status', () => {
  for (const [name, [part, keyframes, marked]] of Object.entries(PARTS)) {
    test(`${name}: breathes on the page breath, rests and sleeps with it`, async ({ page }) => {
      await setup(page);
      await expect(page.locator(marked)).toHaveAttribute('data-mo-rest', /.+/);
      expect(await anim(page, part)).toMatchObject({ name: keyframes, state: 'running', iter: 'infinite' });
      await page.evaluate(() => document.documentElement.setAttribute('data-mo-breath', 'rest'));
      expect((await anim(page, part)).state).toBe('running');
      await page.evaluate(() => document.documentElement.setAttribute('data-mo-breath', 'sleep'));
      expect((await anim(page, part)).state).toBe('paused');
      await expectNoErrors(page);
    });
  }

  test('data-mo-era="17": no rest loop, behaviour as before', async ({ page }) => {
    await setup(page, { era: '17' });
    for (const [part, , marked] of Object.values(PARTS)) {
      await expect(page.locator(marked)).not.toHaveAttribute('data-mo-rest', /.*/);
      expect((await anim(page, part)).name).not.toMatch(/^mo-rest-/);
    }
    await expectNoErrors(page);
  });

  test('prefers-reduced-motion: nothing breathes', async ({ page }) => {
    await setup(page, { reducedMotion: 'reduce' });
    for (const [part, , marked] of Object.values(PARTS)) {
      await expect(page.locator(marked)).not.toHaveAttribute('data-mo-rest', /.*/);
      expect((await anim(page, part)).name).not.toMatch(/^mo-rest-/);
    }
    await expectNoErrors(page);
  });
});
