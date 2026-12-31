# Motionary design spec · 设计规范

The showcase site (since 17.32) and every new component follow these rules. They are written for people and for the AI
assistants that build with Motionary: the library page's **AI rebuild pack** (`showcase/library.html`, "AI 复刻包")
carries the short version of them next to each component's code.

演示站（17.32 起）和每个新组件都按这份规范来。它既写给人看，也写给用 Motionary 干活的 AI：组件库页面的 **AI 复刻包**
会把精简版和每个组件的代码一起带走。

Inspiration: the article by @VaneAILab on why AI-made interfaces all look alike and how a designer's constraints fix it
(https://x.com/VaneAILab/status/2129450720747466978, 2026-12-06). The rules below are Motionary's own wording; no text,
code or artwork was copied.

灵感来自 @VaneAILab 那篇讲“AI 做的界面为什么都一个味、设计师的约束怎么救回来”的文章（2026-12-06）。下面是
Motionary 自己的写法，没有照搬任何文字、代码或图片。

## Why · 为什么

AI-made UI is rarely ugly; it stops at the safe default for every choice: a purple-blue gradient, a frosted blur, a neon
glow to look premium. Each one is fine alone; together they read as plastic. A reference that a designer has already
settled gives the AI something better to copy than its defaults.

AI 做的界面大多不丑，只是每个选择都停在最保险的默认值：紫蓝渐变、毛玻璃、想显得高级就加一圈外发光。单看都没错，
放在一起就是塑料感。给 AI 一个设计师定好的参照，它就有比默认值更好的东西可以照着做。

## Colour · 色彩

- Two stages only: white `#FFFFFF` / cool white `#F8F9FB`, or deep black `#050608`.
  只用两种舞台：纯白 / 冷白，或深黑。
- One accent, running from ice blue `#7CC4FF` to cobalt `#2456E8`. It lights **one** focus at a time: the end of a
  progress arc, the live reading, the active tab.
  只有一种强调色，冰蓝到钴蓝，一次只点亮一个焦点。
- Never: purple-to-blue gradients, rainbow palettes, neon outer glow, dopamine colour sets.
  不要：紫蓝渐变、彩虹色、霓虹外发光、多巴胺配色。
- Light-born things (glass, paper, instruments) sit on white; light-emitting things (glow, particles, WebGL) on black.
  靠受光表现的东西（玻璃、纸、仪表）放白底；自己发光的东西（光效、粒子、WebGL）放黑底。

Tokens (`showcase/styles.css`): `--ice`, `--cobalt`, `--accent` (= cobalt), `--accent-2` (= ice on black, a deeper blue
on white), `--ink` / `--ink-ink` for the one solid button per view.

## Type · 字体

- Text in Inter / SF Pro; readings, counts and tags in a monospace (SF Mono / JetBrains Mono).
  正文 Inter / SF Pro；读数、计数和标签用等宽字体。
- Numbers use tabular digits and change in place; they never shift left and right while they count.
  数字用等宽数字，原地跳动，不左右晃。

## Material · 材质

- Glass refracts what is behind it (and may split it into a hint of colour at the edge); a `backdrop-filter` blur alone
  is not glass.
  玻璃要折射背后的东西，边缘可以有一点点色散；只糊一层 `backdrop-filter` 不算玻璃。
- Shadows come in two layers: a neutral ambient shadow and a faint, cool transmitted one (`--shadow`).
  阴影两层：一层中性环境影，一层很淡的冷色透射影。
- Text over anything that moves gets a faint dark halo behind it. Looks can give a little; legibility cannot.
  文字压在会动的东西上，后面垫一层很淡的暗色光晕。好看可以让一步，看不清不行。

## Hierarchy · 层级

- Hierarchy comes from rhythm, not from more boxes: every fifth tick longer and brighter, both ends of a scale fading
  out, so the eye lands in the middle.
  层级靠节奏，不靠加东西：刻度逢 5 加长加亮，两端渐隐，视线自然落在中间。
- No extra cards, labels or ornaments around a component.
  组件外面不额外加卡片、标签和装饰。

## Motion · 动效

- 60 fps. Whatever follows the pointer uses exponential damping, so a fast flick never jumps.
  60fps。跟随指针的东西用指数阻尼，快甩也不跳。
- Easing is a spring with a small overshoot (`springEase()`, `--mo-spring-ease`), never linear.
  缓动用带一点回弹的弹簧，不用线性。
- Idle things loop seamlessly (about five seconds); after a release they glide back into the loop.
  空闲时无缝循环（约 5 秒），松手后平滑回到循环。
- The test: picture it with your eyes closed. Does it move like an object with weight?
  判断标准：闭上眼想一下，它像不像一个有重量的实物在动。
- `prefers-reduced-motion` turns motion into a fade or an instant change, always.
  开启“减少动态效果”时，动效一律收成淡入或直接到位。

## Life & breath · 生命与呼吸 (18.0, preview in 17.33)

The direction for 18.0: a resting interface feels alive and waiting. Full guide: [life-and-breath.md](./life-and-breath.md).
18.0 的方向：静止的界面像一个在等你的活物。完整说明见 [life-and-breath.md](./life-and-breath.md)。

- One breath for the page (5.5 s, 40 % in, 60 % out), shared by every idle loop: `motionary/runtime/breath`.
  整页一个呼吸，所有空闲循环共用。
- At rest only volume, depth and light change (surfaces 0.6 %, small marks 1.5 %, light ±3 %, shadow ±8 %), never position.
  静止时只变体积、纵深和光，不挪位置。
- One thing breathes at a time; the rest is still until it is used.
  同一时间只有一个东西在呼吸。
- A press anticipates and settles on `spring.alive` (about 3 % overshoot); rows arrive with a small, seeded variance.
  按下先蓄力，落在约 3% 回弹上；一排进场带一点确定的错落。
- After 45 s idle the breath gets shallower, after 3 minutes it sleeps; any input wakes it. Reduced motion: still.
  闲置 45 秒变浅，3 分钟睡着，任何输入唤醒；减少动态时完全静止。
- Colour stays as above. Preview on a page with `<html data-mo-era="18">`; `data-mo-era="17"` keeps 17.
  色彩不变。`data-mo-era="18"` 预览，`data-mo-era="17"` 保持 17。

## Building one · 怎么做一件

1. Start from a real object: a vernier caliper, a watch bezel, a mixing-desk fader, a sheet of glass. Decide what it is
   like before drawing it. Flat vector is enough; it does not need to look old.
   先找一个真实世界的参照物，想清楚它像什么再动手。平面矢量就够，不必画成老式拟物。
2. One idea per component, named by its reference and its signature move ("a scale like a vernier, and the reading
   follows the drag").
   一件只给一个创意：说清参照物和招牌动作。
3. Tune one thing at a time: material, rhythm, damping. Most of the time goes here.
   一次只调一件事：材质、节奏、阻尼分开调。大部分时间花在这里。
4. When it is right, ship the tuned values as the defaults, so the copy someone takes is the finished version.
   调好之后把参数定成默认值，别人拿走的就是定稿版本。

## The bar · 上线标准 (from 18.11)

Every new component, card and motion that goes live is meant to stand as a master's best work in look, design and
motion. Each piece is checked against the list below before it ships; a piece that misses any line waits, and a round
ships fewer pieces rather than weaker ones. The first piece made to this bar is
[`<mo-watch-crown>`](./watch-crown.md).

从 18.11 起，每一件上线的组件、卡片和动效，都要做到审美、设计、动效大师级的水准。上线前逐条对照下面的清单；差一条就先不上，
一轮宁可少做几件。第一件按这个标准做的是 [`<mo-watch-crown>`](./watch-crown.md)。

1. **One idea, said in a sentence.** A real object and its signature move ("set the time the way you set a watch: pull
   the crown, roll it, push it home"). If it takes two sentences it is two pieces, or none.
   一个想法，一句话说得清：真实参照物加招牌动作。要两句话才说得清，就是两件，或者一件都不是。
2. **It holds up as a still frame.** Pause it anywhere: composition, spacing, proportion and type are right without the
   motion. One accent (ice to cobalt) at most, on the part that matters.
   任何一帧停下来都好看：构图、留白、比例和字体不靠动效撑。强调色最多一处，用在关键的地方。
3. **Motion has weight.** Anticipation before a move, overlap between parts, a settle at the end. Springs, not curves:
   a move can be caught and turned mid-flight, and what you drag stays under your finger.
   动作有分量：动之前有预备，零件之间有先后，结尾有落定。用弹簧不用曲线：动到一半能被接住、改方向，拖着的东西始终跟着手指。
4. **Light and material are believable.** One lamp (top left) for every part. Metal, glass and paper read as what they
   are; shadows have a contact layer and an ambient layer.
   光和材质可信：所有零件共用一盏左上方的灯。金属、玻璃、纸看起来就是它本身；阴影有接触层和环境层两层。
5. **Every state is designed.** Rest, hover, press, drag, release, the end state, disabled and keyboard focus each have
   a look of their own; the change between them is part of the piece.
   每个状态都设计过：静止、悬停、按下、拖动、松开、结束、禁用、键盘焦点各有样子，状态之间的过渡也是作品的一部分。
6. **No generic AI look.** No purple-blue gradients, glow on everything, glass for its own sake, emoji or filler copy.
   If it could be any product's, it is not done.
   没有“AI 味”：不要紫蓝渐变、处处发光、为玻璃而玻璃、表情符号和凑数的文字。放到哪个产品里都一样，就是还没做完。
7. **The 18 rules still hold.** At rest only volume, depth or light changes (one breath, ±3 %); reduced motion sets
   every part at once; 60 fps on a mid phone; keys and a screen reader do everything a pointer does.
   18 的规矩照旧：静止时只变体积、深度或光（一口气，±3%）；减少动态效果时直接到位；中端手机 60 帧；键盘和读屏能做指针能做的一切。
8. **Looked at, frame by frame.** The rendered piece is reviewed on key poses at phone and desktop size, and reworked
   until each pose passes the lines above. What was reworked is written down with the release.
   逐帧看过：在手机和桌面两种尺寸下看关键姿态，返工到每一帧都过得了上面几条。返工了什么，随版本写下来。

Older pieces are brought up to the bar a few at a time, without changing how they are used (tags, attributes, events
and CSS variables stay). Done so far: `<mo-switch>`, `<mo-segmented>`, `<mo-progress-ring>` (18.11).
旧组件分批按这个标准重做，用法不变（标签、属性、事件和 CSS 变量都不动）。已重做：开关、分段控件、进度环（18.11）；标签栏、步骤条、提示条（18.11，第二批）；评分星、分页、折叠面板（18.11，第三批）；日期选择、文件拖放、通知铃（18.11，第四批）；程序坞、加入购物车、表情回应（18.11，第五批）；排行榜、经验条（18.11，第六批）；商品图库（18.11，第七批）；购物车抽屉（18.11，第八批）；看板（18.11，第九批）。

## Using it with an AI · 配合 AI 使用

Open a card in the [library](https://harrisoncn.github.io/Motionary/showcase/library.html), press **Copy pack**, paste it
into Claude Code, Cursor, Codex or any assistant, and add one sentence about where it goes. The pack tells the assistant
to use the Motionary element instead of rebuilding it, gives the install, register and markup lines, lists the API from
the manifest, and repeats the "do not add" rules above.

在[组件库](https://harrisoncn.github.io/Motionary/showcase/library.html)里点开一张卡片，按“复制复刻包”，粘给 Claude Code、
Cursor、Codex 等任意 AI，再补一句放在哪里。复刻包会让 AI 直接用 Motionary 的元素而不是重写，附上安装、注册和标记，
列出清单里的 API，并重复上面那几条“不要加”的规矩。
