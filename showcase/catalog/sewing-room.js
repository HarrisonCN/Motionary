import { C } from './make.js';

/**
 * 18.10: a sewing room. Twelve pieces from a sewing room, each a real control with its own arithmetic, built on the 18
 * feel: pressable parts sink and land on spring.alive (18.1), pointers, knots, bobbins, markers, rolls and pattern
 * pieces follow their value on the same spring and then stand still, and what gives off light (the sewing machine's
 * lamp, the iron's soleplate while it is hot) breathes in light on the page breath (18.3, family `glow`). Original work
 * with no outside source, so no `inspiration` credit.
 */
const x = () => ({ entry: 'widgets', since: '18.10' });

export const components = [
  C("usa-sewing-machine", "ui", "Sewing machine", "缝纫机", "A sewing machine: two dials set the stitch length and the zigzag width, and holding Sew sews a stitch every tenth of a second; it adds up the seam, gives the stitches per inch and shows the last stitches on the cloth. Its lamp breathes in light with the page.", "缝纫机：两个旋钮设定针距和之字宽度，按住“缝”每十分之一秒走一针；它累计缝了多长、给出每英寸针数，布上显示最近几针。机头的灯随页面呼吸明暗。", ['ui', 'spinbutton', 'hold', 'sewing', '18.10'],
    '<mo-sewing-machine length="2.5"></mo-sewing-machine>', undefined, x()),
  C("usa-thread-tension", "ui", "Thread tension", "面线张力", "The upper-thread tension dial with a cut through the seam: turn it and the place where the two threads lock moves on a spring, in the middle of the cloth when it suits the fabric, pulled up when too tight, hanging below when too loose.", "面线张力旋钮，下面是线迹的剖面：转动旋钮，上下线锁结的位置按弹簧移动；张力合适时锁在布中间，太紧被拉到上面，太松垂在下面。", ['ui', 'slider', 'dial', 'sewing', '18.10'],
    '<mo-thread-tension value="4.5" fabric="medium"></mo-thread-tension>', undefined, x()),
  C("usa-steam-iron", "ui", "Steam iron", "蒸汽熨斗", "A steam iron: set the temperature and it gives the care-label dots it matches; steam only works from two dots up, and it says when the setting is too hot for the fabric. The soleplate warms on a spring and breathes in light while it is hot.", "蒸汽熨斗：设定温度，它给出对应的洗标圆点数；两个点以上才能开蒸汽，温度超过面料能承受的会提醒。底板按弹簧升温，热着时随页面呼吸明暗。", ['ui', 'slider', 'switch', 'sewing', '18.10'],
    '<mo-steam-iron value="150" fabric="wool"></mo-steam-iron>', undefined, x()),
  C("usa-bobbin-winder", "ui", "Bobbin winder", "绕线器", "A bobbin winder: hold Wind and thread winds on at a set rate until the bobbin is full, when it stops by itself; how much fits depends on the thread weight. A meter in metres.", "绕梭芯器：按住“绕线”，线按设定速度绕上梭芯，绕满会自己停；能绕多少取决于线的粗细。是一个以米为单位的计量条。", ['ui', 'meter', 'hold', 'sewing', '18.10'],
    '<mo-bobbin-winder weight="50"></mo-bobbin-winder>', undefined, x()),
  C("usa-seam-gauge", "ui", "Seam gauge", "缝份尺", "A seam gauge with a sliding marker: slide it to the seam allowance you want and it snaps to the usual ones (6, 10, 15, 25 mm), says what each is for and gives the size in inches to the nearest eighth.", "带滑块的缝份尺：把滑块拨到想要的缝份，会吸附到常用的几档（6、10、15、25 毫米），说明用途，并换算成精确到 1/8 的英寸。", ['ui', 'slider', 'sewing', '18.10'],
    '<mo-seam-gauge value="15"></mo-seam-gauge>', undefined, x()),
  C("usa-size-chart", "ui", "Size chart", "纸样尺码表", "A pattern size chart: enter bust, waist and hip and it picks the size to cut, the largest any measurement needs, and says which one decided it. Bring your own chart.", "纸样尺码表：输入胸围、腰围、臀围，它选出要裁的尺码（三者中需要最大的那个），并说明是哪一项决定的。可以换成自己的尺码表。", ['ui', 'spinbutton', 'sewing', '18.10'],
    '<mo-size-chart bust="90" waist="72" hip="99"></mo-size-chart>', undefined, x()),
  C("usa-fabric-bolt", "ui", "Fabric bolt", "布匹", "A bolt of fabric on the cutting table: unroll what you need and the roll thins as the cloth runs out on a spring; it quotes the way a shop does, rounding up to the next 10 cm, with the price and the area.", "放在裁布台上的一匹布：拉出要用的长度，布卷按弹簧变细；按布店的规矩报价，向上取整到 10 厘米，并给出价钱和面积。", ['ui', 'slider', 'money', 'sewing', '18.10'],
    '<mo-fabric-bolt value="1.5" width="140" price="12"></mo-fabric-bolt>', undefined, x()),
  C("usa-embroidery-hoop", "ui", "Embroidery hoop", "十字绣绷", "Cross-stitch in an embroidery hoop: an 8 × 8 grid with the pattern marked faintly; stitch a cross on a square by click or keyboard (one tab stop). It counts the pattern done and the stitches off it, and says when the piece is finished.", "绣绷里的十字绣：8 × 8 的格子，图案用淡点标出；点击或用键盘（只占一个 Tab 位）在格子上绣一个叉。它统计绣完了多少、有几针绣错了地方，绣完会告诉你。", ['ui', 'grid', 'toggle', 'sewing', '18.10'],
    '<mo-embroidery-hoop></mo-embroidery-hoop>', undefined, x()),
  C("usa-knitting-counter", "ui", "Row counter", "织毛衣计行器", "A knitting row counter that knows the pattern repeat: press Row at the end of each row and it counts the rows, the row within the repeat and the repeats done. Undo takes one back.", "知道花样循环的织毛衣计行器：每织完一行按一下“行”，它记下总行数、当前是循环里的第几行、完成了几个循环。“撤销”退回一行。", ['ui', 'counter', 'button', 'sewing', '18.10'],
    '<mo-knitting-counter repeat="8" value="5"></mo-knitting-counter>', undefined, x()),
  C("usa-button-gauge", "ui", "Button gauge", "纽扣尺寸卡", "A button gauge card: holes for the usual sizes in lignes, drawn true to size. Pick the one your button fits (a radio group) and it gives the diameter in millimetres and the buttonhole to sew.", "纽扣尺寸卡：常用尺寸（以莱尼计）的圆孔，按真实比例画出。选出纽扣对得上的那个孔（一组单选），它给出直径毫米数和要缝的扣眼长度。", ['ui', 'radio', 'sewing', '18.10'],
    '<mo-button-gauge value="24"></mo-button-gauge>', undefined, x()),
  C("usa-grainline", "ui", "Grainline", "布纹方向", "Laying a pattern piece on the grain: turn it on the cloth from 0° to 90°; it snaps to the straight grain, the true bias and the cross grain, and gives about how much a woven cloth stretches cut that way.", "在布纹上摆纸样：把纸样在布上从 0° 转到 90°，会吸附到直纱、正斜纱和横纱，并给出这样裁梭织布大约能拉伸多少。", ['ui', 'slider', 'rotate', 'sewing', '18.10'],
    '<mo-grainline value="45"></mo-grainline>', undefined, x()),
  C("usa-button-sewing", "ui", "Sewing on a button", "钉纽扣", "Sewing on a four-hole button: pick two holes for each pass; two different pairs make a cross or two parallel bars, and once each pair has its passes the button is on. A pair that would leave a hole unused is refused.", "钉一颗四孔纽扣：每一针选两个孔；两组不同的孔对缝成交叉或两道平行线，每组都缝够次数纽扣就钉好了。会让某个孔没有线的组合会被拒绝。", ['ui', 'button', 'game', 'sewing', '18.10'],
    '<mo-button-sewing passes="3"></mo-button-sewing>', undefined, x()),
];
