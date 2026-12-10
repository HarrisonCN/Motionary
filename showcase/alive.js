/**
 * motionary showcase — alive (18.0 · 生命与呼吸 / life & breath).
 *
 * The site's hero breathes with the shared breath from motionary/runtime/breath:
 *
 *   - a field of contour rings swells and settles on the breath curve (inhale 40%, exhale 60%, 5.5 s),
 *     each ring a little later than the one inside it, so the breath travels outward;
 *   - the field leans toward the pointer with exponential damping, so a fast flick never jumps;
 *   - a 41-tick scale under it fills with the breath and drains with it (every fifth tick longer);
 *   - one thing breathes at a time: the field while the hero is in view, the brand mark (1.5%, a small mark)
 *     once you scroll past it, nothing while the workbench is open; the hand-off eases, it never cuts;
 *   - the page rests after 45 s without input and sleeps after 3 min, like every 18 page.
 *
 * Reduced motion: the field is drawn once and stays still. If the library cannot load, the figure stays
 * empty and the page behaves exactly as before.
 */
const LOCAL = new URL('../dist/', import.meta.url).href;

const STR = {
  zh: { kicker: '18.0 · 生命与呼吸', link: '看它怎么呼吸 →', label: '首页在呼吸：一圈圈等高线随呼吸起伏', inhale: '吸', exhale: '呼', rest: '浅', sleep: '睡着', still: '静止' },
  en: { kicker: '18.0 · Life & breath', link: 'See how it breathes →', label: 'The home page breathing: contour rings rising and settling with the breath', inhale: 'in', exhale: 'out', rest: 'rest', sleep: 'asleep', still: 'still' },
};

const fig = document.getElementById('lib-alive');
if (fig) start().catch(() => { /* no library, no breath: the page stays as it was */ });

