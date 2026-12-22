import { C } from './make.js';

/**
 * 18.9: a darkroom. Twelve pieces from a photographic darkroom, each a real control with its own arithmetic, built on
 * the 18 feel: pressable parts sink and land on spring.alive (18.1), probes, rings, levers, blades and drawers follow
 * their value on the same spring and then stand still, and what gives off light (the timer's display, the safelight
 * while it is on, the light box under the step wedge) breathes in light on the page breath (18.3, family `glow`).
 * Original work with no outside source, so no `inspiration` credit.
 */
const x = () => ({ entry: 'widgets', since: '18.9' });

export const components = [
  C("usa-enlarger-timer", "ui", "Enlarger timer", "放大机定时器", "An enlarger timer that counts in f-stops: the arrow keys set the time a third of a stop at a time from a base (Page Up and Down a whole stop), Expose counts down to zero with the lamp on, Stop cuts it short. Its display breathes in light with the page.", "按光圈档计时的放大机定时器：方向键以 1/3 档为单位从基准时间加减（PageUp/PageDown 一整档），“曝光”开灯倒数到零，“停止”提前结束。显示屏随页面呼吸明暗。", ['ui', 'spinbutton', 'timer', 'darkroom', '18.9'],
    '<mo-enlarger-timer value="12"></mo-enlarger-timer>', undefined, x()),
  C("usa-safelight", "ui", "Safelight", "安全灯", "A darkroom safelight: a switch and a choice of amber or red filter; it says whether the filter is safe with the paper or film you are handling, from a simple guide. While it is on, the lamp breathes in light with the page.", "暗房安全灯：一个开关，加琥珀色或红色两种滤片；按一份简单的参考表告诉你这片滤片对手上的相纸或胶片是否安全。开着时灯随页面呼吸明暗。", ['ui', 'switch', 'radio', 'darkroom', '18.9'],
    '<mo-safelight on paper="vc"></mo-safelight>', undefined, x()),
  C("usa-process-trays", "ui", "Processing trays", "冲洗药盘", "A line of processing trays, developer, stop and fixer: the print waits out each tray's time before it can move on, and the picture comes up in the developer, quick at first and then slower. The clock runs ten times real time; bring your own baths and times.", "一排冲洗药盘：显影、停显、定影；每一盘都要泡够时间才能移到下一盘，画面在显影液里先快后慢地浮现出来。时钟按十倍速走，可以填自己的药液和时间。", ['ui', 'stepper', 'timer', 'darkroom', '18.9'],
    '<mo-process-trays trays="显影:60, 停显:15, 定影:120"></mo-process-trays>', undefined, x()),
  C("usa-film-advance", "ui", "Film advance", "过片扳手", "A camera's film advance lever and frame counter: each press swings the lever out and back on a spring and winds on one frame, S before the first and E at the end of the roll, when the lever stops. Rewind starts again.", "相机上的过片扳手和计数窗：每按一次扳手按弹簧甩出再回来，过一张片；第一张之前显示 S，整卷拍完显示 E，扳手就扳不动了。“倒片”从头开始。", ['ui', 'button', 'counter', 'darkroom', '18.9'],
    '<mo-film-advance value="8" frames="36"></mo-film-advance>', undefined, x()),
  C("usa-step-wedge", "ui", "Step wedge", "灰阶密度梯尺", "A step wedge on a light box with a densitometer probe: move the probe along the steps by dragging or with the arrow keys and it reads each step's density and the share of light it lets through. The light box breathes in light with the page.", "放在灯箱上的灰阶梯尺加一支密度计探头：拖动或用方向键沿梯级移动探头，读出每一级的密度和透光百分比。灯箱随页面呼吸明暗。", ['ui', 'slider', 'meter', 'darkroom', '18.9'],
    '<mo-step-wedge value="4"></mo-step-wedge>', undefined, x()),
  C("usa-negative-carrier", "ui", "Negative carrier", "底片夹", "The frame that holds a negative in the enlarger: turn it a quarter left or right and flip it over to get the picture the right way round; it turns the shortest way on a spring and stands still. R, L and F on the keyboard.", "放大机里夹底片的片夹：向左、向右转 90° 或翻面，把画面摆正；按弹簧走较短的那一边转过去后停住。键盘上 R、L、F 也能用。", ['ui', 'button', 'transform', 'darkroom', '18.9'],
    '<mo-negative-carrier rotate="90"></mo-negative-carrier>', undefined, x()),
  C("usa-test-strip", "ui", "Test strip", "试条", "A test strip: bands of one strip given longer and longer exposures, half a stop apart or by the same step each time, each printed darker by the light it got. Pick the band that looks best (it is a radio group) and it gives you the time.", "曝光试条：同一条相纸分段曝光，时间一段比一段长，可以按半档递增或等差递增，每一段按受光多少印得更深。选出看着最好的那一段（这是一组单选），它告诉你对应的时间。", ['ui', 'radio', 'darkroom', '18.9'],
    '<mo-test-strip base="2" count="6"></mo-test-strip>', undefined, x()),
  C("usa-lens-aperture", "ui", "Lens aperture", "镜头光圈环", "The aperture ring of an enlarging lens, a whole stop at a time: the iris opens or closes and the ring turns to the mark on a spring, then both stand still. Give it a time at one stop and it keeps the exposure, halving or doubling the time each stop.", "放大镜头的光圈环，一次一整档：光圈叶片开合、环按弹簧转到标记处后停住。给它一个某档下的时间，它会保持同样的曝光，每差一档时间减半或加倍。", ['ui', 'spinbutton', 'darkroom', '18.9'],
    '<mo-lens-aperture value="8" time="12"></mo-lens-aperture>', undefined, x()),
  C("usa-chem-thermometer", "ui", "Developer thermometer", "药液温度计", "A darkroom thermometer that works out the developing time: set the developer's temperature by dragging or with the arrow keys and the column settles on a spring; it gives the time from the time at 20 °C, about 8 % shorter a degree warmer, and warns outside 18 to 24 °C.", "能算显影时间的暗房温度计：拖动或用方向键设显影液温度，液柱按弹簧到位；按 20 °C 下的时间换算，每高一度约短 8%，超出 18–24 °C 会提醒。", ['ui', 'slider', 'darkroom', '18.9'],
    '<mo-chem-thermometer value="21" time="540"></mo-chem-thermometer>', undefined, x()),
  C("usa-enlarging-easel", "ui", "Enlarging easel", "放大尺板", "An enlarging easel: two blades set the width and height of the picture on the paper, each a slider, and the corner drags both. The picture stays centred and it gives the border each side; a blade never leaves less than the smallest border.", "放大尺板：两片挡条分别设定画面在相纸上的宽和高（各是一个滑块），拖角落可以同时调两边。画面始终居中并给出每边的白边；挡条不会让白边窄过最小值。", ['ui', 'slider', 'darkroom', '18.9'],
    '<mo-enlarging-easel paper="8x10"></mo-enlarging-easel>', undefined, x()),
  C("usa-paper-trimmer", "ui", "Paper trimmer", "裁纸刀", "A paper trimmer for cutting test strips: set the guide on the ruler to the strip width, Cut brings the arm down on a spring and back up and the sheet gets shorter. It will not cut a strip under 10 mm or wider than what is left.", "裁试条用的裁纸刀：把靠尺拨到想要的宽度，“裁”让刀臂按弹簧落下再抬起，相纸短一截。不会裁窄于 10 毫米或宽过剩余部分的纸条。", ['ui', 'slider', 'button', 'darkroom', '18.9'],
    '<mo-paper-trimmer length="254" value="40"></mo-paper-trimmer>', undefined, x()),
  C("usa-paper-safe", "ui", "Paper safe", "相纸安全箱", "The light-tight box photographic paper is kept in: the drawer is a disclosure button that slides out on a spring, and sheets only come out while it is open, until the box is empty.", "存放相纸的避光箱：抽屉是一个展开按钮，按弹簧滑出；只有抽屉开着才能取纸，取到空为止。", ['ui', 'disclosure', 'counter', 'darkroom', '18.9'],
    '<mo-paper-safe value="25"></mo-paper-safe>', undefined, x()),
];
