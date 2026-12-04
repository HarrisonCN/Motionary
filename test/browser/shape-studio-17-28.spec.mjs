import { expect, test } from '@playwright/test';

// 17.28 shape & studio: the demo page by keyboard first (stable in every engine). The page logs each usa:* event in
// words, says which engine the scroll presets run on and how each field effect is drawn.
test('17.28 shape & studio parts, field effects and scroll presets work on the demo page', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/shape-studio.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);
  const press = async (locator, key) => {
    await locator.focus();
    await page.keyboard.press(key);
  };

  // squircle: a new smoothing redraws the outline and reports it
  await expect(page.locator('#sq .usa-sq-fill')).toHaveAttribute('d', /^M/, { timeout: 15000 });
  await page.getByRole('button', { name: '最平滑', exact: true }).click();
  await expect(logOf('sq')).toHaveText(/^半径 [\d.]+px，平滑 1，\d+×\d+$/, { timeout: 5000 });

  // gradient editor: the first stop is a slider the arrows move; the CSS follows
  await press(page.locator('#grad .usa-grad-stop').first(), 'ArrowRight');
  await expect(logOf('grad')).toHaveText(/^linear-gradient\(120deg, #ff5f6d 1%, #ffc371 55%, #2ec4b6 100%\)$/i, { timeout: 5000 });

  // tone curve: a preset morphs and reports when it lands; the picture carries the SVG filter
  await expect(page.locator('#curve .usa-tone-picture')).toHaveCSS('filter', /url\(/);
  await page.getByRole('button', { name: '反相', exact: true }).click();
  await expect(logOf('curve')).toHaveText('rgb 通道，2 个点', { timeout: 5000 });

  // mixer: a scene recall moves every fader to its mark
  await page.getByRole('button', { name: '调用“副歌”', exact: true }).click();
  await expect(logOf('mixer')).toHaveText('人声 0.0 · 吉他 -3.0 · 贝斯 -4.0 · 鼓 -2.0', { timeout: 10000 });
  await expect(page.getByRole('slider', { name: '吉他 level', exact: true })).toHaveAttribute('aria-valuenow', '-3');

  // contact sheet: a list box; Space picks, X rejects, Enter opens
  const sheet = page.getByRole('listbox', { name: '小样', exact: true });
  await press(sheet, ' ');
  await expect(logOf('sheet')).toHaveText('选中 1；划掉 无');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('x');
  await expect(logOf('sheet')).toHaveText('选中 1；划掉 2');
  await page.keyboard.press('Enter');
  await expect(logOf('sheet')).toHaveText('打开第 2 张：码头午后');

  // storyboard: PageDown on the timeline goes to the next shot
  await press(page.getByRole('slider', { name: '时间线', exact: true }), 'PageDown');
  await expect(logOf('board')).toHaveText('第 2 个镜头：码头');

  // field effects: an honest label on each, and the filter shows only the real shader
  await expect(page.locator('#quality-out')).toHaveText(/^当前画质：(low|medium|high|ultra)$/);
  await expect(page.locator('[data-fx="caustics"] .tech')).toHaveText('shader');
  await expect(page.locator('[data-fx="moire-field"] .tech')).toHaveText('css');
  await expect(page.locator('[data-fx="caustics"] [data-fallback]')).toHaveText(/（这台设备上正在用 (CSS 后备|WebGL2 着色器)）/, { timeout: 5000 });
  await page.getByRole('button', { name: 'shader', exact: true }).click();
  await expect(page.locator('article[data-fx]:visible')).toHaveCount(1);
  await page.getByRole('button', { name: '全部', exact: true }).click();
  await expect(page.locator('article[data-fx]:visible')).toHaveCount(6);

  // scroll presets: native view timelines where the engine has them, the js engine elsewhere or when asked
  await expect(page.locator('#sp-engine-out')).toHaveText(/^引擎：(native|js)( \/ (native|js|static))*$/);
  await page.locator('#sp-engine').selectOption('js');
  await expect(page.locator('#sp-engine-out')).toHaveText(/^引擎：js/);
  await page.locator('[data-preset="sticky-stack"]').scrollIntoViewIfNeeded();
  await page.locator('[data-preset="rise-stagger"]').scrollIntoViewIfNeeded();

  expect(errors).toEqual([]);
});
