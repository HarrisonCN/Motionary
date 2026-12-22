import { C } from './make.js';

/**
 * 18.8: a post office. Twelve counter pieces, each a real control with its own arithmetic, built on the 18 feel:
 * pressable parts sink and land on spring.alive (18.1), needles, flaps, capsules and blades follow their value on the
 * same spring and then stand still, and what gives off light (the candle under the wax, the meter's display, the tube's
 * lamp) breathes in light on the page breath (18.3, family `glow`). Original work with no outside source, so no
 * `inspiration` credit.
 */
const x = () => ({ entry: 'widgets', since: '18.8' });

export const components = [
  C("usa-postage-scale", "ui", "Postage scale", "邮秤", "A letter scale with a postage table: put weight on the pan with the arrow keys and the needle swings over on a spring and settles; the read out gives the band and the price, and turns red past the last band. Bring your own rates.", "带邮资表的信件秤：用方向键往秤盘上加重量，指针按弹簧甩过去再停稳；读数给出档位和邮资，超过最后一档会变红。可以填自己的资费表。", ['ui', 'slider', 'svg', 'money', 'post-office', '18.8'],
    '<mo-postage-scale value="85" currency="¥"></mo-postage-scale>', undefined, x()),
  C("usa-wax-seal", "ui", "Wax seal", "火漆印", "Sealing an envelope with wax: hold Press seal and the wax spreads under it until it sets and the mark shows; let go early and it waits. Break seal cracks it. The candle flame breathes in light with the page.", "用火漆封信：按住“盖印”，火漆在印章下慢慢摊开，凝固后显出印记；中途松手会停在那里。“拆封”把它掰开。蜡烛火苗随页面呼吸明暗。", ['ui', 'button', 'hold', 'post-office', '18.8'],
    '<mo-wax-seal></mo-wax-seal>', undefined, x()),
  C("usa-postmark", "ui", "Postmark", "邮戳", "A postmark canceller: set the date on the daily wheel with the arrow keys (a day, or a week with Page Up and Down), press Cancel and the ring with the town and the date inks onto the stamp. It counts what it has cancelled.", "邮戳机：用方向键拨日期（一天，Page Up/Down 一周），按“盖戳”，带地名和日期的圆戳印到邮票上，并记下盖了几次。", ['ui', 'spinbutton', 'date', 'post-office', '18.8'],
    '<mo-postmark value="2026-12-24" town="上海"></mo-postmark>', undefined, x()),
  C("usa-pigeonholes", "ui", "Pigeonholes", "分拣格", "A sorting frame of nine pigeonholes, A to J: the next letter waits in the tray; drop it in the hole its code starts with (arrow keys and Enter, or click). The right hole takes it and its stack grows; the wrong one hands it back.", "九个信格（A 到 J）的分拣架：下一封信在托盘里等着，把它投进编码开头那一格（方向键加回车，或直接点）。投对了那一格的信摞会长高，投错会退回来。", ['ui', 'grid', 'game', 'post-office', '18.8'],
    '<mo-pigeonholes letters="A12, F3, C7, J1, B4"></mo-pigeonholes>', undefined, x()),
  C("usa-po-box", "ui", "PO box", "信箱密码锁", "A post office box door with a 40-number combination dial: turn the dial with the arrow keys or by dragging, press Set for each number; three right numbers open the box, a wrong one starts again.", "带 40 格密码转盘的邮政信箱门：用方向键或拖动转盘，每个数字按一次“确认”；三个数字都对就打开，错一个要重来。", ['ui', 'slider', 'lock', 'svg', 'post-office', '18.8'],
    '<mo-po-box code="12-30-7"></mo-po-box>', undefined, x()),
  C("usa-stamp-sheet", "ui", "Stamp sheet", "邮票整版", "A sheet of stamps on perforated paper used as a counter: Tear one off takes them from the bottom right corner, the way a sheet is used, with the next one outlined; New sheet puts them all back.", "当计数器用的整版邮票：“撕一张”从右下角开始撕，和真用整版邮票时一样，下一张会描边提示；“换一版”全部补回来。", ['ui', 'button', 'counter', 'post-office', '18.8'],
    '<mo-stamp-sheet rows="3" cols="4" face="1.20"></mo-stamp-sheet>', undefined, x()),
  C("usa-franking-meter", "ui", "Franking meter", "邮资机", "A franking meter: four number wheels set the postage (up and down turn a wheel, left and right move between them), Print runs a strip with the amount out of the slot. Its display breathes in light with the page.", "邮资机：四个数字轮设定邮资（上下键拨轮子，左右键换轮子），“打印”从出口送出一条印着金额的邮资条。显示屏随页面呼吸明暗。", ['ui', 'spinbutton', 'button', 'money', 'post-office', '18.8'],
    '<mo-franking-meter value="2.75" currency="¥"></mo-franking-meter>', undefined, x()),
  C("usa-pneumatic-tube", "ui", "Pneumatic tube", "气送管", "A pneumatic tube between counters: pick a station, press Send and the capsule runs along the tube on a spring; it arrives after a time set by the distance, the lamp there lights and breathes in light, and the capsule stands still.", "柜台之间的气动传送管：选一个站，按“发送”，胶囊沿管道按弹簧滑过去；按距离算好时间到站，那一站的灯亮起并随页面呼吸，胶囊停住不动。", ['ui', 'radio', 'button', 'post-office', '18.8'],
    '<mo-pneumatic-tube stations="柜台, 分拣, 办公室, 金库"></mo-pneumatic-tube>', undefined, x()),
  C("usa-parcel-twine", "ui", "Parcel twine", "捆包绳", "Tying up a parcel: Wrap takes the twine round the box, twice along and twice across, and once it has gone round four times Tie pulls up the knot on a spring. Untie takes it all off.", "捆包裹：“绕一圈”把绳子绕到盒子上，纵横各两圈；绕满四圈后“打结”，结按弹簧收紧。“解开”全部拆掉。", ['ui', 'button', 'stepper', 'post-office', '18.8'],
    '<mo-parcel-twine wraps="2"></mo-parcel-twine>', undefined, x()),
  C("usa-letter-opener", "ui", "Letter opener", "拆信刀", "A letter opener: run the blade along the top of the envelope by dragging or with the arrow keys. It only cuts forwards; once the slit reaches the far end the letter rises out on a spring and stands still. New letter starts over.", "拆信刀：拖动或用方向键让刀片沿信封上沿划过去，只能往前划；划到头，信纸按弹簧升出来后停住。“换一封”重新开始。", ['ui', 'slider', 'post-office', '18.8'],
    '<mo-letter-opener></mo-letter-opener>', undefined, x()),
  C("usa-mail-bag", "ui", "Mail bag", "邮袋", "A mail bag on the sorting floor used as a meter: Add letter drops one in (hold for more), the contents rise on a spring and the weight shows; at its limit it says Full and takes no more. Empty tips it out.", "当计量条用的邮袋：“放一封”往里投（按住连续投），内容按弹簧涨高并显示重量；到上限会提示“满了”不再收。“倒空”全部倒出。", ['ui', 'meter', 'button', 'post-office', '18.8'],
    '<mo-mail-bag value="20" weight="50" max="5"></mo-mail-bag>', undefined, x()),
  C("usa-mail-slot", "ui", "Letterbox", "门上信箱口", "A letterbox in a front door used as a counter: post a letter and the brass flap swings in on a spring, overshoots a little and falls back shut, and the count behind the door goes up. Under reduced motion the flap stays put.", "当计数器用的门上信箱口：投一封信，铜色挡板按弹簧往里一甩、略过头再落回关上，门后的数字加一。减少动态效果时挡板不动。", ['ui', 'button', 'counter', 'post-office', '18.8'],
    '<mo-mail-slot value="3"></mo-mail-slot>', undefined, x()),
];
