import { C } from './make.js';

/**
 * 17.31: workbench. Twelve tools and instruments from a workbench, each one a real control: a piano keyboard, an abacus,
 * a number-wheel lock, a pan balance, a gear train, a DIP switch bank, a sliding tile puzzle, a protractor, a zip, a
 * bookshelf, a chess clock and a spirit level. Original work with no outside source, so no `inspiration` credit.
 */
const x = () => ({ entry: 'widgets', since: '17.31' });

export const components = [
  C("usa-piano-keys", "ui", "Piano keys", "琴键", "A small piano keyboard. Press a key and it goes down (with a soft tone when `sound` is set); slide a finger across the keys to play them in turn. On a computer the row A W S E D F T G… plays it like a piano, and several keys can be held at once.", "一段小钢琴键盘：按下琴键会沉下去，加 `sound` 会发出柔和的琴声；手指在琴键上滑过就是一串滑音。电脑上 A W S E D F T G… 这一排字母就像琴键一样能弹，还能同时按住好几个键。", ['ui', 'button', 'audio', 'keyboard', 'workbench', '17.31'],
    '<mo-piano-keys from="C4" keys="13" sound label="钢琴"></mo-piano-keys>', undefined, x()),
  C("usa-abacus", "ui", "Abacus", "算盘", "A counting frame: on each rod one bead above the bar is worth five and four below it one each. Tap a bead and it moves with the beads it pushes, the number below follows, and Clear sweeps them all away. Each rod is a slider from 0 to 9.", "一把算盘：每一档上面一颗珠子当五，下面四颗各当一，靠梁的珠子才算数。点一颗珠子，它会连带推着旁边的珠子一起动，下面的数字跟着变；“清盘”一下全部归零。每一档都是 0–9 的滑块。", ['ui', 'input', 'number', 'playful', 'workbench', '17.31'],
    '<mo-abacus rods="5" value="2026" label="算盘" clear-label="清盘"></mo-abacus>', undefined, x()),
  C("usa-combination-lock", "ui", "Combination lock", "密码锁", "A luggage lock with number wheels. Roll a wheel by dragging, the mouse wheel or the arrow keys and it clicks from number to number; when the wheels show `code` the shackle springs up. Without `code` it is simply a code entry.", "行李箱上的拨轮密码锁：拖动、滚轮或方向键都能转动拨轮，一格一格地咔哒作响；拨到 `code` 的数字时锁梁会弹起来。不设 `code` 时就是一个数字输入。", ['ui', 'input', 'drag', 'playful', 'workbench', '17.31'],
    '<mo-combination-lock wheels="4" value="1234" code="2468" label="密码锁"></mo-combination-lock>', undefined, x()),
  C("usa-balance-scale", "ui", "Balance scale", "天平", "A pan balance with a tray of weights. Drag a weight onto a pan (or tap it to move it tray → left → right) and the beam tips toward the heavier side with a little overshoot. With `mystery` an unknown box sits on the left: balance it to find its weight.", "一架带砝码盘的天平：把砝码拖到托盘上（或点一下，在砝码盒、左盘、右盘之间轮换），横梁会向重的一边倾斜，还会稍微晃一下再停住。设 `mystery` 后左盘放着一个未知重量的盒子：配平就能知道它有多重。", ['ui', 'input', 'drag', 'physics', 'workbench', '17.31'],
    '<mo-balance-scale weights="1|2|2|5|10" mystery="7" unit="g" label="天平"></mo-balance-scale>', undefined, x()),
  C("usa-gear-train", "ui", "Gear train", "齿轮组", "A row of meshing gears. Turn the driver by its crank and every gear turns at the speed its teeth give, neighbours the other way; a flick keeps it spinning until friction stops it. The readout shows each gear's ratio.", "一排互相咬合的齿轮：抓住主动轮上的摇柄转动，每个齿轮按齿数比转动，相邻的方向相反；甩一下会一直转到被摩擦停住。下面显示每个齿轮的传动比。", ['ui', 'slider', 'drag', 'physics', 'workbench', '17.31'],
    '<mo-gear-train teeth="24 12 36 18" label="齿轮组"></mo-gear-train>', undefined, x()),
  C("usa-dip-switch", "ui", "DIP switch", "拨码开关", "A bank of DIP switches on a red block. Flick one with a tap or Space, or run a finger along the bank to set several at once, and the value is shown in binary, hex and decimal. Each rocker is a switch; switch 1 is the lowest bit.", "电路板上那种红色的拨码开关：点一下或按空格拨动一个，手指沿着一排划过去能一次拨好几个；下面同时显示二进制、十六进制和十进制。每个拨杆都是开关，1 号是最低位。", ['ui', 'switch', 'input', 'number', 'workbench', '17.31'],
    '<mo-dip-switch bits="8" value="42" label="地址"></mo-dip-switch>', undefined, x()),
  C("usa-sliding-puzzle", "ui", "Sliding puzzle", "数字华容道", "A sliding tile puzzle. Tap or swipe a tile next to the gap and it slides across; the arrow keys push tiles into the gap. Shuffle only makes legal moves from the solved board, so it can always be solved, and the first board comes from `seed`.", "数字华容道：点一下或滑一下挨着空格的方块，它就滑过去；方向键把方块推进空格。打乱只会从完成状态随机走合法的步，所以一定有解；第一局由 `seed` 决定，每次打开都一样。", ['ui', 'game', 'grid', 'keyboard', 'workbench', '17.31'],
    '<mo-sliding-puzzle size="3" seed="7" label="华容道" shuffle-label="打乱"></mo-sliding-puzzle>', undefined, x()),
  C("usa-protractor", "ui", "Protractor", "量角器", "A clear protractor with a swinging arm. Drag the arm round the centre and the swept angle fills in; the reading names the kind of angle (acute, right, obtuse, straight). It snaps to `step` degrees; the arm is a slider from 0 to 180.", "一把透明量角器：拖着指针绕中心转，扫过的角度会填上颜色，读数会说出这是锐角、直角、钝角还是平角。按 `step` 度吸附；指针是 0–180 的滑块。", ['ui', 'slider', 'drag', 'input', 'workbench', '17.31'],
    '<mo-protractor value="60" step="1" label="角度"></mo-protractor>', undefined, x()),
  C("usa-zipper", "ui", "Zip", "拉链", "A zip that opens onto its content. Pull the tab down and the teeth part above it in a V; let go past `commit` and it runs to the bottom and the flaps fall open, otherwise it zips back up. The children are the content.", "一条拉链，拉开就是里面的内容：把拉头往下拉，上面的链齿呈 V 字形分开；拉过 `commit` 松手会一路拉到底、两片布向两边打开，没拉够就自己合回去。子元素就是里面的内容。", ['ui', 'reveal', 'drag', 'slider', 'workbench', '17.31'],
    '<mo-zipper teeth="18" label="拉链"><p>拉开了！里面是今天的待办。</p></mo-zipper>', undefined, x()),
  C("usa-bookshelf", "ui", "Bookshelf", "书架", "A shelf of books, one for each child. Every spine takes its height, thickness and colour from its title; tap one and it slides up and tips out while its neighbours lean into the gap, and its content opens below the shelf.", "一层书架，每个子元素是一本书：书脊的高矮、厚薄和颜色都由书名决定，每次打开都一样。点一本书，它会往上抽出并向外倾斜，旁边的书会往空位歪一点，书的内容在书架下面展开。", ['ui', 'disclosure', 'navigation', 'playful', 'workbench', '17.31'],
    '<mo-bookshelf label="书架"><div title="设计笔记">关于留白、对齐和节奏的笔记。</div><div title="旅行手册">京都七日的路线。</div><div title="菜谱">番茄牛腩的做法。</div></mo-bookshelf>', undefined, x()),
  C("usa-chess-clock", "ui", "Chess clock", "棋钟", "A two-sided game clock. Press your plunger when your move is done: your time stops, gains the increment, and the other side starts. A side that runs out shows its flag. Under ten seconds it shows tenths; it keeps time off screen too.", "下棋用的双面计时器：走完一步按下自己的按钮，自己的时间停下并加上每步加秒，对方的时间开始走；谁的时间先用完就“落旗”。少于十秒时显示到十分之一秒，不在屏幕上也照样计时。", ['ui', 'timer', 'button', 'game', 'workbench', '17.31'],
    '<mo-chess-clock time="3+2" left-label="白方" right-label="黑方" pause-label="暂停" reset-label="重置"></mo-chess-clock>', undefined, x()),
  C("usa-spirit-level", "ui", "Spirit level", "水平仪", "A spirit level. Tilt it by dragging an end or with the arrow keys and the bubble runs to the high end, lagging a little like liquid; between the lines it lights up and reads Level. With `sensor` it can follow the tilt of a phone.", "一把水平尺：拖动一端或用方向键让它倾斜，气泡会跑向高的一头，像液体一样慢半拍；停在两条线中间时会亮起并显示“水平”。加 `sensor` 可以跟随手机的倾斜。", ['ui', 'slider', 'sensor', 'physics', 'workbench', '17.31'],
    '<mo-spirit-level value="3" label="水平仪"></mo-spirit-level>', undefined, x()),
];
