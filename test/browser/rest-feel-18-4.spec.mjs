// 18.4 "Rest states II: surfaces" in real browsers: the backdrop, carousel, liquid-glass pane and the lead card of a group
// breathe with the page (a CSS loop on the page breath) while on screen; rest and sleep keep or pause the loop; a part
// scrolled far off screen is still; a 17 page and reduced motion have no loop at all.
import { test, expect } from '@playwright/test';
import { openFixture, define, mount, expectNoErrors } from './helpers.mjs';

const TAGS = ['usa-aurora', 'usa-carousel', 'usa-liquid-glass', 'usa-card'];
const HTML = `<div style="display:grid;gap:24px;padding:24px;max-width:480px">
  <usa-aurora id="au" style="min-height:80px"><p>hello</p></usa-aurora>
  <usa-carousel id="ca" style="height:80px"><div>1</div><div>2</div></usa-carousel>
  <usa-liquid-glass id="lg"><p>glass</p></usa-liquid-glass>
  <div id="grid"><usa-card id="c1" effect="lift"><p>a</p></usa-card><usa-card id="c2" effect="lift"><p>b</p></usa-card></div>
</div>`;
const PARTS = {
  background: ['#au .usa-aurora-layer', 'mo-rest-light'],
  gallery: ['#ca', 'mo-rest-gallery'],
  glass: ['#lg .usa-glass', 'mo-rest-glass'],
  card: ['#c1', 'mo-rest-card'],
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

test.describe('18.4 rest states: surfaces', () => {
  for (const [name, [part, keyframes]] of Object.entries(PARTS)) {
    test(`${name}: breathes on the page breath, rests and sleeps with it`, async ({ page }) => {
      await setup(page);
      await expect(page.locator(part)).toHaveAttribute('data-mo-rest', name);
      expect(await anim(page, part)).toMatchObject({ name: keyframes, state: 'running', iter: 'infinite' });
      await page.evaluate(() => document.documentElement.setAttribute('data-mo-breath', 'rest'));
      expect((await anim(page, part)).state).toBe('running');
      await page.evaluate(() => document.documentElement.setAttribute('data-mo-breath', 'sleep'));
      expect((await anim(page, part)).state).toBe('paused');
      await expectNoErrors(page);
    });
  }

  test('only the lead card of a group breathes', async ({ page }) => {
    await setup(page);
    await expect(page.locator('#c1')).toHaveAttribute('data-mo-rest', 'card');
    await expect(page.locator('#c2')).not.toHaveAttribute('data-mo-rest', /.*/);
    await expectNoErrors(page);
  });

  test('a part far off screen is still, and starts when scrolled into view', async ({ page }) => {
    await openFixture(page);
    await define(page, 'usa-carousel');
    await mount(page, '<div style="height:4000px"></div><usa-carousel id="ca" style="height:80px"><div>1</div><div>2</div></usa-carousel>');
    await expect(page.locator('#ca')).not.toHaveAttribute('data-mo-rest', /.*/);
    await page.locator('#ca').scrollIntoViewIfNeeded();
    await expect(page.locator('#ca')).toHaveAttribute('data-mo-rest', 'gallery');
    await expectNoErrors(page);
  });

  test('data-mo-era="17": no rest loop, behaviour as before', async ({ page }) => {
    await setup(page, { era: '17' });
    for (const [part] of Object.values(PARTS)) {
      await expect(page.locator(part)).not.toHaveAttribute('data-mo-rest', /.*/);
      expect((await anim(page, part)).name).not.toMatch(/^mo-rest-/);
    }
    await expectNoErrors(page);
  });

  test('prefers-reduced-motion: nothing breathes', async ({ page }) => {
    await setup(page, { reducedMotion: 'reduce' });
    for (const [part] of Object.values(PARTS)) {
      await expect(page.locator(part)).not.toHaveAttribute('data-mo-rest', /.*/);
      expect((await anim(page, part)).name).not.toMatch(/^mo-rest-/);
    }
    await expectNoErrors(page);
  });
});
