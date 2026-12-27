import { expect, test } from '@playwright/test';

// Round 8 fixes seen on the live site: Studio Rail drew nothing, the gallery's top bar wrapped and cut links off,
// and the sticky call-to-action demo floated over the whole gallery page.

test('studio rail is visible: its root is not the library screen-reader-only class', async ({ page }) => {
  await page.goto('/showcase/thumb.html?id=studio-rail&mode=detail');
  const root = page.locator('#thumb-stage .usa-srl');
  await expect(root).toHaveCount(1);
  await expect(page.locator('#thumb-stage .usa-sr')).toHaveCount(0);
  const box = await root.boundingBox();
  expect(box && box.width).toBeGreaterThan(100);
  expect(box && box.height).toBeGreaterThan(100);
  expect(await root.evaluate((el) => getComputedStyle(el).clipPath)).toBe('none');
  expect(await root.evaluate((el) => getComputedStyle(el).backgroundImage)).toContain('gradient');
  // the selected section draws as the white tab beside the panel
  const tab = page.locator('#thumb-stage .usa-sr-tab');
  expect(await tab.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThan(10);
});

test('gallery top bar stays on one row and the collection pages sit in the hero', async ({ page }) => {
  // the gallery mounts every public part live; keep the WebKit headroom the other gallery test has
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/showcase/components.html');
  const bar = page.locator('header.topbar');
  const h = await bar.evaluate((el) => el.getBoundingClientRect().height);
  expect(h).toBeLessThan(80);
  // every label sits on one line (the buttons have a fixed 40 px height, so count the text's line boxes) and is not cut off
  for (const a of await page.locator('.topbar-actions .nav-link').all()) {
    const r = await a.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const lines = new Set([...range.getClientRects()].map((x) => Math.round(x.top))).size;
      return { lines, cut: el.scrollWidth > el.clientWidth + 1, text: el.textContent };
    });
    expect(r.lines, r.text).toBe(1);
    expect(r.cut, r.text).toBe(false);
  }
  await expect(page.locator('.topbar-actions a[href*="matter"]')).toHaveCount(0);
  await expect(page.locator('.g-collections a')).toHaveCount(6);
});

test('the sticky call-to-action demo stays inside its gallery card', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/showcase/components.html');
  const bar = page.locator('.ccard-stage .usa-cta-bar');
  await expect(bar).toHaveCount(1, { timeout: 60_000 });
  expect(await bar.evaluate((el) => getComputedStyle(el).position)).toBe('absolute');
});

// round 10: on phones the store's top bar hid half the brand name under its buttons and broke 中文 onto two lines
for (const width of [390, 500]) {
  test(`store top bar fits a ${width} px phone: one-line buttons, nothing under them`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/showcase/index.html');
    const r = await page.evaluate(() => {
      const bar = document.querySelector('header.topbar');
      const brand = bar.querySelector('.brand');
      const actions = bar.querySelector('.topbar-actions');
      const shown = [...actions.children].filter((el) => getComputedStyle(el).display !== 'none');
      // count the line boxes of the label's text only (a range over the whole button also returns the boxes of inner
      // elements, whose tops differ from the text's by a pixel or two in Firefox)
      const lines = (el) => {
        const tops = [];
        const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          if (!n.textContent.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const x of range.getClientRects()) if (x.width > 0) tops.push(x.top);
        }
        tops.sort((a, b) => a - b);
        return tops.filter((t, i) => i === 0 || t - tops[i - 1] > 4).length;
      };
      const name = brand.querySelector('.brand-name');
      const nameShown = getComputedStyle(name).display !== 'none';
      return {
        overflow: bar.scrollWidth > bar.clientWidth + 1,
        rightEdge: Math.max(...shown.map((el) => el.getBoundingClientRect().right)),
        vw: innerWidth,
        multiLine: shown.filter((el) => el.textContent.trim() && lines(el) > 1).map((el) => el.textContent.trim()),
        // the brand ends before the buttons start (or its name is hidden)
        brandEnd: (nameShown ? name : brand.querySelector('.brand-mark')).getBoundingClientRect().right,
        actionsStart: actions.getBoundingClientRect().left,
        nameClipped: nameShown && name.scrollWidth > name.clientWidth + 1,
      };
    });
    expect(r.overflow).toBe(false);
    expect(r.rightEdge).toBeLessThanOrEqual(r.vw);
    expect(r.multiLine).toEqual([]);
    expect(r.brandEnd).toBeLessThanOrEqual(r.actionsStart);
    expect(r.nameClipped).toBe(false);
  });
}

// round 11: on the library home at desktop widths the search box and buttons ran over the site links and 中文 broke in two
for (const width of [1120, 1280, 1440]) {
  test(`library top bar at ${width} px: links, search and buttons do not overlap`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/showcase/library.html');
    const r = await page.evaluate(() => {
      const box = (sel) => document.querySelector(sel).getBoundingClientRect();
      const lines = (el) => {
        const tops = [];
        const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          if (!n.textContent.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const x of range.getClientRects()) if (x.width > 0) tops.push(x.top);
        }
        tops.sort((a, b) => a - b);
        return tops.filter((t, i) => i === 0 || t - tops[i - 1] > 4).length;
      };
      const pill = document.querySelector('.lib-pill');
      return {
        pillShown: getComputedStyle(pill).display !== 'none',
        brandEnd: box('.lib-brand').right,
        pillStart: box('.lib-pill').left,
        pillEnd: box('.lib-pill').right,
        toolsStart: box('.lib-tools').left,
        pillCut: pill.scrollWidth > pill.clientWidth + 1,
        multiLine: [...document.querySelectorAll('.lib-btn, .lib-pill a')].filter((el) => el.offsetParent && lines(el) > 1).map((el) => el.textContent.trim()),
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
      };
    });
    expect(r.pillShown).toBe(true);
    expect(r.brandEnd).toBeLessThanOrEqual(r.pillStart);
    expect(r.pillEnd).toBeLessThanOrEqual(r.toolsStart);
    expect(r.pillCut).toBe(false);
    expect(r.multiLine).toEqual([]);
    expect(r.overflow).toBe(false);
  });
}

// Round 14: the liquid lens drop is 150 px across, but its demo text is two lines tall, so the root (which clips the
// drop to its rounded corners) cut the drop's top and bottom off. The root is now at least as tall as the drop.
test('liquid lens shows its whole drop over short content', async ({ page }) => {
  await page.goto('/showcase/thumb.html?id=liquid-lens&mode=detail');
  const root = page.locator('#thumb-stage .usa-lql');
  await expect(root).toHaveCount(1);
  const drop = page.locator('#thumb-stage .usa-lql-drop');
  await expect(drop).toHaveCount(1);
  const r = await root.evaluate((el) => el.getBoundingClientRect().height);
  const d = await drop.evaluate((el) => el.offsetHeight);
  expect(d).toBeGreaterThan(100);
  expect(r).toBeGreaterThanOrEqual(d - 1);
  // round 15: the short text sits in the middle of the box, so the drop starts over the text, not over blank space
  const text = await page.locator('#thumb-stage .usa-lql-content p').evaluate((el) => { const b = el.getBoundingClientRect(); return (b.top + b.bottom) / 2; });
  const mid = await drop.evaluate((el) => { const b = el.getBoundingClientRect(); return (b.top + b.bottom) / 2; });
  expect(Math.abs(text - mid)).toBeLessThan(12);
});
