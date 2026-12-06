import { expect, test } from '@playwright/test';

test('17.32 everyday machines work by keyboard and pointer', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/everyday-machines.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);

  // calculator: by its keys, then from the computer keyboard
  const keys = page.locator('section[aria-label="按键与计数"]');
  const calc = keys.getByRole('group', { name: '计算器' });
  for (const name of ['1', '2', 'Plus', '7', 'Equals']) await calc.getByRole('button', { name, exact: true }).click();
  await expect(logOf('calc')).toHaveText('12 + 7 = 19');
  await expect(calc.locator('output.usa-calc-screen')).toHaveText('19');
  // a pointer press does not move focus in every browser, so put it on a key first; Escape clears
  await calc.getByRole('button', { name: 'Clear', exact: true }).focus();
  for (const k of ['Escape', '6', '*', '7', '=']) await page.keyboard.press(k);
  await expect(logOf('calc')).toHaveText('6 × 7 = 42');

  // ticket dispenser: a ticket out, then the sign moves on
  await keys.getByRole('button', { name: '取号', exact: true }).click();
  await expect(logOf('ticket')).toHaveText('取到 A024，前面还有 3 人');
  await keys.getByRole('button', { name: '叫下一位', exact: true }).click();
  await expect(logOf('ticket')).toHaveText('请 A021 号');
  await expect(keys.locator('#ticket output.usa-ticket-now')).toHaveText('A021');

  // scoreboard: +3 for the home side, then the next period
  await keys.getByRole('button', { name: '主队 plus 3', exact: true }).click();
  await expect(logOf('score')).toHaveText('主队 3 : 0 客队');
  await expect(keys.locator('#score output.usa-score-cards').first()).toHaveAttribute('aria-label', '主队 3');
  await keys.getByRole('button', { name: 'Next period', exact: true }).click();
  await expect(logOf('score')).toHaveText('第 2 节');

  // stopwatch: start, a lap, stop and reset
  const watch = keys.locator('#watch');
  await watch.getByRole('button', { name: '开始', exact: true }).click();
  await expect(logOf('watch')).toHaveText('开始计时');
  await page.waitForTimeout(150);
  await watch.getByRole('button', { name: '分圈', exact: true }).click();
  await expect(logOf('watch')).toHaveText(/^第 1 圈 \d+\.\d\d 秒$/);
  await watch.getByRole('button', { name: '停止', exact: true }).click();
  await expect(logOf('watch')).toHaveText(/^停在 \d+\.\d\d 秒$/);
  await watch.getByRole('button', { name: '复位', exact: true }).click();
  await expect(logOf('watch')).toHaveText('复位了');
  await expect(watch.getByRole('timer')).toHaveText('0:00.00');

  // elevator: a call lights the button until the car gets there
  const street = page.locator('section[aria-label="街头与楼里"]');
  const three = street.getByRole('button', { name: 'Floor 3', exact: true });
  await three.click();
  await expect(logOf('lift')).toHaveText('按了 3 层');
  await expect(three).toHaveAttribute('aria-pressed', 'true');
  await expect(logOf('lift')).toHaveText('到 3 层了', { timeout: 8000 });
  await expect(three).toHaveAttribute('aria-pressed', 'false');

  // vending machine: a coin, a code on the keypad, change; a sold-out slot says so
  const vend = street.locator('#vend');
  await vend.getByRole('button', { name: 'Insert ¥2.00', exact: true }).click();
  await expect(logOf('vend')).toHaveText('已投 ¥2.00');
  await vend.locator('.usa-vend-pad button[data-key="A"]').click();
  await vend.locator('.usa-vend-pad button[data-key="1"]').click();
  await expect(logOf('vend')).toHaveText('买到矿泉水，找零 ¥0.50');
  await expect(vend.getByRole('button', { name: 'A1, 矿泉水, ¥1.50, 2 left', exact: true })).toBeVisible();
  await vend.getByRole('button', { name: 'B3, 巧克力, ¥2.00, sold out', exact: true }).click();
  await expect(logOf('vend')).toHaveText('B3 卖完了');

  // traffic light: a push, then yellow, then the walk
  const push = street.getByRole('button', { name: '按钮过街', exact: true });
  await push.click();
  await expect(logOf('light')).toHaveText('等待过街');
  await expect(push).toHaveAttribute('aria-pressed', 'true');
  await expect(logOf('light')).toHaveText('行人通行', { timeout: 8000 });
  await expect(street.locator('#light .usa-traffic')).toHaveAttribute('data-phase', 'red');

  // thermostat: arrows and End on the dial
  const dial = street.getByRole('slider', { name: '温控器' });
  await dial.focus();
  await page.keyboard.press('ArrowUp');
  await expect(logOf('thermo')).toHaveText('设定 21.5°C');
  await page.keyboard.press('End');
  await expect(logOf('thermo')).toHaveText(/^(设定 30°C|制冷，室温 [\d.]+°C)$/);
  await expect(dial).toHaveAttribute('aria-valuenow', '30');

  // tic-tac-toe: the person takes a corner, the computer answers in the centre
  // the peg board names its holes by row and column too, so look inside the game itself
  const play = page.locator('section[aria-label="玩与奏"]');
  const ttt = play.locator('#ttt');
  await ttt.getByRole('button', { name: 'Row 1, column 1, empty', exact: true }).click();
  await expect(logOf('ttt')).toHaveText('O 下在第 2 行第 2 列', { timeout: 5000 });
  await expect(ttt.getByRole('button', { name: 'Row 1, column 1, X', exact: true })).toBeVisible();
  await expect(ttt.getByRole('button', { name: 'Row 2, column 2, O', exact: true })).toBeVisible();

  // peg board: a tap puts a peg in; Space on a focused hole puts in another
  const peg = play.locator('#peg');
  await peg.getByRole('button', { name: 'Row 1, column 1, empty', exact: true }).click();
  await expect(logOf('peg')).toHaveText('板上有 39 颗钉子');
  const hole = peg.getByRole('button', { name: 'Row 1, column 2, empty', exact: true });
  await hole.focus();
  await page.keyboard.press('Space');
  await expect(logOf('peg')).toHaveText('板上有 40 颗钉子');
  await expect(peg.getByRole('button', { name: 'Row 1, column 2, red', exact: true })).toBeVisible();

  // drum pad: a press, then a key from the computer keyboard
  const drums = play.locator('#drums');
  const snare = drums.getByRole('button', { name: 'snare', exact: true });
  await snare.click();
  await expect(logOf('drums')).toHaveText('敲了 snare');
  await snare.focus();
  await page.keyboard.press('q');
  await expect(logOf('drums')).toHaveText('敲了 low tom');

  // music box: a pin, the crank from the keyboard, Play and Stop
  const mbox = play.locator('#mbox');
  await mbox.getByRole('button', { name: 'C6, step 2', exact: true }).click();
  await expect(logOf('mbox')).toHaveText('改了曲子');
  await expect(mbox.getByRole('button', { name: 'C6, step 2', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const crank = mbox.getByRole('slider', { name: 'Crank' });
  await crank.focus();
  await page.keyboard.press('ArrowRight');
  await expect(logOf('mbox')).toHaveText('第 2 步：C6');
  await expect(crank).toHaveAttribute('aria-valuetext', 'Step 2 of 16');
  await mbox.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(mbox.getByRole('button', { name: 'Stop', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await mbox.getByRole('button', { name: 'Stop', exact: true }).click();
  await expect(logOf('mbox')).toHaveText('停了');

  // original work: no credit lines; every part has its code drawer
  await expect(page.locator('aside.credit')).toHaveCount(0);
  await expect(page.locator('a[target="_blank"]:not([rel="noopener noreferrer"])')).toHaveCount(0);
  for (const id of ['calculator', 'ticket-dispenser', 'scoreboard', 'stopwatch', 'elevator-panel', 'vending-machine', 'traffic-light', 'thermostat', 'tic-tac-toe', 'peg-board', 'drum-pad', 'music-box'])
    await expect(page.locator(`details.mo-code[data-mo-code="${id}"]`), id).toHaveCount(1);

  expect(errors).toEqual([]);
});
