import { expect, test } from '@playwright/test';

test('17.24 toy motion parts work by keyboard and pointer and credit yuidot.net', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/yuidot.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);

  // talk buddy: a button that says its next line in a bubble, typed out
  const buddies = page.locator('section[aria-label="会互动的小家伙"]');
  const talk = buddies.getByRole('button', { name: '和小家伙说话', exact: true });
  await expect(buddies.locator('#talk .usa-talk-bubble')).toHaveText('你好呀');
  await talk.click();
  await expect(logOf('talk')).toHaveText('第 1 句：欢迎来玩！');
  await expect(buddies.locator('#talk .usa-talk-bubble')).toHaveText('欢迎来玩！');
  await expect(buddies.locator('#talk [aria-live="polite"]')).toHaveText('欢迎来玩！');
  await talk.focus();
  await page.keyboard.press('Enter');
  await expect(logOf('talk')).toHaveText('第 2 句：今天也辛苦啦。');

  // peek buddy: out on hover and on focus inside the card, back when you leave
  const card = buddies.locator('#peek .usa-peek-card');
  await card.scrollIntoViewIfNeeded();
  await card.hover();
  await expect(logOf('peek')).toHaveText('探出头了');
  await expect(buddies.locator('#peek .usa-peek')).toHaveAttribute('data-out', '');
  await page.mouse.move(2, 2);
  await expect(logOf('peek')).toHaveText('缩回去了');
  await card.getByRole('link').focus();
  await expect(logOf('peek')).toHaveText('探出头了');
  await talk.focus();
  await expect(logOf('peek')).toHaveText('缩回去了');

  // mochi: Enter hops; a held press charges a bigger jump
  const mochi = buddies.getByRole('button', { name: '让麻薯跳', exact: true });
  await mochi.focus();
  await page.keyboard.press('Enter');
  await expect(logOf('mochi')).toHaveText('起跳：蓄力 30%，高 37px');
  await expect(logOf('mochi')).toHaveText('落地了', { timeout: 5000 });
  await mochi.scrollIntoViewIfNeeded();
  const m = await mochi.boundingBox();
  await page.mouse.move(m.x + m.width / 2, m.y + m.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(500);
  await page.mouse.up();
  await expect(logOf('mochi')).toHaveText(/^起跳：蓄力 [1-9]\d*%，高 \d+px$/);
  await expect(logOf('mochi')).toHaveText('落地了', { timeout: 5000 });

  // follow eyes: the pupils turn towards the pointer; a blink on request
  const eyes = buddies.locator('#eyes');
  await eyes.scrollIntoViewIfNeeded();
  const e = await eyes.boundingBox();
  await page.mouse.move(e.x + e.width + 200, e.y + e.height / 2, { steps: 4 });
  await expect.poll(() => eyes.locator('.usa-eyes-pupil').first().evaluate((p) => parseFloat(p.style.getPropertyValue('--px')) || 0)).toBeGreaterThan(1);
  await expect(buddies.getByRole('img', { name: '一双跟着指针转的眼睛' })).toBeVisible();
  await buddies.getByRole('button', { name: '眨个眼', exact: true }).click();
  await expect(logOf('eyes')).toHaveText('眨眼');

  // bubbles: each is a button; popping one drops what it held
  const toys = page.locator('section[aria-label="能玩的卡片和盒子"]');
  const strawberry = toys.getByRole('button', { name: '戳破 🍓', exact: true });
  await strawberry.focus();
  await page.keyboard.press('Enter');
  await expect(logOf('bubbles')).toHaveText('戳破了 🍓（已破 1 个）');
  await expect(toys.locator('#bubbles button.usa-bubble[data-popped]')).toHaveCount(1);
  await expect(strawberry).toBeFocused();
  await toys.getByRole('button', { name: '全部恢复', exact: true }).click();
  await expect(toys.locator('#bubbles button.usa-bubble[data-popped]')).toHaveCount(0);

  // peel card: the corner is a toggle button; a drag past half way peels it too
  const corner = toys.getByRole('button', { name: '翻开卡片', exact: true });
  await expect(corner).toHaveAttribute('aria-pressed', 'false');
  await corner.click();
  await expect(logOf('peel')).toHaveText('撕开了');
  await expect(corner).toHaveAttribute('aria-pressed', 'true');
  await expect(toys.locator('#peel .usa-peel-back')).not.toHaveAttribute('inert', '');
  await corner.focus();
  await page.keyboard.press('Space');
  await expect(logOf('peel')).toHaveText('贴回去了');
  await expect(toys.locator('#peel .usa-peel-back')).toHaveAttribute('inert', '');
  await corner.scrollIntoViewIfNeeded();
  const c = await corner.boundingBox();
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
  await page.mouse.down();
  await page.mouse.move(c.x + c.width / 2 - 160, c.y + c.height / 2 - 160, { steps: 8 });
  await page.mouse.up();
  await expect(logOf('peel')).toHaveText('撕开了');
  await expect(corner).toHaveAttribute('aria-pressed', 'true');

  // tile toss: the tiles fall in when the box is in view and settle; flick one; toss again
  const box = toys.locator('#toss');
  await box.scrollIntoViewIfNeeded();
  await expect(logOf('toss')).toHaveText('全部落定', { timeout: 15000 });
  await expect(box.getByRole('button')).toHaveCount(7);
  await box.getByRole('button', { name: '🎨', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(logOf('toss')).toHaveText(/弹起 🎨|全部落定/);
  await box.getByRole('button', { name: '再抛一次', exact: true }).click();
  await expect(logOf('toss')).toHaveText(/抛出 6 个|全部落定/);
  await expect(logOf('toss')).toHaveText('全部落定', { timeout: 15000 });

  // twin title: revealed in view, read once as a heading, replayed on request
  const titles = page.locator('section[aria-label="标题"]');
  await titles.locator('#twin').scrollIntoViewIfNeeded();
  await expect(logOf('twin')).toHaveText('出现：WEB SITE', { timeout: 5000 });
  await expect(titles.getByRole('heading', { level: 3 })).toContainText('WEB SITE');
  await expect(titles.locator('#twin .usa-twin')).toHaveAttribute('data-in', '');
  await titles.getByRole('button', { name: '重播', exact: true }).click();
  await expect(logOf('twin')).toHaveText('出现：WEB SITE', { timeout: 5000 });

  // every demo credits the site; the sources table lists it; every part has its code drawer
  for (const aside of await page.locator('aside.credit').all()) await expect(aside).toContainText('yuidot.net');
  await expect(page.locator('aside.credit a[href="https://yuidot.net/"]').first()).toBeAttached();
  await expect(page.locator('#sourceRows tr')).toHaveCount(1);
  await expect(page.locator('a[target="_blank"]:not([rel="noopener noreferrer"])')).toHaveCount(0);
  for (const id of ['talk-buddy', 'peek-buddy', 'float-bubbles', 'peel-card', 'tile-toss', 'mochi-jump', 'twin-title', 'follow-eyes'])
    await expect(page.locator(`details.mo-code[data-mo-code="${id}"]`), id).toHaveCount(1);

  expect(errors).toEqual([]);
});
