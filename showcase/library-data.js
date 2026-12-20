/**
 * motionary showcase — 17.32 component library (library.html): pure data + pure functions, no DOM and no library
 * import, so test/library-17-32.test.ts covers them.
 *
 *  - filterLibrary / categoryCounts / newestSince — the sidebar and the search box
 *  - stageTone — which of the two stages (white or deep black) a card sits on
 *  - rebuildPack — the "AI rebuild pack": the design constraints + the exact install, register and markup for one
 *    component, written so an AI assistant reuses the Motionary element instead of re-implementing it
 *  - designNotes — a short, generated note on what the component is, how it moves and what it guarantees
 *  - DESIGN_SPEC — the design rules the site follows (docs/design-spec.md is the long version)
 */

import { GALLERY, COMPONENT_CATEGORIES, componentSnippets, categoryOf, matchesComponent } from './components-catalog.js';
import { moName } from './select-tray.js';
import { prereqFor } from './catalog/prereqs.js';

export const DESIGN_SPEC = {
  en: [
    ['Stage', 'Two stages only: white #FFFFFF / cool white #F8F9FB, or deep black #050608.'],
    ['Accent', 'One accent, from ice blue #7CC4FF to cobalt #2456E8, and it lights one focus at a time (the end of a progress arc, the reading, the active item).'],
    ['Never', 'No purple-to-blue gradients, no rainbow palettes, no neon outer glow, no frosted backdrop blur used as decoration.'],
    ['Type', 'Inter / SF Pro for text; readings in a monospace with tabular digits, so numbers change in place without shifting.'],
    ['Material', 'Glass refracts what is behind it; shadows come in two layers: a neutral ambient one and a faint cool transmitted one.'],
    ['Hierarchy', 'Hierarchy comes from rhythm, not from more boxes: every fifth tick longer and brighter, both ends fading out. No extra cards, labels or ornaments.'],
    ['Motion', 'Things that follow the pointer use exponential damping, so a fast flick never jumps; easing is a spring with a small overshoot, never linear. Idle things loop seamlessly; after a release they glide back into the loop.'],
    ['Legibility', 'Text over a moving background gets a faint dark halo behind it. Looks can give a little; legibility cannot.'],
    ['Respect', 'Every component honours prefers-reduced-motion and keeps its real text in the light DOM.'],
  ],
  zh: [
    ['舞台', '只用两种舞台：纯白 #FFFFFF / 冷白 #F8F9FB，或深黑 #050608。'],
    ['强调色', '只有一种强调色，从冰蓝 #7CC4FF 到钴蓝 #2456E8，一次只点亮一个焦点（进度弧的末端、读数、当前项）。'],
    ['不要', '不要紫蓝渐变、不要彩虹配色、不要霓虹外发光、不要拿毛玻璃模糊当装饰。'],
    ['字体', '正文用 Inter / SF Pro；读数用等宽字体加等宽数字，数字原地跳动，不左右晃。'],
    ['材质', '玻璃要折射背后的东西；阴影分两层：一层中性的环境影，一层很淡的冷色透射影。'],
    ['层级', '层级靠节奏，不靠多加盒子：刻度逢 5 加长加亮，两端渐隐。不额外加卡片、标签和装饰。'],
    ['动效', '跟随指针的东西用指数阻尼，快甩也不跳；缓动用带一点回弹的弹簧，不用线性。空闲时无缝循环，松手后平滑回到循环。'],
    ['可读', '文字压在会动的背景上，后面垫一层很淡的暗色光晕。好看可以让一步，看不清不行。'],
    ['尊重', '每个组件都遵守 prefers-reduced-motion，真实文字留在 light DOM 里。'],
  ],
};

/** Sidebar entries: All, Newest, then every gallery category that has items (ids are stable, for the URL hash). */
export function libraryCategories(items = GALLERY) {
  const counts = categoryCounts(items);
  return COMPONENT_CATEGORIES.filter((c) => counts[c.id]).map((c) => ({ id: c.id, en: c.en, zh: c.zh, icon: c.icon, count: counts[c.id] }));
}

