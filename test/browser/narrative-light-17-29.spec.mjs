import { expect, test } from '@playwright/test';

// 17.29 narrative & light: every narrative preset starts on the demo page, the shader stage switches between all
// sixteen backgrounds and says which backend draws each one. In Chromium (WebGL2 in CI) every shader must compile.
test('17.29 narrative presets and shader backgrounds run on the demo page', async ({ page, browserName }) => {
  test.setTimeout(120_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const warnings = [];
  page.on('console', (m) => m.type() === 'warning' && /no demo for/.test(m.text()) && warnings.push(m.text()));
  await page.goto('/showcase/narrative-light.html');

  // presets: one demo for each of the 41, none of them on the static engine
  await expect(page.locator('#sp-engine-out')).toHaveText(/^41 个演示 · 引擎：(native|js)( \/ (native|js))*$/, { timeout: 15000 });
  await page.locator('#sp-engine').selectOption('js');
  await expect(page.locator('#sp-engine-out')).toHaveText('41 个演示 · 引擎：js');
  for (const name of ['word-light', 'horizontal-pan', 'count-up', 'carousel-ring', 'mosaic-assemble']) await page.locator(`section[data-preset="${name}"]`).scrollIntoViewIfNeeded();
  // text presets split into words and keep the sentence for screen readers
  await expect(page.locator('section[data-preset="word-light"] .usa-split-word').first()).toBeAttached();
  // the counter draws its number beside the written one
  await expect(page.locator('section[data-preset="count-up"] [data-mo-scroll-added="count-up"]')).toHaveCount(3);
  // the mosaic is decorative tiles over the real picture
  await expect(page.locator('section[data-preset="mosaic-assemble"] [data-mo-scroll-added="mosaic"]')).toHaveAttribute('aria-hidden', 'true');

  // shaders: compile every source directly, so a failure names the shader and the driver's message
  const compiled = await page.evaluate(async () => {
    const { AURA_SPECS, auraSource } = await import('/dist/components/fx-aura.js');
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return null;
    const out = {};
    for (const s of AURA_SPECS) {
      const sh = gl.createShader(gl.FRAGMENT_SHADER);
      gl.shaderSource(sh, auraSource(s));
      gl.compileShader(sh);
      out[s.name] = gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? 'ok' : gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return out;
  });
  if (browserName === 'chromium') {
    expect(compiled).not.toBeNull();
    for (const [name, result] of Object.entries(compiled)) expect(result, name).toBe('ok');
  }

  // the stage: one background at a time, each reporting its backend
  const picks = page.locator('#aura-picks button');
  await expect(picks).toHaveCount(16);
  const stage = page.locator('#aura-stage');
  for (let i = 0; i < 16; i++) {
    const b = picks.nth(i);
    const name = await b.textContent();
    await b.click();
    await expect(b).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#aura-name')).toHaveText(name);
    await expect(stage).toHaveAttribute('data-usa-backend', browserName === 'chromium' ? 'webgl2' : /^(webgl2|css)$/, { timeout: 5000 });
    // only one canvas or fallback layer at a time
    await expect(stage.locator('[data-usa-fx-layer]')).toHaveCount(1);
  }
  await expect(page.locator('#aura-backend')).toHaveText(/WebGL2 着色器|CSS 后备/, { timeout: 5000 });
  // keyboard: focus and Enter on the stage (ripple-pool takes a tap) do not throw
  await picks.filter({ hasText: /^ripple-pool$/ }).click();
  await stage.focus();
  await page.keyboard.press('Enter');
  await page.locator('#aura-quality').selectOption('low');
  await expect(stage).toHaveAttribute('data-usa-backend', /^(webgl2|css)$/);

  expect(warnings).toEqual([]);
  expect(errors).toEqual([]);
});
