import { expect, test } from '@playwright/test';

// 17.30 press actions: every effect has a working target on the demo page; a pointer click and a keyboard press
// both play it, every layer is gone afterwards, and the three direct-manipulation behaviours take mouse and keys.
test('17.30 press actions play from pointer and keyboard and clean up after themselves', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const warnings = [];
  page.on('console', (m) => m.type() === 'warning' && /no demo for/.test(m.text()) && warnings.push(m.text()));
  await page.goto('/showcase/press-actions.html');
  await expect(page.locator('#ac-count')).toHaveText('40 个效果 · 全部为 css', { timeout: 15000 });
  await expect(page.locator('article[data-fx]')).toHaveCount(40);
  // fast, so the whole page runs quickly
  await page.locator('#ac-speed').selectOption('0.6');
  // At this speed an effect can last under 250 ms, and expect.poll samples at 0, 100 and 350 ms: an animation that
  // starts a frame late (WebKit on a busy runner) can begin and end between two samples. So count every animation
  // started on or inside a target as well as the ones running when a sample is taken.
  await page.evaluate(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const target = this.closest?.('[data-target]');
      if (target) target.__mvStarts = (target.__mvStarts || 0) + 1;
      return animate.apply(this, args);
    };
  });
  const starts = (t) => t.evaluate((el) => el.__mvStarts || 0);
  const moved = (t, since) => t.evaluate((el, n) => (el.__mvStarts || 0) - n + el.getAnimations({ subtree: true }).length, since);

  const oneShots = await page.locator('article[data-fx]').evaluateAll((as) =>
    as.map((a) => a.dataset.fx).filter((n) => !['hold-fill', 'swipe-dismiss', 'pull-stretch'].includes(n)));
  expect(oneShots).toHaveLength(37);
  for (const name of oneShots) {
    const t = page.locator(`article[data-fx="${name}"] .stage > [data-target]`);
    await t.scrollIntoViewIfNeeded();
    const before = await t.evaluate((el) => el.outerHTML.replace(/ style=""/g, ''));
    let since = await starts(t);
    await t.click();
    // something moves: an animation started on the target or inside it
    await expect.poll(() => moved(t, since), { message: name, timeout: 3000 }).toBeGreaterThan(0);
    await expect(t.locator('[data-usa-fx-layer]'), name).toHaveCount(0, { timeout: 6000 });
    await t.focus();
    since = await starts(t);
    await page.keyboard.press('Enter');
    await expect.poll(() => moved(t, since), { message: `${name} key`, timeout: 3000 }).toBeGreaterThan(0);
    await expect(t.locator('[data-usa-fx-layer]'), name).toHaveCount(0, { timeout: 6000 });
    await expect.poll(() => t.evaluate((el) => el.getAnimations({ subtree: true }).length), { message: name, timeout: 6000 }).toBe(0);
    // the switch's own click handler flips its state; everything else comes back exactly as it was
    if (name !== 'toggle-knob') expect(await t.evaluate((el) => el.outerHTML.replace(/ style=""/g, '')), name).toBe(before);
  }

  // hold to confirm: a short press does nothing, a long one confirms; Space works too
  const hold = page.locator('article[data-fx="hold-fill"] .stage > [data-target]');
  await hold.scrollIntoViewIfNeeded();
  const out = page.locator('article[data-fx="hold-fill"] .ev');
  const hb = await hold.boundingBox();
  await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(120);
  await page.mouse.up();
  await expect(out).toHaveText('');
  await page.mouse.down();
  await expect(out).toHaveText('已确认 ×1', { timeout: 5000 });
  await page.mouse.up();
  await hold.focus();
  await page.keyboard.down(' ');
  await expect(out).toHaveText('已确认 ×2', { timeout: 5000 });
  await page.keyboard.up(' ');

  // swipe to dismiss: a long sideways drag and the Delete key
  const note = page.locator('article[data-fx="swipe-dismiss"] .stage > [data-target]');
  await note.scrollIntoViewIfNeeded();
  const sout = page.locator('article[data-fx="swipe-dismiss"] .ev');
  const nb = await note.boundingBox();
  await page.mouse.move(nb.x + nb.width * 0.3, nb.y + nb.height / 2);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(nb.x + nb.width * (0.3 + i * 0.1), nb.y + nb.height / 2);
  await page.mouse.up();
  await expect(sout).toHaveText(/^已移除（向右）×1/, { timeout: 5000 });
  await note.focus();
  await page.keyboard.press('Delete');
  await expect(sout).toHaveText(/^已移除（向左）×2/, { timeout: 5000 });
  await expect(note).toBeVisible();

  // pull and let go: it moves while dragged and comes back to rest
  const blob = page.locator('article[data-fx="pull-stretch"] .stage > [data-target]');
  await blob.scrollIntoViewIfNeeded();
  const bb = await blob.boundingBox();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await page.mouse.down();
  await page.mouse.move(bb.x + bb.width / 2 + 120, bb.y + bb.height / 2, { steps: 6 });
  expect(await blob.evaluate((el) => el.style.transform)).toContain('translate(');
  await page.mouse.up();
  await expect.poll(() => blob.evaluate((el) => el.style.transform), { timeout: 5000 }).toBe('');
  await blob.focus();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => blob.evaluate((el) => el.style.transform), { timeout: 5000 }).toBe('');

  expect(warnings).toEqual([]);
  expect(errors).toEqual([]);
});

test('17.30 press actions under reduced motion only dim, and still confirm a hold', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/press-actions.html');
  await expect(page.locator('#ac-count')).toHaveText('40 个效果 · 全部为 css', { timeout: 15000 });
  for (const name of ['copy-stack', 'send-off', 'ticket-tear', 'sort-shuffle']) {
    const t = page.locator(`article[data-fx="${name}"] .stage > [data-target]`);
    await t.scrollIntoViewIfNeeded();
    await t.click();
    const props = await t.evaluate((el) => el.getAnimations({ subtree: true }).flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k))));
    expect(props.filter((p) => !['offset', 'easing', 'composite', 'computedOffset', 'opacity'].includes(p)), name).toEqual([]);
    await expect(t.locator('[data-usa-fx-layer]'), name).toHaveCount(0);
  }
  const hold = page.locator('article[data-fx="hold-fill"] .stage > [data-target]');
  await hold.scrollIntoViewIfNeeded();
  await hold.focus();
  await page.keyboard.down('Enter');
  await expect(page.locator('article[data-fx="hold-fill"] .ev')).toHaveText('已确认 ×1', { timeout: 5000 });
  await page.keyboard.up('Enter');
  expect(errors).toEqual([]);
});
