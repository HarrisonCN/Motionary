import { C } from './make.js';

/**
 * 18.7: six scenes rebuilt from a 24-second clip that Dario (@dariosolenne) shared on X on 2026-12-19, a grid of six
 * small interface scenes. Every card lists the post in `inspiration`; every part is an original implementation made
 * from watching the clip, with no code, art or wording from it. Demo page: showcase/six-scenes.html.
 */
const POST = { author: 'Dario', handle: 'dariosolenne', url: 'https://x.com/dariosolenne/status/2134290350441173488', date: '2026-12-19' };
const note = (en, zh) => [{ ...POST, note: { en, zh } }];
const x = (en, zh) => ({ entry: 'widgets', since: '18.7', inspiration: note(en, zh) });
const T = (...t) => [...t, 'six-scenes', '18.7'];

export const components = [
  C('usa-glass-folder', 'ui', 'Glass Folder', '玻璃文件夹', 'A pocket of frosted glass with papers tucked in behind it. Point at it and the papers lift and fan out like a hand of cards; press it to keep them open. Light, frosted and night tones, and a locked folder that shakes instead of opening.', '一只磨砂玻璃口袋，里面插着几张纸。指针移上去，纸会抬起来像扑克牌一样展开；按一下保持展开。有浅色、磨砂和夜色三种，上锁的文件夹按下去只会轻轻一抖。', T('ui', 'folder', 'glass', 'hover', 'card'),
    '<mo-glass-folder label="Field notes" count="4"></mo-glass-folder>', '<mo-glass-folder label="Field notes" count="4"></mo-glass-folder> <mo-glass-folder label="Proofs" tone="frost" locked></mo-glass-folder> <mo-glass-folder label="Night reels" count="12" tone="dark"></mo-glass-folder>',
    x('Three glass folders on white; the papers fan out on hover, one folder is locked.', '白底上的三只玻璃文件夹，悬停时纸张展开，其中一只上了锁。')),
  C('usa-sand-player', 'ui', 'Sand Player', '沙盘播放器', 'A glass player floating over a raked sand garden with two dark stones. Time, play and skip, volume and what comes next; while it plays, a slow swell runs out through the rings round each stone. It plays no sound itself and reports what the listener does.', '漂浮在枯山水沙盘上的玻璃播放器，沙里有两块黑石。显示时间、播放和切歌、音量和接下来的曲目；播放时，石头周围的沙纹会一圈圈慢慢涌开。它本身不出声，只报告听的人做了什么。', T('ui', 'player', 'music', 'glass', 'canvas'),
    '<mo-sand-player track="Slow Rake" artist="Stillwater"></mo-sand-player>', undefined,
    x('A glass music player over raked sand and stones; the rings answer the music.', '枯山水沙盘上的玻璃音乐播放器，沙纹随音乐涌动。')),
  C('usa-frost-card', 'ui', 'Frost Card', '结霜天气卡', 'A weather card with frost on its glass: ice ferns grow in from the edges when it appears, and a pointer resting on the pane warms a clear spot that slowly frosts over again. Drag along the road-surface chart, or use the arrow keys, to read any hour and whether it is icy.', '玻璃上结了霜的天气卡：出现时冰花从边缘长进来，指针停在玻璃上会焐出一块透明的地方，慢慢又结上霜。沿着路面温度曲线拖动或用方向键，可以看任意一小时的温度和是否结冰。', T('ui', 'weather', 'chart', 'glass', 'canvas', 'slider'),
    '<mo-frost-card temp="-4" feels="-9" series="-6,-6,-5,-4,-3,-1,0,1,2"></mo-frost-card>', undefined,
    x('A frosted weather card over a cold meadow at dusk, with a road-surface chart.', '黄昏结霜草地前的磨砂天气卡，带路面温度曲线。')),
  C('usa-studio-rail', 'ui', 'Studio Rail', '工作室侧边栏', 'An app sidebar beside a slim white rail. The section you pick turns into a white tab that reaches out into the rail and slides to your next pick on a spring; projects with counts, storage with a ring and the person signed in below. Folds down to icons; arrow keys move between sections.', '旁边带一条细白栏的应用侧边栏。选中的分区会变成一块白色标签，伸进旁边的细栏里，换选时按弹簧滑过去；下面是带数量的项目、带环形图的存储空间和当前用户。可以折叠成只有图标；方向键切换分区。', T('ui', 'navigation', 'sidebar', 'menu', 'keyboard'),
    '<mo-studio-rail value="shoots"></mo-studio-rail>', undefined,
    x('A dark glass sidebar on soft bokeh; the active item becomes a white tab joined to a slim rail.', '柔和光斑背景上的深色玻璃侧边栏，当前项变成连着细栏的白色标签。')),
  C('usa-fluted-glass', 'ui', 'Fluted Glass', '竖纹玻璃', 'A picture seen through reeded glass: each vertical flute is a small lens that bends its strip of the picture and catches a highlight on one edge. The lenses lean after the pointer on a damped follow and settle back. Give it any image, or use the built-in dusk scene.', '透过竖纹玻璃看一张图：每一道竖纹都是一枚小透镜，把它那一条画面弯折，并在一侧边缘留下高光。透镜跟着指针阻尼地倾斜，再慢慢回正。可以放任意图片，也可以用自带的黄昏场景。', T('ui', 'glass', 'image', 'refraction', 'canvas'),
    '<mo-fluted-glass flutes="22" caption="Through the reeded pane"></mo-fluted-glass>', undefined,
    x('A portrait behind reeded glass, every edge gently bent.', '竖纹玻璃后的人像，每条边都被轻轻弯折。')),
  C('usa-particle-orb', 'ui', 'Particle Orb', 'AI 粒子球', 'An AI working orb made of a few hundred points. They turn slowly and flow from shape to shape as the work moves on: rings while it reads, a cloud while it searches, a sphere while it weighs, a core while it shapes, a ribbon while it writes, a swelling sphere while it listens. Status chips light up around it; the dots below jump to any stage.', '由几百个点组成的 AI 工作球。点慢慢旋转，随着工作阶段在形状之间流动：读的时候是三道环，搜索时是一团云，权衡时是球，成形时是一颗核心，写作时是一条丝带，聆听时是随声音起伏的球。周围的状态标签依次亮起，下面的小圆点可以跳到任意阶段。', T('ui', 'ai', 'status', 'particle', 'canvas', 'loader'),
    '<mo-particle-orb autoplay></mo-particle-orb>', undefined,
    x('A dark AI orb of points that morphs between stages, with status chips around it.', '深色背景上由点组成、在各阶段间变形的 AI 球，周围有状态标签。')),
];
