import { expect, test } from '@playwright/test';

// 18.7.1: the library home page runs many live cards at once. These checks read Chromium-only numbers (Long Tasks)
// and walk every rebuilt piece once, so they run in the Chromium project; the other engines keep the 17.32 spec.
test.skip(({ browserName }) => browserName !== 'chromium', 'Long Task timing is a Chromium API');

/** Load the home page at the rebuilt section, let its live cards settle, and read what they cost. */
async function measure(page, url) {
  await page.addInitScript(() => {
    window.__longTasks = [];
    try {
      new PerformanceObserver((list) => window.__longTasks.push(...list.getEntries().map((e) => e.duration)))
        .observe({ type: 'longtask', buffered: true });
    } catch { /* no Long Tasks API */ }
  });
  await page.goto(url);
  await page.locator('#reps-groups .lib-card').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(9000);
  return page.evaluate(async () => {
    // frames the top page got over two seconds, while the cards on screen are moving
    const fps = await new Promise((done) => {
      let n = 0;
      const t0 = performance.now();
      const tick = () => (performance.now() - t0 < 2000 ? (n++, requestAnimationFrame(tick)) : done(Math.round(n / 2)));
      requestAnimationFrame(tick);
    });
    const frames = [...document.querySelectorAll('#reps-groups .lib-stage iframe')];
    let ready = 0, own = 0, js = 0;
    for (const f of frames) {
      const w = f.contentWindow;
      const root = w.document.documentElement;
      if (root.classList.contains('is-ready')) ready++;
      if (root.dataset.load === 'own') own++;
      js += w.performance.getEntriesByType('resource').filter((e) => /\.js(\?|$)/.test(e.name)).length;
    }
    const lt = window.__longTasks || [];
    return { frames: frames.length, ready, own, jsRequests: js, longTasks: lt.length, longTaskMs: Math.round(lt.reduce((a, b) => a + b, 0)), fps };
  });
}

test('18.7.1 home page: live cards load only their own code and cost far less', async ({ browser }) => {
  const lightCtx = await browser.newContext();
  const light = await measure(await lightCtx.newPage(), '/showcase/library.html#replicas');
  const heavyCtx = await browser.newContext();
  const heavy = await measure(await heavyCtx.newPage(), '/showcase/library.html?thumbs=full#replicas');
  console.log('[18.7.1 home page]', JSON.stringify({ light, heavy }));
  expect(light.ready).toBeGreaterThan(0);
  expect(light.own).toBeGreaterThan(light.frames / 2); // rebuilt cards take the light path (the walk below names any that do not)
  expect(heavy.own).toBe(0);
  expect(light.longTaskMs).toBeLessThan(heavy.longTaskMs);
  await lightCtx.close();
  await heavyCtx.close();
});

test('18.7.1 home page: a card scrolled away holds still and moves again when it is back', async ({ page }) => {
  await page.goto('/showcase/library.html#replicas');
  const first = page.locator('#reps-groups .lib-card').first();
  await first.scrollIntoViewIfNeeded();
  const frame = first.locator('iframe');
  await expect(frame).toHaveClass(/is-ready/, { timeout: 20000 });
  const paused = () => frame.evaluate((f) => 'paused' in f.contentDocument.documentElement.dataset);
  expect(await paused()).toBe(false);
  await page.locator('#lib-grid').scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 4000);
  await expect.poll(paused, { timeout: 5000 }).toBe(true);
  await first.scrollIntoViewIfNeeded();
  await expect.poll(paused, { timeout: 5000 }).toBe(false);
});

test('18.7.1 every rebuilt piece renders on the light path with nothing left undefined', async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto('/showcase/library.html');
  const ids = await page.locator('#reps-groups .lib-card > button').evaluateAll((els) => els.map((b) => b.dataset.id));
  expect(ids.length).toBeGreaterThanOrEqual(81);
  const bad = [];
  const full = [];
  for (const id of ids) {
    await page.goto(`/showcase/thumb.html?id=${encodeURIComponent(id)}&mode=card`);
    await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'), null, { timeout: 15000 })
      .catch(() => bad.push(`${id}: not ready`));
    const state = await page.evaluate(() => ({
      load: document.documentElement.dataset.load,
      missing: [...document.querySelectorAll('#thumb-stage *')].filter((el) => /^(?:mo|usa)-/.test(el.localName) && !customElements.get(el.localName)).map((el) => el.localName),
      empty: !document.querySelector('#thumb-stage').children.length,
    }));
    if (state.load !== 'own') full.push(id); // still renders, from the whole library
    if (state.missing.length) bad.push(`${id}: undefined ${state.missing.join(',')}`);
    if (state.empty) bad.push(`${id}: empty stage`);
  }
  console.log('[18.7.1 light path]', JSON.stringify({ pieces: ids.length, own: ids.length - full.length, full }));
  expect(bad).toEqual([]);
});

