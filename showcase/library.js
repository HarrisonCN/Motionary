/**
 * motionary showcase — 17.32 component library (library.html).
 *
 * A wall of every gallery item, each card a live thumbnail (thumb.html, mounted only while it is on screen), with a
 * sidebar of categories and a search box. A card opens the split workbench: the component running in a desktop or
 * phone frame on a white or black stage, a playback-speed slider (time-warp.js), and on the right the AI rebuild
 * pack, the code in five flavours and a generated design note (library-data.js). Deep link: library.html#c-<id>.
 */
import { GALLERY, CODE_TABS, componentSnippets, categoryOf } from './components-catalog.js';
import { filterLibrary, libraryCategories, newestSince, stageTone, rebuildPack, designNotes, replicaGroups, isReplica } from './library-data.js';
import { installTimeWarp, SPEEDS, speedLabel } from './time-warp.js';
import { springEase } from './damped.js';
import { moName } from './select-tray.js';

const STR = {
  zh: {
    skip: '跳到组件', 'nav.site': '站点', 'nav.library': '组件库', 'nav.store': '动效商店', 'nav.gallery': '组件画廊', 'nav.spec': '设计规范',
    'search.label': '搜索组件', 'search.ph': '搜索组件…', 'lang.toggle': 'EN', 'theme.toggle': '切换深浅色',
    'hero.l1': '先上手拖一拖，', 'hero.l2': '满意了再带走。',
    'hero.lead': '每张卡片都是真组件在跑。点开进分屏工作台：调播放速度、切桌面和手机画框，再把 AI 复刻包复制给你的 AI。',
    'side.label': '分类', 'side.h': '分类', 'spec.h': '设计规范', 'spec.lead': '两种舞台、一种强调色、有重量的动效。', 'spec.link': '读完整规范',
    all: '全部', newest: '最新', empty: '没有找到，换个词试试。',
    'sub.all': '点任意卡片进分屏工作台。', 'sub.new': (v) => `最近三个版本加入的：${v}。`,
    'wb.toolbar': '预览设置', 'wb.close': '关闭工作台', 'wb.frame': '画框', 'wb.desktop': '桌面', 'wb.phone': '手机', 'wb.stage': '舞台', 'wb.light': '白', 'wb.dark': '黑',
    'wb.speed': '速度', 'wb.replay': '重新播放', 'wb.tabs': '内容', 'wb.prev': '← 上一件', 'wb.next': '下一件 →',
    'tab.pack': 'AI 复刻包', 'tab.code': '代码', 'tab.notes': '设计笔记',
    'pack.lead': '设计约束、安装、注册和标记一次带走。粘给你的 AI，补一句“把它放进我的首页”。', 'pack.copy': '复制复刻包',
    'code.kind': '写法', 'code.copy': '复制代码', copied: '已复制', copyFail: '复制没成功，请手动选中复制',
    'notes.what': '是什么', 'notes.moves': '怎么动', 'notes.promise': '保证', 'notes.facts': '资料',
    helper: '函数', since: (v) => `${v} 加入`,
    'reps.h': '复刻作品', 'reps.jump': '按出处跳转', 'reps.lead': '在 𝕏 和其他网站上看到的好动效，我们重新做成了真组件，全部摆在这里，直接上手玩。每一组都注明了出处，点卡片进分屏工作台。',
    'reps.side': '复刻作品', 'reps.source': '看原作', 'reps.count': (n) => `${n} 件`, 'reps.many': (names) => `来自 ${names} 等人的帖子`, 'reps.mark': '复刻',
  },
  en: {
    skip: 'Skip to components', 'nav.site': 'Site', 'nav.library': 'Library', 'nav.store': 'Animation store', 'nav.gallery': 'Gallery', 'nav.spec': 'Design spec',
    'search.label': 'Search components', 'search.ph': 'Search components…', 'lang.toggle': '中文', 'theme.toggle': 'Toggle light / dark',
    'hero.l1': 'Handle it first.', 'hero.l2': 'Take it when it feels right.',
    'hero.lead': 'Every card is the real component running. Open one in the split workbench: change the playback speed, switch between desktop and phone frames, then copy the AI rebuild pack into your AI.',
    'side.label': 'Categories', 'side.h': 'Categories', 'spec.h': 'Design spec', 'spec.lead': 'Two stages, one accent, motion with weight.', 'spec.link': 'Read the full spec',
    all: 'All', newest: 'Newest', empty: 'Nothing found. Try another word.',
    'sub.all': 'Click any card to open the split workbench.', 'sub.new': (v) => `Added in the last three versions: ${v}.`,
    'wb.toolbar': 'Preview settings', 'wb.close': 'Close the workbench', 'wb.frame': 'Frame', 'wb.desktop': 'Desktop', 'wb.phone': 'Phone', 'wb.stage': 'Stage', 'wb.light': 'White', 'wb.dark': 'Black',
    'wb.speed': 'Speed', 'wb.replay': 'Replay', 'wb.tabs': 'Content', 'wb.prev': '← Previous', 'wb.next': 'Next →',
    'tab.pack': 'AI rebuild pack', 'tab.code': 'Code', 'tab.notes': 'Design notes',
    'pack.lead': 'Design constraints, install, register and markup in one copy. Paste it into your AI and add "put this on my home page".', 'pack.copy': 'Copy pack',
    'code.kind': 'Flavour', 'code.copy': 'Copy code', copied: 'Copied', copyFail: 'Copy failed, please select and copy by hand',
    'notes.what': 'What it is', 'notes.moves': 'How it moves', 'notes.promise': 'Guarantees', 'notes.facts': 'Facts',
    helper: 'function', since: (v) => `since ${v}`,
    'reps.h': 'Rebuilt', 'reps.jump': 'Jump to a source', 'reps.lead': 'Good motion we saw on 𝕏 and around the web, rebuilt as real components and laid out right here to play with. Every group names its source; open any card in the split workbench.',
    'reps.side': 'Rebuilt', 'reps.source': 'See the original', 'reps.count': (n) => `${n} pieces`, 'reps.many': (names) => `From posts by ${names} and others`, 'reps.mark': 'rebuilt',
  },
};

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