async function start() {
  const [{ use }, lib] = await Promise.all([import(LOCAL + 'runtime.js'), import(LOCAL + 'runtime/breath.js')]);
  const { breath, getBreath, breathCurve, breathScale, organicJitter, BREATH_DEFAULTS } = lib;
  use(breath);
  const b = getBreath();
  const root = document.documentElement;
  const S = () => STR[root.lang.startsWith('zh') ? 'zh' : 'en'];

  /* words follow the page's language toggle */
  const words = () => {
    const s = S();
    for (const el of fig.querySelectorAll('[data-life]')) el.textContent = s[el.dataset.life];
    fig.setAttribute('aria-label', s.label);
  };
  words();
  new MutationObserver(words).observe(root, { attributes: true, attributeFilter: ['lang'] });

  /* the scale: 41 ticks, every fifth longer, both ends fading so the eye lands in the middle */
  const scale = fig.querySelector('.lib-alive-scale');
  const TICKS = 41;
  const ticks = Array.from({ length: TICKS }, (_, i) => {
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    const x = 2 + i * 4, major = i % 5 === 0;
    l.setAttribute('x1', x); l.setAttribute('x2', x);
    l.setAttribute('y1', major ? 0 : 4); l.setAttribute('y2', 12);
    l.setAttribute('opacity', Math.min(1, 0.3 + Math.min(i, TICKS - 1 - i) / 6).toFixed(2));
    scale.appendChild(l);
    return l;
  });
  let lit = -1;
  const dirEl = document.getElementById('alive-dir'), valEl = document.getElementById('alive-val');

  /* the field */
  const cv = fig.querySelector('canvas');
  const ctx = cv.getContext('2d');
  const RINGS = 26, PTS = 140, HOME = { x: 0.5, y: 0.5 };
  const shape = Array.from({ length: RINGS }, (_, i) => Array.from({ length: 6 }, (_, k) => organicJitter(i * 7 + k, 1, 18)));
  const ptr = { x: HOME.x, y: HOME.y, tx: HOME.x, ty: HOME.y };
  let W = 0, H = 0, DPR = 1;
  const size = () => {
    DPR = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  };
  size();
  fig.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); ptr.tx = (e.clientX - r.left) / r.width; ptr.ty = (e.clientY - r.top) / r.height; });
  fig.addEventListener('pointerleave', () => { ptr.tx = HOME.x; ptr.ty = HOME.y; });

  function draw(s, depth, dt) {
    const k = 1 - Math.exp(-dt / 420);
    ptr.x += (ptr.tx - ptr.x) * k; ptr.y += (ptr.ty - ptr.y) * k;
    const dark = root.dataset.theme === 'dark';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2, base = Math.min(W, H) * 0.47;
    const lean = { x: (ptr.x - HOME.x) * 22, y: (ptr.y - HOME.y) * 22 };
    ctx.lineWidth = 1;
    for (let i = RINGS - 1; i >= 0; i--) {
      const t = i / (RINGS - 1);
      const lag = (s.phase - t * 0.16 + 1) % 1;
      const v = breathCurve(lag, BREATH_DEFAULTS.inhale) * depth;
      const r = base * (0.2 + t * 0.8) * (1 + 0.024 * v * (0.4 + t));
      const a = (1 - t) ** 1.35 * (dark ? 0.6 : 0.42) + 0.04;
      const major = i % 5 === 0;
      ctx.strokeStyle = dark
        ? (major ? `rgba(238,242,246,${a})` : `rgba(124,196,255,${a * 0.62})`)
        : (major ? `rgba(36,86,232,${a * 1.15})` : `rgba(5,6,8,${a * 0.55})`);
      ctx.beginPath();
      const sh = shape[i];
      for (let p = 0; p <= PTS; p++) {
        const th = (p / PTS) * Math.PI * 2;
        const wob = 1 + 0.02 * (sh[0] * Math.cos(2 * th + sh[1] * 3) + sh[2] * Math.sin(3 * th + sh[3] * 3) + 0.5 * sh[4] * Math.cos(5 * th + sh[5]));
        const x = cx + Math.cos(th) * r * wob + lean.x * t, y = cy + Math.sin(th) * r * wob * 0.95 + lean.y * t;
        p ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    // the core: a small ice-to-cobalt body, lit from the top left; it swells 5% at the top of the breath
    const v0 = breathCurve(s.phase, BREATH_DEFAULTS.inhale) * depth;
    const core = base * 0.1 * (1 + 0.05 * v0);
    const ox = cx - core * 0.35, oy = cy - core * 0.4;
    const g = ctx.createRadialGradient(ox, oy, core * 0.1, cx, cy, core);
    g.addColorStop(0, '#d6ecff'); g.addColorStop(0.42, '#7cc4ff'); g.addColorStop(1, '#2456e8');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, core, 0, Math.PI * 2); ctx.fill();
  }

  function read(s, depth) {
    const v = breathCurve(s.phase, BREATH_DEFAULTS.inhale) * depth;
    const n = s.state === 'still' || s.state === 'sleep' ? 0 : Math.round(v * (TICKS - 1)) + 1;
    if (n !== lit) { lit = n; ticks.forEach((l, i) => l.classList.toggle('on', i < n)); }
    const w = S();
    dirEl.textContent = s.state === 'still' ? w.still : s.state === 'sleep' ? w.sleep : s.state === 'rest' ? w.rest : s.phase < BREATH_DEFAULTS.inhale ? w.inhale : w.exhale;
    valEl.textContent = v.toFixed(2);
  }

  /* one thing breathes at a time */
  const mark = document.querySelector('.lib-mark svg');
  const wb = document.getElementById('wb');
  let heroIn = true;
  const pick = () => b.focus(wb && !wb.hidden ? null : heroIn ? fig : mark);
  new IntersectionObserver(([e]) => { heroIn = e.isIntersecting; pick(); }).observe(fig);
  if (wb) new MutationObserver(pick).observe(wb, { attributes: true, attributeFilter: ['hidden'] });
  pick();

  let fieldDepth = b.breathes(fig) ? b.sample().depth : 0, markDepth = 0, last = 0, lastRead = 0, drewSettled = false;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paint = () => { const s = b.sample(); draw(s, fieldDepth, 1e6); read(s, fieldDepth); };
  new ResizeObserver(() => { size(); paint(); }).observe(cv);
  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  paint();
  fig.classList.add('is-live');

  b.subscribe((s) => {
    const dt = last ? Math.min(100, s.time - last) : 16;
    last = s.time;
    // the hand-off eases over ~0.6 s instead of cutting
    const e = 1 - Math.exp(-dt / 600);
    fieldDepth += ((b.breathes(fig) ? s.depth : 0) - fieldDepth) * e;
    markDepth += ((b.breathes(mark) ? s.depth : 0) - markDepth) * e;
    if (mark) mark.style.scale = still() ? '' : breathScale(breathCurve(s.phase, BREATH_DEFAULTS.inhale), markDepth, 0.015).toFixed(4);
    if (!heroIn || still()) return;
    // asleep and untouched: the field is already drawn flat, so stop repainting it
    const settled = fieldDepth < 1e-3 && Math.abs(ptr.tx - ptr.x) + Math.abs(ptr.ty - ptr.y) < 1e-4;
    if (settled && drewSettled) return;
    drewSettled = settled;
    draw(s, fieldDepth, dt);
    if (s.time - lastRead > 90) { lastRead = s.time; read(s, fieldDepth); }
  });
}