export function categoryCounts(items = GALLERY) {
  const out = {};
  for (const it of items) out[it.category] = (out[it.category] || 0) + 1;
  return out;
}

/** "17.9" < "17.31": compare dotted versions numerically. */
export function compareSince(a = '0', b = '0') {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
}

/** The `count` most recent `since` versions present in the catalog, newest first. */
export function newestSince(items = GALLERY, count = 3) {
  return [...new Set(items.map((i) => i.since).filter(Boolean))].sort((a, b) => compareSince(b, a)).slice(0, count);
}

/** filter = { cat: 'all' | 'new' | <category id>, q: search text }. Newest view lists newest first. */
export function filterLibrary(items = GALLERY, { cat = 'all', q = '' } = {}) {
  let list = items;
  if (cat === 'new') {
    const keep = new Set(newestSince(items));
    list = items.filter((i) => keep.has(i.since)).sort((a, b) => compareSince(b.since, a.since));
  } else if (cat && cat !== 'all') list = items.filter((i) => i.category === cat);
  return q ? list.filter((i) => matchesComponent(i, q)) : list;
}

/**
 * 18.7: every piece rebuilt from someone else's post or site (an item with `inspiration`), grouped by where it came
 * from, for the "Rebuilt" section that sits right on the library home page. A source with fewer than `min` pieces joins
 * the "Ideas on X" group. Groups are ordered newest first; inside a group, newest first and catalog order after that.
 */
const SOURCE_NAMES = {
  dariosolenne: { en: 'Six scenes, after Dario', zh: '六个小场景 · Dario' },
  guanmo_ai: { en: 'UI Moments, after 观默', zh: '观默 UI Moments' },
  'liquidglass.onemorethink.dev': { en: 'Liquid Glass UI', zh: 'Liquid Glass 玻璃组件' },
  'yuidot.net': { en: 'Toy motion, after yuidot.net', zh: 'yuidot.net 玩具动效' },
  x: { en: 'Ideas on 𝕏', zh: '𝕏 上的灵感' },
};
export const isReplica = (item) => Array.isArray(item?.inspiration) && item.inspiration.length > 0;
const sourceOf = (item) => {
  const c = item.inspiration[0] || {};
  return c.site || c.handle || c.author || 'x';
};
export function replicaGroups(items = GALLERY, { min = 3 } = {}) {
  const by = new Map();
  items.forEach((it, i) => {
    if (!isReplica(it)) return;
    const k = sourceOf(it);
    if (!by.has(k)) by.set(k, []);
    by.get(k).push({ it, i });
  });
  const merged = new Map();
  for (const [k, list] of by) {
    const key = list.length < min ? 'x' : k;
    if (!merged.has(key)) merged.set(key, []);
    merged.get(key).push(...list);
  }
  const groups = [];
  for (const [key, list] of merged) {
    list.sort((a, b) => compareSince(b.it.since, a.it.since) || a.i - b.i);
    const list2 = list.map((e) => e.it);
    const credits = list2.map((it) => it.inspiration[0]);
    const first = credits[0] || {};
    const posts = [...new Set(credits.map((c) => c.url).filter(Boolean))];
    const url = key === 'x' ? '' : posts.length === 1 ? posts[0] : first.site ? `https://${first.site}` : first.handle ? `https://x.com/${first.handle}` : '';
    const name = SOURCE_NAMES[key] || { en: first.author || key, zh: first.author || key };
    const dates = credits.map((c) => c.date).filter(Boolean).sort();
    groups.push({
      key,
      name,
      handle: key === 'x' ? '' : first.handle || '',
      site: key === 'x' ? '' : first.site || '',
      url,
      authors: [...new Set(credits.map((c) => c.author).filter(Boolean))],
      since: list2[0]?.since || '',
      date: dates[dates.length - 1] || '',
      note: key === 'x' || posts.length > 1 ? null : first.note || null,
      items: list2,
    });
  }
  return groups.sort((a, b) => compareSince(b.since, a.since) || (b.date > a.date ? 1 : b.date < a.date ? -1 : 0));
}