const state = {
  lang: document.documentElement.lang.startsWith('zh') ? 'zh' : 'en',
  cat: 'all',
  q: '',
  list: [],
  open: null,
  frame: 'desktop',
  tone: 'light',
  speed: 3,
  codeTab: 'esm',
  tab: 'pack',
  api: new Map(),
};
const T = (k, ...a) => {
  const v = (STR[state.lang] || STR.en)[k] ?? STR.en[k] ?? k;
  return typeof v === 'function' ? v(...a) : v;
};
const NEWEST = newestSince(GALLERY);
const REPLICAS = replicaGroups(GALLERY);

/* ---------------- static text ---------------- */
function applyText() {
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = T(el.dataset.t);
  for (const el of document.querySelectorAll('[data-t-aria]')) el.setAttribute('aria-label', T(el.dataset.tAria));
  for (const el of document.querySelectorAll('[data-t-ph]')) el.setAttribute('placeholder', T(el.dataset.tPh));
  document.title = `Motionary · ${T('nav.library')}`;
}

/* ---------------- sidebar ---------------- */
function renderCats() {
  const cats = libraryCategories();
  const newCount = filterLibrary(GALLERY, { cat: 'new' }).length;
  const row = (id, icon, name, count) =>
    `<li><button type="button" data-cat="${esc(id)}" aria-current="${state.cat === id}"><span class="ico" aria-hidden="true">${esc(icon)}</span><span class="name">${esc(name)}</span><span class="lib-count">${count}</span></button></li>`;
  $('#lib-cats').innerHTML = [
    row('all', '◻', T('all'), GALLERY.length),
    row('new', '✦', T('newest'), newCount),
    `<li><button type="button" data-jump="replicas"><span class="ico" aria-hidden="true">↺</span><span class="name">${esc(T('reps.side'))}</span><span class="lib-count">${REPLICAS.reduce((n, g) => n + g.items.length, 0)}</span></button></li>`,
    '<li class="sep" role="presentation"></li>',
    ...cats.map((c) => row(c.id, c.icon, c[state.lang], c.count)),
  ].join('');
}

