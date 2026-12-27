import { expect, test } from '@playwright/test';

test('17.12 parts work by keyboard and pointer without page errors', async ({ page }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/parts.html');

  const ptabs = page.locator('mo-progress-tabs');
  const first = ptabs.getByRole('tab').first();
  await first.focus();
  await page.keyboard.press('ArrowRight');
  await expect(ptabs.getByRole('tab').nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(ptabs.getByRole('tab').nth(1)).toBeFocused();
  await expect(page.locator('[data-log="ptabs"]')).toHaveText('tab 2');

  const code = page.locator('mo-code-tabs');
  await code.first().getByRole('tab', { name: 'pnpm' }).click();
  await expect(code.nth(1).getByRole('tab', { name: 'pnpm' })).toHaveAttribute('aria-selected', 'true');

  const vote = page.locator('mo-helpful-vote');
  await vote.getByRole('button', { name: '没有' }).click();
  await vote.getByRole('textbox').fill('更多例子');
  await vote.getByRole('button', { name: '发送' }).click();
  await expect(vote.getByRole('status')).toHaveText('谢谢反馈！');
  await expect(page.locator('[data-log="vote"]')).toHaveText('feedback no (4 chars)');

  const share = page.locator('mo-share-button');
  await share.getByRole('button', { name: '分享' }).click();
  await expect(share.locator('.usa-share-main')).toHaveAttribute('aria-expanded', 'true');
  await expect(share.getByRole('link', { name: 'X' })).toHaveAttribute('href', /x\.com\/intent\/post/);
  await page.keyboard.press('Escape');
  await expect(share.locator('.usa-share-main')).toHaveAttribute('aria-expanded', 'false');

  const edit = page.locator('mo-inline-edit');
  await edit.locator('.usa-iedit-show').click();
  const field = edit.getByRole('textbox', { name: '项目名称' });
  await expect(field).toBeFocused();
  await field.fill('新项目');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-log="edit"]')).toHaveText('“未命名项目” → “新项目”');

  const sort = page.locator('mo-sortable-list');
  await sort.locator('.usa-sort-grip').first().focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Space');
  await expect(page.locator('[data-log="sort"]')).toHaveText('1 → 2');
  await expect(sort.locator('li').first()).toHaveText('开发');

  const check = page.locator('mo-checklist');
  for (const box of await check.getByRole('checkbox').all()) await box.check();
  await expect(page.locator('[data-log="check"]')).toHaveText('complete');
  await expect(check.locator('.usa-check-title')).toHaveText('全部完成！');

  const heat = page.locator('mo-heatmap');
  await heat.scrollIntoViewIfNeeded();
  await heat.locator('[role="gridcell"][tabindex="0"]').focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-log="heat"]')).toHaveText(/^day \d+: \d+$/);

  const donut = page.locator('mo-donut-chart');
  await donut.getByRole('button', { name: /搜索/ }).click();
  await expect(page.locator('[data-log="donut"]')).toHaveText('slice 2: 28');

  const lens = page.locator('mo-zoom-lens .usa-lens');
  await lens.focus();
  await page.keyboard.press('+');
  await expect(page.locator('[data-log="zoom"]')).toHaveText('zoom ×3.5');

  await page.screenshot({ path: info.outputPath('parts-17-12.png'), fullPage: true });
  expect(errors).toEqual([]);
});

test('17.12 motion surfaces run without page errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/parts.html');

  const beam = page.locator('mo-connect-beam');
  await beam.scrollIntoViewIfNeeded();
  await expect(beam.locator('.usa-beam-line')).toHaveCount(4);
  await expect.poll(() => beam.locator('.usa-beam-line').first().getAttribute('d')).toMatch(/^M[\d.]+,[\d.]+ Q/);

  await expect(page.locator('mo-meteors .usa-meteor')).toHaveCount(18);
  await expect(page.locator('mo-orbit-rings .usa-rings-orbit')).toHaveCount(2);
  await expect(page.locator('mo-letter-swap .usa-swap-cell').first()).toBeAttached();

  const ripple = page.locator('mo-ripple-grid .usa-ripple');
  await ripple.scrollIntoViewIfNeeded();
  await ripple.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-log="ripple"]')).toHaveText(/^ripple \d+, \d+$/);
  expect(errors).toEqual([]);
});

// round 9: 18.10 sewing room, 18.9 darkroom, 18.8 post office, 18.6 field kit and 17.34 a quiet room come before 17.32
const NEW = 5;

