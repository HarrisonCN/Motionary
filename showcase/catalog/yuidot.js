import { C } from './make.js';

/**
 * 17.24: toy-like parts made after the interactions on yui.'s portfolio site yuidot.net (read on 2026-12-01). `inspiration`
 * names the site; the parts are original implementations of the general ideas (a buddy you tap that talks, one that peeks
 * over a card, bubbles that pop, a corner that peels, tiles tossed into a box, a soft body that jumps, a title with an
 * outline twin, eyes that watch the pointer), with no code, characters, art or wording from the site.
 */
const SITE = [
  { author: 'yui.', handle: 'yu1dot', site: 'yuidot.net', url: 'https://yuidot.net/', date: '2026-12-01', note: { en: 'yui.\'s portfolio, full of small toy-like interactions: a character you tap that talks, figures peeking over cards, bubbles, peeling stickers and tossed icons.', zh: 'yui. 的作品集网站，处处是玩具般的小互动：点一下会说话的角色、从卡片后探头的小家伙、泡泡、翘起的贴纸和被抛进来的图标。' } },
];
const x = () => ({ entry: 'widgets', since: '17.24', inspiration: SITE });

export const components = [
  C("usa-talk-buddy", "ui", "Talk buddy", "会说话的小家伙", "A little buddy you tap: it squashes like a soft toy and wobbles back while a speech bubble pops up beside it typing out its next line. Its eyes follow the pointer and it blinks now and then.", "点一下就会说话的小家伙：像软玩具一样被压扁再晃回来，旁边弹出对话气泡，一个字一个字打出下一句话；眼睛跟着指针转，时不时眨一下眼。", ['ui', 'button', 'playful', 'character', 'yuidot', '17.24'],
    '<mo-talk-buddy greeting="你好呀" hint="点我" lines="欢迎来玩！|今天也辛苦啦。|随便看看吧。|我正准备吃点心呢。"></mo-talk-buddy>', undefined, x()),
  C("usa-peek-buddy", "ui", "Peek buddy", "探头小家伙", "A card with a little buddy hiding behind one edge: point at the card and it rises over that edge to have a look, eyes on the pointer, then ducks back down when you leave.", "卡片的一条边后面藏着个小家伙：指针移到卡片上，它就从那条边探出头来张望，眼睛跟着指针；离开时又缩回去。", ['ui', 'card', 'hover', 'playful', 'character', 'yuidot', '17.24'],
    '<mo-peek-buddy edge="top" at="0.75"><p style="margin:0;padding:18px 20px">把指针移到这张卡片上</p></mo-peek-buddy>', undefined, x()),
  C("usa-float-bubbles", "ui", "Float bubbles", "漂浮泡泡", "Soap bubbles with a little something inside each, bobbing and swaying. Tap one and it pops into a ring, what was inside drops to the floor with a bounce, and a fresh bubble forms around it.", "每个肥皂泡里都裹着一样小东西，上下浮动、左右轻摆；点一下泡泡就破成一圈，里面的东西掉到地上弹两下，过一会儿又裹进新的泡泡里。", ['ui', 'playful', 'physics', 'decoration', 'yuidot', '17.24'],
    '<mo-float-bubbles items="🍓|🧁|⭐|🎈|🍙" label="泡泡" pop-label="戳破 {item}"></mo-float-bubbles>', undefined, x()),
  C("usa-peel-card", "ui", "Peel card", "撕角卡片", "A card like a sticker whose corner lifts when you point at it: drag the corner (or press it) and it peels back along a crease, the folded flap over the face and its back showing through.", "像贴纸一样的卡片：指针靠近时一角微微翘起；拖动这个角（或者点一下）就沿折痕撕开，折过来的那片盖在正面上，空出来的地方露出卡片背面。", ['ui', 'card', 'drag', 'toggle', 'playful', 'yuidot', '17.24'],
    '<mo-peel-card label="翻开"><div style="padding:22px">正面：拖右下角</div><div style="padding:22px;display:grid;place-items:end">背面的小惊喜</div></mo-peel-card>', undefined, x()),
  C("usa-tile-toss", "ui", "Tile toss", "抛图标", "Icon tiles tossed into a box: they fall in one after another, bounce off the walls and the floor, tumble and settle in a heap. Tap a tile to flick it up; Toss again throws the set in afresh.", "把一组图标方块抛进盒子：一个接一个掉进来，撞墙、触地、翻滚，最后歪歪扭扭堆在底部；点一个方块会把它弹起来，“再抛一次”重新抛一遍。", ['ui', 'physics', 'playful', 'icons', 'yuidot', '17.24'],
    '<mo-tile-toss items="🎨|🎵|📷|✏️|🎬|💡" again-label="再抛一次"></mo-tile-toss>', undefined, x()),
  C("usa-mochi-jump", "ui", "Mochi jump", "麻薯跳跳", "A soft round mochi that jumps: press and hold and it squashes down as it charges, let go and it springs up stretched tall, then lands with a squash and a wobble. A quick tap is a small hop.", "一团软乎乎的麻薯：按住它会被压扁蓄力，松手就拉长身子弹上去，落地时再压扁、晃几下；轻点一下是小跳。", ['ui', 'button', 'physics', 'playful', 'character', 'yuidot', '17.24'],
    '<mo-mochi-jump label="跳"></mo-mochi-jump>', undefined, x()),
  C("usa-twin-title", "text", "Twin title", "双影标题", "A title with an outline twin: the letters hop up into place one by one, then the outline slides out from under them and a spaced-out caption settles in. Pointing at it pulls the twin back.", "带描边分身的标题：文字一个个跳到位，接着描边的分身从下面滑出来错开几像素，下面再浮现一行宽字距的小字；指针移上去，分身会弹回来贴近文字。", ['text', 'heading', 'reveal', 'scroll', 'yuidot', '17.24'],
    '<mo-twin-title text="WEB SITE" sub="作品" style="font:800 44px/1.1 system-ui"></mo-twin-title>', undefined, x()),
  C("usa-follow-eyes", "ui", "Follow eyes", "跟随眼睛", "Round eyes that watch the pointer wherever it goes on the page, each pupil turning on its own so they converge on things close by. They blink now and then and open wide when the pointer comes near.", "一对圆眼睛，指针在页面上走到哪儿就盯到哪儿，两只瞳孔各转各的，靠近时会对成斗鸡眼；时不时眨眼，指针凑到跟前会吓得睁大。", ['ui', 'pointer', 'playful', 'decoration', 'character', 'yuidot', '17.24'],
    '<mo-follow-eyes count="2"></mo-follow-eyes>', undefined, x()),
];
