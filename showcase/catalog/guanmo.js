import { C } from './make.js';

/**
 * 17.22: parts rebuilt from the interactions in 观默 (@guanmo_ai)'s UI Moments gallery on X. `inspiration` lists
 * the posts (read on 2026-11-30) and `gallery` names the gallery item; the parts are original implementations made
 * from the item names and categories, with no code, art or wording from the gallery.
 */
const GALLERY = 'https://guanmo-ai.github.io/ui-moments/';
const POSTS = [
  { author: '观默', handle: 'guanmo_ai', url: 'https://x.com/guanmo_ai/status/2124714808779972850', date: '2026-11-23', note: { en: 'UI Moments episode 4: a 6×6 video of 36 interactive micro-animations.', zh: 'UI Moments 第四期：6×6 共 36 个可交互微动效的合集视频。' } },
  { author: '观默', handle: 'guanmo_ai', url: 'https://x.com/guanmo_ai/status/2125078202989048229', date: '2026-11-24', note: { en: 'The UI Moments gallery of interaction studies, with its live site.', zh: 'UI Moments 交互合集，附在线可交互的作品页。' } },
];
const x = (en, zh) => ({ entry: 'widgets', since: '17.22', inspiration: POSTS, gallery: { name: { en, zh }, url: GALLERY } });

export const components = [
  C("usa-ink-switch", "ui", "Ink switch", "墨滴开关", "A switch that fills with ink: a drop lands where the thumb goes and spreads across the track, flicking droplets out behind it; turned off, the ink drains back into the thumb.", "会被墨水填满的开关：一滴墨落在滑块要去的位置并铺满轨道，身后还甩出几颗小墨点；关闭时墨水退回滑块里。", ['ui', 'switch', 'toggle', 'micro', 'guanmo', '17.22'],
    '<mo-ink-switch label="Dark ink"></mo-ink-switch>', undefined, x('Ink Switch', '墨滴开关')),
  C("usa-bloom-toggle", "ui", "Bloom toggle", "花朵开关", "A toggle shaped like a bud whose petals unfold one after another round the centre and take on their colour, then fold back into a green bud.", "花苞形状的开关：打开时花瓣一片接一片绕着中心展开并染上颜色，关闭时再收拢成绿色花苞。", ['ui', 'switch', 'toggle', 'micro', 'guanmo', '17.22'],
    '<mo-bloom-toggle label="Bloom"></mo-bloom-toggle>', undefined, x('Bloom Toggle', '花朵开关')),
  C("usa-rocker-switch", "ui", "Rocker switch", "翘板开关", "A rocker like the power switch on a power strip: the paddle tips about its middle, the pressed half sinking in, and a small light comes on.", "像插线板电源键一样的翘板开关：按板绕中线翘起，被按下的一半陷进去，旁边的小灯随之亮起。", ['ui', 'switch', 'toggle', 'physical', 'guanmo', '17.22'],
    '<mo-rocker-switch label="Power"></mo-rocker-switch>', undefined, x('Rocker Switch', '翘板开关')),
  C("usa-leaf-tabs", "ui", "Leaf tabs", "翻页标签", "Tabs whose panels turn like book pages: a later tab folds the current page away to the left before the next swings down, an earlier one turns back.", "面板像书页一样翻动的标签页：切到后面的标签，当前这页向左翻走、下一页再落下来；切回前面则反向翻回。", ['ui', 'tabs', 'navigation', '3d', 'guanmo', '17.22'],
    '<mo-leaf-tabs label="Chapters"><div data-tab="One"><p>The first page.</p></div><div data-tab="Two"><p>Turned like a leaf.</p></div><div data-tab="Three"><p>And back again.</p></div></mo-leaf-tabs>', undefined, x('Leaf Tabs', '翻页标签')),
  C("usa-tide-progress", "ui", "Tide progress", "潮汐进度", "A progress flask filled with water: the level rises on a spring, the surface rolls in two waves and a quick jump makes it slosh. A real progressbar; a bar shape too.", "装满水的进度瓶：水位沿弹簧上升，水面滚着两层波浪，跳得快时还会晃荡；是真正的 progressbar，也有长条形。", ['ui', 'progress', 'loading', 'svg', 'guanmo', '17.22'],
    '<mo-tide-progress value="62" label="Upload"></mo-tide-progress>', undefined, x('Tide Progress', '潮汐进度')),
  C("usa-pebble-rating", "ui", "Pebble rating", "石子评分", "A rating built as a cairn: the stones up to the level you pick drop onto the stack one after another and settle; a lower level lifts the top ones off. A slider.", "用石子堆成的评分：选中几级，就有几块石头一块接一块落到石堆上并稳住；选低一点，上面的石头就被拿走；是一个滑块。", ['ui', 'rating', 'form', 'physics', 'guanmo', '17.22'],
    '<mo-pebble-rating value="3" label="Calm" show-value></mo-pebble-rating>', undefined, x('Pebble Rating', '石子评分')),
  C("usa-domino-row", "ui", "Domino row", "多米诺", "A button with a row of dominoes: press it and they knock each other down along the row until the last lies flat; press again and they stand back up.", "带一排多米诺骨牌的按钮：按下后骨牌沿着一排依次推倒，直到最后一块平躺；再按一次它们会重新立起来。", ['ui', 'button', 'toggle', 'physics', 'guanmo', '17.22'],
    '<mo-domino-row label="Run" done-label="Done"></mo-domino-row>', undefined, x('Domino Row', '多米诺')),
  C("usa-flip-coin", "ui", "Flip coin", "抛硬币", "A coin you toss: it flies up spinning, comes down, squashes a little as it lands and settles on heads or tails at random; the side is announced.", "可以抛的硬币：飞起来旋转、落下时轻轻一压，随机停在正面或反面，并读出结果。", ['ui', 'button', 'random', '3d', 'guanmo', '17.22'],
    '<mo-flip-coin heads="正" tails="反" heads-label="正面" tails-label="反面" label="抛硬币"></mo-flip-coin>', undefined, x('Flip Coin', '抛硬币')),
];