test('the newest release tabs (17.34 and 18.6 to 18.10) run their widgets live on the home page', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/index.html');
  const section = page.locator('#collections');
  await section.scrollIntoViewIfNeeded();
  const tabs = section.locator('.col-tabs').getByRole('tab');
  const pages = ['sewing-room', 'darkroom', 'post-office', 'field-kit', 'quiet-room'];
  for (let i = 0; i < pages.length; i++) {
    if (i) await tabs.nth(i).click();
    await expect(tabs.nth(i)).toHaveAttribute('aria-selected', 'true');
    const open = section.locator('.col-panel:not([hidden])');
    await expect(open.locator('.col-open')).toHaveAttribute('href', `./${pages[i]}.html`);
    await expect(open.locator('.col-card')).toHaveCount(8);
    await expect(open.locator('.col-stage[aria-busy]')).toHaveCount(0, { timeout: 15000 });
    await expect(open.locator('.col-stage', { hasText: 'Could not load' })).toHaveCount(0);
    // every card's element is defined and has built its parts
    const built = await open.locator('.col-stage').evaluateAll((stages) => stages.map((st) => {
      const el = st.firstElementChild;
      return !!el && el.localName.startsWith('mo-') && !!customElements.get(el.localName) && (el.childElementCount > 0 || !!el.shadowRoot);
    }));
    expect(built, pages[i]).toEqual(Array(8).fill(true));
    await expect(open.locator('.col-src')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('the home page shows the release pages as live collections', async ({ page }) => {
  // it walks through every release tab, one more each release; WebKit on CI needs more than the default minute
  test.setTimeout(120_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/index.html');

  const section = page.locator('#collections');
  await section.scrollIntoViewIfNeeded();
  // only the section's own tabs: the demos inside the panels have tablists too
  const tabs = section.locator('.col-tabs').getByRole('tab');
  await expect(tabs).toHaveCount(27 + NEW);
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  // round 9: the five newest release tabs come first (checked in the test below); 17.32 everyday machines follows them
  await tabs.nth(NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './everyday-machines.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-calculator .usa-calc-key').first()).toBeAttached({ timeout: 15000 });
  await expect(section.locator('.col-panel:not([hidden]) mo-vending-machine .usa-vend-slot').first()).toBeAttached({ timeout: 15000 });
  await expect(section.locator('.col-panel:not([hidden]) .col-src')).toHaveCount(0);

  // 17.31: workbench, original work with no credit line
  await tabs.nth(1 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './workbench.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-piano-keys .usa-piano-key').first()).toBeAttached({ timeout: 15000 });
  await expect(section.locator('.col-panel:not([hidden]) mo-sliding-puzzle .usa-puzzle-tile').first()).toBeAttached({ timeout: 15000 });
  await expect(section.locator('.col-panel:not([hidden]) .col-src')).toHaveCount(0);

  // 17.28: shape & studio, original work with no credit line
  await tabs.nth(2 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './shape-studio.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-gradient-editor .usa-grad').first()).toBeAttached({ timeout: 15000 });
  await expect(section.locator('.col-panel:not([hidden]) mo-storyboard .usa-story').first()).toBeAttached({ timeout: 15000 });
  await expect(section.locator('.col-panel:not([hidden]) .col-src')).toHaveCount(0);

  // 17.27: spatial & material, original work with no credit line
  await tabs.nth(3 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './spatial-material.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-ai-stream .usa-ai').first()).toBeAttached({ timeout: 15000 });
  await expect(section.locator('.col-panel:not([hidden]) mo-turntable .usa-deck').first()).toBeAttached({ timeout: 15000 });
  await expect(section.locator('.col-panel:not([hidden]) .col-src')).toHaveCount(0);

  // 17.26: retro gadgets, original work with no credit line
  await tabs.nth(4 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './retro-gadgets.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-rotary-dial button.usa-rotary-hole').first()).toBeAttached({ timeout: 15000 });
  await expect(section.locator('.col-panel:not([hidden]) .col-src')).toHaveCount(0);

  // 17.25: desk toys, original work with no credit line
  await tabs.nth(5 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './desk-toys.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-newton-cradle button.usa-cradle').first()).toBeAttached({ timeout: 15000 });
  await expect(section.locator('.col-panel:not([hidden]) .col-src')).toHaveCount(0);

  // 17.24: toy-like parts made after yuidot.net, every card crediting the site
  await tabs.nth(6 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './yuidot.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-talk-buddy button.usa-talk-btn').first()).toBeAttached({ timeout: 15000 });
  await expect(section.locator('.col-panel:not([hidden]) .col-src a[href="https://yuidot.net/"]').first()).toBeAttached();
  await expect(section.locator('.col-panel:not([hidden]) .col-src').first()).not.toContainText('𝕏');

  // 17.23: more of 观默's UI Moments parts, every card crediting the gallery
  await tabs.nth(7 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './guanmo-more.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-tristate-check [role="checkbox"]').first()).toBeAttached({ timeout: 15000 });
  await expect(section.locator('.col-panel:not([hidden]) .col-src a[href^="https://x.com/guanmo_ai/"]').first()).toBeAttached();

  // 17.22: the first set of 观默's UI Moments parts
  await tabs.nth(8 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './guanmo.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-ink-switch [role="switch"]').first()).toBeAttached({ timeout: 15000 });
  await expect(section.locator('.col-panel:not([hidden]) .col-src a[href^="https://x.com/guanmo_ai/"]').first()).toBeAttached();

  // 17.21: parts inspired by posts on X, every card crediting its post
  await tabs.nth(9 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './inspired.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-flashlight-tabs [role="tablist"]').first()).toBeAttached({ timeout: 15000 });
  await expect(section.locator('.col-panel:not([hidden]) .col-src a[href^="https://x.com/"]').first()).toBeAttached();

  await tabs.nth(10 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './snap.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-fling-ruler [role="slider"]').first()).toBeAttached({ timeout: 15000 });

  await tabs.nth(11 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './fling.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-slide-confirm .usa-slide-knob').first()).toBeAttached({ timeout: 15000 });

  await tabs.nth(12 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './damped.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-spring-collapse .usa-dcol-head').first()).toBeAttached({ timeout: 15000 });

  await tabs.nth(13 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './springs.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-spring-rating [role="slider"]').first()).toBeAttached({ timeout: 15000 });

  await tabs.nth(14 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './micro.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-micro-switch [role="switch"]').first()).toBeAttached({ timeout: 15000 });

  await tabs.nth(15 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './toolkit.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-bar-race .usa-race-row').first()).toBeAttached({ timeout: 15000 });

  await tabs.nth(16 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './icons.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-icon-picker .usa-ipick-btn').first()).toBeAttached({ timeout: 15000 });

  await tabs.nth(17 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-open')).toHaveAttribute('href', './studio.html');
  await expect(section.locator('.col-panel:not([hidden]) mo-line-chart .usa-lchart-svg')).toBeAttached({ timeout: 15000 });

  await tabs.nth(18 + NEW).click();
  const open = section.locator('.col-panel:not([hidden])');
  await expect(open.locator('mo-progress-tabs [role="tablist"]')).toBeAttached({ timeout: 15000 });
  await expect(open.locator('.col-open')).toHaveAttribute('href', './parts.html');

  await tabs.nth(18 + NEW).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(19 + NEW)).toHaveAttribute('aria-selected', 'true');
  await expect(section.locator('.col-panel:not([hidden]) mo-download-button button')).toBeVisible({ timeout: 15000 });
  // the store's own "/" search keeps its key: demo search bars on this page have no shortcut
  await expect(section.locator('.col-panel:not([hidden]) mo-search-bar')).toHaveAttribute('shortcut', 'none');

  await tabs.nth(20 + NEW).click();
  await expect(section.locator('.col-panel:not([hidden]) .col-look')).toHaveCount(16, { timeout: 15000 });

  await page.locator('#lang-toggle').click();
  await expect(tabs.nth(NEW)).toContainText('日常机器');
  await expect(tabs.nth(1 + NEW)).toContainText('工作台');
  await expect(tabs.nth(2 + NEW)).toContainText('形状与创作');
  await expect(tabs.nth(3 + NEW)).toContainText('空间与材质');
  await expect(tabs.nth(4 + NEW)).toContainText('老物件');
  await expect(tabs.nth(5 + NEW)).toContainText('桌面小玩具');
  await expect(tabs.nth(6 + NEW)).toContainText('yuidot.net 玩具动效');
  await expect(tabs.nth(7 + NEW)).toContainText('观默 UI Moments · 续');
  await expect(tabs.nth(8 + NEW)).toContainText('观默 UI Moments');
  await expect(tabs.nth(9 + NEW)).toContainText('𝕏 灵感复刻');
  await expect(tabs.nth(10 + NEW)).toContainText('吸附与摆动');
  await expect(tabs.nth(11 + NEW)).toContainText('甩动回弹');
  await expect(tabs.nth(12 + NEW)).toContainText('阻尼部件');
  await expect(tabs.nth(13 + NEW)).toContainText('弹簧部件');
  await expect(tabs.nth(14 + NEW)).toContainText('微交互');
  await expect(tabs.nth(15 + NEW)).toContainText('17.15 新品');
  await expect(tabs.nth(16 + NEW)).toContainText('753 个图标');

  await page.goto('/showcase/index.html#collections-luminous');
  // After walking every tab, WebKit on a slow CI runner can take longer than the default 5 s to handle the hash change
  // (failed on CI at 18.3.0 and 18.6.0): wait as long as the panel checks around it do.
  await expect(page.locator('#collections .col-tabs').getByRole('tab', { name: /Luminous|发光控件/ })).toHaveAttribute('aria-selected', 'true', { timeout: 15_000 });
  await expect(page.locator('#collections .col-panel:not([hidden]) mo-luminous-switch')).toBeAttached({ timeout: 15000 });

  expect(errors).toEqual([]);
});
