import { C } from './make.js';

/**
 * 17.27: spatial and material interaction. Thirteen widgets about how things feel to touch and what they are made of:
 * gesture physics (a magnetic multi-select, a pinch-and-pan stage, a jelly panel), materials (a liquid-glass lens, a
 * thin-film iridescent sheet, a product viewer with physically based materials) and product UI for AI and media tools
 * (a voice orb, a streaming answer, a generation queue, a node editor, a clip trimmer, a selection toolbar and a record
 * player). The product viewer and the orb draw in WebGL when the `spatial-instruments` runtime module is registered and
 * fall back to CSS / SVG on their own, so neither lists it as a requirement. Original work with no outside source, so
 * no `inspiration` credit.
 */
// the WebGL pair needs the spatial-instruments runtime for its renderer (each still draws a CSS / SVG fallback without it)
const x = (requires) => (requires ? { entry: 'widgets', since: '17.27', requires } : { entry: 'widgets', since: '17.27' });

const GRAPH = JSON.stringify({
  nodes: [
    { id: 'prompt', title: '提示词', x: 16, y: 24, outputs: ['文本'] },
    { id: 'model', title: '生成模型', x: 196, y: 16, inputs: ['文本', '风格'], outputs: ['图像'] },
    { id: 'style', title: '风格参考', x: 16, y: 132, outputs: ['风格'] },
    { id: 'upscale', title: '放大', x: 376, y: 60, inputs: ['图像'], outputs: ['图像'] },
  ],
  edges: [{ from: 'prompt', out: '文本', to: 'model', in: '文本' }, { from: 'model', out: '图像', to: 'upscale', in: '图像' }],
}).replace(/'/g, '&#39;');

const JOBS = JSON.stringify([
  { id: 'a', title: '海报 · 夜景', state: 'running', progress: 0.42 },
  { id: 'b', title: '产品图 · 白底', state: 'queued' },
  { id: 'c', title: '头像 · 水彩', state: 'done' },
  { id: 'd', title: '视频封面', state: 'failed', detail: '超时' },
]);

export const components = [
  C("usa-magnetic-cluster", "ui", "Magnetic cluster", "磁吸多选", "A multi-select made of magnetic chips. Picked chips are pulled into the core and huddle, the rest drift to the rim; chips push each other apart and bounce off the walls. Tap to pick, or grab one and fling it. Arrow keys move between chips.", "一组像磁铁一样的标签多选：选中的标签被吸到中心挤在一起，没选的漂到边上；标签之间互相推开、撞墙会弹回。点一下选中，也可以抓起来甩出去；方向键在标签间移动。", ['ui', 'input', 'select', 'physics', 'drag', '17.27'],
    '<mo-magnetic-cluster items="设计,动效,前端,三维,声音,AI,无障碍" value="动效,AI" label="兴趣"></mo-magnetic-cluster>', undefined, x()),
  C("usa-pinch-stage", "ui", "Pinch stage", "捏合缩放舞台", "A pan-and-zoom stage for a picture, map or diagram. Drag to pan with a gliding flick and rubber-band edges, pinch to zoom about your fingers, double-tap to zoom on a spot, Ctrl + scroll to zoom at the cursor. Keys: + − arrows 0.", "给图片、地图或图表用的平移缩放舞台：拖动平移，甩一下会继续滑、到边缘有回弹；双指捏合围绕手指缩放，双击放大某处，按住 Ctrl 滚动在光标处缩放；键盘 + − 方向键 0。", ['ui', 'gesture', 'zoom', 'drag', 'physics', '17.27'],
    '<mo-pinch-stage max="5" label="平面图"><svg viewBox="0 0 400 260" width="400" height="260"><rect x="20" y="20" width="360" height="220" rx="12" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 120h160v120M180 20v60M260 120h120M260 120v120" stroke="currentColor" stroke-width="3" fill="none"/></svg></mo-pinch-stage>', undefined, x()),
  C("usa-softbody-panel", "ui", "Soft-body panel", "果冻面板", "A panel with a jelly body: its outline is a ring of point masses on springs. Pull near the edge and it stretches after your finger, harder the further it goes; let go and it wobbles back. The content stays ordinary and clickable.", "像果冻一样的面板：轮廓由一圈弹簧质点组成。在边缘附近拉，边缘跟着手指被拉长，越拉越费劲；松手后整体晃几下恢复原形。里面的内容照常可选可点。", ['ui', 'card', 'physics', 'drag', 'spring', '17.27'],
    '<mo-softbody-panel label="果冻卡片"><h3>拉一拉边缘</h3><p>松手后它会弹回来。</p></mo-softbody-panel>', undefined, x()),
  C("usa-liquid-lens", "ui", "Liquid lens", "液态玻璃放大镜", "A drop of liquid glass that magnifies what it sits over: the middle enlarges, the rim bends the picture back and the colours split slightly at the edge. Drag it and it trails on a spring, stretching like a moving droplet. The content below stays usable.", "一滴液态玻璃放大镜：中间放大、边缘把画面弯回来，边上还有一点点色散。拖动时它像弹簧一样跟着走，并沿路径被拉长成水滴形；下面的内容照常可用。", ['ui', 'glass', 'material', 'drag', 'magnifier', '17.27'],
    '<mo-liquid-lens zoom="2" label="放大镜"><p style="font-size:14px;line-height:1.7;margin:0">液态玻璃会放大它下面的任何内容。把这滴玻璃拖到文字上看看：中间被放大，边缘把画面弯回来，颜色在边上轻轻分开。</p></mo-liquid-lens>', undefined, x()),
  C("usa-iridescent-surface", "ui", "Iridescent surface", "珠光薄膜", "A pearlescent sheet coloured by thin-film optics, like a soap bubble: the film thickness and the viewing angle decide the colours. Tilt it with the pointer, a finger or the arrow keys and the hues slide, with a specular glint and a Fresnel rim.", "按薄膜干涉原理着色的珠光表面，和肥皂泡同一个公式：膜的厚度和观察角度决定反射出的颜色。用指针、手指或方向键让它倾斜，颜色随之流动，还有高光和菲涅尔边缘光。", ['ui', 'card', 'material', 'color', 'tilt', '17.27'],
    '<mo-iridescent-surface thickness="460" label="珠光卡片"><h3>Pearl</h3><p>薄膜厚度 460 nm</p></mo-iridescent-surface>', undefined, x()),
  C("usa-product-stage", "ui", "Product stage", "产品材质台", "A product viewer with real materials: drag to turn the object (a fling keeps it spinning), pinch to zoom, and swap between brushed metal, anodized, ceramic, silicone, pearl and glass with every property blended. WebGL with the spatial-instruments runtime, CSS otherwise.", "带真实材质的产品展示台：拖动旋转（甩一下会继续转），捏合缩放；在拉丝金属、阳极氧化、陶瓷、硅胶、珍珠和玻璃之间切换，所有材质属性平滑过渡。注册 spatial-instruments 运行时后用 WebGL 渲染，否则用 CSS 版本。", ['ui', '3d', 'material', 'product', 'drag', '17.27'],
    '<mo-product-stage model="vessel" material="ceramic" materials="brushed:拉丝铝,anodized:阳极氧化蓝,ceramic:釉面陶瓷,silicone:软硅胶,pearl:珍珠,glass:透明玻璃" material-label="材质" viewer-label="3D 预览" hint-label="{material}，转到 {deg} 度，缩放 {zoom} 倍。方向键转动和俯仰，加减号缩放，0 复原。" label="花瓶"></mo-product-stage>', undefined, x(['spatial-instruments'])),
  C("usa-fluid-orb", "ui", "Fluid orb", "流体语音球", "A liquid orb for a voice or AI assistant: calm when idle, rising with the voice while listening, swirling while thinking, pulsing while speaking. Feed it a live level and it follows like a meter. It is a real button, and the state is also written as text.", "给语音或 AI 助手用的流体球：空闲时平静，聆听时随声音起伏，思考时旋转，说话时脉动；输入实时音量它会像电平表一样跟着动。它是一个真正的按钮，状态也会用文字写出来。", ['ui', 'button', 'ai', 'voice', '3d', '17.27'],
    '<mo-fluid-orb state="idle" toggle states="待命,正在聆听,正在思考,正在回答,出了点问题" label="语音助手"></mo-fluid-orb>', undefined, x(['spatial-instruments'])),
  C("usa-ai-stream", "ui", "AI stream", "AI 流式回答", "The answer panel of an AI assistant. Push chunks as they arrive and it reveals them as a steady flow of words, catching up when it falls behind. Thinking, streaming, done, stopped and error states, Stop, Copy and Retry; screen readers hear whole sentences.", "AI 助手的回答面板：网络分块到达时用 push() 喂给它，它会把文字匀速一词一词地显示出来，落后时自动追上。有思考、输出、完成、已停止和出错几种状态，带停止、复制和重试；读屏软件按整句播报。", ['ui', 'ai', 'text', 'stream', 'live', '17.27'],
    '<mo-ai-stream thinking-label="思考中" stop-label="停止" copy-label="复制" copied-label="已复制" retry-label="重试" stopped-label="已停止" done-label="回答完毕" error-label="回答没能完成。" label="助手回答">流式输出会把文字匀速显示出来，**落后时**自动追上。</mo-ai-stream>', undefined, x()),
  C("usa-generation-queue", "ui", "Generation queue", "生成队列", "A queue of generation jobs with live progress. Each job shows its state (queued, running, done, failed, cancelled) in words and colour; drag a row by its handle, or use the arrow keys, to reorder. Cancel, retry and remove from each row.", "生成任务队列，带实时进度：每个任务的状态（排队、进行中、完成、失败、已取消）同时用文字和颜色表示；拖动行首把手或用方向键调整顺序，每行都能取消、重试和移除。", ['ui', 'list', 'ai', 'progress', 'drag', '17.27'],
    `<mo-generation-queue states="排队中,生成中,已完成,失败,已取消" cancel-label="取消" retry-label="重试" remove-label="移除" empty-label="队列是空的" progress-label="总进度" move-label="移动 {title}，第 {n} 位，共 {total} 个" moved-label="{title} 移到第 {n} 位，共 {total} 个" removed-label="已移除 {title}" label="生成队列" jobs='${JOBS}'></mo-generation-queue>`, undefined, x()),
  C("usa-node-canvas", "ui", "Node canvas", "节点画布", "A node editor for pipelines: drag nodes by their title, drag from an output to an input to wire them. Loops and self-links are refused with a shake and a spoken reason. Pan, pinch and Ctrl + scroll; fully keyboard operable.", "做流程和管线的节点编辑器：拖标题移动节点，从输出口拖到输入口连线；会形成环或连到自己的连线会被拒绝，并抖一下、读出原因。可平移、捏合、Ctrl + 滚动缩放，全部操作都能用键盘完成。", ['ui', 'editor', 'graph', 'drag', 'ai', '17.27'],
    `<mo-node-canvas fit-label="适应画布" loop-label="这样连会形成环" self-label="节点不能连到自己" label="生成流程" graph='${GRAPH}'></mo-node-canvas>`, undefined, x()),
  C("usa-clip-trimmer", "ui", "Clip trimmer", "片段裁剪", "A clip trimmer from a video or voice-memo editor: a waveform with a selected range, a handle at each end, a playhead and play. Drag the handles or the range, zoom for fine cuts. The handles and the playhead are sliders that speak their times.", "视频或录音编辑器里的片段裁剪条：波形上有选中的区间、两端把手、播放头和播放按钮；拖把手或整段区间来裁剪，放大后可以精细调整。两个把手和播放头都是会读出时间的滑块。", ['ui', 'media', 'slider', 'audio', 'video', '17.27'],
    '<mo-clip-trimmer start-label="起点" end-label="终点" playhead-label="播放头" play-label="播放选区" pause-label="暂停" zoom-in-label="放大" zoom-out-label="缩小" duration="42" start="6" end="21" label="片段"></mo-clip-trimmer>', undefined, x()),
  C("usa-contextual-toolbar", "ui", "Contextual toolbar", "划词工具栏", "A small toolbar that appears over selected text, with actions like Copy, Quote and Ask. It follows the selection, flips below when there is no room above, and keeps the selection when pressed. Alt + F10 moves into it, Escape closes it.", "选中文字时出现在上方的小工具栏，带复制、引用、提问等操作：跟随选区，上方放不下时翻到下面，点按钮不会丢掉选区。Alt + F10 进入工具栏，Esc 关闭。", ['ui', 'toolbar', 'text', 'selection', 'ai', '17.27'],
    '<mo-contextual-toolbar copied-label="已复制" failed-label="复制失败" actions="copy:复制,quote:引用,ask:问 AI" label="文字操作"><p>选中这段文字中的任意几个字，工具栏就会出现在选区上方。</p></mo-contextual-toolbar>', undefined, x()),
  C("usa-turntable", "ui", "Turntable", "黑胶唱机", "A record player that behaves like one: Start spins the platter up and swings the arm on; Stop lifts it and the platter coasts down. Set the arm down anywhere to jump, and scratch the record with a finger. With `src` the pitch follows the platter.", "像真唱机一样的黑胶播放器：开始时唱盘慢慢转起来、唱臂摆上唱片，停止时唱臂抬起、唱盘惯性滑停；把唱臂放到任意位置就跳到那里，还能用手指搓碟。设了 `src` 时音高跟着唱盘转速变化。", ['ui', 'media', 'audio', 'physics', 'retro', '17.27'],
    '<mo-turntable track="夜航" artist="未署名" duration="200" label="唱机" start-label="开始" stop-label="停止" speed-label="转速" arm-label="唱臂：在这一面中的位置"></mo-turntable>', undefined, x()),
];
