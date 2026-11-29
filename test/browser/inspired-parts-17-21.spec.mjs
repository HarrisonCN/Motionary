import { expect, test } from '@playwright/test';

test('17.21 inspired parts work by keyboard and pointer and credit their posts', async ({ page, browserName }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/inspired.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);

  // ascii print: an image of characters that prints itself in when it comes into view
  const chars = page.locator('section[aria-label="字符与像素"]');
  const ascii = chars.getByRole('img', { name: '用 ASCII 字符画出的受光球体', exact: true });
  await ascii.scrollIntoViewIfNeeded();
  await expect(ascii).toBeVisible();
  await expect(logOf('ascii')).toHaveText(/^打印完成：56 列 × \d+ 行$/, { timeout: 10000 });
  const text = await ascii.locator('pre').textContent();
  expect(text.split('\n')).toHaveLength(Number((await logOf('ascii').textContent()).match(/× (\d+) 行/)[1]));
  expect(text.replace(/\s/g, '').length).toBeGreaterThan(50);
  // the manual one waits for print()
  await expect(logOf('waves')).toHaveText('');
  await chars.getByRole('button', { name: '打印', exact: true }).click();
  await expect(logOf('waves')).toHaveText('打印完成：64 列 × 22 行', { timeout: 10000 });

  // dither gradient: drawn on a canvas behind its content, decorative unless labelled
  const hero = chars.locator('mo-dither-gradient.hero-dither');
  await expect(hero.locator('canvas')).toHaveAttribute('aria-hidden', 'true');
  await expect(hero).not.toHaveAttribute('data-fallback', '');
  await expect(hero.getByText('只用四种颜色的渐变')).toBeVisible();
  await expect(chars.getByRole('img', { name: '琥珀色的径向抖动渐变', exact: true })).toBeVisible();

  // flashlight tabs: a tab list with roving focus; panels stay in place
  const light = page.locator('section[aria-label="光"]');
  const tablist = light.getByRole('tablist', { name: '产品页', exact: true });
  await expect(tablist.getByRole('tab')).toHaveCount(4);
  await tablist.getByRole('tab', { name: '概览', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(logOf('flash')).toHaveText('当前：价格');
  await expect(tablist.getByRole('tab', { name: '价格', exact: true })).toBeFocused();
  await expect(light.getByRole('tabpanel')).toHaveCount(1);
  await expect(light.getByRole('tabpanel')).toContainText('指针离开后');
  await page.keyboard.press('End');
  await expect(logOf('flash')).toHaveText('当前：文档');
  if (browserName === 'chromium') {
    // the flashlight follows the pointer across the bar
    const box = await tablist.boundingBox();
    await page.mouse.move(box.x + 20, box.y + box.height / 2);
    await page.mouse.move(box.x + box.width - 20, box.y + box.height / 2, { steps: 6 });
    await expect.poll(async () => Number((await tablist.evaluate((el) => el.style.getPropertyValue('--fx'))).replace('px', '')), { timeout: 4000 }).toBeGreaterThan(box.width / 2);
  }

  // edge glow: state buttons switch the glow in place
  const glow = light.locator('mo-edge-glow');
  await light.getByRole('button', { name: '思考', exact: true }).click();
  await expect(logOf('glow')).toHaveText('状态：思考');
  await expect(glow.locator('.usa-glow')).toHaveAttribute('data-state', 'thinking');
  await expect(light.getByRole('button', { name: '思考', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(glow.getByRole('status')).toHaveText('语音助手: thinking');
  await light.getByRole('button', { name: '空闲', exact: true }).click();
  await expect(glow.locator('.usa-glow')).toHaveAttribute('data-state', 'idle');

  // contents island: follows the reading position and opens into the contents
  const scroll = page.locator('section[aria-label="滚动"]');
  const post = scroll.locator('#post');
  const pill = scroll.locator('.usa-island-pill');
  await expect(pill).toHaveAttribute('aria-expanded', 'false');
  await expect(pill).toContainText('为什么要做目录岛');
  await post.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await expect(pill).toContainText('放在哪里', { timeout: 5000 });
  await expect(pill).toContainText('100%');
  await pill.click();
  await expect(pill).toHaveAttribute('aria-expanded', 'true');
  const toc = scroll.getByRole('navigation', { name: '目录', exact: true });
  await expect(toc.getByRole('button')).toHaveCount(5);
  await toc.getByRole('button', { name: /它怎么知道读到哪/ }).click();
  await expect(post.locator('h3').nth(1)).toBeFocused();
  await expect(pill).toHaveAttribute('aria-expanded', 'false');
  await pill.focus();
  await page.keyboard.press('Enter');
  await expect(pill).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(pill).toHaveAttribute('aria-expanded', 'false');

  // stretch dots: one dot button per slide; a dot scrolls to its slide and becomes the long one
  const dots = scroll.getByRole('group', { name: '作品集', exact: true });
  await expect(dots.getByRole('button')).toHaveCount(6);
  const third = dots.getByRole('button', { name: '第 3 张，共 6 张', exact: true });
  await third.click();
  await expect(logOf('dots')).toHaveText('第 3 张', { timeout: 5000 });
  await expect(third).toHaveAttribute('aria-current', 'true');
  await expect.poll(async () => (await third.boundingBox()).width, { timeout: 4000 }).toBeGreaterThan((await dots.getByRole('button').first().boundingBox()).width);

  // every demo names the post that inspired it, and the sources table lists them all
  for (const aside of await page.locator('aside.credit').all()) await expect(aside.locator('a[href^="https://x.com/"]').first()).toBeAttached();
  await expect(page.locator('#sourceRows tr')).toHaveCount(8);
  await expect(page.locator('a[href^="https://x.com/"][target="_blank"]:not([rel="noopener noreferrer"])')).toHaveCount(0);

  // every demo has a code drawer
  await expect(page.locator('details.mo-code[data-mo-code="ascii-print"]')).toHaveCount(2);
  await expect(page.locator('details.mo-code[data-mo-code="contents-island"]')).toHaveCount(1);

  expect(errors).toEqual([]);
});
