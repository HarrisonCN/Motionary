import { expect, test } from '@playwright/test';

test('18.10 sewing room works by keyboard and pointer, on the 18 feel', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/sewing-room.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);

  // every piece is on the page and drawn
  for (const id of ['machine', 'tension', 'iron', 'bobbin', 'gauge', 'sizes', 'bolt', 'hoop', 'rows', 'buttons', 'grain', 'button'])
    await expect(page.locator(`#${id} .usa-sew`)).toBeVisible();

  // sewing machine: a longer stitch, then a held Sew and Cut thread
  await page.locator('#machine [role="spinbutton"]').first().focus();
  await page.keyboard.press('ArrowUp');
  await expect(logOf('machine')).toHaveText('针距 3 毫米，直线');
  await page.locator('#machine .usa-sewing-machine-sew').focus();
  await page.keyboard.down('Space');
  await page.waitForTimeout(800);
  await page.keyboard.up('Space');
  await page.locator('#machine .usa-sewing-machine-cut').click();
  await expect(logOf('machine')).toHaveText(/^剪线：\d+ 针，/);
  await expect(page.locator('#machine .usa-sewing-machine-lamp')).toHaveAttribute('data-mo-rest', 'glow');

  // seam gauge: the marker moves, lands and then stands still (rule 2)
  const slide = page.locator('#gauge [role="slider"]');
  await slide.focus();
  await page.keyboard.press('ArrowUp');
  await expect(logOf('gauge')).toHaveText('17 毫米（⅝ 英寸）');
  let last = null;
  await expect.poll(async () => {
    const b = await slide.boundingBox();
    const same = last && Math.abs(b.x - last.x) < 0.01;
    last = b;
    return same;
  }, { timeout: 10_000, intervals: [300] }).toBe(true);
  const at = await slide.boundingBox();
  await page.waitForTimeout(1200);
  expect(await slide.boundingBox()).toEqual(at);

  // tension, iron, sizes, bolt
  await page.locator('#tension [role="slider"]').focus();
  await page.keyboard.press('PageUp');
  await expect(logOf('tension')).toHaveText('6.5：太紧');
  await page.locator('#iron [role="slider"]').focus();
  await page.keyboard.press('ArrowUp');
  await expect(logOf('iron')).toHaveText('160 °C，3 个点，太烫了');
  await expect(page.locator('#iron .usa-steam-iron-plate')).toHaveAttribute('data-mo-rest', 'glow');
  await page.locator('#sizes [data-part="hip"]').focus();
  await page.keyboard.press('PageUp');
  await expect(logOf('sizes')).toHaveText('裁 42 码');
  await page.locator('#bolt [role="slider"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(logOf('bolt')).toHaveText('1.6 米：¥19.20');

  // the hoop, the row counter, the button gauge, the grain and the button
  await page.locator('#hoop .usa-embroidery-hoop-cell').nth(9).click();
  await expect(logOf('hoop')).toHaveText('绣了 1 / 32');
  await page.locator('#rows .usa-knitting-counter-add').click();
  await expect(logOf('rows')).toHaveText('第 6 行（循环里第 6 行）');
  await page.locator('#buttons [role="radio"]').nth(5).click();
  await expect(logOf('buttons')).toHaveText('28 莱尼：17.8 毫米，扣眼 20.8 毫米');
  await page.locator('#grain [role="slider"]').focus();
  await page.keyboard.press('PageUp');
  await expect(logOf('grain')).toHaveText('60°：拉伸约 13%');
  await page.locator('#button .usa-button-sewing-hole').nth(0).click();
  await page.locator('#button .usa-button-sewing-hole').nth(2).click();
  await expect(logOf('button')).toHaveText('缝了一针（第 1 次）');

  // bobbin winder: a held Wind puts thread on
  await page.locator('#bobbin .usa-bobbin-winder-wind').focus();
  await page.keyboard.down('Space');
  await page.waitForTimeout(600);
  await page.keyboard.up('Space');
  await expect.poll(async () => Number(await page.locator('#bobbin [role="meter"]').getAttribute('aria-valuenow'))).toBeGreaterThan(0);

  expect(errors).toEqual([]);
});

test('18.10 sewing room under reduced motion: nothing loops', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/showcase/sewing-room.html');
  await expect(page.locator('#machine .usa-sew')).toBeVisible();
  await page.waitForTimeout(500);
  expect(await page.locator('.usa-sew [data-mo-rest]').count()).toBe(0);
  const looping = await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity && a.effect?.target?.closest?.('.usa-sew')).length);
  expect(looping).toBe(0);
});
