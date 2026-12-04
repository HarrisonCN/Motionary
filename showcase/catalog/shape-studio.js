import { C } from './make.js';

/**
 * 17.28: shape and studio. Six widgets for shape and creative tools: a continuous-corner surface, a gradient editor, a
 * tone curve applied as a real SVG filter, a mixing desk, a photographer's contact sheet and a storyboard that plays as
 * an animatic. The pictures in these demos are small SVG drawings made here, so nothing is loaded from elsewhere.
 * Original work with no outside source, so no `inspiration` credit.
 */
const x = { entry: 'widgets', since: '17.28' };

/** A small landscape drawn as an SVG data URL: sky, sun and two hills (no outside pictures in the demos). */
export const scene = (sky, sun, near, far, sunX = 70, sunY = 34) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="160" height="100" fill="url(#s)"/><circle cx="${sunX}" cy="${sunY}" r="11" fill="${sun}"/><path d="M0 70 Q40 48 80 66 T160 60 V100 H0Z" fill="${far}"/><path d="M0 84 Q50 66 100 82 T160 78 V100 H0Z" fill="${near}"/></svg>`,
  );

export const SCENES = [
  scene(['#1d2b53', '#f4a259'], '#ffd166', '#2b2d42', '#5c6784', 40, 52),
  scene(['#8ecae6', '#e0f2f7'], '#ffffff', '#3a5a40', '#588157', 112, 26),
  scene(['#3d1a4f', '#f28482'], '#f6bd60', '#22223b', '#4a4e69', 80, 60),
  scene(['#caf0f8', '#90e0ef'], '#fff3b0', '#264653', '#2a9d8f', 30, 22),
  scene(['#0b132b', '#3a506b'], '#e0e1dd', '#1c2541', '#5bc0be', 124, 30),
  scene(['#ffb4a2', '#ffcdb2'], '#fff1e6', '#6d6875', '#b5838d', 60, 40),
];

const att = (s) => s.replace(/'/g, '&#39;');
const SHOTS = att(
  JSON.stringify([
    { title: '港口，清晨', duration: 3, src: SCENES[0], size: 'WS', move: 'in', note: '海鸥' },
    { title: '码头', duration: 2.5, src: SCENES[1], size: 'MS', move: 'left' },
    { title: '傍晚', duration: 3, src: SCENES[2], size: 'WS', move: 'out' },
    { title: '回家', duration: 2, src: SCENES[4], size: 'CU', move: 'right' },
  ]),
);
const FRAMES = att(JSON.stringify(SCENES.map((src, i) => ({ src, alt: ['港口清晨', '码头午后', '傍晚山丘', '浅水湾', '夜色', '粉色黄昏'][i] }))));
const CHANNELS = att(JSON.stringify([{ name: '人声' }, { name: '吉他' }, { name: '贝斯' }, { name: '鼓' }]));

export const components = [
  C("usa-squircle", "ui", "Squircle", "连续曲率圆角", "A surface with continuous-curvature corners: the corners blend into the edges instead of meeting them at a visible seam. The outline is a real path that also clips pictures inside. Auto radius suits any size, nested squircles keep an even band, and press reshapes it on a spring.", "连续曲率圆角的表面：圆角平滑地融入直边，没有普通圆角那道接缝。轮廓是真实路径，里面的图片也按同一形状裁切。自动半径适合任何尺寸，嵌套时内外间距处处相等，按下时形状沿弹簧变化。", ['ui', 'shape', 'squircle', 'spring', '17.28'],
    '<mo-squircle radius="auto" press-radius="34" label="卡片" style="width:220px;height:140px;padding:18px"><mo-squircle nested style="height:100%;background:var(--mo-kit-accent-soft,#e7ecff)"></mo-squircle></mo-squircle>', undefined, x),
  C("usa-gradient-editor", "ui", "Gradient editor", "渐变编辑器", "A gradient fill panel. Drag stops, click the track to add one (its colour is mixed in OKLab, so it never goes muddy), pull a stop down to tear it off against a rubber band. Linear, radial or conic, an angle dial, and the CSS to copy.", "渐变填充面板：拖动色标，点轨道添加色标（颜色在 OKLab 中混合，不会发灰），把色标往下拉会先像橡皮筋一样有阻力、再被撕下来。支持线性、径向和锥形渐变，带角度旋钮，可复制 CSS。", ['ui', 'design-tool', 'color', 'gradient', '17.28'],
    '<mo-gradient-editor stops="#ff5f6d 0, #ffc371 60, #2ec4b6 100" kind="linear" angle="120" kinds="linear:线性,radial:径向,conic:锥形" add-label="添加" remove-label="删除" copy-label="复制 CSS" copied-label="已复制" label="渐变"></mo-gradient-editor>', undefined, x),
  C("usa-tone-curve", "ui", "Tone curve", "曲线调色", "A photo editor's tone curve: drag points to bend it, click to add, drag a point away to remove it. A monotone spline per channel, applied as a real SVG lookup-table filter to the picture inside. Presets morph from the current curve on a spring.", "修图软件里的曲线：拖动点改变曲线，点击添加，把点拖远就删除。每个通道一条不会过冲的单调样条，以真实的 SVG 查找表滤镜作用到里面的图片上。预设会从当前曲线沿弹簧过渡。", ['ui', 'design-tool', 'photo', 'svg-filter', '17.28'],
    `<mo-tone-curve points="0,0 0.25,0.18 0.75,0.86 1,1" presets="linear:线性,contrast:对比,fade:褪色,invert:反相" channels="rgb:全部,r:红,g:绿,b:蓝" label="曲线"><img src="${SCENES[0]}" alt="港口清晨" width="320" height="200"></mo-tone-curve>`, undefined, x),
  C("usa-audio-mixer", "ui", "Audio mixer", "调音台", "A mixing desk: meters with a quick rise, a slow fall and a held peak, pan knobs, faders scaled like hardware with fine control on slow drags, mute and solo. Recall a scene and every fader moves together like motorised faders, settling without overshoot.", "调音台：电平表上升快、回落慢，峰值会停留；声像旋钮，推子刻度和硬件一致，慢拖可以精细调节，静音和独奏。调用场景时所有推子像电动推子一样一起移动，平稳到位不过冲。", ['ui', 'audio', 'media', 'spring', '17.28'],
    `<mo-audio-mixer demo channels='${CHANNELS}' master-label="总输出" demo-label="演示信号" label="调音台"></mo-audio-mixer>`, undefined, x),
  C("usa-contact-sheet", "ui", "Contact sheet", "胶片小样", "A photographer's contact sheet: film strips with sprocket holes and frame numbers. Click to pick (a grease-pencil loop is drawn round it), Shift-click or X to reject. A loupe follows on a spring; on touch, press and hold. A list box for the keyboard.", "摄影师的胶片小样：带齿孔和片号的胶片条。点击选中（用蜡笔圈出来），Shift 点击或按 X 划掉。放大镜沿弹簧跟随；触屏上长按调出。键盘下是一个列表框。", ['ui', 'photo', 'media', 'film', '17.28'],
    `<mo-contact-sheet per-strip="3" frame-label="第 {n} 张" picked-label="已选" rejected-label="已划掉" label="小样" frames='${FRAMES}'></mo-contact-sheet>`, undefined, x),
  C("usa-storyboard", "ui", "Storyboard", "分镜动态预览", "A storyboard that plays as an animatic: each shot runs for its length with its camera move and a dissolve to the next. A timeline shows the shots in proportion with a draggable playhead and timecode in frames.", "能播放的分镜：每个镜头按自己的时长播放，带推拉摇移的镜头运动，镜头之间淡入淡出。时间线按比例显示每个镜头，播放头可拖动，时间码精确到帧。", ['ui', 'film', 'media', 'timeline', '17.28'],
    `<mo-storyboard fps="24" play-label="播放" pause-label="暂停" timeline-label="时间线" label="分镜" shots='${SHOTS}'></mo-storyboard>`, undefined, x),
];
