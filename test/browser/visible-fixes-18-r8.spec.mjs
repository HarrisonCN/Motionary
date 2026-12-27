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