/* ---------------- card wall ---------------- */
function cardHTML(item) {
  const cat = categoryOf(item.category);
  const name = item.kind === 'helper' ? item.fn + '()' : moName(item.tag);
  const isNew = item.since && NEWEST.includes(item.since);
  const badge = item.since ? `<span class="lib-badge${isNew ? ' is-new' : ''}">${esc(item.since)}</span>` : '';
  const mark = isReplica(item) ? `<span class="lib-rep-mark">${esc(T('reps.mark'))}</span>` : '';
  return `<li class="lib-card"><button type="button" data-id="${esc(item.id)}" aria-label="${esc(item.title[state.lang])}">`
    + `<div class="lib-stage" data-tone="${stageTone(item)}" data-id="${esc(item.id)}"><span class="lib-ph" aria-hidden="true">${esc(name)}</span>${mark}</div>`
    + `<div class="lib-cap"><span><b>${esc(item.title[state.lang])}</b><small>${esc(cat ? cat[state.lang] : item.category)} · ${esc(name)}</small></span>${badge}</div>`
    + '</button></li>';
}

function renderGrid() {
  state.list = filterLibrary(GALLERY, { cat: state.cat, q: state.q });
  thumbs.reset();
  $('#lib-grid').innerHTML = state.list.map(cardHTML).join('');
  $('#lib-empty').hidden = state.list.length > 0;
  const cat = categoryOf(state.cat);
  $('#lib-heading').textContent = state.cat === 'all' ? T('all') : state.cat === 'new' ? T('newest') : cat ? cat[state.lang] : state.cat;
  $('#lib-total').textContent = String(state.list.length);
  $('#lib-sub').textContent = state.cat === 'new' ? T('sub.new', NEWEST.join(' / ')) : cat ? cat.desc[state.lang] : T('sub.all');
  for (const stage of document.querySelectorAll('#lib-grid .lib-stage, #reps-groups .lib-stage')) thumbs.observe(stage);
}

/* ---------------- 18.7: the rebuilt pieces, all of them, right on the home page ---------------- */
function renderReplicas() {
  const total = REPLICAS.reduce((n, g) => n + g.items.length, 0);
  $('#reps-total').textContent = String(total);
  $('#reps-jump').innerHTML = REPLICAS.map((g) => `<a href="#reps-${esc(g.key.replace(/[^a-z0-9]+/gi, '-'))}">${esc(g.name[state.lang])} <span class="lib-count">${g.items.length}</span></a>`).join('');
  $('#reps-groups').innerHTML = REPLICAS.map((g) => {
    const id = `reps-${g.key.replace(/[^a-z0-9]+/gi, '-')}`;
    const who = g.key === 'x' ? T('reps.many', g.authors.slice(0, 4).join(', ')) : [g.handle ? '@' + g.handle : g.site, g.date].filter(Boolean).join(' · ');
    const note = g.note ? `<p class="lib-reps-note">${esc(g.note[state.lang] || g.note.en)}</p>` : '';
    const link = g.url ? `<a class="lib-reps-src" href="${esc(g.url)}" target="_blank" rel="noopener">${esc(T('reps.source'))} ↗</a>` : '';
    return `<article class="lib-reps-group" id="${esc(id)}" aria-labelledby="${esc(id)}-h">`
      + `<header class="lib-reps-gh"><div><h3 id="${esc(id)}-h">${esc(g.name[state.lang])}</h3><p class="lib-reps-meta"><span>${esc(who)}</span><span class="lib-badge">${esc(g.since)}</span><span class="lib-count">${esc(T('reps.count', g.items.length))}</span></p>${note}</div>${link}</header>`
      + `<ul class="lib-grid lib-reps-grid">${g.items.map(cardHTML).join('')}</ul></article>`;
  }).join('');
  for (const stage of document.querySelectorAll('#reps-groups .lib-stage')) thumbs.observe(stage);
}

/**
 * Live thumbnails: an iframe per visible card, at most LOADING loading at once and LIVE alive at once (the oldest
 * off-screen one is dropped first), so a 500-card wall stays light.
 */
