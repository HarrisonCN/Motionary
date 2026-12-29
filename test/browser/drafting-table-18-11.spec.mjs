import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';

// 18.11 drafting table: the three pieces work by keys and pointer, stand still at rest, and are photographed on their key
// poses at desktop and phone size (test-results/drafting-18-11/*.png, uploaded with the browser results) for the
// frame-by-frame review "The bar" in docs/design-spec.md asks for.

const DIR = 'test-results/drafting-18-11';

test('18.11 drafting table: keys, pointer, rest and the key poses', async ({ page }, info) => {
  test.setTimeout(120_000);
  mkdirSync(DIR, { recursive: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const shot = async (name, sel) => {
    await page.waitForTimeout(900);
    await page.locator(sel).screenshot({ path: `${DIR}/${info.project.name}-${name}.png`, animations: 'disabled' });
  };
  const still = async (sel) => {
    let last = null;
    await expect.poll(async () => {
      const b = await page.locator(sel).boundingBox();
      const same = last && Math.abs(b.x - last.x) < 0.01 && Math.abs(b.y - last.y) < 0.01;
      last = b;
      return same;
    }, { timeout: 10_000, intervals: [300] }).toBe(true);
  };

  for (const [w, h, size] of [[1280, 900, 'desk'], [390, 844, 'phone']]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/showcase/drafting-table.html');
    await expect(page.locator('#vc .usa-vcal')).toBeVisible();
    await expect(page.locator('#dc .usa-dcmp')).toBeVisible();
    await expect(page.locator('#sr .usa-srul')).toBeVisible();

    // rest poses
    await shot(`${size}-caliper-rest`, '#caliper');
    await shot(`${size}-compass-rest`, '#compass');
    await shot(`${size}-rule-rest`, '#rule');

    // caliper: held mid-drag (the vernier light between lines), then released, then locked
    const grip = await page.locator('#vc .usa-vcal-grip').boundingBox();
    await page.mouse.move(grip.x + grip.width * 0.5, grip.y + grip.height * 0.3);
    await page.mouse.down();
    await page.mouse.move(grip.x + grip.width * 0.5 + w * 0.08, grip.y + grip.height * 0.3, { steps: 8 });
    await page.waitForTimeout(120);
    await page.locator('#caliper').screenshot({ path: `${DIR}/${info.project.name}-${size}-caliper-held.png` });
    await page.mouse.up();
    await still('#vc .usa-vcal-slider svg');
    await shot(`${size}-caliper-released`, '#caliper');
    await page.locator('#vc .usa-vcal-lock').click();
    await expect(page.locator('#vc .usa-vcal')).toHaveAttribute('data-locked', '');
    await shot(`${size}-caliper-locked`, '#caliper');
    await page.locator('#vc .usa-vcal-lock').click();

    // compass: mid-swing with the lead down, then wide open, then closed
    const sheet = await page.locator('#dc .usa-dcmp-sheet').boundingBox();
    const cx = sheet.x + sheet.width / 2, cy = sheet.y + sheet.height / 2, u = sheet.width / 300;
    const R = 24 * 2 * u;
    await page.mouse.move(cx + R * Math.sin(2.36), cy - R * Math.cos(2.36));
    await page.mouse.down();
    for (let i = 0; i <= 12; i++) {
      const a = 2.36 + (i / 12) * Math.PI * 1.1;
      await page.mouse.move(cx + R * Math.sin(a), cy - R * Math.cos(a));
    }
    await page.waitForTimeout(140);
    await page.locator('#compass').screenshot({ path: `${DIR}/${info.project.name}-${size}-compass-swing.png` });
    await page.mouse.up();
    await page.locator('#dc [role="slider"]').focus();
    await page.keyboard.press('End');
    await page.waitForTimeout(1600);
    await shot(`${size}-compass-open`, '#compass');
    await page.keyboard.press('Home');
    await page.waitForTimeout(1600);
    await shot(`${size}-compass-closed`, '#compass');
    await page.keyboard.press('PageUp');
    await page.keyboard.press('PageUp');
    await page.waitForTimeout(1600);

    // slide rule: 4 × 5 on the right index, held, and the hairline off the slide
    await page.locator('#rule [data-ab="4,5"]').click();
    await shot(`${size}-rule-4x5`, '#rule');
    await expect(page.locator('#sr .usa-srul-p')).toHaveText('20');
    const cur = await page.locator('#sr .usa-srul-cursor').boundingBox();
    await page.mouse.move(cur.x + cur.width / 2, cur.y + cur.height / 2);
    await page.mouse.down();
    await page.mouse.move(cur.x + cur.width / 2 + 20, cur.y + cur.height / 2, { steps: 5 });
    await page.waitForTimeout(120);
    await page.locator('#rule').screenshot({ path: `${DIR}/${info.project.name}-${size}-rule-held.png` });
    await page.mouse.up();
    const rule = await page.locator('#sr .usa-srul-rule').boundingBox();
    await page.locator('#rule [data-ab="6,1.2"]').count();
    await page.locator('#sr .usa-srul-key').nth(0).focus();
    await page.mouse.click(rule.x + rule.width * 0.05, rule.y + rule.height * 0.12);
    await page.waitForTimeout(400);
    await shot(`${size}-rule-off`, '#rule');

    // the dark card and the small compass
    await shot(`${size}-more`, 'section.grid');
  }

  // keys
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/showcase/drafting-table.html');
  const log = (n) => page.locator(`[data-log="${n}"]`);
  await page.locator('#vc [role="slider"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(log('vc')).toHaveText('量好了：23.50 毫米');
  await page.locator('#dc [role="slider"]').focus();
  await page.keyboard.press('ArrowUp');
  await expect(log('dc')).toHaveText(/半径 25 毫米/);
  await page.locator('#sr [role="slider"]').nth(1).focus();
  await page.keyboard.press('ArrowRight');
  await expect(log('sr')).toHaveText('2 × 3.02 = 6.04');

  // rule 2: once it lands, each piece stands still
  await still('#vc .usa-vcal-slider svg');
  const at = await page.locator('#vc .usa-vcal-slider svg').boundingBox();
  await page.waitForTimeout(1200);
  expect(await page.locator('#vc .usa-vcal-slider svg').boundingBox()).toEqual(at);
  for (const sel of ['#vc .usa-vcal-sheen', '#dc .usa-dcmp-glow', '#sr .usa-srul-sheen'])
    await expect(page.locator(sel)).toHaveAttribute('data-mo-rest', 'glow');
  expect(errors).toEqual([]);
});
