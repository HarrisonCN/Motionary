import { C } from './make.js';

const x = { entry: 'widgets', since: '17.21' };
export const components = [
  C("usa-scatter-field", "ui", "Scatter field", "斥力散开阵列", "A grid of icons that flee the pointer as it passes, like filings fleeing a magnet, and burst outward from a tap; every item springs back home with a soft overshoot. Enter or Space on the field scatters it from the centre.", "一组图标排成网格：光标经过时被推开，像被磁铁驱散的铁屑；点击时从落点向外炸散，每个图标再沿各自的弹簧轻轻回弹到原位。聚焦后按回车或空格从中心散开。", ['ui', 'icons', 'physics', 'pointer', 'force', '17.21'],
    '<mo-scatter-field columns="5" label="Apps"><span>✉️</span><span>🗺️</span><span>🎵</span><span>🖼️</span><span>📝</span><span>⏰</span><span>📷</span><span>🎮</span><span>☁️</span><span>🛒</span><span>📚</span><span>⚙️</span><span>💬</span><span>🎨</span><span>🧭</span></mo-scatter-field>', undefined, x),
];
