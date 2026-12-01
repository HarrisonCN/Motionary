import { expect, test } from '@playwright/test';

test('17.25 desk toys work by keyboard and pointer', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/desk-toys.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);
  const toys = page.locator('section[aria-label="会动的摆件"]');

  // newton's cradle: a press swings it at its own amplitude, the button harder
  const cradle = toys.getByRole('button', { name: '摆一下牛顿摆', exact: true });
  await cradle.click();
  await expect(logOf('cradle')).toHaveText('摆起来了：32°');
  await toys.getByRole('button', { name: '用力摆', exact: true }).click();
  await expect(logOf('cradle')).toHaveText('摆起来了：50°');
  await cradle.focus();
  await page.keyboard.press('Enter');
  await expect(logOf('cradle')).toHaveText('摆起来了：32°');

  // snow globe: Enter shakes it; the snow drifts down and settles
  const globe = toys.getByRole('button', { name: '摇一摇雪花水晶球', exact: true });
  await globe.focus();
  await page.keyboard.press('Enter');
  await expect(logOf('globe')).toHaveText('摇了一下（力度 100%）');
  await expect(logOf('globe')).toHaveText('60 片雪都落定了', { timeout: 20000 });

  // hourglass: a flip starts a run, a second flip turns the little sand that ran back over, and it ends on time
  const glass = toys.getByRole('button', { name: '翻转沙漏', exact: true });
  await expect(toys.locator('#hourglass .usa-hour-time')).toHaveText('0:00');
  await glass.click();
  await expect(logOf('hourglass')).toHaveText('翻过来了，还剩 20 秒');
  await expect(toys.locator('#hourglass .usa-hour')).toHaveAttribute('data-running', '');
  await glass.click();
  await expect(logOf('hourglass')).toHaveText(/^翻过来了，还剩 [1-5] 秒$/);
  await expect(logOf('hourglass')).toHaveText('时间到！', { timeout: 10000 });
  await expect(toys.locator('#hourglass .usa-hour-time')).toHaveText('0:00');

  // dice: a throw lands and reads the total out
  const tray = toys.getByRole('button', { name: '掷骰子', exact: true });
  await tray.click();
  await expect(logOf('dice')).toHaveText(/^[1-6] \+ [1-6] = \d+$/, { timeout: 5000 });
  const sum = (await logOf('dice').textContent()).split(' = ')[1];
  await expect(toys.locator('#dice .usa-dice-total')).toHaveText(`一共 ${sum} 点`);

  // rubber stamp: a click leaves a mark where it lands, Enter near the middle; clear wipes the paper
  const paperSection = page.locator('section[aria-label="纸上的小玩意"]');
  const paper = paperSection.getByRole('button', { name: '在纸上盖章', exact: true });
  await paper.scrollIntoViewIfNeeded();
  const p = await paper.boundingBox();
  await page.mouse.click(p.x + 120, p.y + 90);
  await expect(logOf('stamp')).toHaveText(/^第 1 个章，盖在 \(\d+, \d+\)$/);
  await expect(paperSection.locator('#stamp .usa-stamp-mark')).toHaveCount(1, { timeout: 5000 });
  await paper.focus();
  await page.keyboard.press('Enter');
  await expect(logOf('stamp')).toHaveText(/^第 2 个章/, { timeout: 5000 });
  await paperSection.getByRole('button', { name: '清空纸面', exact: true }).click();
  await expect(paperSection.locator('#stamp .usa-stamp-mark')).toHaveCount(0);

  // fortune cookie: cracks to show a slip, read out; another cookie closes it
  const cookie = paperSection.getByRole('button', { name: '掰开幸运饼干', exact: true });
  await cookie.click();
  await expect(logOf('cookie')).toHaveText('纸条：今天适合早点下班。', { timeout: 5000 });
  await expect(paperSection.locator('#cookie [aria-live="polite"]')).toHaveText('今天适合早点下班。');
  const again = paperSection.getByRole('button', { name: '再来一块', exact: true });
  await again.focus();
  await page.keyboard.press('Enter');
  await expect(logOf('cookie')).toHaveText('又是一块新饼干');
  await expect(again).toBeHidden();
  await expect(cookie).toBeFocused();

  // tear-off pad: the button tears a sheet, a pull tears the next, and once empty it restacks
  await paperSection.getByRole('button', { name: '撕一页', exact: true }).click();
  await expect(logOf('pad')).toHaveText('撕下第 1 页，还剩 2 页');
  const top = paperSection.locator('#pad .usa-pad-sheet[data-top]');
  await expect(top).toContainText('第二步');
  await top.scrollIntoViewIfNeeded();
  const s = await top.boundingBox();
  await page.mouse.move(s.x + s.width / 2, s.y + s.height / 2);
  await page.mouse.down();
  await page.mouse.move(s.x + s.width / 2 + 20, s.y + s.height / 2 + s.height, { steps: 8 });
  await page.mouse.up();
  await expect(logOf('pad')).toHaveText('撕下第 2 页，还剩 1 页');
  await paperSection.getByRole('button', { name: '撕一页', exact: true }).click();
  await expect(logOf('pad')).toHaveText('撕下第 3 页，还剩 0 页');
  await expect(paperSection.locator('#pad .usa-pad-empty')).toHaveText('都撕完了');
  await paperSection.getByRole('button', { name: '重新开始', exact: true }).click();
  await expect(logOf('pad')).toHaveText('重新叠好 3 页');

  // sand rake: arrow keys and a drag each make a stroke; smooth clears them
  const calm = page.locator('section[aria-label="静下来"]');
  const sand = calm.getByRole('img', { name: '枯山水沙盘：拖动或用方向键耙沙' });
  await sand.focus();
  await page.keyboard.press('ArrowRight');
  await expect(logOf('rake')).toHaveText('耙了 1 道');
  await sand.scrollIntoViewIfNeeded();
  const r = await sand.boundingBox();
  await page.mouse.move(r.x + 30, r.y + 40);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width - 40, r.y + r.height - 40, { steps: 10 });
  await page.mouse.up();
  await expect(logOf('rake')).toHaveText('耙了 2 道');
  await calm.getByRole('button', { name: '抹平', exact: true }).click();
  await expect(logOf('rake')).toHaveText('沙面抹平了');
  await expect(calm.locator('#rake .usa-rake-count')).toHaveText('0');

  // original work: no credit lines; every part has its code drawer
  await expect(page.locator('aside.credit')).toHaveCount(0);
  await expect(page.locator('a[target="_blank"]:not([rel="noopener noreferrer"])')).toHaveCount(0);
  for (const id of ['newton-cradle', 'snow-globe', 'rubber-stamp', 'hourglass', 'dice-roll', 'fortune-cookie', 'sand-rake', 'tear-pad'])
    await expect(page.locator(`details.mo-code[data-mo-code="${id}"]`), id).toHaveCount(1);

  expect(errors).toEqual([]);
});
