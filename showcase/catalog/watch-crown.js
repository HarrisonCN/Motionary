import { C } from './make.js';

/**
 * 18.11: the first piece made to the standing quality bar in docs/design-spec.md ("The bar"). A time picker set the way you
 * set a mechanical watch: pull the crown, roll it, push it home. Original work with no outside source, so no
 * `inspiration` credit.
 */
const x = () => ({ entry: 'widgets', since: '18.11' });

export const components = [
  C("usa-watch-crown", "ui", "Watch crown", "表冠调时", "A time picker you set like a mechanical watch. Take hold of the crown and it gives a little, then springs out; roll it up or down and the minute hand sweeps the dial while the hour hand follows at a twelfth of its speed and the day-and-night disc at 6 o'clock turns once a day, so AM and PM read off the dial. You can also turn the hands with a finger, use the wheel or the arrow keys. Let go and the time runs on a little with the flick, settles on the minute, and the crown seats with a click and a glint across the crystal. Each hand has two facets lit from the top left; the light moves between them as the hand turns.", "像调机械表一样设时间。按住表冠，它先往里让一下再弹出来；上下拨动，分针扫过表盘，时针按 12 比 1 跟着走，6 点位的昼夜盘一天转一圈，看得出上午还是下午。也可以用手指直接转指针、用滚轮或方向键。松手后时间顺着惯性再走一点，停在整分上，表冠“咔”地落座，表镜上闪过一道光。每根指针有两个棱面，光从左上来，指针转动时亮面和暗面会换边。", ['ui', 'time', 'picker', 'slider', 'watch', 'skeuomorphic', 'spring', '18.11'],
    '<mo-watch-crown value="10:10" label="Alarm"></mo-watch-crown>', undefined, x()),
];
