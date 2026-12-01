import { C } from './make.js';

/**
 * 17.25: desk toys. Eight small objects you would keep on a desk and fiddle with between tasks: a Newton's cradle, a snow
 * globe, a rubber stamp, an hourglass timer, a pair of dice, a fortune cookie, a zen sand tray and a tear-off pad. Original
 * work with no outside source, so no `inspiration` credit.
 */
const x = () => ({ entry: 'widgets', since: '17.25' });

export const components = [
  C("usa-newton-cradle", "ui", "Newton's cradle", "牛顿摆", "A row of steel balls on strings. Click it and the end ball swings in, the far one flies out and the swing passes back and forth, dying down with each knock. Drag an end ball out and let go to choose how hard.", "一排挂在细线上的钢球：点一下，末端的球摆进来，另一头的球被撞飞出去，来来回回越摆越小；也可以把端头的球拉开再松手，自己决定撞多重。", ['ui', 'button', 'physics', 'playful', 'desk', '17.25'],
    '<mo-newton-cradle count="5" label="摆一下"></mo-newton-cradle>', undefined, x()),
  C("usa-snow-globe", "ui", "Snow globe", "雪花水晶球", "A glass dome with a little scene inside. Shake it (click, or drag it side to side) and the snow whirls up, then drifts down slowly and settles on the ground. Put your own scene inside as children.", "一个玻璃球，里面有个小场景：摇一摇（点击，或左右拖动）雪花就会卷起来，再慢慢飘落，堆在地面上。可以把自己的场景作为子元素放进去。", ['ui', 'button', 'physics', 'playful', 'particles', 'desk', '17.25'],
    '<mo-snow-globe flakes="60" label="摇一摇">🏠</mo-snow-globe>', undefined, x()),
  C("usa-rubber-stamp", "ui", "Rubber stamp", "橡皮图章", "Click the paper and a rubber stamp drops down, squashes, and lifts away leaving an inked mark that is a little crooked each time. Keyboard presses stamp near the middle; `clear()` wipes the paper.", "点一下纸面，橡皮图章就落下来、压扁、再抬起，留下一枚每次都略歪的印子；用键盘按会盖在中间附近，`clear()` 清空纸面。", ['ui', 'button', 'playful', 'desk', '17.25'],
    '<mo-rubber-stamp text="已阅" shape="round"></mo-rubber-stamp>', undefined, x()),
  C("usa-hourglass", "ui", "Hourglass timer", "沙漏计时器", "An hourglass you flip to start a timer. The sand drains from the top bulb into the bottom with a thin falling stream, and it says how long is left. Flip it again mid-way and it counts back from the sand that has fallen.", "翻过来就开始计时的沙漏：沙子从上半边细细地流进下半边，旁边显示还剩多久；中途再翻一次，就按已经落下的沙子倒着计时。", ['ui', 'button', 'timer', 'playful', 'desk', '17.25'],
    '<mo-hourglass duration="30" label="翻转沙漏"></mo-hourglass>', undefined, x()),
  C("usa-dice-roll", "ui", "Dice roll", "掷骰子", "One to four 3D dice in a tray. Click to throw them: they hop and tumble across the tray, land on new faces and the total is read out. `seed` makes the throws repeatable.", "托盘里的 1 到 4 颗立体骰子：点一下就掷出去，它们跳着翻滚过托盘，停在新的点数上，并读出总点数；`seed` 让每次结果可复现。", ['ui', 'button', '3d', 'playful', 'random', 'desk', '17.25'],
    '<mo-dice-roll count="2" total-label="一共 {total} 点"></mo-dice-roll>', undefined, x()),
  C("usa-fortune-cookie", "ui", "Fortune cookie", "幸运饼干", "A fortune cookie that wobbles, cracks in two and lets a paper slip slide out with a short message. Another cookie puts it back together for the next fortune.", "一块幸运饼干：晃一晃、咔地裂成两半，里面滑出一张写着短句的小纸条；点“再来一块”就合上，等下一句。", ['ui', 'button', 'playful', 'text', 'desk', '17.25'],
    '<mo-fortune-cookie fortunes="今天适合早点下班。|好消息在路上。|先喝口水再说。" again-label="再来一块"></mo-fortune-cookie>', undefined, x()),
  C("usa-sand-rake", "ui", "Zen sand rake", "枯山水耙沙", "A little zen garden: drag across the sand and a rake leaves parallel grooves that curve with your stroke (set `fade` to let the sand smooth itself over). A few stones sit in the tray. Arrow keys rake too, and Smooth levels the sand again.", "一个小枯山水：在沙面上拖动，耙子会留下随手势弯曲的平行沟纹（设了 `fade` 就会慢慢自己抹平）；托盘里摆着几块石头。方向键也能耙，“抹平”把沙子重新铺平。", ['ui', 'canvas', 'pointer', 'calm', 'desk', '17.25'],
    '<mo-sand-rake stones="3" fade="20" smooth-label="抹平"></mo-sand-rake>', undefined, x()),
  C("usa-tear-pad", "ui", "Tear-off pad", "撕页便签本", "A tear-off pad: pull the top sheet down or sideways and it rips off its binding and drops away, showing the next one. Children are the sheets, or `items` gives the text; Start again restacks the pad.", "一本撕页便签：把最上面一页往下或往旁边拉，它就从装订处撕下来掉落，露出下一页；子元素就是每一页，也可以用 `items` 写文字，“重新开始”把整本叠回去。", ['ui', 'button', 'drag', 'playful', 'list', 'desk', '17.25'],
    '<mo-tear-pad items="周一|周二|周三|周四|周五" label="撕一页" again-label="重新开始"></mo-tear-pad>', undefined, x()),
];