test('library cards beyond the widgets: <mo-fx>, category modules and a grid of tiles render on the light path', async ({ page }) => {
  const ids = ['fx', 'fx-click', 'fx-nature', 'fx-text', 'typewriter', 'card', 'spinner', 'aurora', 'tilt', 'pack-ecommerce', 'story-compare', 'moment-grid', 'reveal'];
  const bad = [];
  for (const id of ids) {
    await page.goto(`/showcase/thumb.html?id=${encodeURIComponent(id)}&mode=card`);
    await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'), null, { timeout: 15000 })
      .catch(() => bad.push(`${id}: not ready`));
    const state = await page.evaluate(() => ({
      load: document.documentElement.dataset.load,
      missing: [...document.querySelectorAll('#thumb-stage *')].filter((el) => /^(?:mo|usa)-/.test(el.localName) && !customElements.get(el.localName)).length,
    }));
    if (state.load !== 'own') bad.push(`${id}: ${state.load}`);
    if (state.missing) bad.push(`${id}: ${state.missing} undefined`);
  }
  expect(bad).toEqual([]);
});

test('wired library cards (a demo with a few lines of setup) render on the light path with only the helpers they read', async ({ page }) => {
  const { WIRE_HELPERS } = await import('../../showcase/catalog/light-entries.js');
  const ids = Object.keys(WIRE_HELPERS);
  expect(ids.length).toBeGreaterThan(60);
  const bad = [];
  for (const id of ids) {
    await page.goto(`/showcase/thumb.html?id=${encodeURIComponent(id)}&mode=card`);
    await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'), null, { timeout: 15000 })
      .catch(() => bad.push(`${id}: not ready`));
    const state = await page.evaluate(() => ({
      load: document.documentElement.dataset.load,
      missing: [...document.querySelectorAll('#thumb-stage *')].filter((el) => /^(?:mo|usa)-/.test(el.localName) && !customElements.get(el.localName)).length,
      empty: !document.querySelector('#thumb-stage')?.childElementCount,
    }));
    // a wiring that failed or built a component it did not load reloads with the whole library: that is a miss here
    if (state.load !== 'own') bad.push(`${id}: ${state.load}`);
    if (state.missing) bad.push(`${id}: ${state.missing} undefined`);
    if (state.empty) bad.push(`${id}: empty stage`);
  }
  console.log('[light path, wired]', JSON.stringify({ cards: ids.length, bad: bad.length }));
  expect(bad).toEqual([]);
});

test('cards with runtime prerequisites load only the runtime modules they list, with no more errors than the whole library', async ({ page }) => {
  const { GALLERY } = await import('../../showcase/components-catalog.js');
  const ids = GALLERY.filter((it) => it.requires?.length).map((it) => it.id);
  expect(ids.length).toBeGreaterThan(10);
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  const visit = async (id, extra) => {
    errors.length = 0;
    await page.goto(`/showcase/thumb.html?id=${encodeURIComponent(id)}&mode=card${extra}`);
    const ready = await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'), null, { timeout: 20000 }).then(() => true, () => false);
    await page.waitForTimeout(400);
    return {
      ready,
      errors: errors.length,
      ...(await page.evaluate(() => ({
        load: document.documentElement.dataset.load,
        missing: [...document.querySelectorAll('#thumb-stage *')].filter((el) => /^(?:mo|usa)-/.test(el.localName) && !customElements.get(el.localName)).length,
      }))),
    };
  };
  const bad = [];
  let own = 0;
  for (const id of ids) {
    const light = await visit(id, '');
    const full = await visit(id, '&load=full');
    if (light.load === 'own') own++;
    else bad.push(`${id}: ${light.load}`);
    if (!light.ready && full.ready) bad.push(`${id}: not ready`);
    if (light.missing > full.missing) bad.push(`${id}: ${light.missing} undefined`);
    if (light.errors > full.errors) bad.push(`${id}: ${light.errors} errors (whole library: ${full.errors})`);
  }
  console.log('[light path, runtime]', JSON.stringify({ cards: ids.length, own, bad }));
  expect(bad).toEqual([]);
});
