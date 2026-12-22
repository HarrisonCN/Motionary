import { expect, test } from '@playwright/test';

test('18.8 post office works by keyboard and pointer, on the 18 feel', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/post-office.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);

  // every piece is on the page and drawn
  for (const id of ['scale', 'seal', 'mark', 'twine', 'holes', 'tube', 'bag', 'slot', 'box', 'stamps', 'meter', 'opener'])
    await expect(page.locator(`#${id} .usa-post`)).toBeVisible();

  // postage scale: keys on the pan
  const pan = page.locator('#scale .usa-postage-scale-pan');
  await expect(pan).toHaveAttribute('role', 'slider');
  await pan.focus();
  await page.keyboard.press('ArrowRight');
  await expect(logOf('scale')).toHaveText('20 克：平信，¥0.85');
  await page.keyboard.press('PageUp');
  await expect(logOf('scale')).toHaveText('120 克：小包裹，¥2.75');

  // nothing moves at rest (rule 2): wait for the needle to land, then it stands still
  const needle = page.locator('#scale .usa-postage-scale-needle');
  let last = null;
  await expect.poll(async () => {
    const b = await needle.boundingBox();
    const same = last && Math.abs(b.x - last.x) < 0.01 && Math.abs(b.width - last.width) < 0.01;
    last = b;
    return same;
  }, { timeout: 10_000, intervals: [300] }).toBe(true);
  const at = await needle.boundingBox();
  await page.waitForTimeout(1200);
  expect(await needle.boundingBox()).toEqual(at);

  // wax seal: hold the button until it sets; the candle glows on the page breath
  const sealBtn = page.locator('#seal .usa-wax-seal-press');
  await sealBtn.focus();
  await page.keyboard.down('Space');
  await expect(logOf('seal')).toHaveText('封好了', { timeout: 5000 });
  await page.keyboard.up('Space');
  await expect(page.locator('#seal .usa-wax-seal-flame')).toHaveAttribute('data-mo-rest', 'glow');

  // postmark: a day forwards, then cancel
  const wheel = page.locator('#mark [role="spinbutton"]');
  await wheel.focus();
  await page.keyboard.press('ArrowUp');
  await expect(logOf('mark')).toHaveText('日期拨到 2026-12-25');
  await page.locator('#mark .usa-postmark-cancel').click();
  await expect(logOf('mark')).toHaveText('盖了第 1 个戳：2026-12-25');

  // parcel twine: four wraps and the knot
  for (let i = 0; i < 4; i++) await page.locator('#twine .usa-parcel-twine-wrap').click();
  await page.locator('#twine .usa-parcel-twine-tie').click();
  await expect(logOf('twine')).toHaveText('打好结了');

  // pigeonholes: the first letter is A12; the A hole takes it
  await page.locator('#holes .usa-pigeonholes-hole').first().click();
  await expect(logOf('holes')).toHaveText('A12 投进了 A 格');

  // pneumatic tube: send to the vault and wait for the lamp
  await page.locator('#tube .usa-pneumatic-tube-send').click();
  await expect(logOf('tube')).toHaveText('到站：金库', { timeout: 5000 });
  await expect(page.locator('#tube [role="radio"]').last()).toHaveAttribute('data-here', '');

  // mail bag, letterbox, stamps, meter
  await page.locator('#bag .usa-mail-bag-add').click();
  await expect(logOf('bag')).toHaveText('21 封，1.1 公斤');
  await page.locator('#slot .usa-mail-slot-frame').click();
  await expect(logOf('slot')).toHaveText('投进第 4 封');
  await page.locator('#stamps .usa-stamp-sheet-tear').click();
  await expect(logOf('stamps')).toHaveText('撕下一张，还剩 11 张');
  await page.locator('#meter .usa-franking-meter-print').click();
  await expect(logOf('meter')).toHaveText('打出第 1 条：¥2.75');

  // PO box: 12-30-7 by keyboard
  const dial = page.locator('#box .usa-po-box-dial');
  await dial.focus();
  for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  for (let i = 0; i < 18; i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  for (let i = 0; i < 23; i++) await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await expect(logOf('box')).toHaveText('打开了');

  // letter opener: all the way with End
  await page.locator('#opener .usa-letter-opener-blade').focus();
  await page.keyboard.press('End');
  await expect(logOf('opener')).toHaveText('信拆开了');

  expect(errors).toEqual([]);
});

test('18.8 post office under reduced motion: nothing loops', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/showcase/post-office.html');
  await expect(page.locator('#scale .usa-post')).toBeVisible();
  await page.waitForTimeout(500);
  expect(await page.locator('.usa-post [data-mo-rest]').count()).toBe(0);
  const looping = await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity && a.effect?.target?.closest?.('.usa-post')).length);
  expect(looping).toBe(0);
});
