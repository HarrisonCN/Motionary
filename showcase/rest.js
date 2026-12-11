/**
 * motionary showcase — rest (18.0 · 生命与呼吸 / life & breath).
 *
 * The library rests when nobody is there, like every 18 page. It follows the shared breath's state on
 * <html data-mo-breath> (set by motionary/runtime/breath, see alive.js):
 *
 *   - wake: every live card preview runs at full speed;
 *   - rest (45 s without input): the previews slow to half speed, the hero breathes at half depth;
 *   - sleep (3 min, or a hidden tab): the previews slow almost to a stop and a quiet note says the page
 *     is resting; any input wakes it.
 *
 * Waking never jumps: the previews come back up to speed over about a second, fast at first and soft at the
 * end, the way something wakes. Each preview's clock is slowed with the same time warp the workbench's speed
 * control uses (time-warp.js), so the components themselves are not touched. The workbench's own frame is
 * left alone: opening it is input, so the page is awake anyway.
 *
 * Reduced motion: the breath is "still", so nothing here changes speed and no note is shown.
 */
import { installTimeWarp } from './time-warp.js';

/** Preview speed for a breath state. 0.1 is the slowest the time warp allows. */
export const RATE = { wake: 1, rest: 0.5, sleep: 0.1, still: 1 };
export const rateFor = (state) => RATE[state] ?? 1;

/** Waking eases out over WAKE_MS (cubic: fast at first, soft at the end); settling down is slower. */
export const WAKE_MS = 900;
export const SETTLE_MS = 2400;
export const easeOut = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

const STR = {
  zh: { note: '页面在休息', hint: '动一下就醒' },
  en: { note: 'Resting', hint: 'move to wake' },
};

const grid = typeof document !== 'undefined' ? document.getElementById('lib-grid') : null;
if (grid) start(grid);

function start(grid) {
  const root = document.documentElement;
  const warps = new Set();
  let rate = 1, from = 1, to = 1, t0 = 0, dur = WAKE_MS, raf = 0;

  /* every live thumbnail gets a time warp as soon as its document exists */
  const adopt = (f) => {
    const hook = () => {
      try {
        const w = installTimeWarp(f.contentWindow);
        if (!w) return;
        warps.add(w);
        w.set(rate);
      } catch { /* a frame from elsewhere: leave it */ }
    };
    f.addEventListener('load', hook);
    if (f.contentDocument?.readyState === 'complete') hook();
  };
  for (const f of grid.querySelectorAll('iframe')) adopt(f);
  new MutationObserver((list) => {
    for (const m of list) for (const n of m.addedNodes) {
      if (n.nodeName === 'IFRAME') adopt(n);
      else if (n.querySelectorAll) n.querySelectorAll('iframe').forEach(adopt);
    }
  }).observe(grid, { childList: true, subtree: true });

  const apply = (r) => {
    rate = r;
    for (const w of warps) {
      try { w.set(r); } catch { warps.delete(w); }
    }
  };
  const step = (now) => {
    const k = easeOut((now - t0) / dur);
    apply(from + (to - from) * k);
    raf = k < 1 ? requestAnimationFrame(step) : 0;
  };
  const glide = (target) => {
    if (target === to && raf) return;
    from = rate; to = target; dur = target > rate ? WAKE_MS : SETTLE_MS;
    t0 = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(step);
  };

  /* the quiet note, shown only while asleep */
  const note = document.createElement('div');
  note.className = 'lib-rest';
  note.setAttribute('role', 'status');
  note.innerHTML = '<span class="lib-rest-dot" aria-hidden="true"></span><span class="lib-rest-t"></span><span class="lib-rest-h"></span>';
  document.body.append(note);
  const words = () => {
    const s = STR[root.lang.startsWith('zh') ? 'zh' : 'en'];
    note.querySelector('.lib-rest-t').textContent = s.note;
    note.querySelector('.lib-rest-h').textContent = s.hint;
  };
  words();
  new MutationObserver(words).observe(root, { attributes: true, attributeFilter: ['lang'] });

  const follow = () => {
    const state = root.dataset.moBreath || 'wake';
    glide(rateFor(state));
    note.classList.toggle('is-on', state === 'sleep' && document.visibilityState === 'visible');
  };
  new MutationObserver(follow).observe(root, { attributes: true, attributeFilter: ['data-mo-breath'] });
  document.addEventListener('visibilitychange', follow);
  follow();
}
