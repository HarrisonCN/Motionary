import { expect, test } from '@playwright/test';

test('18.6 field kit works by keyboard and pointer, on the 18 feel', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/field-kit.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);

  // every widget is on the page and drawn
  for (const id of ['compass', 'baro', 'rain', 'wind', 'dial', 'fire', 'sky', 'trail', 'lamp', 'kite', 'bino', 'jar'])
    await expect(page.locator(`#${id} .usa-field`)).toBeVisible();

  // compass: arrow keys and the page keys
  const dial = page.locator('#compass .usa-compass-dial');
  await expect(dial).toHaveAttribute('role', 'slider');
  await dial.focus();
  await page.keyboard.press('ArrowRight');
  await expect(logOf('compass')).toHaveText('41°，东北');
  await page.keyboard.press('PageUp');
  await expect(logOf('compass')).toHaveText('45°，东北');
  await page.keyboard.press('Home');
  await expect(logOf('compass')).toHaveText('0°，北');

  // nothing moves at rest (rule 2): the needle stands still once it has settled.
  // Wait for the spring to land on north (an upright 8 px needle) instead of a fixed time: on a slow runner the
  // spring's last 0.2 degrees can still be settling after 1.5 s (WebKit on CI, 18.6.1).
  const needle = page.locator('#compass .usa-compass-needle');
  await expect.poll(async () => (await needle.boundingBox()).width, { timeout: 10_000 }).toBeLessThan(8.05);
  const at = await needle.boundingBox();
  await page.waitForTimeout(1200);
  expect(await needle.boundingBox()).toEqual(at);
  // the needle tip glows in light on the page breath while on screen
  await expect(page.locator('#compass .usa-compass-tip')).toHaveAttribute('data-mo-rest', 'glow');

  // barometer: set the brass hand, then the trend follows
  await page.locator('#baro .usa-barometer-set').click();
  await expect(logOf('baro')).toHaveText('参考针定在 1013 百帕');
  await page.locator('#baro .usa-barometer-dial').focus();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(logOf('baro')).toHaveText('1015 百帕：晴，在升');

  // rain gauge: one Space press is one shower, not two
  await page.locator('#rain .usa-rain-gauge-shower').focus();
  await page.keyboard.press('Space');
  await expect(logOf('rain')).toHaveText('0.5 毫米：小雨');
  await page.locator('#rain .usa-rain-gauge-empty').click();
  await expect(logOf('rain')).toHaveText('0 毫米：没下');

  // anemometer: the range and a gust
  const range = page.locator('#wind input[type="range"]');
  await range.focus();
  await page.keyboard.press('End');
  await expect(logOf('wind')).toHaveText(/^35 米\/秒，12 级/);
  await page.locator('#wind .usa-anemometer-gust').click();
  await expect(logOf('wind')).toHaveText(/^一阵风/);

  // sundial: a quarter of an hour on
  await page.locator('#dial .usa-sundial-plate').focus();
  await page.keyboard.press('ArrowRight');
  await expect(logOf('dial')).toHaveText('影子指着 12:15');

  // campfire: light it and feed it
  await page.locator('#fire .usa-campfire-toggle').click();
  await expect(logOf('fire')).toHaveText('点着了');
  await expect(page.locator('#fire .usa-campfire-toggle')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#fire .usa-campfire-add').click();
  await expect(logOf('fire')).toHaveText('添了一根柴，火力 84%');
  await page.locator('#fire .usa-campfire-toggle').click();
  await expect(logOf('fire')).toHaveText('熄灭了');

  // star finder: the next month
  await page.locator('#sky .usa-star-finder-next').click();
  await expect(logOf('sky')).toHaveText(/^\d+ 月 22:00：/);

  // trail map: a stepper
  await page.locator('#trail .usa-trail-map-next').click();
  await expect(logOf('trail')).toHaveText('走到 木桥');
  await expect(page.locator('#trail .usa-trail-map-stop').nth(1)).toHaveAttribute('aria-current', 'step');
  await page.locator('#trail .usa-trail-map-stop').nth(4).click();
  await expect(logOf('trail')).toHaveText('到达终点：山顶');

  // lantern: Enter switches it off, the arrows bring it back
  await page.locator('#lamp .usa-lantern-lamp').focus();
  await page.keyboard.press('Enter');
  await expect(logOf('lamp')).toHaveText('关了');
  await page.keyboard.press('Enter');
  await expect(logOf('lamp')).toHaveText('亮度 60%');

  // kite: the spin button
  const spin = page.locator('#kite [role="spinbutton"]');
  await spin.focus();
  await page.keyboard.press('ArrowUp');
  await expect(logOf('kite')).toHaveText(/^放了 31 米线，高 \d+ 米$/);

  // binoculars: the focus ring
  await page.locator('#bino .usa-binoculars-ring').focus();
  await page.keyboard.press('End');
  await expect(logOf('bino')).toHaveText('对焦 500 米');

  // firefly jar: catch one, then let them go
  await page.locator('#jar .usa-firefly-jar-jar').click();
  await expect(logOf('jar')).toHaveText('罐子里 4 只');
  await page.locator('#jar .usa-firefly-jar-release').click();
  await expect(logOf('jar')).toHaveText(/^(放走了 4 只|罐子里 0 只)$/);

  expect(errors).toEqual([]);
});

test('18.6 field kit under reduced motion: nothing loops', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/showcase/field-kit.html');
  await expect(page.locator('#compass .usa-field')).toBeVisible();
  await page.waitForTimeout(300);
  await expect(page.locator('[data-mo-rest]')).toHaveCount(0);
  const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity && (a.effect?.target)?.closest?.('.usa-field')).length);
  expect(running).toBe(0);
});
