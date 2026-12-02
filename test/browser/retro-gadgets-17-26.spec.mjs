import { expect, test } from '@playwright/test';

test('17.26 retro gadgets work by keyboard and pointer', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/retro-gadgets.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);

  // rotary dial: a tap winds a hole round and lets it run back; number keys dial too; Backspace and Clear
  const listen = page.locator('section[aria-label="拨与听"]');
  const dial = listen.getByRole('group', { name: '转盘拨号' });
  await dial.getByRole('button', { name: '5', exact: true }).click();
  await expect(logOf('dial')).toHaveText('拨了 5，号码 5', { timeout: 5000 });
  await dial.getByRole('button', { name: '1', exact: true }).focus();
  await page.keyboard.press('0');
  await expect(logOf('dial')).toHaveText('拨了 0，号码 50', { timeout: 5000 });
  await expect(dial.locator('output')).toHaveText('50');
  await page.keyboard.press('Backspace');
  await expect(logOf('dial')).toHaveText('删掉一位，号码 5');
  await dial.getByRole('button', { name: '清除', exact: true }).click();
  await expect(logOf('dial')).toHaveText('号码清空了');

  // cassette: play, pause, rewind
  const deck = listen.locator('#tape');
  const play = listen.getByRole('button', { name: '播放', exact: true });
  await play.click();
  await expect(logOf('tape')).toHaveText('播放，从 0 秒开始');
  await expect(play).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(1200);
  await play.click();
  await expect(logOf('tape')).toHaveText(/^暂停在 [1-9] 秒$/);
  await expect(play).toHaveAttribute('aria-pressed', 'false');
  await listen.getByRole('button', { name: '倒带', exact: true }).click();
  await expect(logOf('tape')).toHaveText('倒回开头了', { timeout: 5000 });
  await expect(deck.locator('.usa-tape-time')).toHaveText('0:00 / 0:30');

  // radio: Page Up seeks the next station, an arrow tunes off it, a press near a station snaps onto it
  const radio = listen.getByRole('slider', { name: '调台' });
  await radio.focus();
  await page.keyboard.press('PageUp');
  await expect(logOf('radio')).toHaveText('调到了 新闻（93.6 MHz）');
  await expect(radio).toHaveAttribute('aria-valuetext', '93.6 MHz, 新闻');
  await page.keyboard.press('ArrowRight');
  await expect(logOf('radio')).toHaveText('93.7 MHz：只有沙沙声');
  await radio.scrollIntoViewIfNeeded();
  const r = await radio.boundingBox();
  await page.mouse.click(r.x + ((97.5 - 87.5) / 20.5) * r.width, r.y + r.height / 2);
  await expect(logOf('radio')).toHaveText('调到了 古典（97.4 MHz）');
  await expect(radio).toHaveAttribute('aria-valuenow', '97.4');

  // polaroid: a press shoots, the print comes out and develops
  const see = page.locator('section[aria-label="看与记"]');
  await see.getByRole('button', { name: '拍一张', exact: true }).click();
  await expect(logOf('polaroid')).toHaveText('咔嚓！正在出纸……');
  await expect(logOf('polaroid')).toHaveText('显影完成：海边，傍晚', { timeout: 15000 });
  await expect(see.locator('#polaroid .usa-polaroid-print')).toBeVisible();

  // nixie: the clock reads the time, the counter rolls to a new value
  await expect(see.getByRole('img', { name: /^现在时间 \d\d:\d\d:\d\d$/ })).toBeAttached();
  await see.getByRole('button', { name: '+1', exact: true }).click();
  await expect(logOf('nixie')).toHaveText('计数器变成 0043');
  await expect(see.getByRole('img', { name: '计数 0043' })).toBeAttached();
  await expect(see.locator('#counter .usa-nixie-tube').nth(3).locator('.usa-nixie-digit[data-on]')).toHaveText('3', { timeout: 5000 });

  // label maker: Enter prints the strip letter by letter and cuts it
  await expect(see.getByRole('img', { name: 'CLAUDE', exact: true })).toBeAttached();
  const field = see.getByRole('textbox', { name: '标签文字' });
  await field.fill('HELLO');
  await field.press('Enter');
  await expect(logOf('labeler')).toHaveText('正在压印：HELLO');
  await expect(logOf('labeler')).toHaveText('打好了：HELLO', { timeout: 5000 });
  await expect(see.getByRole('img', { name: 'HELLO', exact: true })).toBeAttached();

  // metronome: start counts beats, stop reports them; the weight is a slider
  const measure = page.locator('section[aria-label="量与数"]');
  await measure.getByRole('button', { name: '开始', exact: true }).click();
  await expect(logOf('metro')).toHaveText(/^第 [2-4] 拍/, { timeout: 5000 });
  await measure.getByRole('button', { name: '停止', exact: true }).click();
  await expect(logOf('metro')).toHaveText(/^停了，一共 \d+ 拍$/);
  const tempo = measure.getByRole('slider', { name: '速度' });
  await tempo.focus();
  await page.keyboard.press('ArrowUp');
  await expect(logOf('metro')).toHaveText('速度改成 97 BPM');
  await expect(tempo).toHaveAttribute('aria-valuetext', '97 BPM, Andante');

  // tape measure: keys pull it out and lock it, Escape lets it wind back; a pull by pointer winds back on release
  const hook = measure.getByRole('slider', { name: '卷尺长度' });
  await hook.focus();
  await page.keyboard.press('ArrowRight');
  await expect(logOf('measure')).toHaveText('锁住了，0.5 cm');
  await page.keyboard.press('PageUp');
  await expect(logOf('measure')).toHaveText('量到 10.5 cm');
  await expect(hook).toHaveAttribute('aria-valuetext', '10.5 cm');
  await page.keyboard.press('Escape');
  await expect(logOf('measure')).toHaveText('从 10.5 cm 收回去了', { timeout: 5000 });
  await hook.scrollIntoViewIfNeeded();
  const h = await hook.boundingBox();
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
  await page.mouse.down();
  await page.mouse.move(h.x + h.width / 2 + 90, h.y + h.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(logOf('measure')).toHaveText(/^从 \d+(\.5)? cm 收回去了$/, { timeout: 5000 });
  await expect(hook).toHaveAttribute('aria-valuenow', '0');

  // original work: no credit lines; every part has its code drawer
  await expect(page.locator('aside.credit')).toHaveCount(0);
  await expect(page.locator('a[target="_blank"]:not([rel="noopener noreferrer"])')).toHaveCount(0);
  for (const id of ['rotary-dial', 'cassette-tape', 'polaroid-print', 'radio-tuner', 'nixie-tube', 'metronome', 'label-maker', 'tape-measure'])
    await expect(page.locator(`details.mo-code[data-mo-code="${id}"]`), id).toHaveCount(1);

  expect(errors).toEqual([]);
});
