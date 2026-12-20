import { expect, test } from '@playwright/test';

test('17.32 library: card wall, split workbench, rebuild pack, speed and deep link', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(() => localStorage.setItem('usa-showcase:lang', 'zh'));
  await page.goto('/showcase/library.html');

  const cards = page.locator('#lib-grid .lib-card');
  await expect(cards.first()).toBeVisible();
  expect(await cards.count()).toBeGreaterThan(300);
  // 18.7: the rebuilt section sits on the home page above the wall, so its live thumbnails mount first
  await expect(page.locator('#reps-groups .lib-card').first()).toBeVisible();
  // on a short viewport the hero can push the first rebuilt cards below the fold (WebKit's text runs taller)
  await page.locator('#reps-groups .lib-card').first().scrollIntoViewIfNeeded();
  await expect(page.locator('#reps-groups .lib-stage iframe').first()).toBeAttached({ timeout: 15000 });
  // live thumbnails mount for the wall's cards once they are on screen
  await cards.first().scrollIntoViewIfNeeded();
  await expect(page.locator('#lib-grid .lib-stage iframe').first()).toBeAttached({ timeout: 15000 });

  // search narrows the wall
  await page.locator('#lib-q').fill('算盘');
  await expect(page.locator('#lib-grid button[data-id="abacus"]')).toBeVisible();
  // the search is debounced, so wait for the wall to narrow rather than reading the count once
  await expect.poll(() => cards.count()).toBeLessThan(10);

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
  // WebKit reports "ResizeObserver loop completed with undelivered notifications." as a page error while the live
  // preview frames rescale their demos; per spec those notifications are delivered next frame (not a thrown error).
  // Only that exact message is dropped (as in mobile.spec.mjs); everything else still fails the test.
  expect(errors.filter((m) => m !== 'ResizeObserver loop completed with undelivered notifications.')).toEqual([]);
});