/** Light-born things (glass, paper, instruments) on white; light-emitting things (glow, particles, WebGL) on black. */
const DARK = /(webgl|luminous|light|glow|particle|aurora|background|fx|space|neon|night|star|beam|orb|shader|meteor)/;
export function stageTone(item) {
  const hay = [item.category, item.id, ...(item.tags || [])].join(' ').toLowerCase();
  if (DARK.test(hay)) return 'dark';
  let h = 0;
  for (const ch of String(item.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 5 === 0 ? 'dark' : 'light'; // a few dark ones elsewhere keep the wall from reading as one grey sheet
}

const L = (lang) => (lang === 'zh' ? 'zh' : 'en');
const list = (arr) => (arr?.length ? arr.join(', ') : '—');

/**
 * The AI rebuild pack for one gallery item. `api` is the matching manifest entry (attributes / events / methods), when
 * the page could load dist/manifest.json; without it the pack still has everything needed to use the component.
 */
export function rebuildPack(item, { lang = 'en', api = null } = {}) {
  const l = L(lang);
  const zh = l === 'zh';
  const name = item.kind === 'helper' ? item.fn + '()' : `<${moName(item.tag)}>`;
  const s = componentSnippets(item);
  const cat = categoryOf(item.category);
  const pq = item.requires?.length ? prereqFor(item) : null;
  const rules = DESIGN_SPEC[l].map(([k, v]) => `- ${k}: ${v}`).join('\n');
  const out = [];
  out.push(`# Motionary · ${zh ? 'AI 复刻包' : 'AI rebuild pack'} — ${item.title[l]} (${name})`);
  out.push('');
  out.push(zh ? '## 给 AI 的说明' : '## Instructions for the AI');
  out.push(zh
    ? `用 Motionary 自带的 ${name} 来做（npm 包 motionary），不要自己重新实现。保留下面的属性、时长和交互编排；只把占位文案换成我的内容。需要的话改写成 React / Vue / Svelte / Solid / Angular。不要额外加霓虹光、紫蓝渐变、毛玻璃模糊，也不要加没要求的卡片和标签。`
    : `Use Motionary's own ${name} (npm package motionary); do not re-implement it. Keep the attributes, timing and interaction below as they are; only replace the placeholder copy with mine. Port to React / Vue / Svelte / Solid / Angular if I ask. Do not add neon glows, purple-blue gradients, frosted blur, or cards and labels nobody asked for.`);
  out.push('');
  out.push(zh ? '## 是什么' : '## What it is');
  out.push(`${item.desc[l]}${cat ? ` (${cat[l]})` : ''}`);
  out.push('');
  out.push(zh ? '## 设计约束' : '## Design constraints');
  out.push(rules);
  out.push('');
  out.push(zh ? '## 安装' : '## Install');
  out.push('```sh\nnpm i motionary\n```');
  if (pq) out.push(zh ? `前置模块：${pq.badge}（${pq.install}），必须先注册。` : `Prerequisite: ${pq.badge} (${pq.install}); register it first.`);
  out.push('');
  out.push(zh ? '## 代码（ES 模块）' : '## Code (ES module)');
  out.push('```js\n' + s.esm + '\n```');
  out.push('');
  out.push(zh ? '## 免构建（<script>）' : '## No build (<script>)');
  out.push('```html\n' + s.html + '\n```');
  if (api && item.kind !== 'helper') {
    out.push('');
    out.push('## API');
    out.push(`- ${zh ? '属性' : 'Attributes'}: ${list(api.attributes)}`);
    out.push(`- ${zh ? '事件' : 'Events'}: ${list(api.events)}`);
    out.push(`- ${zh ? '方法' : 'Methods'}: ${list(api.methods)}`);
    if (api.slots?.length) out.push(`- ${zh ? '插槽' : 'Slots'}: ${list(api.slots)}`);
  }
  out.push('');
  out.push(zh ? '## 检查' : '## Check');
  out.push(zh
    ? '- 只用文档里有的属性、事件和方法；属性值都是字符串，布尔属性写上即为开。\n- 不要自己再加动效覆盖：组件已经遵守 prefers-reduced-motion。\n- 交付前用 motionary-mcp 的 validate_snippet 校验代码。'
    : '- Use only documented attributes, events and methods; values are strings, boolean attributes are present or absent.\n- Do not add your own motion overrides: the component already honours prefers-reduced-motion.\n- Run motionary-mcp validate_snippet on the code before handing it over.');
  return out.join('\n');
}

const TRAITS = [
  [/drag|fling|throw|swipe/, { en: 'Follows the finger with damping and keeps its momentum when flung.', zh: '跟手有阻尼，甩出去会带着惯性。' }],
  [/spring|bounce|jelly|squish/, { en: 'Settles on a spring with a small overshoot instead of a linear stop.', zh: '用带一点回弹的弹簧停下，不是线性刹停。' }],
  [/physics|gravity|force|matter/, { en: 'Driven by a small physics model, so every run feels a little different but always lands.', zh: '由小型物理模型驱动，每次手感略有不同，但总会停稳。' }],
  [/scroll|reveal|sticky|parallax/, { en: 'Tied to scrolling: it plays as the content arrives and never blocks the scroll.', zh: '跟着滚动走：内容进来时播放，不会卡住滚动。' }],
  [/keyboard/, { en: 'Fully usable from the keyboard.', zh: '完全可以用键盘操作。' }],
  [/sensor|gyro|tilt/, { en: 'Can follow device tilt where the browser allows it, and falls back to pointer and keys.', zh: '浏览器允许时可以跟随设备倾斜，否则用指针和按键。' }],
  [/webgl|gl|shader/, { en: 'Draws with WebGL and pauses when it scrolls off screen.', zh: '用 WebGL 绘制，滚出屏幕时暂停。' }],
  [/audio|sound/, { en: 'Sound is opt-in and never plays on its own.', zh: '声音需要主动开启，不会自己响。' }],
];

/** Generated designer note: what it is, how it moves (from its tags), what it guarantees, where its source is. */
export function designNotes(item, { lang = 'en', api = null } = {}) {
  const l = L(lang);
  const zh = l === 'zh';
  const hay = [item.id, ...(item.tags || [])].join(' ').toLowerCase();
  const moves = TRAITS.filter(([re]) => re.test(hay)).map(([, t]) => t[l]);
  const cat = categoryOf(item.category);
  const rows = [
    [zh ? '分类' : 'Category', cat ? cat[l] : item.category],
    [zh ? '加入版本' : 'Since', item.since || api?.since || (zh ? '早期版本' : 'early versions')],
    [zh ? '注册' : 'Register', item.kind === 'helper' ? item.fn + '()' : item.define + '()'],
  ];
  if (api?.source) rows.push([zh ? '源码' : 'Source', api.source]);
  const credit = [].concat(item.inspiration || []).map((p) => p.site || p.author).filter(Boolean);
  if (credit.length) rows.push([zh ? '灵感' : 'Inspired by', [...new Set(credit)].join(', ')]);
  return {
    summary: item.desc[l],
    moves: moves.length ? moves : [zh ? '动效短而克制，用弹簧曲线收尾。' : 'Short, restrained motion that ends on a spring curve.'],
    promises: [
      zh ? '系统开启“减少动态效果”时，动效会收成淡入或直接到位。' : 'With reduced motion on, the motion shrinks to a fade or jumps to its end state.',
      zh ? '读屏软件读到的是真实文字，不会被拆字或重复朗读。' : 'Screen readers get the real text, never split letters or duplicates.',
    ],
    facts: rows,
  };
}

export { GALLERY };
