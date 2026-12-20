import { expect, test } from '@playwright/test';

test('17.34 quiet room works by keyboard and pointer, and follows the page breath', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/quiet-room.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);
  const breathOf = (id) => page.locator(`#${id} .usa-quiet`);

  // the page starts on the 18 breath: every widget follows the shared one; 17 gives each its own lap back
  await expect(breathOf('candle')).toHaveAttribute('data-breath', 'shared');
  await expect(breathOf('aqua')).toHaveAttribute('data-breath', 'shared');
  await page.locator('#era17').click();
  await expect(page.locator('#era-note')).toHaveText('现在：每个组件按自己的节奏');
  await expect(breathOf('candle')).toHaveAttribute('data-breath', 'own');
  await expect(breathOf('candle')).toHaveCSS('--mo-breath-period', '3000ms');
  await page.locator('#era18').click();
  await expect(breathOf('candle')).toHaveAttribute('data-breath', 'shared');
  await expect(breathOf('candle')).toHaveCSS('--mo-breath-period', '5500ms');

  // light and warmth
  const warm = page.locator('section[aria-label="光与暖"]');
  await warm.getByRole('button', { name: '蜡烛, lit. Blow out', exact: true }).click();
  await expect(logOf('candle')).toHaveText('吹灭了');
  await warm.getByRole('button', { name: '蜡烛, out. Light', exact: true }).click();
  await expect(logOf('candle')).toHaveText('点亮了');
  await warm.getByRole('button', { name: '熔岩灯: on', exact: true }).click();
  await expect(logOf('lava')).toHaveText('关掉了');
  await warm.getByRole('button', { name: '熔岩灯: off', exact: true }).click();
  await expect(logOf('lava')).toHaveText('打开，开始加热');
  const tea = warm.locator('#tea');
  await tea.getByRole('radio', { name: /^Black,/ }).click();
  await expect(tea.getByRole('radio', { name: /^Black,/ })).toHaveAttribute('aria-checked', 'true');
  await tea.getByRole('button', { name: 'Pour', exact: true }).click();
  await expect(logOf('tea')).toHaveText('倒了 95 °C 的水');
  await tea.getByRole('button', { name: 'Sip', exact: true }).click();
  await expect(logOf('tea')).toHaveText(/^喝了一口：9\d °C，太烫$/);

  // breath and heartbeat
  const breath = page.locator('section[aria-label="呼吸与心跳"]');
  const guide = breath.getByRole('group', { name: '呼吸引导' });
  await guide.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(logOf('guide')).toHaveText('第 1 轮：吸气 4 秒');
  await guide.getByRole('button', { name: 'Stop', exact: true }).click();
  await expect(guide.getByRole('button', { name: 'Start', exact: true })).toBeVisible();
  // the arrow keys move through the patterns
  await guide.getByRole('radio', { name: 'Box 4·4·4·4' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(guide.getByRole('radio', { name: '4·7·8' })).toHaveAttribute('aria-checked', 'true');
  await expect(guide.getByRole('radio', { name: '4·7·8' })).toBeFocused();

  const rate = breath.getByRole('spinbutton', { name: '心率' });
  await rate.focus();
  await page.keyboard.press('ArrowUp');
  await expect(logOf('heart')).toHaveText('心率 73');
  await page.keyboard.press('Home');
  await expect(logOf('heart')).toHaveText('报警：过低（20）');
  await expect(rate).toHaveAttribute('aria-valuetext', '20 beats a minute, below the alarm limit');
  await breath.getByRole('button', { name: 'Faster', exact: true }).click();
  await expect(rate).toHaveAttribute('aria-valuenow', '21');
  await rate.focus();
  await page.keyboard.press('End');
  await expect(logOf('heart')).toHaveText('报警：过高（250）');
  await breath.getByRole('button', { name: 'Water the 绿萝', exact: true }).click();
  await expect(logOf('plant')).toHaveText(/^浇了水，湿度 \d+%$/);

  // sound and wind
  const sound = page.locator('section[aria-label="声音与风"]');
  // the breeze can ring a tube on its own, so collect the rings themselves
  await page.evaluate(() => {
    window.__rings = [];
    document.querySelector('#chime').addEventListener('usa:ring', (e) => window.__rings.push(e.detail));
  });
  const chime = sound.getByRole('toolbar', { name: '风铃' });
  await chime.getByRole('button', { name: 'C5', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(chime.getByRole('button', { name: 'D5', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.__rings.some((r) => r.note === 'D5' && r.by === 'key'))).toBe(true);
  // the tubes swing in the breeze, so do not wait for them to hold still
  await chime.getByRole('button', { name: 'G5', exact: true }).click({ force: true });
  await expect.poll(() => page.evaluate(() => window.__rings.some((r) => r.note === 'G5' && r.by === 'pointer'))).toBe(true);

  await sound.getByRole('button', { name: 'Blow on the 风车 (hold)', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(logOf('pin')).toHaveText('转起来了，60 转/分');
  // The pinwheel slows on air drag (friction 0.9 per second): about 5 s of its own time from 60 rpm to rest. Each frame
  // counts at most 60 ms, so it doesn't jump after a hidden tab. On a slow WebKit runner, frames come further apart than
  // that, so its 5 s take longer than 15 s of wall time (failed on CI at 18.3.0 and 18.6.0). Allow 30 s.
  await expect(logOf('pin')).toHaveText('停了', { timeout: 30_000 });
  await sound.getByRole('button', { name: 'Wind the clock', exact: true }).click();
  await expect(logOf('clock')).toHaveText('上了弦，100%');
  await expect(sound.locator('#clock [role="img"]')).toHaveAttribute('aria-label', /^挂钟, \d\d:\d\d$/);

  // far things
  const far = page.locator('section[aria-label="远处的东西"]');
  const house = far.locator('#house');
  await expect(house.getByRole('img')).toHaveAttribute('aria-label', '灯塔: Group flashing (2), white, every 10 seconds');
  const oc = house.getByRole('radio', { name: /^Oc\(2\) R 8s:/ });
  await oc.click();
  await expect(logOf('house')).toHaveText('Oc(2) R 8s：Group occulting (2), red, every 8 seconds');
  // a click does not focus a button in every browser
  await oc.focus();
  await page.keyboard.press('ArrowRight');
  await expect(logOf('house')).toHaveText('Iso G 4s：Isophase, green, every 4 seconds');

  const moon = far.getByRole('slider', { name: '月亮' });
  await expect(moon).toHaveAttribute('aria-valuenow', '0');
  await moon.focus();
  await page.keyboard.press('PageUp');
  await expect(logOf('moon')).toHaveText(/^\d{4}-\d\d-\d\d：亮了 \d+%$/);
  await expect(moon).toHaveAttribute('aria-valuenow', '7');
  await page.keyboard.press('Home');
  await expect(moon).toHaveAttribute('aria-valuenow', '0');

  const aqua = far.locator('#aqua');
  await expect(aqua.getByRole('img')).toHaveAttribute('aria-label', '鱼缸 with 6 fish');
  await aqua.getByRole('button', { name: 'Tap the glass', exact: true }).click();
  await expect(logOf('aqua')).toHaveText('敲了一下玻璃');
  await aqua.getByRole('button', { name: 'Feed', exact: true }).click();
  await expect(logOf('aqua')).toHaveText(/^(撒了 6 片鱼食|吃掉一片，还剩 \d 片|全吃光了)$/);

  expect(errors).toEqual([]);
});

test('17.34 quiet room stands still under reduced motion', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/showcase/quiet-room.html');
  for (const id of ['candle', 'lava', 'tea', 'guide', 'plant', 'chime', 'pin', 'clock', 'house', 'moon', 'aqua'])
    await expect(page.locator(`#${id} .usa-quiet`), id).toHaveAttribute('data-breath', 'still');
  // a spin settles at once and still says how fast it was
  await page.getByRole('button', { name: 'Blow on the 风车 (hold)', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#pin .usa-pin-rpm')).toHaveText('60 rpm');
  await expect(page.locator('[data-log="pin"]')).toHaveText('停了');
  // the fish eat at once
  await page.locator('#aqua').getByRole('button', { name: 'Feed', exact: true }).click();
  await expect(page.locator('[data-log="aqua"]')).toHaveText('全吃光了');
  expect(errors).toEqual([]);
});
