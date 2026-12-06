import { expect, test } from '@playwright/test';

test('17.32 library: card wall, split workbench, rebuild pack, speed and deep link', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(() => localStorage.setItem('usa-showcase:lang', 'zh'));
  await page.goto('/showcase/library.html');

  const cards = page.locator('#lib-grid .lib-card');
  await expect(cards.first()).toBeVisible();
  expect(await cards.count()).toBeGreaterThan(300);
  // live thumbnails mount for the cards on screen
  await expect(page.locator('#lib-grid .lib-stage iframe').first()).toBeAttached({ timeout: 15000 });

  // search narrows the wall
  await page.locator('#lib-q').fill('算盘');
  await expect(page.locator('#lib-grid button[data-id="abacus"]')).toBeVisible();
  expect(await cards.count()).toBeLessThan(10);

  // the card opens the workbench with its pack
  await page.locator('#lib-grid button[data-id="abacus"]').click();
  const wb = page.locator('#wb');
  await expect(wb).toBeVisible();
  await expect(page).toHaveURL(/#c-abacus$/);
  await expect(page.locator('#wb-title')).toHaveText('算盘');
  await expect(page.locator('#wb-pack')).toContainText('npm i motionary');
  await expect(page.locator('#wb-pack')).toContainText('<mo-abacus');
  await expect(page.locator('#wb-frame iframe')).toHaveClass(/is-ready/, { timeout: 20000 });

  // speed: the preview frame's clock runs at the chosen rate
  await page.locator('#wb-speed').fill('1');
  await expect(page.locator('#wb-speed-out')).toHaveText('0.5×');
  const rate = await page.locator('#wb-frame iframe').evaluate((f) => f.contentWindow.__moTimeWarp?.rate);
  expect(rate).toBe(0.5);

  // phone frame and tabs
  await page.locator('[data-frame="phone"]').click();
  await expect(page.locator('#wb-stage')).toHaveAttribute('data-frame', 'phone');
  await page.locator('#tab-code').click();
  await expect(page.locator('#pane-code')).toBeVisible();
  await expect(page.locator('#wb-code')).toContainText('defineAbacus');
  await page.locator('#tab-notes').click();
  await expect(page.locator('#wb-notes')).toContainText('源码');

  // Escape closes and drops the hash; a deep link opens it again
  await page.keyboard.press('Escape');
  await expect(wb).toBeHidden();
  await expect(page).not.toHaveURL(/#c-/);
  await page.goto('/showcase/library.html#c-abacus');
  await expect(page.locator('#wb')).toBeVisible();
  expect(errors).toEqual([]);
});
