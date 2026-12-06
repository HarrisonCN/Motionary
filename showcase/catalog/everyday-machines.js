import { C } from './make.js';

/**
 * 17.32: everyday machines. Twelve machines met every day, each one a real control: a pocket calculator, a
 * take-a-number dispenser, a scoreboard, a stopwatch, an elevator panel, a vending machine, a crossing light, a
 * thermostat, noughts and crosses, a peg board, a drum pad and a music box. Original work with no outside source, so no
 * `inspiration` credit.
 */
const x = () => ({ entry: 'widgets', since: '17.32' });

export const components = [
  C("usa-calculator", "ui", "Calculator", "计算器", "A pocket calculator that works like the one in a drawer: operations run left to right, = again repeats the last step, ÷ 0 shows Error, and % and ± do what they say. Keys work by press, touch and the computer keyboard; the display is read out.", "一台口袋计算器，用起来和抽屉里那台一样：按顺序算，连按 = 会重复上一步，除以 0 显示 Error，% 和 ± 照常用。点、触摸、电脑键盘都能按，显示屏的结果会读出来。", ['ui', 'button', 'keyboard', 'input', 'everyday-machines', '17.32'],
    '<mo-calculator label="计算器"></mo-calculator>', undefined, x()),
  C("usa-ticket-dispenser", "ui", "Ticket dispenser", "取号机", "A take-a-number machine with its now-serving sign. Take a number and a paper ticket slides out of the slot, telling you how many are ahead; Call next moves the sign on with a chime. Numbers pad and wrap like a real roll.", "带“正在叫号”牌的取号机：按“取号”，一张纸票从出票口滑出来，告诉你前面还有几个人；按“叫下一位”，号码牌往前走一位并响一声。号码补零、到头回 1，和真的纸卷一样。", ['ui', 'button', 'counter', 'everyday-machines', '17.32'],
    '<mo-ticket-dispenser prefix="A" next="24" serving="20"></mo-ticket-dispenser>', undefined, x()),
  C("usa-scoreboard", "ui", "Scoreboard", "记分牌", "A two-team scoreboard with flip-card digits: a button for each point value (+1 +2 +3 for basketball) and a minus to take one back, a period counter, and the leading side marked. Each score is read out when it changes.", "两队记分牌，数字是翻页卡：每种得分一个按钮（篮球是 +1 +2 +3），还有一个减分键，带节数计数，领先的一方会标出来。比分变了会读出来。", ['ui', 'counter', 'button', 'data', 'everyday-machines', '17.32'],
    '<mo-scoreboard home-label="主队" away-label="客队" points="1 2 3"></mo-scoreboard>', undefined, x()),
  C("usa-stopwatch", "ui", "Stopwatch", "秒表", "A stopwatch with laps: Start and Stop, Lap while running and Reset while stopped, a sweep hand that goes round once a minute, and a lap list with the fastest and slowest marked. It keeps time on the clock, so it stays right off screen.", "带分圈的秒表：开始和停止，计时中按“分圈”、停下后按“复位”，秒针一分钟走一圈，分圈列表标出最快和最慢的一圈。时间按真实时钟算，切到别的页面也不会走慢。", ['ui', 'timer', 'button', 'everyday-machines', '17.32'],
    '<mo-stopwatch label="秒表"></mo-stopwatch>', undefined, x()),
  C("usa-elevator-panel", "ui", "Elevator panel", "电梯按钮面板", "An elevator: the button panel beside a shaft that shows the car. Press floors in any order and each lights until the car stops there; the car keeps its direction while there are calls ahead, then turns round, and opens its doors at every stop.", "一部电梯：按钮面板旁边是能看到轿厢的电梯井。楼层可以随便按，按过的会一直亮着，直到电梯停在那层；电梯先把同方向的楼层送完再掉头，每到一层都会开门。", ['ui', 'button', 'navigation', 'everyday-machines', '17.32'],
    '<mo-elevator-panel floors="B1 1 2 3 4 5" floor="1"></mo-elevator-panel>', undefined, x()),
  C("usa-vending-machine", "ui", "Vending machine", "自动售货机", "A vending machine: put coins in, then press a slot or type its code on the keypad. With enough money the item drops into the tray and the change falls into the cup; too little and the display says how much more; empty slots say Sold out.", "一台自动售货机：先投币，再按货道或在小键盘上输编号。钱够就掉货、找零落进零钱槽；钱不够显示屏会告诉你还差多少；卖空的货道显示售罄。", ['ui', 'button', 'commerce', 'everyday-machines', '17.32'],
    '<mo-vending-machine items="水:1.5|可乐:2|果汁:2.5" currency="¥"></mo-vending-machine>', undefined, x()),
  C("usa-traffic-light", "ui", "Traffic light", "红绿灯", "A crossing: the cars' light beside a walk signal and its push button. Push to cross lights Wait; the light goes yellow, then red, and the walking figure shows with a countdown. With `auto` it keeps cycling and a push only cuts the green short.", "一个人行横道：机动车信号灯旁边是行人灯和过街按钮。按下按钮，“等待”灯亮，信号灯变黄再变红，行人灯亮出小绿人并倒数。加上 `auto` 会一直循环，按钮只会让绿灯提前结束。", ['ui', 'button', 'timer', 'status', 'everyday-machines', '17.32'],
    '<mo-traffic-light times="8 2 6"></mo-traffic-light>', undefined, x()),
  C("usa-thermostat", "ui", "Thermostat", "温控器", "A round wall thermostat. Turn the ring to set the target (drag round it or use the arrow keys); the room drifts toward it, and the ring glows warm while heating and cool while cooling. A button switches °C and °F.", "一个圆形壁挂温控器：转动外圈设定温度（拖着绕圈，或者用方向键）；室温会慢慢靠近设定值，制热时外圈发暖光，制冷时发冷光。一个按钮切换摄氏和华氏。", ['ui', 'slider', 'input', 'everyday-machines', '17.32'],
    '<mo-thermostat value="21" room="18"></mo-thermostat>', undefined, x()),
  C("usa-tic-tac-toe", "ui", "Tic-tac-toe", "井字棋", "Noughts and crosses on a chalk grid, for two people or against the computer, which plays perfectly (the best you can do is draw). Tap a square or move with the arrow keys; three in a row light up and a tally keeps score.", "黑板上的井字棋，可以两个人下，也可以和电脑下；电脑下得完美，最好的结果是平局。点格子或用方向键选；连成一线会亮起来，旁边记着胜负。", ['ui', 'game', 'button', 'keyboard', 'everyday-machines', '17.32'],
    '<mo-tic-tac-toe computer="o"></mo-tic-tac-toe>', undefined, x()),
  C("usa-peg-board", "ui", "Peg board", "钉板画", "A peg board for little pictures: pick a colour, then tap holes or draw across them (a quick stroke still fills every hole it crosses); starting on a peg of the same colour pulls pegs out. Works from the keyboard too, and the picture is plain text.", "用彩色小钉拼画：先选颜色，再点孔或者一笔划过去（划得再快也不会漏孔）；从同色的钉子上开始划，就是把钉子拔掉。键盘也能画，整幅画就是一段文字。", ['ui', 'input', 'canvas', 'game', 'everyday-machines', '17.32'],
    '<mo-peg-board cols="12" rows="8"></mo-peg-board>', undefined, x()),
  C("usa-drum-pad", "ui", "Drum pad", "打击垫", "A grid of rubber drum pads that sound on the press, so they keep time. Play by finger, mouse or the computer keyboard (1 2 3 4 / Q W E R / A S D F / Z X C V); with `sound` each pad plays a drum synthesized on the spot.", "一排排橡胶打击垫，按下的瞬间就出声，节奏不会拖。手指、鼠标、电脑键盘都能打（1 2 3 4 / Q W E R / A S D F / Z X C V）；加 `sound` 每个垫子都会现场合成鼓声。", ['ui', 'audio', 'button', 'keyboard', 'everyday-machines', '17.32'],
    '<mo-drum-pad sound></mo-drum-pad>', undefined, x()),
  C("usa-music-box", "ui", "Music box", "八音盒", "A hand-cranked music box you can write tunes for: set pins on the drum, then turn the crank (drag it round or use the arrow keys) and every pin under the comb rings; Play turns it for you and loops. The tune is plain text.", "可以自己编曲的手摇八音盒：在滚筒上插钉，转动摇柄（拖着转或者用方向键），梳齿下的钉子就会响；按播放会自动转并循环。整首曲子就是一段文字。", ['ui', 'audio', 'slider', 'everyday-machines', '17.32'],
    '<mo-music-box sound tempo="100"></mo-music-box>', undefined, x()),
];
