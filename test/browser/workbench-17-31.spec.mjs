import { expect, test } from '@playwright/test';

test('17.31 workbench works by keyboard and pointer', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // newer Chromium asks for the motion sensor like Safari does, and a headless run cannot answer:
  // grant it, so every browser goes through the same permission path
  await page.addInitScript(() => {
    if ('DeviceOrientationEvent' in window)
      Object.defineProperty(DeviceOrientationEvent, 'requestPermission', { configurable: true, value: () => Promise.resolve('granted') });
  });
  await page.goto('/showcase/workbench.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);

  // piano: a press plays a key, and the letter row plays from the computer keyboard
  const play = page.locator('section[aria-label="弹与算"]');
  const piano = play.getByRole('group', { name: '钢琴' });
  const c4 = piano.getByRole('button', { name: 'C4', exact: true });
  await c4.click();
  await expect(logOf('piano')).toHaveText('弹了 C4（261.63 Hz）');
  await expect(c4).toHaveAttribute('aria-pressed', 'false');
  // a pointer press does not move focus, so put it on the keyboard first
  await c4.focus();
  await page.keyboard.press('e');
  await expect(logOf('piano')).toHaveText('弹了 D#4（311.13 Hz）');
  await expect(piano.getByRole('button', { name: 'D♯4', exact: true })).toHaveAttribute('aria-pressed', 'false');

  // abacus: the ones rod is a slider; Clear sweeps it
  const ones = play.getByRole('slider', { name: '算盘 1s', exact: true });
  await expect(ones).toHaveAttribute('aria-valuenow', '6');
  await ones.focus();
  await page.keyboard.press('ArrowUp');
  await expect(logOf('abacus')).toHaveText('算盘上是 2027');
  await play.getByRole('button', { name: '清盘', exact: true }).click();
  await expect(logOf('abacus')).toHaveText('清盘了');
  await expect(play.locator('#abacus output')).toHaveText('0');

  // DIP switch: a click flips the lowest bit, Space flips it back
  const bit = play.getByRole('switch', { name: '1 (1)', exact: true });
  await bit.click();
  await expect(logOf('dip')).toHaveText('地址改成 43');
  await expect(bit).toHaveAttribute('aria-checked', 'true');
  await bit.focus();
  await page.keyboard.press('Space');
  await expect(logOf('dip')).toHaveText('地址改成 42');
  await expect(play.locator('#dip .usa-dip-hex')).toHaveText('0x2A');

  // balance: 5 g then 2 g on the right pan balances the 7 g box
  const tools = page.locator('section[aria-label="量与称"]');
  await tools.getByRole('button', { name: '5 g, in the tray', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(logOf('balance')).toHaveText(/^左 7 g，右 5 g，倾斜 -?\d/);
  await tools.getByRole('button', { name: '2 g, in the tray', exact: true }).first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(logOf('balance')).toHaveText('配平了！两边都是 7 g，盒子重 7 g');
  await expect(tools.locator('#balance .usa-balance-box')).toHaveText('7');

  // protractor: arrows and End
  const arm = tools.getByRole('slider', { name: '角度' });
  await arm.focus();
  await page.keyboard.press('ArrowUp');
  await expect(logOf('protractor')).toHaveText('61°（锐角）');
  await page.keyboard.press('End');
  await expect(logOf('protractor')).toHaveText('180°（平角）');
  await expect(arm).toHaveAttribute('aria-valuetext', '180 degrees, straight');

  // spirit level: Home levels it; the sensor button turns following on and off
  const level = tools.getByRole('slider', { name: '水平仪' });
  await level.focus();
  await page.keyboard.press('Home');
  await expect(logOf('level')).toHaveText('水平了');
  await expect(level).toHaveAttribute('aria-valuetext', 'Level (0.0 degrees)');
  // the sensor button: the permission is granted by the init script above; a browser with no
  // orientation events shows no button at all
  const sensor = tools.getByRole('button', { name: '用手机的倾斜' });
  if (await sensor.count()) {
    await sensor.click();
    await expect(logOf('level')).toHaveText('正在跟随手机的倾斜');
    await expect(sensor).toHaveAttribute('aria-pressed', 'true');
    // a tilt to the right follows the device (Safari will not construct a DeviceOrientationEvent,
    // so a plain event carries the same readings)
    await page.evaluate(() => window.dispatchEvent(Object.assign(new Event('deviceorientation'), { alpha: 0, beta: 0, gamma: 4 })));
    await expect(level).toHaveAttribute('aria-valuetext', '4.0 degrees, right end low');
    await sensor.click();
    await expect(logOf('level')).toHaveText('改回手动');
    await expect(sensor).toHaveAttribute('aria-pressed', 'false');
  }

  // gears: Page Up turns the driver a quarter turn
  const mech = page.locator('section[aria-label="机械"]');
  const crank = mech.getByRole('slider', { name: '齿轮组' });
  await crank.focus();
  await page.keyboard.press('PageUp');
  await expect(logOf('gears')).toHaveText('主动轮转了 0.25 圈');
  await expect(crank).toHaveAttribute('aria-valuenow', '90');

  // lock: typing the code opens it, the shackle closes it again
  await mech.getByRole('spinbutton', { name: 'Wheel 1' }).focus();
  for (const d of '2468') await page.keyboard.press(d);
  await expect(logOf('lock')).toHaveText('打开了！');
  await mech.getByRole('button', { name: '密码锁: open, press to lock' }).click();
  await expect(logOf('lock')).toHaveText('锁上了');
  await expect(mech.getByRole('spinbutton', { name: 'Wheel 1' })).toHaveAttribute('aria-valuenow', '3');

  // sliding puzzle: a tap moves the tile beside the gap, an arrow pushes it back
  const grid = mech.getByRole('group', { name: '华容道' });
  await grid.getByRole('button', { name: '6, row 3, column 2, can move' }).click();
  await expect(logOf('puzzle')).toHaveText('第 1 步，2 块已归位');
  await page.keyboard.press('ArrowLeft');
  await expect(logOf('puzzle')).toHaveText('第 2 步，2 块已归位');
  await expect(grid.getByRole('button', { name: '6, row 3, column 2, can move' })).toBeVisible();

  // zip: End runs it open and the content shows; Enter zips it shut
  const every = page.locator('section[aria-label="随手用"]');
  const pull = every.getByRole('slider', { name: '拉链' });
  await pull.focus();
  await page.keyboard.press('End');
  await expect(logOf('zip')).toHaveText('拉开了', { timeout: 5000 });
  await expect(pull).toHaveAttribute('aria-valuetext', 'open', { timeout: 5000 });
  await expect(every.getByText('今天的待办')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(logOf('zip')).toHaveText('拉上了');
  await expect(pull).toHaveAttribute('aria-valuetext', 'closed', { timeout: 5000 });

  // bookshelf: a tap takes a book out and shows it, Escape puts it back
  const shelf = every.getByRole('group', { name: '书架' });
  const book = shelf.getByRole('button', { name: '菜谱', exact: true });
  await book.click();
  await expect(logOf('shelf')).toHaveText('拿出了《菜谱》');
  await expect(book).toHaveAttribute('aria-expanded', 'true');
  await expect(every.getByRole('region', { name: '菜谱' })).toBeVisible();
  // Safari does not focus a button on click
  await book.focus();
  await page.keyboard.press('Escape');
  await expect(logOf('shelf')).toHaveText('放回了《菜谱》');
  await expect(every.getByRole('region', { name: '菜谱' })).toBeHidden();

  // chess clock: black starts white's clock, white hands it back, Pause stops it
  const clock = every.locator('#clock');
  await clock.getByRole('button', { name: /^黑方: 3:00/ }).click();
  await expect(logOf('clock')).toHaveText('轮到白方');
  await clock.getByRole('button', { name: /^白方: .*running/ }).click();
  await expect(logOf('clock')).toHaveText('轮到黑方');
  await clock.getByRole('button', { name: '暂停', exact: true }).click();
  await expect(logOf('clock')).toHaveText('暂停');
  await expect(clock.getByRole('button', { name: '暂停', exact: true })).toBeDisabled();

  // original work: no credit lines; every part has its code drawer
  await expect(page.locator('aside.credit')).toHaveCount(0);
  await expect(page.locator('a[target="_blank"]:not([rel="noopener noreferrer"])')).toHaveCount(0);
  for (const id of ['piano-keys', 'abacus', 'combination-lock', 'balance-scale', 'gear-train', 'dip-switch', 'sliding-puzzle', 'protractor', 'zipper', 'bookshelf', 'chess-clock', 'spirit-level'])
    await expect(page.locator(`details.mo-code[data-mo-code="${id}"]`), id).toHaveCount(1);

  expect(errors).toEqual([]);
});