// `?thumbs=full` makes every live card load the whole library, as before 18.7.1 (to compare the two)
const FULL_THUMBS = new URLSearchParams(location.search).get('thumbs') === 'full';
const thumbs = (() => {
  const LOADING = 4;
  const LIVE = 18;
  const queue = [];
  const alive = [];
  let busy = 0;
  let gen = 0; // bumped on every re-render, so a frame from the old wall never releases a slot of the new one
  const visible = new Set();
  // 18.7.1: a live card off screen keeps its frame but stops moving (thumb.js holds its frames and animations)
  const tell = (stage) => {
    const f = stage.querySelector('iframe');
    try { f?.contentWindow?.postMessage({ type: 'motionary:thumb-visible', visible: visible.has(stage) }, location.origin); } catch { /* not loaded yet */ }
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        visible.add(e.target);
        if (!e.target.querySelector('iframe') && !queue.includes(e.target)) queue.push(e.target);
        else tell(e.target);
      } else {
        visible.delete(e.target);
        tell(e.target);
        const i = queue.indexOf(e.target);
        if (i >= 0) queue.splice(i, 1);
      }
    }
    pump();
  }, { rootMargin: '160px 0px' });

  function drop(stage) {
    stage.querySelector('iframe')?.remove();
    const i = alive.indexOf(stage);
    if (i >= 0) alive.splice(i, 1);
  }
  function ready(frame, done) {
    let n = 0;
    const check = () => {
      let ok = false;
      try { ok = frame.contentDocument?.documentElement.classList.contains('is-ready'); } catch { ok = true; }
      if (ok || ++n > 40) { frame.classList.add('is-ready'); done(); } else setTimeout(check, 150);
    };
    check();
  }
  function mount(stage) {
    busy++;
    while (alive.length >= LIVE) {
      const old = alive.find((s) => !visible.has(s)) || alive[0];
      drop(old);
    }
    const f = document.createElement('iframe');
    f.loading = 'lazy';
    f.tabIndex = -1;
    f.setAttribute('aria-hidden', 'true');
    f.title = '';
    f.src = `thumb.html?id=${encodeURIComponent(stage.dataset.id)}&mode=card&theme=${stage.dataset.tone}${FULL_THUMBS ? '&load=full' : ''}`;
    let released = false;
    const mine = gen;
    const release = () => { if (!released && mine === gen) { released = true; busy--; pump(); } };
    f.addEventListener('load', () => { ready(f, release); if (!visible.has(stage)) tell(stage); }, { once: true });
    setTimeout(release, 8000); // a slow frame never blocks the queue
    stage.append(f);
    alive.push(stage);
  }
  function pump() {
    while (busy < LOADING && queue.length) {
      const stage = queue.shift();
      if (stage.isConnected && visible.has(stage) && !stage.querySelector('iframe')) mount(stage);
    }
  }
  return {
    observe: (s) => io.observe(s),
    reset() {
      gen++;
      io.disconnect();
      queue.length = 0;
      alive.length = 0;
      visible.clear();
      busy = 0;
    },
  };
})();

/* ---------------- workbench ---------------- */
const wb = $('#wb');
let warp = null;
let returnFocus = null;

function previewSrc(item) {
  return `thumb.html?id=${encodeURIComponent(item.id)}&mode=detail&theme=${state.tone}`;
}

function mountPreview(item) {
  const box = $('#wb-frame');
  box.textContent = '';
  warp = null;
  const f = document.createElement('iframe');
  f.title = item.title[state.lang];
  f.src = previewSrc(item);
  f.addEventListener('load', () => {
    try {
      warp = installTimeWarp(f.contentWindow);
      warp?.set(SPEEDS[state.speed]);
    } catch { warp = null; }
    let n = 0;
    const check = () => {
      let ok = false;
      try { ok = f.contentDocument?.documentElement.classList.contains('is-ready'); } catch { ok = true; }
      if (ok || ++n > 40) f.classList.add('is-ready'); else setTimeout(check, 120);
    };
    check();
  });
  box.append(f);
}

function setPressed(groupSel, attr, value) {
  for (const b of document.querySelectorAll(`${groupSel} [${attr}]`)) b.setAttribute('aria-pressed', String(b.getAttribute(attr) === value));
}

