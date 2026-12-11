import { C } from './make.js';

/**
 * 18.0: demos rebuilt from 24 clips 观默 (@guanmo_ai) shared on X between 2026-12-01 and 2026-12-09. Each card lists the
 * post it came from in `inspiration`; every part is an original implementation made from watching the clip, with no
 * code, art or wording from it. Demo page: showcase/guanmo-18.html.
 */
const post = (id, date, en, zh) => ({ author: '观默', handle: 'guanmo_ai', url: `https://x.com/guanmo_ai/status/${id}`, date, note: { en, zh } });
const x = (...posts) => ({ entry: 'widgets', since: '18.0', inspiration: posts });
const P = {
  loops: post('2130259846138069012', '2026-12-08', 'Loading states: a wall of 42 thin line loops on frosted tiles, one coral dot each.', '加载状态：42 个细线循环小图标，磨砂方块，每个一颗珊瑚色小点。'),
  wire: post('2129921384818352435', '2026-12-07', '36 wireframe loaders lit by one roaming light.', '36 个 3D 线框加载动画，一束游走的光把线照亮。'),
  pixel: post('2129392128258355465', '2026-12-06', 'Agent status labels with a pixel glyph and a shimmering word.', '像素小图标加流光文字的 AI 状态标签。'),
  run: post('2130241727214895336', '2026-12-08', 'An AI agent run: seven stages on a timeline, then Done 7.8s.', 'AI 智能体运行：时间线上七个阶段，最后 Done 7.8s。'),
  led: post('2129222007753445725', '2026-12-05', 'An image-generation pill with an 8 × 8 LED dot matrix, about 12 seconds.', '8 × 8 LED 点阵的生成胶囊，约 12 秒。'),
  desk: post('2128824136134795512', '2026-12-04', 'A three-pane Agents app: tasks, stages and tool calls, breathing, with sound.', '三栏 Agents 应用：任务、阶段、工具调用，会呼吸，有声音。'),
  light36: post('2129155066925850709', '2026-12-05', '36 interactions on a light wall, Arc Pair to Hex Trace.', '白色版 36 个交互动效，从 Arc Pair 到 Hex Trace。'),
  dark36: post('2128702081917751416', '2026-12-04', '36 interactions on a dark wall with a soft glow, Orbit Pair to Square Trace.', '黑色发光版 36 个交互动效，从 Orbit Pair 到 Square Trace。'),
  dark36b: post('2128463722331177437', '2026-12-03', 'The same dark wall, shared again.', '同一面黑色动效墙的另一条帖子。'),
  studies: post('2129120337367642416', '2026-12-05', '"Light in motion": neon capsules, a toolbar rim light, a route, scanning type and a waveform.', '“Light in motion”：霓虹胶囊、工具栏边缘光、路线、扫描文字和波形。'),
};

