import { expect, test } from '@playwright/test';

test('17.23 UI Moments parts work by keyboard and pointer and credit 观默', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/guanmo-more.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);

  // elastic string: a button that Enter plucks; the demo buttons pluck it from script
  const drag = page.locator('section[aria-label="拉、拖、戳"]');
  const string = drag.getByRole('button', { name: '拨动琴弦', exact: true });
  await string.focus();
  await page.keyboard.press('Enter');
  await expect(logOf('string')).toHaveText('拨动力度：70%');
  await drag.getByRole('button', { name: '重拨', exact: true }).click();
  await expect(logOf('string')).toHaveText('拨动力度：100%');
  await string.scrollIntoViewIfNeeded();
  const box = await string.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + 30, { steps: 4 });
  await expect(drag.locator('#string .usa-estr-line')).toHaveAttribute('d', / L[\d.]+ [\d.]+ L/);
  await page.mouse.up();
  await expect(logOf('string')).toHaveText(/^拨动力度：\d+%$/);

  // merge drops: a toggle button; dragging the small drop onto the big one merges them
  const drops = drag.getByRole('button', { name: '融合水滴', exact: true });
  await expect(drops).toHaveAttribute('aria-pressed', 'false');
  // page.mouse works in viewport coordinates, so the drop has to be on screen first
  await drops.scrollIntoViewIfNeeded();
  const d = await drops.boundingBox();
  await page.mouse.move(d.x + (142 / 200) * d.width, d.y + d.height / 2);
  await page.mouse.down();
  await page.mouse.move(d.x + (72 / 200) * d.width, d.y + d.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(logOf('drops')).toHaveText('融成一滴了');
  await expect(drops).toHaveAttribute('aria-pressed', 'true');
  await drops.focus();
  await page.keyboard.press('Space');
  await expect(logOf('drops')).toHaveText('又分开了');
  await expect(drag.getByRole('button', { name: '已融合', exact: true })).toHaveAttribute('aria-pressed', 'true');

  // jelly cube: a tap squashes it, a drag lets it wobble home
  const jelly = drag.getByRole('button', { name: '戳一下果冻', exact: true });
  await jelly.click();
  await expect(logOf('jelly')).toHaveText('被压扁了一下');
  await jelly.scrollIntoViewIfNeeded();
  const j = await jelly.boundingBox();
  await page.mouse.move(j.x + j.width / 2, j.y + j.height / 2);
  await page.mouse.down();
  await page.mouse.move(j.x + j.width / 2 + 40, j.y + j.height / 2 + 10, { steps: 6 });
  await page.mouse.up();
  await expect(logOf('jelly')).toHaveText(/弹回来$/);

  // scrub wave: the waveform is a slider; the button plays and pauses
  const sliders = page.locator('section[aria-label="两种滑块"]');
  const wave = sliders.getByRole('slider', { name: '语音消息', exact: true });
  await expect(wave).toHaveAttribute('aria-valuetext', '0:00 of 0:42');
  await wave.focus();
  await page.keyboard.press('End');
  await expect(logOf('wave')).toHaveText('跳到 0:42');
  await page.keyboard.press('Home');
  await expect(logOf('wave')).toHaveText('跳到 0:00');
  await expect(sliders.locator('#wave .usa-scrub-bar')).toHaveCount(48);
  const playBtn = sliders.locator('#wave').getByRole('button', { name: '播放', exact: true });
  await playBtn.click();
  await expect(logOf('wave')).toHaveText('播放中');
  await expect(sliders.locator('#wave button')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => Number(await wave.getAttribute('aria-valuenow')), { timeout: 4000 }).toBeGreaterThan(0.3);
  await sliders.locator('#wave').getByRole('button', { name: '暂停', exact: true }).click();
  await expect(logOf('wave')).toHaveText('已暂停');

  // zoom slider: a slider that steps by keyboard and the − / + buttons
  const zoom = sliders.getByRole('slider', { name: '缩放', exact: true });
  await expect(zoom).toHaveAttribute('aria-valuetext', '100%');
  await zoom.focus();
  await page.keyboard.press('ArrowRight');
  await expect(logOf('zoom')).toHaveText('缩放：105%');
  await page.keyboard.press('End');
  await expect(logOf('zoom')).toHaveText('缩放：200%');
  await expect(sliders.locator('#zoom .usa-zoom-bubble')).toHaveText('200%');
  await expect(sliders.getByRole('slider', { name: '倍速', exact: true })).toHaveAttribute('aria-valuetext', '1.5×');

  // paper plane: sends, says it was sent, and the manual one waits for done()
  const act = page.locator('section[aria-label="按钮与勾选"]');
  await act.getByRole('button', { name: '发送', exact: true }).click();
  await expect(logOf('plane')).toHaveText('已送达', { timeout: 5000 });
  await expect(act.locator('#plane')).toContainText('已发送');
  await act.getByRole('button', { name: '提交', exact: true }).click();
  await expect(logOf('plane')).toHaveText('请求完成', { timeout: 6000 });
  await expect(act.locator('#plane-manual')).toContainText('已提交');

  // bell toggle: a toggle button whose count is part of its name
  const bell = act.getByRole('button', { name: '通知, 3', exact: true });
  await expect(bell).toHaveAttribute('aria-pressed', 'true');
  await bell.click();
  await expect(logOf('bell')).toHaveText('通知：关');
  await expect(bell).toHaveAttribute('aria-pressed', 'false');
  await act.getByRole('button', { name: '来一条消息', exact: true }).click();
  await expect(logOf('bell')).toHaveText('未读：4');
  await expect(act.locator('#bell .usa-bell-badge')).toHaveText('4');

  // tri-state checkbox: mixed, then all, then none
  const all = act.getByRole('checkbox', { name: '全选', exact: true });
  await expect(all).toHaveAttribute('aria-checked', 'mixed');
  await all.click();
  await expect(logOf('tri')).toHaveText('全部选中');
  await expect(all).toHaveAttribute('aria-checked', 'true');
  await expect(act.locator('#tri .usa-tri-item [aria-checked="true"]')).toHaveCount(4);
  await act.getByRole('checkbox', { name: '梨', exact: true }).click();
  await expect(logOf('tri')).toHaveText('已选：苹果、李子、桃');
  await expect(all).toHaveAttribute('aria-checked', 'mixed');

  // every demo credits the gallery and 观默's posts; the sources table lists them
  for (const aside of await page.locator('aside.credit').all()) await expect(aside).toContainText('观默');
  await expect(page.locator('aside.credit a[href="https://x.com/guanmo_ai/status/2127631023814868996"]').first()).toBeAttached();
  await expect(page.locator('#sourceRows tr')).toHaveCount(3);
  await expect(page.locator('a[target="_blank"]:not([rel="noopener noreferrer"])')).toHaveCount(0);
  for (const id of ['elastic-string', 'merge-drops', 'jelly-cube', 'scrub-wave', 'zoom-slider', 'paper-plane', 'bell-toggle', 'tristate-check'])
    await expect(page.locator(`details.mo-code[data-mo-code="${id}"]`), id).toHaveCount(1);

  expect(errors).toEqual([]);
});
