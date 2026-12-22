import { expect, test } from '@playwright/test';

test('18.9 darkroom works by keyboard and pointer, on the 18 feel', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/darkroom.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);

  // every piece is on the page and drawn
  for (const id of ['timer', 'safe', 'strip', 'lens', 'trays', 'thermo', 'wedge', 'film', 'carrier', 'easel', 'trimmer', 'paperbox'])
    await expect(page.locator(`#${id} .usa-dark`)).toBeVisible();

  // enlarger timer: a third of a stop down from 12 s, then a whole stop down
  const display = page.locator('#timer [role="spinbutton"]');
  await display.focus();
  await page.keyboard.press('ArrowDown');
  await expect(logOf('timer')).toHaveText('设成 9.5 秒');
  await page.keyboard.press('PageDown');
  await expect(logOf('timer')).toHaveText('设成 4.8 秒');
  await expect(page.locator('#timer .usa-enlarger-timer-display')).toHaveAttribute('data-mo-rest', 'glow');

  // step wedge: the probe moves, lands and then stands still (rule 2)
  const probe = page.locator('#wedge [role="slider"]');
  await probe.focus();
  await page.keyboard.press('PageUp');
  await expect(logOf('wedge')).toHaveText('第 9 级：密度 1.35，透光 4.5%');
  let last = null;
  await expect.poll(async () => {
    const b = await probe.boundingBox();
    const same = last && Math.abs(b.x - last.x) < 0.01;
    last = b;
    return same;
  }, { timeout: 10_000, intervals: [300] }).toBe(true);
  const at = await probe.boundingBox();
  await page.waitForTimeout(1200);
  expect(await probe.boundingBox()).toEqual(at);

  // safelight: the red filter is not safe for variable-contrast paper
  await page.locator('#safe [role="radio"]').last().click();
  await expect(logOf('safe')).toHaveText('红色，不安全');
  await expect(page.locator('#safe .usa-safelight-lamp')).toHaveAttribute('data-mo-rest', 'glow');

  // test strip and lens aperture
  await page.locator('#strip [role="radio"]').nth(2).click();
  await expect(logOf('strip')).toHaveText('第 3 段：4.0 秒');
  await page.locator('#lens .usa-lens-aperture-close').click();
  await expect(logOf('lens')).toHaveText('f/11：24.0 秒');

  // thermometer: one degree warmer
  await page.locator('#thermo [role="slider"]').focus();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(logOf('thermo')).toHaveText('21.0 °C：显影 8 分 18 秒');

  // film advance, carrier, easel, trimmer, paper safe
  await page.locator('#film .usa-film-advance-lever').click();
  await expect(logOf('film')).toHaveText('第 9 张');
  await page.locator('#carrier .usa-negative-carrier-right').click();
  await expect(logOf('carrier')).toHaveText('转到 90°');
  await page.locator('#easel [role="slider"]').first().focus();
  await page.keyboard.press('PageDown');
  await expect(logOf('easel')).toHaveText('163 × 224 毫米，白边 20 / 15');
  await page.locator('#trimmer .usa-paper-trimmer-cut').click();
  await expect(logOf('trimmer')).toHaveText('裁下第 1 条，剩 214 毫米');
  await page.locator('#paperbox .usa-paper-safe-drawer').click();
  await page.locator('#paperbox .usa-paper-safe-take').click();
  await expect(logOf('paperbox')).toHaveText('取出一张，还剩 24 张');

  // processing trays: in the developer, the clock runs at 10 × (6 s for the minute)
  await page.locator('#trays .usa-process-trays-move').click();
  await expect(logOf('trays')).toHaveText('放进了显影');
  await expect(logOf('trays')).toHaveText('显影时间到了', { timeout: 15_000 });

  expect(errors).toEqual([]);
});

test('18.9 darkroom under reduced motion: nothing loops', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/showcase/darkroom.html');
  await expect(page.locator('#timer .usa-dark')).toBeVisible();
  await page.waitForTimeout(500);
  expect(await page.locator('.usa-dark [data-mo-rest]').count()).toBe(0);
  const looping = await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity && a.effect?.target?.closest?.('.usa-dark')).length);
  expect(looping).toBe(0);
});