function renderPanel(item) {
  const l = state.lang;
  const cat = categoryOf(item.category);
  const name = item.kind === 'helper' ? item.fn + '()' : `<${moName(item.tag)}>`;
  const api = state.api.get(item.id) || null;
  $('#wb-kicker').textContent = [cat ? cat[l] : item.category, item.since ? T('since', item.since) : '', item.kind === 'helper' ? T('helper') : ''].filter(Boolean).join(' · ');
  $('#wb-title').textContent = item.title[l];
  $('#wb-tag').textContent = name;
  $('#wb-desc').textContent = item.desc[l];
  $('#wb-pack').textContent = rebuildPack(item, { lang: l, api });
  const snips = componentSnippets(item);
  $('#wb-codetabs').innerHTML = CODE_TABS.map((t) => `<button type="button" data-code="${t.id}" aria-pressed="${state.codeTab === t.id}">${esc(t[l])}</button>`).join('');
  $('#wb-code').textContent = snips[state.codeTab] || snips.esm;
  const n = designNotes(item, { lang: l, api });
  $('#wb-notes').innerHTML = `<h3>${esc(T('notes.what'))}</h3><p>${esc(n.summary)}</p>`
    + `<h3>${esc(T('notes.moves'))}</h3><ul>${n.moves.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>`
    + `<h3>${esc(T('notes.promise'))}</h3><ul>${n.promises.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>`
    + `<h3>${esc(T('notes.facts'))}</h3><dl>${n.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
}

function selectTab(id) {
  state.tab = id;
  for (const t of ['pack', 'code', 'notes']) {
    const tab = $(`#tab-${t}`);
    tab.setAttribute('aria-selected', String(t === id));
    tab.tabIndex = t === id ? 0 : -1;
    $(`#pane-${t}`).hidden = t !== id;
  }
}

function openItem(id, { push = true } = {}) {
  const item = GALLERY.find((g) => g.id === id);
  if (!item) return;
  const was = state.open;
  state.open = item;
  state.tone = stageTone(item);
  $('#wb-stage').dataset.tone = state.tone;
  setPressed('#wb', 'data-tone', state.tone);
  renderPanel(item);
  mountPreview(item);
  if (push && location.hash !== `#c-${id}`) history.pushState(null, '', `#c-${id}`);
  if (!was) {
    returnFocus = document.activeElement;
    wb.hidden = false;
    document.documentElement.classList.add('wb-open');
    if (!reduced()) {
      const { easing, duration } = springEase({ duration: 560, bounce: 0.16 });
      wb.animate([{ opacity: 0, transform: 'translateY(14px) scale(0.995)' }, { opacity: 1, transform: 'none' }], { duration, easing });
    }
    $('#wb-close').focus();
  }
}

function closeItem({ push = true } = {}) {
  if (!state.open) return;
  state.open = null;
  warp = null;
  $('#wb-frame').textContent = '';
  wb.hidden = true;
  document.documentElement.classList.remove('wb-open');
  if (push && location.hash.startsWith('#c-')) history.pushState(null, '', location.pathname + location.search);
  if (returnFocus?.isConnected) returnFocus.focus();
}

function step(dir) {
  if (!state.open) return;
  const list = state.list.length ? state.list : GALLERY;
  let i = list.findIndex((g) => g.id === state.open.id);
  if (i < 0) i = 0;
  const next = list[(i + dir + list.length) % list.length];
  openItem(next.id);
}

function routeFromHash() {
  const m = /^#c-([a-z0-9-]+)$/.exec(location.hash);
  if (m) { if (state.open?.id !== m[1]) openItem(m[1], { push: false }); }
  else closeItem({ push: false });
}

/* ---------------- copy ---------------- */
let toastTimer;
function toast(msg) {
  const t = $('#lib-toast');
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('is-on'), 1600);
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast(T('copied'));
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    toast(ok ? T('copied') : T('copyFail'));
  }
}

