// 18.5 showcase chapter in real browsers: showcase/life.html chapter 08 mounts real components and its live list names
// the parts marked data-mo-rest (never more than the page cap of 6); on a 17 page nothing is marked; no page errors.
import { test, expect } from '@playwright/test';

async function open(page, { reducedMotion } = {}) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  if (reducedMotion) await page.emulateMedia({ reducedMotion });
  await page.goto('/showcase/life.html');
  await page.locator('#parts').scrollIntoViewIfNeeded();
  return errors;
}

test('life.html chapter 08 lists the parts that breathe, within the cap of 6', async ({ page }) => {
  const errors = await open(page);
  await expect(page.locator('#parts usa-switch')).toBeVisible();
  await expect.poll(async () => page.locator('#parts [data-mo-rest]').count(), { timeout: 8000 }).toBeGreaterThan(0);
  await expect.poll(async () => page.locator('#parts-list li').count(), { timeout: 8000 }).toBeGreaterThan(0);
  const n = await page.locator('[data-mo-rest]').count();
  expect(n).toBeLessThanOrEqual(6);
  expect(await page.locator('#parts-count').textContent()).toMatch(/\d+ \/ 6/);
  expect(errors).toEqual([]);
});

test('life.html chapter 08 lists nothing under reduced motion', async ({ page }) => {
  const errors = await open(page, { reducedMotion: 'reduce' });
  await expect(page.locator('#parts usa-switch')).toBeVisible();
  await page.waitForTimeout(1200);
  expect(await page.locator('[data-mo-rest]').count()).toBe(0);
  expect(errors).toEqual([]);
});
