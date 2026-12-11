import { C } from './make.js';

/**
 * 17.34: a quiet room. Twelve calm things to keep on a page, each a real control with its own physics or arithmetic: a
 * candle, a lava lamp, a breathing guide, a heart monitor, a houseplant, a wind chime, a lighthouse, a cup of tea, a
 * pendulum clock, an aquarium, the moon's phase and a pinwheel. Their idle loops follow the page breath of 18.0
 * (`motionary/runtime/breath`) on an 18 page and keep their own laps otherwise. Original work with no outside source,
 * so no `inspiration` credit.
 */
const x = () => ({ entry: 'widgets', since: '17.34' });

export const components = [
  C("usa-candle", "ui", "Candle", "蜡烛", "A candle in a dish. Press it to blow it out and a curl of smoke rises; press again to light it. The wax burns down in real time and it goes out when it is gone; a quick pointer pass is a draft that makes the flame lean away. The flicker follows the page breath.", "盘子里的一支蜡烛。按一下吹灭，冒出一缕烟；再按一下点亮。蜡按真实时间烧短，烧完自己熄灭；指针快速划过就是一阵风，火苗会往反方向偏。火光的跳动跟着页面的呼吸。", ['ui', 'button', 'toggle', 'ambient', 'quiet-room', '17.34'],
    '<mo-candle burn="30" label="蜡烛"></mo-candle>', undefined, x()),
  C("usa-lava-lamp", "ui", "Lava lamp", "熔岩灯", "A lava lamp that takes its time, like a real one. Switch it on and the bulb warms the wax at the bottom until it swells, breaks off and rises, cools at the top and sinks back; the blobs merge and split. Switch it off and it settles.", "一盏和真的一样慢慢热起来的熔岩灯。打开后灯泡加热底部的蜡，蜡慢慢鼓起、脱离、上浮，到顶部冷却后又沉下来，蜡团会融合也会分开。关掉后慢慢沉底。", ['ui', 'toggle', 'ambient', 'svg', 'quiet-room', '17.34'],
    '<mo-lava-lamp speed="3"></mo-lava-lamp>', undefined, x()),
  C("usa-breath-guide", "ui", "Breathing guide", "呼吸引导", "A guided breath: pick box breathing, 4-7-8 or a calm 5.5-second breath and press Start. The disc fills as you breathe in, holds, and empties as you breathe out, with the seconds counted down and each step announced. Idle, it follows the page breath.", "跟着呼吸：选择方块呼吸、4-7-8 或 5.5 秒的平静呼吸，按开始。吸气时圆盘充满，屏息时停住，呼气时变空，中间倒数秒数，每一步都会读出来。空闲时跟着页面的呼吸起伏。", ['ui', 'timer', 'wellbeing', 'a11y', 'quiet-room', '17.34'],
    '<mo-breath-guide pattern="box" rounds="4"></mo-breath-guide>', undefined, x()),
  C("usa-heart-monitor", "ui", "Heart monitor", "心率监护仪", "A bedside monitor: a green trace sweeps across at the set rate with the heart beating beside it. Change the rate with the spin button; outside the alarm limits it turns red and blinks LOW or HIGH. With `sound` every beat beeps. The baseline wanders with the page breath.", "床边的心率监护仪：绿色波形按设定的心率扫过屏幕，旁边的小心跟着跳。用调节按钮改心率；超出报警范围会变红并闪 LOW 或 HIGH。加 `sound` 每跳一下都会嘀一声。基线随页面的呼吸轻轻起伏。", ['ui', 'data', 'canvas', 'spinbutton', 'quiet-room', '17.34'],
    '<mo-heart-monitor bpm="72" low="50" high="120"></mo-heart-monitor>', undefined, x()),
  C("usa-houseplant", "ui", "Houseplant", "盆栽", "A potted plant that needs you now and then: the soil dries out, the leaves hang and dull when it is thirsty and perk up after you water it; too much and it says it is soggy. A meter shows the moisture. The leaves sway on the page breath.", "一盆时不时需要你照顾的植物：土会慢慢变干，渴了叶子会耷拉、颜色发暗，浇水后又挺起来；浇太多会提示积水。下方的条显示湿度。叶子随页面的呼吸轻轻摇。", ['ui', 'button', 'meter', 'ambient', 'quiet-room', '17.34'],
    '<mo-houseplant moisture="0.5" speed="2000" name="绿萝"></mo-houseplant>', undefined, x()),
  C("usa-wind-chime", "ui", "Wind chime", "风铃", "Metal tubes on a wooden bar, longest for the lowest note. Sweep across them and every tube you pass rings and swings, however fast; tap one or use the arrow keys and Enter to strike it alone. With `wind` a breeze rises and falls on the page breath. `sound` plays soft bells.", "木条上挂着一排金属管，越长音越低。手指或鼠标划过，经过的每根管都会响、会摆，划得再快也不会漏；也可以点单根，或者用方向键加回车敲。加 `wind` 会有一阵阵跟着页面呼吸起伏的风。`sound` 会发出轻柔的铃声。", ['ui', 'audio', 'button', 'keyboard', 'quiet-room', '17.34'],
    '<mo-wind-chime notes="C5 D5 E5 G5 A5" wind="0.4" sound></mo-wind-chime>', undefined, x()),
  C("usa-lighthouse", "ui", "Lighthouse", "灯塔", "A lighthouse that shows a real light characteristic from a sea chart: Fl(2) W 10s is two white flashes every ten seconds. Flashing, long-flashing, occulting, isophase and quick lights in four colours, spelled out in words. The light keeps its own rhythm; only the sea breathes.", "一座按海图上真实灯质闪光的灯塔：Fl(2) W 10s 就是每 10 秒闪两次白光。支持闪光、长闪、明暗、等明暗和快闪，四种颜色，并用文字写出来。灯光保持自己的节奏，只有海面跟着呼吸。", ['ui', 'radio', 'svg', 'ambient', 'quiet-room', '17.34'],
    '<mo-lighthouse light="Fl(2) W 10s"></mo-lighthouse>', undefined, x()),
  C("usa-tea-cup", "ui", "Cup of tea", "一杯茶", "A cup of tea made properly: pick the tea and pour at its temperature, watch it colour as it steeps, then it cools toward the room the way a real cup does, the steam thinning as it goes. It tells you when it is just right to sip.", "好好泡的一杯茶：选好茶，按它的水温倒水，看着茶色慢慢泡出来；之后像真的茶一样朝室温冷却，热气越来越少。它会告诉你什么时候正好入口。", ['ui', 'timer', 'button', 'radio', 'quiet-room', '17.34'],
    '<mo-tea-cup tea="green" speed="20"></mo-tea-cup>', undefined, x()),
  C("usa-pendulum-clock", "ui", "Pendulum clock", "摆钟", "A wall clock with a seconds pendulum that has to be wound. It keeps your time, swings once a second in step with the seconds hand, and strikes the hours and the half hour; as the spring runs down the swing shrinks, and then it stops. Wind it to start again.", "一座要上弦的挂钟，带秒摆。它显示你的时间，摆锤一秒一摆，和秒针同步，整点报时、半点敲一下；发条松下来摆幅会变小，最后停住。上弦就能再走。", ['ui', 'timer', 'clock', 'audio', 'quiet-room', '17.34'],
    '<mo-pendulum-clock run="30" sound></mo-pendulum-clock>', undefined, x()),
  C("usa-aquarium", "ui", "Aquarium", "鱼缸", "A small aquarium: the fish wander and keep off the glass, Feed scatters flakes that sink and each fish goes for the nearest one, and a tap on the glass makes the fish nearby dart away. The weed and the light through the water move on the page breath.", "一个小鱼缸：鱼会自己游，也会避开玻璃；按“喂食”撒下的鱼食慢慢下沉，每条鱼都会去追最近的那片；敲一下玻璃，附近的鱼会吓得游开。水草和水里的光随页面的呼吸摆动。", ['ui', 'button', 'game', 'ambient', 'quiet-room', '17.34'],
    '<mo-aquarium fish="6"></mo-aquarium>', undefined, x()),
  C("usa-moon-phase", "ui", "Moon phase", "月相", "The moon tonight or on any night: it works out the moon's age from the lunar month, draws the lit part, and gives the phase, how much is lit and the next full and new moons. Drag across it or use the arrow keys to move through the days.", "今晚或任意一晚的月亮：按朔望月算出月龄，画出亮的部分，给出月相名称、亮了多少，以及下一次满月和新月的日期。在月亮上左右拖动或者用方向键，可以按天前后翻。", ['ui', 'slider', 'svg', 'date', 'quiet-room', '17.34'],
    '<mo-moon-phase></mo-moon-phase>', undefined, x()),
  C("usa-pinwheel", "ui", "Pinwheel", "风车", "A paper pinwheel on a stick. Drag it round and let go, or flick it, and it keeps the spin and coasts down on air drag; hold Blow (or Space on it) to speed it up. The turns a minute are shown. Left alone, a breeze rocks it on the page breath.", "插在木棍上的纸风车。拖着转一圈松手，或者一甩，它会带着这股劲转，再被空气阻力慢慢拖停；按住“吹”（或在风车上按住空格）会越转越快。显示每分钟转数。没人碰时，一阵微风让它随页面的呼吸轻轻摆。", ['ui', 'gesture', 'button', 'svg', 'quiet-room', '17.34'],
    '<mo-pinwheel blades="4"></mo-pinwheel>', undefined, x()),
];
