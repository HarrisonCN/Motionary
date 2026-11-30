import { expect, test } from '@playwright/test';

test('17.22 UI Moments parts work by keyboard and pointer and credit 观默', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/guanmo.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);

  // the three switches: real switches that Space and a click toggle
  const sw = page.locator('section[aria-label="三种开关"]');
  const ink = sw.getByRole('switch', { name: '墨水模式', exact: true });
  await expect(ink).toHaveAttribute('aria-checked', 'false');
  await ink.focus();
  await page.keyboard.press('Space');
  await expect(logOf('ink')).toHaveText('墨水模式：开');
  await expect(ink).toHaveAttribute('aria-checked', 'true');
  await expect(sw.getByRole('switch', { name: '已开启', exact: true })).toHaveAttribute('aria-checked', 'true');
  const bloom = sw.getByRole('switch', { name: '开花', exact: true });
  await bloom.click();
  await expect(logOf('bloom')).toHaveText('开花了');
  await expect(sw.locator('#bloom .usa-bloom-petal')).toHaveCount(6);
  const rocker = sw.getByRole('switch', { name: '电源', exact: true });
  await rocker.focus();
  await page.keyboard.press('Enter');
  await expect(logOf('rocker')).toHaveText('电源：开');
  await expect(rocker).toHaveAttribute('aria-checked', 'true');

  // leaf tabs: a tab list whose panels turn; arrows move between the tabs
  const views = page.locator('section[aria-label="翻页与进度"]');
  const tablist = views.getByRole('tablist', { name: '章节', exact: true });
  await tablist.getByRole('tab', { name: '第一章', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(logOf('leaf')).toHaveText('翻到：第二章');
  await expect(tablist.getByRole('tab', { name: '第二章', exact: true })).toBeFocused();
  await expect(views.getByRole('tabpanel')).toHaveCount(1, { timeout: 5000 });
  await expect(views.getByRole('tabpanel')).toContainText('反方向翻回去');

  // tide progress: a progressbar that the buttons move, reporting when it fills up
  const tide = views.getByRole('progressbar', { name: '上传进度', exact: true });
  await expect(tide).toHaveAttribute('aria-valuenow', '35');
  await views.getByRole('button', { name: '+20', exact: true }).click();
  await expect(tide).toHaveAttribute('aria-valuenow', '55');
  await views.getByRole('button', { name: '装满', exact: true }).click();
  await expect(logOf('tide')).toHaveText('装满了');
  await expect(tide).toHaveAttribute('aria-valuetext', '100%');
  await expect(views.getByRole('progressbar', { name: '下载进度', exact: true })).toHaveAttribute('aria-valuenow', '70');

  // pebble rating: a slider; stones are stacked per step
  const play = page.locator('section[aria-label="评分与小游戏"]');
  const pebble = play.getByRole('slider', { name: '心情平静程度', exact: true });
  await expect(pebble).toHaveAttribute('aria-valuetext', '2 of 5');
  await pebble.focus();
  await page.keyboard.press('ArrowRight');
  await expect(logOf('pebble')).toHaveText('3 块石头');
  await page.keyboard.press('End');
  await expect(logOf('pebble')).toHaveText('5 块石头');
  await expect(play.locator('#pebble .usa-pebble-stone[data-on]')).toHaveCount(5);

  // domino row: a toggle button; the row falls, then stands back up
  const domino = play.getByRole('button', { name: '推倒', exact: true });
  await expect(domino).toHaveAttribute('aria-pressed', 'false');
  await domino.click();
  await expect(logOf('domino')).toHaveText('全部倒下', { timeout: 8000 });
  const last = play.locator('#domino .usa-domino-tile').last();
  await expect.poll(async () => parseFloat(await last.evaluate((el) => el.style.getPropertyValue('--a'))), { timeout: 4000 }).toBeGreaterThan(80);
  await play.getByRole('button', { name: '再立起来', exact: true }).click();
  await expect(logOf('domino')).toHaveText('全部立好', { timeout: 8000 });

  // flip coin: lands on heads or tails and says which
  await play.getByRole('button', { name: '抛硬币', exact: true }).click();
  await expect(logOf('coin')).toHaveText(/^(正面|反面)$/, { timeout: 5000 });
  await expect(play.locator('#coin [role="status"]')).toHaveText(/^(正面|反面)$/);

  // every demo credits the gallery and 观默's posts; the sources table lists them
  for (const aside of await page.locator('aside.credit').all()) await expect(aside).toContainText('观默');
  await expect(page.locator('aside.credit a[href="https://x.com/guanmo_ai/status/2124714808779972850"]').first()).toBeAttached();
  await expect(page.locator('#sourceRows tr')).toHaveCount(3);
  await expect(page.locator('a[target="_blank"]:not([rel="noopener noreferrer"])')).toHaveCount(0);
  await expect(page.locator('details.mo-code[data-mo-code="ink-switch"]')).toHaveCount(1);

  expect(errors).toEqual([]);
});
