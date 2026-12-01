import { C } from './make.js';

/**
 * 17.26: retro gadgets. Eight old household gadgets you can still play with: a rotary phone dial, a cassette, an instant
 * camera, a radio tuning dial, nixie tubes, a metronome, an embossing label maker and a tape measure. Original work with no
 * outside source, so no `inspiration` credit.
 */
const x = () => ({ entry: 'widgets', since: '17.26' });

export const components = [
  C("usa-rotary-dial", "ui", "Rotary dial", "转盘拨号", "A rotary telephone dial. Put a finger in a hole and wind the wheel to the finger stop; let go and it runs back at its own pace, a lamp blinking once per pulse, and the digit joins the number. Tap a hole to dial it, or type digits.", "老式电话的转盘：手指勾住一个孔转到指挡，松手后转盘按自己的节奏转回去，每发一个脉冲小灯闪一下，数字加进号码里；点一下孔或直接按数字键也能拨。", ['ui', 'input', 'drag', 'playful', 'retro', '17.26'],
    '<mo-rotary-dial max="11" label="拨号" clear-label="清除"></mo-rotary-dial>', undefined, x()),
  C("usa-cassette-tape", "ui", "Cassette tape", "磁带", "A cassette whose reels trade tape as it plays: the full reel turns slowly, the bare one fast, and they swap sizes over the run. Play, pause and rewind; with `for` it drives an audio element and follows its time.", "一盒磁带：播放时两个卷盘互相倒带，满的转得慢、空的转得快，大小随进度慢慢交换；能播放、暂停、倒带，设了 `for` 还能直接控制页面里的音频。", ['ui', 'media', 'audio', 'playful', 'retro', '17.26'],
    '<mo-cassette-tape duration="90" text="周末混音" play-label="播放" rewind-label="倒带"></mo-cassette-tape>', undefined, x()),
  C("usa-polaroid-print", "ui", "Instant camera", "拍立得", "Press the camera: it flashes and pushes a print out in small motor steps, and the picture slowly comes up through a grey-green fog, colour last. Wave the print to hurry it. Children are the picture; `caption` is written on the margin.", "按一下相机：闪光，相纸一顿一顿地被推出来，画面从灰绿色的雾里慢慢显影，颜色最后才出来；甩一甩相纸会显影快一点。子元素就是照片内容，`caption` 写在相纸下边。", ['ui', 'button', 'image', 'playful', 'retro', '17.26'],
    '<mo-polaroid-print caption="海边，傍晚" develop="5" label="拍一张"></mo-polaroid-print>', undefined, x()),
  C("usa-radio-tuner", "ui", "Radio tuner", "收音机调台", "An old radio's tuning dial: drag the needle along the glass and the hiss thins out near a station, the signal bars fill and its name lights up; let go close by and it eases onto it. A slider: arrows tune, Page Up / Down seek.", "老收音机的调台刻度：沿着刻度拖动指针，靠近电台时沙沙声变小、信号格变满、台名亮起；在附近松手会自动对准。它是一个滑块：方向键微调，Page Up / Down 跳到上一个或下一个台。", ['ui', 'slider', 'input', 'audio', 'retro', '17.26'],
    '<mo-radio-tuner stations="88.1 爵士|93.6 新闻|97.4 古典|101.7 流行|105.2 交通" value="93.6" label="调台"></mo-radio-tuner>', undefined, x()),
  C("usa-nixie-tube", "ui", "Nixie tubes", "辉光管数字", "A row of nixie tubes, every digit stacked behind the others in the glass and one lit in warm neon. When the number changes, each tube that changes flicks through the digits in between before it settles. `clock` shows the time.", "一排辉光管：每根管子里十个数字前后叠着，亮着的那个泛着暖橙色的光；数字变化时，会先飞快地闪过中间的数字再停下。设 `clock` 就是一个时钟。", ['ui', 'text', 'number', 'clock', 'retro', '17.26'],
    '<mo-nixie-tube clock label="现在时间"></mo-nixie-tube>', undefined, x()),
  C("usa-metronome", "ui", "Metronome", "节拍器", "A wind-up metronome: the pendulum swings to an end on every beat, a row of lights counts the bar with the first beat accented, and with `sound` it clicks. Slide the weight up the rod to slow it down; the tempo and its Italian name are shown.", "上发条的节拍器：摆杆每一拍摆到一端，一排小灯数着小节，第一拍是重拍；加 `sound` 会发出咔哒声。把摆锤往上推就变慢、往下就变快，下面显示速度和意大利语速度术语。", ['ui', 'button', 'slider', 'audio', 'timer', 'retro', '17.26'],
    '<mo-metronome bpm="96" beats="4" sound start-label="开始" stop-label="停止" label="速度"></mo-metronome>', undefined, x()),
  C("usa-label-maker", "ui", "Label maker", "压印标签机", "An embossing label maker: type a word and press Print, and the plastic strip feeds out a letter at a time, each squeezed up in raised white with a little chunk; then it is snipped and drops away with a slight curl.", "压印标签机：输入文字点“打印”，塑料条一个字母一个字母地压出凸起的白字，每压一下“咔”一声，打完后剪断，标签带着一点卷曲掉下来。", ['ui', 'input', 'text', 'playful', 'retro', '17.26'],
    '<mo-label-maker text="CLAUDE" print-label="打印" label="标签文字"></mo-label-maker>', undefined, x()),
  C("usa-tape-measure", "ui", "Tape measure", "卷尺", "A pocket tape measure: pull the hook and the blade slides out, the reading in the case following it; let go and it winds back in and the case jolts as the hook hits it, unless you put the lock on. The hook is a slider.", "一个小卷尺：拉住尺头，钢尺从盒子里滑出来，盒子上的读数跟着变；松手它就“唰”地收回去，尺头撞到盒子时整个盒子一抖，除非先按下锁扣。尺头是一个滑块。", ['ui', 'slider', 'drag', 'physics', 'retro', '17.26'],
    '<mo-tape-measure max="40" unit="cm" lock-label="锁" label="卷尺长度"></mo-tape-measure>', undefined, x()),
];
