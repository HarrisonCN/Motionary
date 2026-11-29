import { expect, test } from '@playwright/test';

test('17.21 scatter field reacts to the pointer, a tap and the keyboard, then settles, without page errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/force.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);

  const field = page.getByRole('group', { name: '应用', exact: true });
  await expect(field).toBeVisible();
  const items = field.locator('.usa-scatter-item');
  await expect(items).toHaveCount(18);
  const moved = () => items.evaluateAll((els) => els.filter((e) => e.style.transform.includes('translate(')).length);

  // Enter on the focused field: a shock wave from the centre
  await field.focus();
  await page.keyboard.press('Enter');
  await expect(logOf('apps')).toHaveText(/^冲击波起点：\(\d+, \d+\)$/);
  await expect.poll(moved).toBeGreaterThan(0);
  // … and every item settles back home
  await expect.poll(moved, { timeout: 8000 }).toBe(0);

  // a mouse passing over the field pushes the nearby items away; leaving lets them spring back
  const box = await field.boundingBox();
  await page.mouse.move(box.x + 4, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 6 });
  await expect.poll(moved).toBeGreaterThan(0);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height + 160, { steps: 4 });
  await expect.poll(moved, { timeout: 8000 }).toBe(0);

  // a tap scatters from where it lands; the button scatters from the centre through the method
  await field.click({ position: { x: 20, y: 20 } });
  // the point is where the tap landed in the field (±1 px of sub-pixel rounding)
  await expect(logOf('apps')).toHaveText(/^冲击波起点：\((19|20|21), (19|20|21)\)$/);
  await page.getByRole('button', { name: '从中心散开', exact: true }).click();
  await expect.poll(moved).toBeGreaterThan(0);

  expect(errors).toEqual([]);
});

test('17.21 scatter field stays still under reduced motion and still reports the scatter', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/showcase/force.html');
  const field = page.getByRole('group', { name: '应用', exact: true });
  await field.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('[data-log="apps"]')).toHaveText(/^冲击波起点：/);
  await page.waitForTimeout(200);
  const moved = await field.locator('.usa-scatter-item').evaluateAll((els) => els.filter((e) => e.style.transform !== '').length);
  expect(moved).toBe(0);
  await context.close();
});
