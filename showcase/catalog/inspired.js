import { C } from './make.js';

/**
 * 17.21: parts recreated from interaction ideas in public posts on X. `inspiration` lists the posts (read on
 * 2026-11-29); the parts are original implementations, with no code, art or wording from the posts.
 */
const x = (inspiration) => ({ entry: 'widgets', since: '17.21', inspiration });
const post = (author, handle, id, date, en, zh) => ({ author, handle, url: `https://x.com/${handle}/status/${id}`, date, note: { en, zh } });

export const components = [
  C("usa-ascii-print", "text", "ASCII print", "ASCII 打印", "An image or a lit sphere drawn in characters, as an ASCII shader does, that prints itself in line by line behind a glowing print head, the freshest lines still flickering. Real text you can select and copy.", "像 ASCII 着色器那样用字符画出图片或一个受光的球体，再由发光的打印头一行行“打印”出来，刚打出的几行还在跳动；字符是真实文本，可以选中复制。", ['media', 'text', 'ascii', 'canvas', 'x-inspired', '17.21'],
    '<mo-ascii-print scene="orb" cols="56" label="A lit sphere in ASCII"></mo-ascii-print>', undefined,
    x([post('Acerola', 'Acerola_t', '1803039624677527926', '2024-06-18', 'A transition for an ASCII shader that makes the picture look like it is being printed.', '给 ASCII 着色器做的转场：画面像被一行行打印出来。'),
      post('Manoela Ilic', 'crnacura', '1856663696841252989', '2024-11-13', 'Shared a step-by-step guide to a first ASCII art animation with shaders.', '分享了用着色器做第一个 ASCII 动画的分步教程。')])),
  C("usa-dither-gradient", "background", "Dither gradient", "抖动渐变", "A gradient in only the colours you list, blended by an ordered (Bayer) dither of chunky pixels like 1-bit game art, drifting slowly. A background for cards and heroes; its children sit on top.", "只用你给的几种颜色，靠有序（Bayer）抖动的粗像素混合出渐变，像 1-bit 游戏画面一样，还会缓慢流动；适合做卡片和首屏背景，子元素显示在上面。", ['background', 'gradient', 'dither', 'pixel', 'x-inspired', '17.21'],
    '<mo-dither-gradient colors="#0d0b1f, #4b2bd6, #ff6a3d, #ffd9a0" angle="160" pixel="5" style="height:180px; display:grid; place-items:center; color:#fff"><strong>Dithered</strong></mo-dither-gradient>', undefined,
    x([post('Leon Lin', 'LexnLin', '2033314487034417384', '2026-03-15', 'Listed the tools behind his backgrounds, including gradient textures with dithering.', '分享自己做背景用的工具，其中就有带抖动效果的渐变纹理。')])),
  C("usa-flashlight-tabs", "ui", "Flashlight tabs", "手电筒标签栏", "A dark tab bar lit by a flashlight that follows the pointer: the names stay dim until the light passes, the edge catches it, and it glides back to the chosen tab on a spring. A real tab list with arrow keys.", "一条被手电筒照亮的深色标签栏：光跟着指针移动，标签文字在光经过时才亮起，边框也会反光；指针离开后光沿弹簧回到选中的标签；是真正的 tab 列表，支持方向键。", ['ui', 'tabs', 'navigation', 'hover', 'x-inspired', '17.21'],
    '<mo-flashlight-tabs label="Sections"><div data-tab="Overview"><p>Move the pointer over the tabs.</p></div><div data-tab="Pricing"><p>The light follows it.</p></div><div data-tab="Changelog"><p>And glides back when it leaves.</p></div></mo-flashlight-tabs>', undefined,
    x([post('rauno', 'raunofreiberg', '1608799574684225544', '2022-12-30', 'Started a playground for interactive prototypes with "Flashlight Tabs".', '开了一个交互原型实验场，第一个作品就是“手电筒标签栏”。')])),
  C("usa-edge-glow", "ui", "Edge glow", "边缘流光", "A soft rim of turning colours around a card, a chat box or the whole screen that shows what a voice assistant is doing: it breathes with the mic level while listening, spins while thinking and pulses while speaking.", "包在卡片、聊天框或整个屏幕边缘的柔和流光，用来表示语音助手的状态：聆听时随麦克风音量呼吸，思考时快速流转，说话时跟着节奏脉动。", ['effects', 'glow', 'border', 'ai', 'x-inspired', '17.21'],
    '<mo-edge-glow state="listening" level="0.4" label="Assistant" style="--usa-glow-radius:18px"><div style="padding:28px; border-radius:18px; background:#111; color:#fff">Ask me anything…</div></mo-edge-glow>', undefined,
    x([post('Parker Ortolani', 'ParkerOrtolani', '1797817769725190194', '2024-06-04', 'A mockup of an assistant animation with new colours and a glow around the border.', '一个语音助手动画的概念稿：换上新配色，并在边框加上光晕。'),
      post('jhey', 'jh3yy', '1714711273345065131', '2023-10-18', 'Animating gradient borders by giving a custom property a type with @property.', '用 @property 给自定义属性声明类型，从而让渐变边框动起来。')])),
  C("usa-contents-island", "ui", "Contents island", "目录灵动岛", "A floating island over long content with the section you are reading, a ring that fills as you read and the percentage. Tap it and it grows on a spring into the table of contents.", "悬浮在长内容上方的“灵动岛”：显示正在读的小节标题、随阅读填满的进度环和百分比；点一下沿弹簧展开成目录，选一节就滚过去。", ['navigation', 'scroll', 'progress', 'toc', 'x-inspired', '17.21'],
    '<div id="island-demo" style="height:260px; overflow:auto; padding:0 16px; border-radius:16px; background:#f6f5f1"><mo-contents-island for="#island-demo" label="Contents"></mo-contents-island><h2 style="padding-top:64px">Getting started</h2><p style="height:220px">Scroll this box.</p><h2>Configuration</h2><p style="height:220px">The island shows the section.</p><h2>Deploying</h2><p style="height:220px">Tap it for the contents.</p></div>', undefined,
    x([post('jhey', 'jh3yy', '1851104419770708075', '2024-10-29', 'A "contents island" whose reading percentage comes from a CSS scroll-driven animation.', '一个“目录岛”：阅读百分比由 CSS 滚动驱动动画算出。')])),
  C("usa-stretch-dots", "ui", "Stretch dots", "拉伸指示点", "Scroll indicators that stretch with the scroll: the dot of the slide in view grows into a pill while its neighbours shrink, continuously, so the dots move with your finger. Dots are buttons that scroll to their slide.", "随滚动拉伸的指示点：当前这页的点会拉长成胶囊，相邻的点同时缩短，而且是跟着滚动位置连续变化的，像是被手指带着走；每个点都是能跳到对应页的按钮。", ['navigation', 'carousel', 'scroll', 'indicator', 'x-inspired', '17.21'],
    '<mo-stretch-dots label="Gallery"><div style="height:140px; border-radius:16px; background:#c7d2fe"></div><div style="height:140px; border-radius:16px; background:#fbcfe8"></div><div style="height:140px; border-radius:16px; background:#bbf7d0"></div><div style="height:140px; border-radius:16px; background:#fde68a"></div><div style="height:140px; border-radius:16px; background:#bae6fd"></div></mo-stretch-dots>', undefined,
    x([post('jhey', 'jh3yy', '1749988654418985070', '2024-01-24', 'Expanding scroll indicators made with scroll-driven animations and flex.', '用滚动驱动动画和 flex 做出会伸展的滚动指示器。')])),
];
