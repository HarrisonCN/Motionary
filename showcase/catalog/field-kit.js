import { C } from './make.js';

/**
 * 18.6: a field kit. Twelve outdoor instruments, each a real control with its own arithmetic, built on the 18 feel:
 * pressable parts sink and land on spring.alive (18.1), needles, shadows and walkers follow their value on the same
 * spring and then stand still, and what gives off light breathes in light on the page breath (18.3, family `glow`).
 * Original work with no outside source, so no `inspiration` credit.
 */
const x = () => ({ entry: 'widgets', since: '18.6' });

export const components = [
  C("usa-compass", "ui", "Compass", "指南针", "A compass rose for setting a bearing. Drag round the dial or use the arrow keys; the needle swings over on a spring, overshoots a little and settles, and snaps onto the eight points with a tick. The luminous tip breathes in light with the page.", "用来定方位的罗盘。绕着表盘拖动或用方向键，指针按弹簧甩过去，略过头一点再停稳；靠近八个方位时会吸附并轻轻一震。夜光针尖随页面的呼吸明暗。", ['ui', 'slider', 'svg', 'field-kit', '18.6'],
    '<mo-compass value="45" label="方位"></mo-compass>', undefined, x()),
  C("usa-barometer", "ui", "Barometer", "气压计", "An aneroid barometer: turn the black hand from 950 to 1050 hPa against Stormy, Rain, Change, Fair and Very dry. Press Set and the brass hand moves onto it; from then on it says whether the pressure is rising or falling since.", "指针式气压计：在 950 到 1050 hPa 之间转动黑色指针，对照“暴风雨、雨、多变、晴、干燥”。按“设定”，铜色指针移到同一处；之后它会告诉你气压比设定时是在升还是在降。", ['ui', 'slider', 'button', 'field-kit', '18.6'],
    '<mo-barometer value="1008" set="1013"></mo-barometer>', undefined, x()),
  C("usa-rain-gauge", "ui", "Rain gauge", "雨量筒", "A graduated tube that collects the day's rain. Hold Shower and it rains in, faster the longer you hold; the water rises on a spring and stands still. At the top it runs over and says so; Empty pours it out. A meter with the forecaster's words.", "收集一天雨水的刻度管。按住“下雨”就往里下，按得越久下得越快；水位按弹簧涨上来后静止。满了会溢出并提示，“倒掉”清空。读数是带天气用语的计量条。", ['ui', 'meter', 'button', 'field-kit', '18.6'],
    '<mo-rain-gauge value="4" max="50"></mo-rain-gauge>', undefined, x()),
  C("usa-anemometer", "ui", "Anemometer", "风速计", "A cup anemometer. Set the wind and the three cups spin up to it with real inertia and coast down when it drops; Gust sends one through that dies away in three seconds. Speed, turns a minute and the Beaufort force by name.", "风杯式风速计。设定风速，三个风杯带着真实的惯性转起来，风小了再慢慢停；“阵风”吹来一阵，三秒内减弱。显示风速、每分钟转数和蒲福风级名称。", ['ui', 'slider', 'button', 'svg', 'field-kit', '18.6'],
    '<mo-anemometer value="6"></mo-anemometer>', undefined, x()),
  C("usa-sundial", "ui", "Sundial", "日晷", "A garden sundial worked out for its latitude: the shadow falls on the true hour lines, long in the morning and short at noon. Drag its tip or use the arrow keys to read any time from 6:00 to 18:00; with now it follows the clock.", "按纬度算好的花园日晷：影子落在真实的时刻线上，早晚长、正午短。拖动影子尖端或用方向键，读出 6:00 到 18:00 之间的任意时刻；加 now 跟着时钟走。", ['ui', 'slider', 'svg', 'time', 'field-kit', '18.6'],
    '<mo-sundial value="870" lat="52"></mo-sundial>', undefined, x()),
  C("usa-campfire", "ui", "Campfire", "篝火", "A campfire to keep going: light it and add logs, each about a third of a full fire; left alone it burns down and goes out by itself. Put it out and the embers glow on and cool over a minute. The flames grow and shrink, never wander.", "一堆要照看的篝火：点着后添柴，每根大约是满火的三分之一；不管它就会慢慢烧完自己熄灭。扑灭后余烬还会亮一会儿，一分钟内冷却。火苗只会胀缩，不会乱跑。", ['ui', 'toggle', 'button', 'ambient', 'field-kit', '18.6'],
    '<mo-campfire lit heat="0.6" burn="5"></mo-campfire>', undefined, x()),
  C("usa-star-finder", "ui", "Star finder", "星图盘", "A planisphere: turn the star wheel to the hour and pick the month, and the bright constellations that are up for that night and latitude light up and are named, highest first, worked out from local sidereal time.", "旋转星图盘：把星盘转到几点、选好月份，当晚在你的纬度能看到的亮星座会亮起并按高度列出名字，按地方恒星时计算。", ['ui', 'slider', 'svg', 'date', 'field-kit', '18.6'],
    '<mo-star-finder value="1320" month="1" lat="50"></mo-star-finder>', undefined, x()),
  C("usa-trail-map", "ui", "Trail map", "步道地图", "A trail map that works as a stepper: a walker moves from stop to stop along the path itself, not in a straight line, then stands still; the walked part is drawn solid. Next, Back, any stop directly, or the arrow keys.", "当步骤条用的步道地图：小人沿着小路本身（不是直线）从一站走到下一站，然后停下；走过的路段画成实线。可以按下一站、上一站、直接点某一站，或者用方向键。", ['ui', 'stepper', 'svg', 'navigation', 'field-kit', '18.6'],
    '<mo-trail-map stops="停车场, 小桥, 湖边, 山顶"></mo-trail-map>', undefined, x()),
  C("usa-lantern", "ui", "Lantern", "马灯", "A hurricane lantern used as a dimmer: drag it up and down or use the arrow keys to turn the wick, Enter turns it off and back on to where it was. The pool of light widens with the square root of the level. The lit flame breathes in light.", "当调光器用的马灯：上下拖动或用方向键调灯芯，回车关掉、再按回到原来的亮度。光圈按亮度的平方根变大。点亮的火苗随页面呼吸明暗。", ['ui', 'slider', 'toggle', 'ambient', 'field-kit', '18.6'],
    '<mo-lantern value="60"></mo-lantern>', undefined, x()),
  C("usa-kite", "ui", "Kite", "风筝", "A kite on a reel: hold Let out or Reel in and the line pays out faster the longer you hold. Its height comes from the line and the wind, no lift below 2 m/s, and it climbs or sinks to it on a spring, then hangs still.", "绕线轮上的风筝：按住“放线”或“收线”，按得越久线走得越快。高度由线长和风速决定，风速低于 2 m/s 飞不起来；风筝按弹簧升降到位后静止。", ['ui', 'spinbutton', 'button', 'svg', 'field-kit', '18.6'],
    '<mo-kite value="40" wind="7"></mo-kite>', undefined, x()),
  C("usa-binoculars", "ui", "Binoculars", "望远镜", "Binoculars with a focus ring: drag the ring or use the arrow keys from 2 m to infinity. The view is out of focus by dioptres, as a lens is, so the last metres matter most; when the bird comes sharp it ticks once and says so.", "带调焦环的望远镜：拖动调焦环或用方向键，从 2 米调到无穷远。画面按屈光度虚化，和真镜头一样越近越敏感；小鸟清楚的那一刻会轻轻一震并读出来。", ['ui', 'slider', 'svg', 'a11y', 'field-kit', '18.6'],
    '<mo-binoculars value="8" target="40"></mo-binoculars>', undefined, x()),
  C("usa-firefly-jar", "ui", "Firefly jar", "萤火虫瓶", "A jar of fireflies used as a counter: press the jar to catch one more, Let them go opens the lid and they fly off. Each firefly keeps its place and only glows, at its own point of the page breath, so the jar never flashes all at once.", "当计数器用的萤火虫瓶：按瓶子再抓一只，“放走”打开盖子让它们飞走。每只萤火虫待在自己的位置不乱爬，只按页面呼吸里各自的时刻发光，所以整瓶不会同时闪。", ['ui', 'button', 'counter', 'ambient', 'field-kit', '18.6'],
    '<mo-firefly-jar value="5" max="12"></mo-firefly-jar>', undefined, x()),
];
