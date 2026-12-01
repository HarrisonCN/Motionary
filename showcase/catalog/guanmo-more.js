import { C } from './make.js';

/**
 * 17.23: a second set of parts rebuilt from the interactions in 观默 (@guanmo_ai)'s UI Moments gallery on X. `inspiration`
 * lists the posts (read on 2026-12-01) and `gallery` names the gallery item; the parts are original implementations made
 * from the item names and categories, with no code, art or wording from the gallery.
 */
const GALLERY = 'https://guanmo-ai.github.io/ui-moments/';
const POSTS = [
  { author: '观默', handle: 'guanmo_ai', url: 'https://x.com/guanmo_ai/status/2127631023814868996', date: '2026-12-01', note: { en: 'The UI Moments gallery reworked to feel smoother, now 325 live interaction studies.', zh: '把 UI Moments 仓库优化得更丝滑，图鉴现收录 325 个可交互的界面动效。' } },
  { author: '观默', handle: 'guanmo_ai', url: 'https://x.com/guanmo_ai/status/2125078202989048229', date: '2026-11-24', note: { en: 'The UI Moments gallery of interaction studies, with its live site.', zh: 'UI Moments 交互合集，附在线可交互的作品页。' } },
];
const x = (en, zh) => ({ entry: 'widgets', since: '17.23', inspiration: POSTS, gallery: { name: { en, zh }, url: GALLERY } });

export const components = [
  C("usa-elastic-string", "ui", "Elastic string", "弹性琴弦", "A string between two pins: pull it and it bends to the point you hold, resisting more the further you pull; let go and it swings through its line, dying away like a plucked string.", "两颗钉子之间拉着一根弦：按住往外拉，它会折向你按住的位置，越拉越吃力；松手后它来回摆过原位，像拨过的琴弦一样慢慢停下。", ['ui', 'drag', 'physics', 'svg', 'guanmo', '17.23'],
    '<mo-elastic-string label="Pluck me"></mo-elastic-string>', undefined, x('Elastic String', '弹性琴弦')),
  C("usa-merge-drops", "ui", "Merge drops", "融合水滴", "Two drops of liquid: drag the small one close and a bridge of liquid reaches out between them; let go near enough and they merge into one larger drop. Also a toggle button.", "两滴液体：把小水滴拖近大水滴，两者之间会伸出一道液桥；靠得够近时松手，它们融成一滴更大的水滴；也可以当开关按钮点。", ['ui', 'drag', 'toggle', 'svg', 'guanmo', '17.23'],
    '<mo-merge-drops label="Merge"></mo-merge-drops>', undefined, x('Merge Drops', '融合水滴')),
  C("usa-jelly-cube", "ui", "Jelly cube", "果冻方块", "A block of jelly in a tray: drag it on a rubber leash and it stretches along the way it moves; let go and it wobbles home. A tap squashes it flat.", "托盘里的一块果冻：拖动时被橡皮筋似地牵着，顺着移动方向拉长；松手后晃晃悠悠弹回原位；轻点一下会被压扁再弹起。", ['ui', 'drag', 'physics', 'playful', 'guanmo', '17.23'],
    '<mo-jelly-cube label="Poke the jelly"></mo-jelly-cube>', undefined, x('Jelly Cube', '果冻方块')),
  C("usa-scrub-wave", "ui", "Scrub wave", "音波拖动条", "A voice-note player whose waveform is the seek bar: it fills in as it plays, the bars under the pointer swell, and dragging seeks. Plays a linked audio or video.", "语音消息式的播放条：波形本身就是进度条，播放时逐格填色，指针下方的柱子会鼓起来，拖动即可跳转；可以接管页面上的音频或视频。", ['ui', 'slider', 'media', 'audio', 'guanmo', '17.23'],
    '<mo-scrub-wave duration="42" label="Voice note"></mo-scrub-wave>', undefined, x('Scrub Wave', '音波拖动条')),
  C("usa-zoom-slider", "ui", "Zoom slider", "缩放滑块", "A zoom control drawn as a row of ticks: the ticks near the handle stand up like icons in a dock, a bubble reads out the value, and the handle springs to the nearest step.", "用一排刻度画成的缩放控件：手柄附近的刻度像程序坞图标一样立起来，上方气泡显示数值，松手后手柄弹到最近的一档。", ['ui', 'slider', 'form', 'micro', 'guanmo', '17.23'],
    '<mo-zoom-slider value="100" min="25" max="200" step="5"></mo-zoom-slider>', undefined, x('Zoom Slider', '缩放滑块')),
  C("usa-paper-plane", "ui", "Paper plane send", "纸飞机发送", "A send button whose paper plane takes off: it dips back, climbs away up and to the right and the button turns to Sent with a tick; a new plane then glides in.", "按下后纸飞机会起飞的发送按钮：先往后一沉，再向右上方爬升飞走，按钮变成带对勾的“已发送”，随后新的纸飞机滑回来。", ['ui', 'button', 'feedback', 'micro', 'guanmo', '17.23'],
    '<mo-paper-plane label="发送" sending-label="发送中…" sent-label="已发送"></mo-paper-plane>', undefined, x('Paper Plane Send', '纸飞机发送')),
  C("usa-bell-toggle", "ui", "Bell toggle", "铃铛开关", "A notifications switch shaped like a bell: on, it swings like a damped pendulum with the clapper lagging behind; off, a slash is drawn across it. A count badge pops in.", "铃铛形状的通知开关：打开时像阻尼摆一样摇起来，铃舌慢半拍；关闭时一道斜线划过铃铛；有新消息时角标会弹出来。", ['ui', 'toggle', 'notification', 'micro', 'guanmo', '17.23'],
    '<mo-bell-toggle count="3" label="通知"></mo-bell-toggle>', undefined, x('Bell Toggle', '铃铛开关')),
  C("usa-tristate-check", "ui", "Tri-state checkbox", "全选复选框", "A select-all box over a list: with some items ticked it shows a bar, and the bar bends into a tick when all are; pressing it ticks every item in a ripple.", "列表上方的“全选”复选框：只勾了一部分时显示一道横杠，全勾上时横杠弯成对勾；点它会让每一项像波浪一样依次勾上。", ['ui', 'checkbox', 'form', 'micro', 'guanmo', '17.23'],
    '<mo-tristate-check label="全选" items="苹果|梨|李子|桃" checked="1|3"></mo-tristate-check>', undefined, x('Tri-state Checkbox', '全选复选框')),
];
