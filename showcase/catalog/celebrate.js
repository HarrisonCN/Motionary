import { C } from './make.js';

/**
 * 17.33: a celebrate button with a confetti intensity row, rebuilt from a clip 观默 (@guanmo_ai) shared on X on
 * 2026-12-10 (a quote of ozkan's post). `inspiration` lists both posts; the part is an original implementation made from
 * watching the clip, with no code, art or wording from it.
 */
const POSTS = [
  { author: '观默', handle: 'guanmo_ai', url: 'https://x.com/guanmo_ai/status/2130897799508029538', date: '2026-12-10', note: { en: 'Shared as "very creative": an intensity row whose dots turn into confetti, and a Celebrate button that fills the screen at the top step.', zh: '原帖评价“非常有创意”：强度条的圆点一格格变成彩纸，按 Celebrate 喷出彩纸，拉满时铺满全屏。' } },
  { author: 'ozkan', handle: 'ozkanhancioglu', url: 'https://x.com/ozkanhancioglu/status/2127458134600147288', date: '2026-12-10', note: { en: 'The clip the post quotes.', zh: '上面那条帖子引用的原始视频。' } },
];
const x = () => ({ entry: 'widgets', since: '17.33', inspiration: POSTS });

export const components = [
  C("usa-celebrate", "ui", "Celebrate", "庆祝彩纸", "A Celebrate button with an intensity row: each step you fill turns a grey dot into a piece of confetti with a little pop, and the word at the right names the level, Subtle to Maximum. Celebrate throws confetti up from the button, a few pieces at the low end and a storm further up; the top steps also rain it over the whole screen. The newest piece breathes slowly. Drag, tap or use the arrow keys.", "带强度条的“庆祝”按钮：每填一格，灰色小圆点就“啵”地变成一片彩纸，右边的词说明当前档位（Subtle 到 Maximum）。按 Celebrate 从按钮喷出彩纸：低档只有几片，往上越来越多，最后几档还会从屏幕顶端撒满全屏。最新那片彩纸会慢慢呼吸。可拖动、点按或用方向键调节。", ['ui', 'button', 'slider', 'confetti', 'canvas', 'playful', 'guanmo', '17.33'],
    '<mo-celebrate value="4" levels="轻轻|开心|派对|狂欢|拉满" label="强度" button-label="庆祝"></mo-celebrate>', undefined, x()),
];
