import { expect, test } from '@playwright/test';

// 17.27 spatial & material: every part on its showcase page, by keyboard first (stable in every engine),
// with a pointer where the part is about the pointer. The page logs each usa:* event in words.
test('17.27 spatial & material parts work by keyboard and pointer', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/spatial-material.html');
  const logOf = (name) => page.locator(`[data-log="${name}"]`);
  const press = async (locator, key) => {
    await locator.focus();
    await page.keyboard.press(key);
  };

  // magnetic cluster: keyboard picks, the fifth pick is refused with the reason
  const cluster = page.getByRole('group', { name: '兴趣', exact: true });
  await expect(cluster.getByRole('button')).toHaveCount(8, { timeout: 15000 });
  await expect(cluster.getByRole('button', { name: '动效', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await press(cluster.getByRole('button', { name: '设计', exact: true }), 'Enter');
  await expect(logOf('cluster')).toHaveText('选上了「设计」，现在：动效、AI、设计');
  await expect(cluster.getByRole('button', { name: '设计', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await press(cluster.getByRole('button', { name: '前端', exact: true }), 'Enter');
  await press(cluster.getByRole('button', { name: '三维', exact: true }), 'Enter');
  await expect(logOf('cluster')).toHaveText('最多选 4 个，「三维」被弹回去了');
  await expect(cluster.getByRole('button', { name: '三维', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await press(cluster.getByRole('button', { name: '设计', exact: true }), 'ArrowRight');
  await expect(cluster.getByRole('button', { name: '动效', exact: true })).toBeFocused();

  // pinch stage: + zooms around the middle and settles; 0 puts it back
  const stage = page.getByRole('group', { name: '平面图', exact: true });
  await press(stage, '+');
  await expect(logOf('stage')).toHaveText('停在 1.25 倍，旋转 0°', { timeout: 5000 });
  await page.keyboard.press('0');
  await expect(logOf('stage')).toHaveText('停在 1.00 倍，旋转 0°', { timeout: 5000 });

  // soft-body panel: a pull at the edge stretches it, letting go reports the pull and it settles
  const soft = page.locator('#soft .usa-soft');
  await soft.scrollIntoViewIfNeeded();
  const s = await soft.boundingBox();
  await page.mouse.move(s.x + s.width - 6, s.y + s.height / 2);
  await page.mouse.down();
  await page.mouse.move(s.x + s.width + 40, s.y + s.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(logOf('soft')).toHaveText(/^(松手时拉出了 \d+ px|晃完了，恢复原形)$/, { timeout: 5000 });
  await expect(logOf('soft')).toHaveText('晃完了，恢复原形', { timeout: 8000 });

  // liquid lens: the drop is a slider that the arrows move
  const drop = page.getByRole('slider', { name: '放大镜', exact: true });
  const before = await drop.getAttribute('aria-valuetext');
  await press(drop, 'ArrowRight');
  await expect(logOf('lens')).toHaveText(/^玻璃停在 \(\d+, \d+\)$/, { timeout: 5000 });
  await expect(drop).not.toHaveAttribute('aria-valuetext', before ?? '');
  // the magnified copy is hidden from screen readers, so the paragraph is read once
  await expect(page.locator('#lens [aria-hidden="true"]').filter({ hasText: '液态玻璃会放大它下面的任何内容' }).first()).toBeAttached();

  // iridescent surface: a new thickness, then a keyboard tilt that settles and reports
  await page.getByRole('button', { name: '780 nm', exact: true }).click();
  await expect(logOf('pearl')).toHaveText('薄膜厚度改成 780 nm');
  await expect(page.locator('#pearl')).toHaveAttribute('thickness', '780');
  await press(page.getByRole('group', { name: '珠光卡片', exact: true }), 'ArrowRight');
  await expect(logOf('pearl')).toHaveText('倾斜 x 0.25，y 0.00', { timeout: 5000 });
  await page.keyboard.press('Home');
  await expect(logOf('pearl')).toHaveText('倾斜 x 0.00，y 0.00', { timeout: 5000 });

  // product stage: WebGL where the engine has it, the CSS object otherwise; materials are a radio group
  const product = page.locator('#product');
  // the renderer is picked when the stage first comes on screen
  await product.scrollIntoViewIfNeeded();
  await expect(product).toHaveAttribute('data-renderer', /^(webgl|css)$/, { timeout: 15000 });
  await expect(page.locator('[data-renderer-label]')).not.toHaveText('—');
  const glass = product.getByRole('radio', { name: '透明玻璃', exact: true });
  await glass.click();
  await expect(logOf('product')).toHaveText('材质换成 透明玻璃');
  await expect(glass).toHaveAttribute('aria-checked', 'true');
  await expect(product).toHaveAttribute('material', 'glass');
  await press(product.getByRole('group', { name: '花瓶', exact: true }), 'ArrowRight');
  await expect(logOf('product')).toHaveText(/^停在 -?\d+°，俯仰 -?\d+°$/, { timeout: 5000 });

  // fluid orb: the state buttons and the orb itself; the state is also in words
  await page.getByRole('group', { name: '切换状态' }).getByRole('button', { name: '思考', exact: true }).click();
  await expect(logOf('orb')).toHaveText('状态：思考');
  await expect(page.locator('#orb [role="status"]')).toHaveText('正在思考');
  await page.locator('#orb button').first().click();
  await expect(logOf('orb')).toHaveText(/^状态：(聆听|空闲)$/);

  // ai stream: thinking, words arriving, done; the inline marks are real elements made from text
  await page.locator('[data-ask]').click();
  await expect(logOf('answer')).toHaveText(/^状态：(thinking|streaming)$/);
  await expect(logOf('answer')).toHaveText(/^完成，共 \d+ 字$/, { timeout: 30000 });
  const answer = page.locator('#answer');
  await expect(answer.locator('strong').first()).toHaveText('位移贴图');
  await expect(answer.locator('code').first()).toHaveText('feDisplacementMap');
  await expect(answer.locator('script')).toHaveCount(0);
  await expect(answer.getByRole('button', { name: '重试', exact: true })).toBeVisible();
  // a broken stream ends in an error the reader can see
  await page.locator('[data-ask-fail]').click();
  await expect(logOf('answer')).toHaveText('状态：error', { timeout: 15000 });
  await expect(answer).toContainText('连接中断了，请重试。');

  // generation queue: the handle moves a row by keyboard; a new job joins the end
  const queue = page.locator('#queue');
  const handle = queue.getByRole('button', { name: /^移动 海报 · 夜景，第 1 位/ });
  await press(handle, 'ArrowDown');
  await expect(logOf('queue')).toHaveText('j1 从第 1 位移到第 2 位');
  await expect(queue.getByRole('button', { name: /^移动 海报 · 夜景，第 2 位/ })).toBeFocused();
  await page.locator('[data-job-add]').click();
  await expect(logOf('queue')).toHaveText('加入了任务 5');
  await expect(queue.locator('li.usa-queue-row')).toHaveCount(5);

  // node canvas: a link from 放大 back into 生成模型 would make a loop and is refused; 风格 → 生成模型 joins
  const nodes = page.locator('#nodes');
  await press(nodes.getByRole('button', { name: '放大 的输出 图像', exact: true }), 'Enter');
  await press(nodes.getByRole('button', { name: '生成模型 的输入 文本', exact: true }), 'Enter');
  await expect(logOf('nodes')).toHaveText('没连上：cycle');
  await expect(nodes.locator('.usa-sp-sr').first()).toHaveText('这样连会形成环');
  await press(nodes.getByRole('button', { name: '风格参考 的输出 风格', exact: true }), 'Enter');
  await press(nodes.getByRole('button', { name: '生成模型 的输入 风格', exact: true }), 'Enter');
  await expect(logOf('nodes')).toHaveText('连上了 style → model');
  await expect(nodes.locator('path.usa-wire')).toHaveCount(3);

  // clip trimmer: the handles are sliders; Space plays the range, the button pauses it
  const clip = page.locator('#clip');
  const startHandle = clip.getByRole('slider', { name: '起点', exact: true });
  await press(startHandle, 'ArrowRight');
  await expect(logOf('clip')).toHaveText('选中 6.1–21.0 秒');
  await expect(startHandle).toHaveAttribute('aria-valuetext', '0:06.1');
  await page.keyboard.press(' ');
  await expect(logOf('clip')).toHaveText('播放选中的片段');
  await clip.getByRole('button', { name: '暂停', exact: true }).click();
  await expect(logOf('clip')).toHaveText('暂停');

  // contextual toolbar: a selection inside it brings the bar up; an action reports the selected text
  const bar = page.getByRole('toolbar', { name: '文字操作', exact: true });
  await expect(bar).toBeHidden();
  await page.evaluate(() => {
    const p = document.querySelector('#toolbar p');
    const text = p && p.firstChild;
    if (!text) return;
    const r = document.createRange();
    r.setStart(text, 3);
    r.setEnd(text, 12);
    const sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
  });
  await expect(bar).toBeVisible({ timeout: 5000 });
  await bar.getByRole('button', { name: '引用', exact: true }).click();
  await expect(logOf('toolbar')).toHaveText(/^引用：「.+」$/);
  await page.evaluate(() => getSelection().removeAllRanges());
  await expect(bar).toBeHidden({ timeout: 5000 });

  // turntable: start, stop, and the tone arm as a slider
  const deck = page.locator('#deck');
  const power = deck.locator('.usa-deck-power');
  await power.click();
  await expect(logOf('deck')).toHaveText('唱针落下，开始播放', { timeout: 5000 });
  await expect(power).toHaveAttribute('aria-pressed', 'true');
  await power.click();
  await expect(logOf('deck')).toHaveText('唱臂抬起，唱盘慢慢停下', { timeout: 5000 });
  await expect(power).toHaveAttribute('aria-pressed', 'false');
  await press(deck.getByRole('slider'), 'End');
  await expect(logOf('deck')).toHaveText('跳到 3:19');
  await deck.getByRole('radio', { name: '45 RPM', exact: true }).click();
  await expect(deck.getByRole('radio', { name: '45 RPM', exact: true })).toHaveAttribute('aria-checked', 'true');

  // original work: no credit lines; every part has its code drawer
  await expect(page.locator('aside.credit')).toHaveCount(0);
  await expect(page.locator('a[target="_blank"]:not([rel="noopener noreferrer"])')).toHaveCount(0);
  for (const id of ['magnetic-cluster', 'pinch-stage', 'softbody-panel', 'liquid-lens', 'iridescent-surface', 'product-stage', 'fluid-orb', 'ai-stream', 'generation-queue', 'node-canvas', 'clip-trimmer', 'contextual-toolbar', 'turntable'])
    await expect(page.locator(`details.mo-code[data-mo-code="${id}"]`), id).toHaveCount(1);

  expect(errors).toEqual([]);
});

test('17.27 parts come back whole after they are moved in the page', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/showcase/spatial-material.html');
  await page.locator('#product').scrollIntoViewIfNeeded();
  await expect(page.locator('#product')).toHaveAttribute('data-renderer', /^(webgl|css)$/, { timeout: 15000 });
  const counts = await page.evaluate(() => {
    const ids = ['cluster', 'stage', 'soft', 'lens', 'pearl', 'product', 'orb', 'answer', 'queue', 'nodes', 'clip', 'toolbar', 'deck'];
    return ids.map((id) => {
      const el = document.getElementById(id);
      const parent = el.parentNode;
      const next = el.nextSibling;
      const before = el.querySelectorAll('*').length;
      el.remove();
      parent.insertBefore(el, next);
      return [id, before > 0, !!el.querySelector('.usa-sp')];
    });
  });
  for (const [id, had, has] of counts) expect([id, had, has]).toEqual([id, true, true]);
  await expect(page.locator('#cluster').getByRole('button')).toHaveCount(8);
  await expect(page.locator('#nodes path.usa-wire')).toHaveCount(2);
  expect(errors).toEqual([]);
});