export const components = [
  C('usa-line-loop', 'ui', 'Line Loop', '线条循环', 'One of 42 small looping line icons on a frosted tile with its word underneath: Brewing, Orbiting, In flight, Splicing DNA, Waxing moon… Thin strokes and one coral dot; every tile on the page shares one clock, so a wall of them moves together.', '42 个细线循环小图标之一，磨砂方块下面写着它的词：Brewing、Orbiting、In flight、Splicing DNA、Waxing moon……细线加一颗珊瑚色小点；页面上所有方块共用一个时钟，一整面墙会一起动。', ['ui', 'loader', 'icon', 'loop', 'guanmo', '18.0'],
    '<mo-line-loop name="brewing"></mo-line-loop>', undefined, x(P.loops)),
  C('usa-light-loader', 'ui', 'Light Loader', '光照线框', 'A wireframe solid turning slowly on a dark tile, lit by a warm light that drifts round it: the edges the light passes glow and the rim of the tile catches it. 36 shapes, from a cube to a Möbius strip.', '深色方块上慢慢转动的线框立体，一束暖光绕着它走：光经过的线会发亮，方块的边缘也会被照到。36 种形状，从立方体到莫比乌斯环。', ['ui', 'loader', '3d', 'canvas', 'light', 'guanmo', '18.0'],
    '<mo-light-loader name="torus" tint="amber"></mo-light-loader>', undefined, x(P.wire)),
  C('usa-pixel-status', 'ui', 'Pixel Status', '像素状态', 'An agent status label: a 7 × 7 pixel glyph that animates for the state, the word with a light running across it and three blinking dots. 12 states, Thinking to Done.', 'AI 状态标签：7 × 7 的像素小图标按状态动起来，旁边的文字有一道光扫过，后面三个点在闪。12 种状态，从 Thinking 到 Done。', ['ui', 'status', 'ai', 'pixel', 'guanmo', '18.0'],
    '<mo-pixel-status state="searching"></mo-pixel-status>', undefined, x(P.pixel)),
  C('usa-agent-run', 'ui', 'Agent Run', 'AI 运行时间线', 'An AI run as a short timeline: the prompt in a chip, then each stage with a looping line icon and a running time; finished stages get a check and the line fills down, and a Done pill with the total springs in at the end.', '把一次 AI 运行做成时间线：顶部是提问，下面每个阶段有循环线条图标和计时；完成的阶段打勾，连线往下填满，最后弹出带总时长的 Done。', ['ui', 'ai', 'timeline', 'progress', 'guanmo', '18.0'],
    '<mo-agent-run prompt="帮我规划京都三日游" autoplay loop></mo-agent-run>', undefined, x(P.run)),
  C('usa-dot-matrix-gen', 'ui', 'Dot Matrix Generate', '点阵生成', 'An image-generation pill: a round 8 × 8 LED matrix flickers as noise, drifts toward a picture and settles into it while the stage word changes, Imagining to Upscaling, then Done. Press it to run again.', '图片生成胶囊：圆形 8 × 8 LED 点阵先是噪点闪烁，慢慢靠近一张图，最后定格；旁边的阶段词从 Imagining 变到 Upscaling，然后 Done。点一下再生成一次。', ['ui', 'ai', 'generate', 'led', 'progress', 'guanmo', '18.0'],
    '<mo-dot-matrix-gen scene="heart" autoplay></mo-dot-matrix-gen>', undefined, x(P.led)),
  C('usa-agent-desk', 'ui', 'Agent Desk', 'Agents 三栏', 'A small agents app in three panes that runs by itself: tasks on the left (the active one breathes), its stages in the middle, tool calls sliding in on the right. Optional soft ticks with `sound`.', '会自己运行的三栏 Agents 小应用：左边任务（正在做的那个会呼吸），中间阶段，右边工具调用一条条滑进来。加 `sound` 会有轻轻的提示音。', ['ui', 'ai', 'app', 'agents', 'guanmo', '18.0'],
    '<mo-agent-desk></mo-agent-desk>', undefined, x(P.desk)),
  C('usa-moment-tile', 'ui', 'Moment Tile', '交互小动效', 'One of 72 small interactive icons from the two "36 interactions" walls: thin lines on paper or a soft glow on black. Some move all the time, some flip (a heart that fills and counts), some play a one-shot (upload, send). Every tile is a button.', '两面“36 个交互”墙里的 72 个小动效之一：白底细线或黑底柔光。有的一直在动，有的点一下切换（心形会填满并计数），有的播一次（上传、发送）。每个都是真按钮。', ['ui', 'icon', 'interaction', 'button', 'canvas', 'guanmo', '18.0'],
    '<mo-moment-tile name="like"></mo-moment-tile>', undefined, x(P.light36, P.dark36, P.dark36b)),
  C('usa-moment-grid', 'ui', 'Moment Grid', '交互动效墙', 'The whole wall: 36 moment tiles of one set with a soft light that drifts after the pointer. `set="dark"` for the glowing black wall.', '整面墙：一套 36 个交互小动效，柔光跟着指针走。`set="dark"` 换成黑色发光版。', ['ui', 'grid', 'interaction', 'guanmo', '18.0'],
    '<mo-moment-grid set="dark" columns="6"></mo-moment-grid>', undefined, x(P.light36, P.dark36)),
  C('usa-light-study', 'ui', 'Light Study', '光之习作', 'Five small studies of light moving on black: neon capsules with a light running round each rim, a toolbar whose edge catches a circling light, a route, scanning type and a waveform.', '黑底上的五个光影小习作：边缘有光绕行的霓虹胶囊、边框被光扫过的工具栏、路线、扫描文字和波形。', ['ui', 'light', 'neon', 'toolbar', 'guanmo', '18.0'],
    '<mo-light-study name="toolbar"></mo-light-study>', undefined, x(P.studies)),
];
