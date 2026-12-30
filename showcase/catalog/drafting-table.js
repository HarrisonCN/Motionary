import { C } from './make.js';

/**
 * 18.11 drafting table: three instruments made to the standing quality bar in docs/design-spec.md ("The bar"), after the
 * watch crown. Each is the real tool and its one move: a vernier caliper for a length, a drafting compass for a radius,
 * a slide rule for a product. Original work with no outside source, so no `inspiration` credit.
 */
const x = () => ({ entry: 'widgets', since: '18.11' });

export const components = [
  C("usa-vernier-caliper", "ui", "Vernier caliper", "游标卡尺", "A length you measure with a vernier caliper. Slide the jaw open and it stays under your finger, runs on a little with a push and closes onto the fixed jaw with a small knock; roll the thumbwheel for 0.05 mm at a time. The millimetres read off the beam, the hundredths off the vernier: the one vernier line that stands on a beam line is lit in the accent colour, and as the jaw moves the light runs along the vernier from line to line. The lock screw holds the jaw. Steel, engraving and knurls are lit from the top left; the slider lifts a hair when held.", "用游标卡尺量长度。拖动活动量爪，它始终跟着手指，推一下会顺势再滑一点，合拢时和固定量爪“嗒”地碰上；滚动拇指轮每格 0.05 毫米。整毫米看主尺，零点几看游标：游标上和主尺对齐的那一根刻线亮起强调色，量爪移动时这点光会沿着游标一格一格跑过去。锁紧螺丝能把量爪锁住。钢件、刻线和滚花都按左上方的灯打光，按住滑块时它会微微抬起。", ['ui', 'slider', 'measure', 'length', 'caliper', 'skeuomorphic', 'spring', '18.11'],
    '<mo-vernier-caliper value="23.45" label="Width"></mo-vernier-caliper>', undefined, x()),
  C("usa-drafting-compass", "ui", "Drafting compass", "圆规", "A radius you set with a drafting compass, seen from above on drafting paper with a 5 mm grid. Pull the lead outwards or inwards and the legs open or close by the same millimetres; swing it round and the graphite circle is drawn under it, and once it closes the radius is set. The hinge stands higher the closer the legs are, so its shadow falls further; each leg's two facets are lit from the top left as the compass turns. The last circle stays as a faint construction line. The keys open the legs and swing the circle for you.", "用圆规设半径，从上往下看，纸上有 5 毫米的网格。把铅芯往外拉或往里推，两腿就按同样的毫米数张开或合拢；绕一圈，铅笔在纸上画出圆，圆一合上半径就定了。两腿越合拢，铰链立得越高，影子就落得越远；圆规转动时，每条腿的两个棱面按左上方的灯换亮暗。上一个圆会留成一条淡淡的辅助线。用键盘也能张开两腿，圆规会自己画一圈。", ['ui', 'slider', 'radius', 'size', 'compass', 'drafting', 'skeuomorphic', 'spring', '18.11'],
    '<mo-drafting-compass value="24" label="Radius"></mo-drafting-compass>', undefined, x()),
  C("usa-slide-rule", "ui", "Slide rule", "计算尺", "Multiplication on a slide rule, by adding lengths. Slide the C scale so its index stands over the first number on D, move the cursor's hairline to the second number on C, and read the product on D under the hairline; when the answer would run off the end the slide is set with its right index, as a slide rule is used. The slide and the cursor each settle on the nearest mark you could read there, and both are sliders for the keys. The only accent is the hairline; at rest only the reflection on the cursor glass breathes.", "用计算尺算乘法，靠的是把两段长度加起来。把 C 尺的指标对准 D 尺上的第一个数，把游标的细线移到 C 尺上的第二个数，细线下 D 尺的读数就是积；答案会超出尺端时，就像真的计算尺那样改用右端的指标。滑尺和游标都会停在那一段能读出的最近刻度上，键盘也能分别操作。强调色只用在游标细线上；静止时只有游标玻璃上的反光随页面呼吸。", ['ui', 'slider', 'calculator', 'multiply', 'slide-rule', 'skeuomorphic', 'spring', '18.11'],
    '<mo-slide-rule a="2" b="3"></mo-slide-rule>', undefined, x()),
];