/* ---------------- events ---------------- */
$('#lib-cats').addEventListener('click', (e) => {
  const j = e.target.closest('button[data-jump]');
  if (j) return $('#' + j.dataset.jump)?.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
  const b = e.target.closest('button[data-cat]');
  if (!b) return;
  state.cat = b.dataset.cat;
  renderCats();
  renderGrid();
  $('#main').scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
});
$('#lib-grid').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-id]');
  if (b) openItem(b.dataset.id);
});
$('#reps-groups').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-id]');
  if (b) openItem(b.dataset.id);
});
let qTimer;
$('#lib-q').addEventListener('input', (e) => {
  clearTimeout(qTimer);
  qTimer = setTimeout(() => {
    state.q = e.target.value.trim();
    renderGrid();
  }, 90);
});
$('#lib-lang').addEventListener('click', () => {
  state.lang = state.lang === 'zh' ? 'en' : 'zh';
  store.set('usa-showcase:lang', state.lang);
  applyText();
  renderCats();
  renderReplicas();
  renderGrid();
  if (state.open) renderPanel(state.open);
});
$('#lib-theme').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  store.set('usa-showcase:theme', next);
});
$('#wb-close').addEventListener('click', () => closeItem());
$('#wb-prev').addEventListener('click', () => step(-1));
$('#wb-next').addEventListener('click', () => step(1));
$('#wb-replay').addEventListener('click', () => state.open && mountPreview(state.open));
wb.addEventListener('click', (e) => {
  const frame = e.target.closest('[data-frame]');
  if (frame && frame.tagName === 'BUTTON') {
    state.frame = frame.dataset.frame;
    $('#wb-stage').dataset.frame = state.frame;
    setPressed('#wb', 'data-frame', state.frame);
  }
  const tone = e.target.closest('button[data-tone]');
  if (tone) {
    state.tone = tone.dataset.tone;
    $('#wb-stage').dataset.tone = state.tone;
    setPressed('#wb', 'data-tone', state.tone);
    if (state.open) mountPreview(state.open);
  }
  const code = e.target.closest('button[data-code]');
  if (code && state.open) {
    state.codeTab = code.dataset.code;
    setPressed('#wb-codetabs', 'data-code', state.codeTab);
    $('#wb-code').textContent = componentSnippets(state.open)[state.codeTab];
  }
  const tab = e.target.closest('[role="tab"]');
  if (tab) selectTab(tab.id.slice(4));
  const c = e.target.closest('button[data-copy]');
  if (c) copy(c.dataset.copy === 'pack' ? $('#wb-pack').textContent : $('#wb-code').textContent);
});
$('.wb-tabs').addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const ids = ['pack', 'code', 'notes'];
  const next = ids[(ids.indexOf(state.tab) + (e.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length];
  selectTab(next);
  $(`#tab-${next}`).focus();
  e.preventDefault();
});
$('#wb-speed').addEventListener('input', (e) => {
  state.speed = Number(e.target.value);
  const r = SPEEDS[state.speed];
  $('#wb-speed-out').textContent = speedLabel(r);
  e.target.setAttribute('aria-valuetext', speedLabel(r));
  warp?.set(r);
});
document.addEventListener('keydown', (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
  if (state.open) {
    if (e.key === 'Escape') { closeItem(); e.preventDefault(); return; }
    if (typing || e.target.closest?.('[role="tablist"]')) return;
    if (e.key === 'ArrowRight') { step(1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); }
    if (e.key === 'Tab') {
      // keep focus inside the workbench while it is open
      const f = [...wb.querySelectorAll('button:not([disabled]), input, [tabindex="0"], a[href]')].filter((el) => !el.closest('[hidden]'));
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    }
    return;
  }
  if (e.key === '/' && !typing) { $('#lib-q').focus(); e.preventDefault(); }
});
addEventListener('popstate', routeFromHash);
addEventListener('hashchange', routeFromHash);

/* ---------------- start ---------------- */
applyText();
$('#nav-count').textContent = String(GALLERY.length);
$('#wb-speed-out').textContent = speedLabel(SPEEDS[state.speed]);
renderCats();
renderReplicas();
renderGrid();
routeFromHash();

// The manifest adds attributes / events / methods / source to the rebuild pack and the notes (optional).
fetch(new URL('../dist/manifest.json', import.meta.url))
  .then((r) => (r.ok ? r.json() : null))
  .then((m) => {
    for (const c of m?.components || []) state.api.set(c.id, c);
    if (state.open) renderPanel(state.open);
  })
  .catch(() => { /* the pack works without it */ });
