'use strict';

/**
 * 18.10 "Sewing room": helpers shared by the twelve sewing-room pieces (sewing-machine, thread-tension, steam-iron,
 * bobbin-winder, seam-gauge, size-chart, fabric-bolt, embroidery-hoop, knitting-counter, button-gauge, grainline,
 * button-sewing).
 *
 * Pure arithmetic first (stitch lengths, tension balance, iron dots, bobbin capacity, seam allowances in inches, pattern
 * sizes, yardage, cross-stitch progress, pattern repeats, button lignes, grain and stretch, button stitch patterns …),
 * so it is easy to test. The DOM side reuses the 18.6 field helpers: the 18.1 press (`fieldPress`), the 18.3 rest in
 * light (`fieldGlow`, family `glow`) and `fieldFollow` (a part follows its value on `spring.alive`, then stands still).
 * Original Motionary designs; nothing is taken from another library or site. Docs: docs/sewing-room-18-10.md, demo
 * showcase/sewing-room.html.
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, fin(n, lo)));
const r1 = (n) => Math.round(n * 10) / 10 + 0;
const r2 = (n) => Math.round(n * 100) / 100 + 0;
/* ---------------------------------------------------------------- sewing machine */
/** Stitch length (mm) and zigzag width (mm) the machine sets. */
const STITCH = /*#__PURE__*/ Object.freeze({ minLen: 0.5, maxLen: 5, maxWidth: 7 });
/** Stitches per inch for a stitch length in mm. */
const perInch = (len) => r1(25.4 / Math.max(0.1, fin(len, 2.5)));
/** Seam sewn by `n` stitches of `len` mm, in mm (a zigzag covers the same length along the seam). */
const seamMm = (n, len) => r1(Math.max(0, Math.round(fin(n, 0))) * Math.max(0, fin(len, 2.5)));
const stitchKind = (width) => (fin(width, 0) <= 0 ? 'straight' : 'zigzag');
/** `12.5 cm` or `8 mm`. */
const lenText = (mm) => (fin(mm, 0) >= 10 ? `${r1(fin(mm, 0) / 10)} cm` : `${r1(fin(mm, 0))} mm`);
/* ---------------------------------------------------------------- thread tension */
/** The dial setting where the stitch locks in the middle of the fabric, by fabric weight (a starting point). */
const IDEAL_TENSION = /*#__PURE__*/ Object.freeze({ light: 3.5, medium: 4.5, heavy: 5.5 });
const fabricWeight = (s) => (String(s ?? '').trim().toLowerCase() in IDEAL_TENSION ? String(s).trim().toLowerCase() : 'medium');
/** Where the lock sits: −1 (loops under the fabric) to +1 (bobbin thread pulled to the top), 0 in the middle. */
const lockAt = (t, ideal) => r2(clamp((fin(t, 4.5) - fin(ideal, 4.5)) / 2, -1, 1));
function tensionWord(lock) {
    const b = fin(lock, 0);
    return Math.abs(b) < 0.25 ? 'balanced' : b > 0 ? 'too tight' : 'too loose';
}
/* ---------------------------------------------------------------- steam iron */
/** The care-label dots for an iron temperature: one dot up to 110 °C, two up to 150 °C, three above (0 when off). */
const dotsFor = (temp) => (fin(temp, 0) <= 0 ? 0 : fin(temp, 0) <= 110 ? 1 : fin(temp, 0) <= 150 ? 2 : 3);
/** The hottest a fabric takes, °C (from the usual care-label dots). */
const FABRIC_MAX = /*#__PURE__*/ Object.freeze({ silk: 110, synthetic: 110, wool: 150, cotton: 200, linen: 200 });
const fabricOf = (s) => (String(s ?? '').trim().toLowerCase() in FABRIC_MAX ? String(s).trim().toLowerCase() : 'cotton');
/** This iron steams from two dots up; below that the water would only drip. */
const canSteam = (temp) => dotsFor(temp) >= 2;
/* ---------------------------------------------------------------- bobbin winder */
/** About how much thread a bobbin holds, in metres, by thread weight (finer thread, more of it). */
const bobbinHolds = (weight) => Math.round(clamp(weight, 12, 120) * 2.4);
/** Metres wound after `dtMs` more at `rate` metres a second, never past `max`. */
const windAfter = (m, dtMs, rate, max) => r1(clamp(fin(m, 0) + (Math.max(0, fin(dtMs, 0)) * Math.max(0, fin(rate, 8))) / 1000, 0, Math.max(1, fin(max, 120))));
/* ---------------------------------------------------------------- seam gauge */
/** The usual seam allowances, mm, with what they are for. */
const ALLOWANCES = /*#__PURE__*/ Object.freeze([
    { mm: 6, use: 'quilting' },
    { mm: 10, use: 'facings and curves' },
    { mm: 15, use: 'dressmaking' },
    { mm: 25, use: 'hems' },
]);
/** A gauge setting snaps to an allowance within 1 mm of it. */
const snapAllowance = (mm) => {
    const v = Math.round(fin(mm, 15));
    const near = ALLOWANCES.find((a) => Math.abs(a.mm - v) <= 1);
    return near ? near.mm : v;
};
const EIGHTHS = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'];
/** Millimetres as inches to the nearest eighth: `⅝`, `1`, `1 ¼`. */
function inchText(mm) {
    const e = Math.round(Math.max(0, fin(mm, 0)) / 25.4 * 8);
    const whole = Math.floor(e / 8), part = e % 8;
    if (!whole && !part)
        return '0';
    return [whole ? String(whole) : '', EIGHTHS[part]].filter(Boolean).join(' ');
}
const SIZES = /*#__PURE__*/ Object.freeze([
    { name: '34', bust: 80, waist: 62, hip: 86 },
    { name: '36', bust: 84, waist: 66, hip: 90 },
    { name: '38', bust: 88, waist: 70, hip: 94 },
    { name: '40', bust: 92, waist: 74, hip: 98 },
    { name: '42', bust: 96, waist: 78, hip: 102 },
    { name: '44', bust: 100, waist: 82, hip: 106 },
    { name: '46', bust: 104, waist: 86, hip: 110 },
]);
/** `sizes="S:84/66/90, M:88/70/94"` → 2 to 10 sizes (anything else gives the default table). */
function parseSizes(s) {
    const out = [];
    for (const part of String(s ?? '').split(',')) {
        const m = /^\s*([^:]+?)\s*:\s*(\d+)\s*\/\s*(\d+)\s*\/\s*(\d+)\s*$/.exec(part);
        if (m)
            out.push({ name: m[1], bust: +m[2], waist: +m[3], hip: +m[4] });
    }
    return out.length >= 2 && out.length <= 10 ? out : SIZES.map((x) => ({ ...x }));
}
/** The smallest size that fits one measurement (cm), or the last size when it is bigger than all. */
const sizeFor = (cm, key, sizes = SIZES) => {
    const i = sizes.findIndex((s) => fin(cm, 0) <= s[key]);
    return i < 0 ? sizes.length - 1 : i;
};
/** The size to cut: the largest any measurement needs, and which measurement decided it. */
function pickSize(bust, waist, hip, sizes = SIZES) {
    const b = sizeFor(bust, 'bust', sizes), w = sizeFor(waist, 'waist', sizes), h = sizeFor(hip, 'hip', sizes);
    const size = Math.max(b, w, h);
    return { size, by: size === b ? 'bust' : size === h ? 'hip' : 'waist' };
}
/* ---------------------------------------------------------------- fabric bolt */
/** Fabric is cut in 10 cm steps; what you ask for rounds up. */
const cutLength = (m) => r1(Math.ceil(Math.max(0, fin(m, 0)) * 10 - 1e-9) / 10);
/** What a length costs at `price` a metre. */
const fabricCost = (m, price) => r2(cutLength(m) * Math.max(0, fin(price, 0)));
/** The area in square metres for a length and a width in cm. */
const fabricArea = (m, widthCm) => r2(cutLength(m) * Math.max(0, fin(widthCm, 140)) / 100);
/* ---------------------------------------------------------------- embroidery hoop */
/** An 8 × 8 heart, row by row: 1 is a cell of the pattern. */
const HEART = /*#__PURE__*/ Object.freeze([
    '00000000', '01100110', '11111111', '11111111', '01111110', '00111100', '00011000', '00000000',
].join('').split('').map(Number));
/** How far the work is: pattern cells stitched, pattern cells in all, and stitches off the pattern. */
function hoopProgress(done, pattern = HEART) {
    let d = 0, t = 0, m = 0;
    pattern.forEach((p, i) => {
        if (p)
            t++;
        if (done[i] && p)
            d++;
        if (done[i] && !p)
            m++;
    });
    return { done: d, total: t, mistakes: m };
}
/* ---------------------------------------------------------------- knitting counter */
/** The row within the pattern repeat (1 to `repeat`) and the repeats finished, for `rows` knitted. */
function repeatOf(rows, repeat) {
    const n = Math.max(0, Math.round(fin(rows, 0))), r = Math.max(1, Math.round(fin(repeat, 8)));
    if (!n)
        return { row: 0, repeats: 0 };
    return { row: ((n - 1) % r) + 1, repeats: Math.floor(n / r) };
}
/* ---------------------------------------------------------------- button gauge */
/** Button sizes in lignes, the trade measure (1 ligne = 0.635 mm). */
const LIGNES = /*#__PURE__*/ Object.freeze([14, 16, 18, 20, 24, 28, 30, 36, 40]);
const ligneMm = (l) => r1(Math.max(0, fin(l, 0)) * 0.635);
/** A buttonhole is the button's diameter plus its thickness. */
const holeLength = (l, thick = 3) => r1(ligneMm(l) + Math.max(0, fin(thick, 3)));
/* ---------------------------------------------------------------- grainline */
/** The angle snaps to the straight grain (0°), the bias (45°) or the cross grain (90°) within 3°. */
const snapGrain = (deg) => {
    const d = Math.round(clamp(deg, 0, 90));
    for (const g of [0, 45, 90])
        if (Math.abs(d - g) <= 3)
            return g;
    return d;
};
const grainWord = (deg) => (deg === 0 ? 'Straight grain' : deg === 45 ? 'True bias' : deg === 90 ? 'Cross grain' : 'Off grain');
/** About how much a woven fabric stretches cut at this angle, %: least along the threads, most on the bias. */
const stretchAt = (deg, base = 2, bias = 15) => Math.round(base + (bias - base) * Math.sin((clamp(deg, 0, 90) * Math.PI) / 90));
/* ---------------------------------------------------------------- sewing on a button */
/** The four holes of a button: top left, top right, bottom right, bottom left. */
const HOLES = /*#__PURE__*/ Object.freeze(['top left', 'top right', 'bottom right', 'bottom left']);
/** A pair of holes as one key, smaller first. */
const pairKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
/** The pattern two different pairs of holes make: a cross, two parallel bars, or none yet. */
function buttonPattern(pairs) {
    const set = [...new Set(pairs)].sort();
    if (set.length !== 2)
        return null;
    const k = set.join(' ');
    if (k === '0-2 1-3')
        return 'cross';
    if (k === '0-1 2-3' || k === '0-3 1-2')
        return 'parallel';
    return null;
}

var css = ":is(usa-sewing-machine,mo-sewing-machine,usa-thread-tension,mo-thread-tension,usa-steam-iron,mo-steam-iron,usa-bobbin-winder,mo-bobbin-winder,usa-knitting-counter,mo-knitting-counter,usa-grainline,mo-grainline,usa-button-sewing,mo-button-sewing,usa-embroidery-hoop,mo-embroidery-hoop){display:inline-block;vertical-align:middle;min-width:0;max-width:100%}:is(usa-seam-gauge,mo-seam-gauge,usa-size-chart,mo-size-chart,usa-fabric-bolt,mo-fabric-bolt,usa-button-gauge,mo-button-gauge){display:block;min-width:0}.usa-sew{--sw-ink:var(--mo-kit-ink,#23262b);--sw-paper:var(--mo-kit-paper,#ffffff);--sw-accent:var(--mo-kit-accent,#2f6fde);--sw-thread:var(--usa-sew-thread,#c4473a);--sw-cloth:var(--usa-sew-cloth,#e9e2d3);--sw-steel:var(--usa-sew-steel,#9aa1a9);--sw-body:var(--usa-sew-body,#f1efe9);--sw-soft:var(--mo-kit-soft,color-mix(in srgb,var(--sw-ink) 5%,var(--sw-paper)));--sw-line:var(--mo-kit-line,color-mix(in srgb,var(--sw-ink) 14%,transparent));--sw-mute:color-mix(in srgb,var(--sw-ink) 56%,transparent);--sw-radius:var(--mo-kit-radius,18px);--sw-shadow:var(--mo-kit-shadow,0 1px 2px color-mix(in srgb,var(--sw-ink) 10%,transparent),0 12px 28px -16px color-mix(in srgb,var(--sw-ink) 40%,transparent));--sw-lamp:#ffd98a;position:relative;box-sizing:border-box;display:inline-grid;justify-items:center;gap:10px;color:var(--sw-ink);font:inherit;-webkit-tap-highlight-color:transparent}.usa-sew *,.usa-sew *::before,.usa-sew *::after{box-sizing:border-box}:where(.usa-sew button){font:inherit;color:inherit;-webkit-appearance:none;appearance:none;background:none;border:0;margin:0;padding:0;cursor:pointer}.usa-sew :focus-visible{outline:2px solid var(--sw-accent);outline-offset:3px}.usa-sew[data-disabled]{opacity:.55}.usa-sew[data-disabled] *,.usa-sew [disabled]{cursor:not-allowed}.usa-sew .usa-field-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-sew-read{font-size:13px;color:var(--sw-mute);font-variant-numeric:tabular-nums;letter-spacing:.01em;text-align:center}.usa-sew-row{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}.usa-sew-btn{min-height:34px;padding:0 14px;border-radius:999px;background:var(--sw-soft);border:1px solid var(--sw-line);font-size:13px;font-weight:550;touch-action:manipulation;user-select:none}.usa-sew-btn:hover:not([disabled]){background:color-mix(in srgb,var(--sw-ink) 8%,var(--sw-paper))}.usa-sew-btn:is([disabled],[aria-disabled=\"true\"]){opacity:.45}.usa-sew-spin{min-width:64px;padding:6px 10px;border-radius:10px;background:var(--sw-soft);border:1px solid var(--sw-line);text-align:center;font:600 13px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums}.usa-sew-label{font-size:11.5px;color:var(--sw-mute)}.usa-sew-field{display:grid;justify-items:center;gap:4px}[role=\"slider\"]:where(.usa-sew *){touch-action:none;user-select:none;cursor:grab}[role=\"slider\"]:where(.usa-sew *):active{cursor:grabbing}.usa-sew [data-mo-rest=\"glow\"]{animation:usa-sew-rest var(--mo-rest-period,5500ms) var(--mo-rest-delay,0ms) infinite}html[data-mo-breath=\"rest\"] .usa-sew [data-mo-rest]{--mo-rest-depth:.5}html:is([data-mo-breath=\"sleep\"],[data-mo-breath=\"still\"]) .usa-sew [data-mo-rest]{--mo-rest-depth:0;animation-play-state:paused}@keyframes usa-sew-rest{0%,100%{filter:brightness(calc(1 - .03 * var(--mo-rest-depth,1)));animation-timing-function:cubic-bezier(.45,0,.55,1)}40%{filter:brightness(calc(1 + .03 * var(--mo-rest-depth,1)));animation-timing-function:cubic-bezier(.3,.2,.1,1)}}.usa-sewing-machine-body{position:relative;width:220px;height:120px;border-radius:24px 24px 10px 10px;background:linear-gradient(var(--sw-body),color-mix(in srgb,var(--sw-body) 82%,var(--sw-ink)));box-shadow:var(--sw-shadow)}.usa-sewing-machine-body::before{content:\"\";position:absolute;left:16px;right:16px;bottom:0;height:22px;border-radius:6px 6px 0 0;background:color-mix(in srgb,var(--sw-body) 70%,var(--sw-ink))}.usa-sewing-machine-lamp{position:absolute;left:34px;top:58px;width:18px;height:10px;border-radius:0 0 9px 9px;background:var(--sw-lamp);box-shadow:0 6px 14px color-mix(in srgb,var(--sw-lamp) 60%,transparent)}.usa-sewing-machine-needle{position:absolute;left:56px;top:50px;width:2px;height:34px;background:var(--sw-steel);translate:0 var(--n,0px)}.usa-sewing-machine-cloth{position:absolute;left:12px;right:12px;bottom:4px;height:20px;border-radius:3px;background:var(--sw-cloth);overflow:hidden}.usa-sewing-machine-cloth svg{width:100%;height:100%}.usa-sewing-machine-cloth path{fill:none;stroke:var(--sw-thread);stroke-width:1.4;stroke-linecap:round}.usa-sewing-machine-dials{display:flex;gap:12px}.usa-thread-tension-dial{position:relative;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,var(--sw-paper) 0 52%,var(--sw-soft) 53%);border:1px solid var(--sw-line);box-shadow:var(--sw-shadow)}.usa-thread-tension-dial svg{position:absolute;inset:0;width:100%;height:100%}.usa-thread-tension-dial svg text{fill:var(--sw-mute);font:600 9px/1 ui-monospace,SFMono-Regular,Menlo,monospace;text-anchor:middle}.usa-thread-tension-pointer{position:absolute;left:50%;top:12px;width:3px;height:48px;margin-left:-1.5px;border-radius:2px;background:var(--sw-thread);transform-origin:50% 48px;rotate:var(--a,0deg)}.usa-thread-tension-cut{position:relative;width:180px;height:56px;border-radius:8px;background:var(--sw-paper);border:1px solid var(--sw-line);overflow:hidden}.usa-thread-tension-cut::before{content:\"\";position:absolute;left:0;right:0;top:18px;height:20px;background:var(--sw-cloth)}.usa-thread-tension-cut i{position:absolute;left:16px;right:16px;height:2px;border-radius:1px}.usa-thread-tension-cut i:nth-child(1){top:16px;background:var(--sw-thread)}.usa-thread-tension-cut i:nth-child(2){top:38px;background:var(--sw-accent)}.usa-thread-tension-lock{position:absolute;left:50%;top:calc(28px + var(--y,0) * 14px - 4px);width:8px;height:8px;margin-left:-4px;border-radius:50%;background:var(--sw-ink)}.usa-thread-tension[data-off] .usa-sew-read{color:var(--sw-thread)}.usa-steam-iron-body{position:relative;width:180px;height:100px}.usa-steam-iron-shell{position:absolute;left:10px;right:10px;top:10px;bottom:18px;border-radius:60px 24px 10px 10px;background:linear-gradient(color-mix(in srgb,var(--sw-accent) 22%,var(--sw-paper)),color-mix(in srgb,var(--sw-accent) 40%,var(--sw-paper)));box-shadow:var(--sw-shadow)}.usa-steam-iron-plate{position:absolute;left:6px;right:6px;bottom:8px;height:12px;border-radius:60px 6px 4px 4px;background:linear-gradient(90deg,var(--sw-steel),color-mix(in srgb,var(--sw-steel) 60%,#fff))}.usa-steam-iron[data-hot] .usa-steam-iron-plate{background:linear-gradient(90deg,color-mix(in srgb,#f07a3c calc(var(--h,0) * 70%),var(--sw-steel)),color-mix(in srgb,#ffb36b calc(var(--h,0) * 60%),#fff));box-shadow:0 4px 12px color-mix(in srgb,#f07a3c calc(var(--h,0) * 50%),transparent)}.usa-steam-iron-dots{font:700 16px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.3em;min-height:16px}.usa-steam-iron-switch{position:relative;width:46px;height:26px;border-radius:999px;background:color-mix(in srgb,var(--sw-ink) 16%,var(--sw-paper));border:1px solid var(--sw-line)}.usa-steam-iron-switch::after{content:\"\";position:absolute;top:2px;left:calc(2px + var(--k,0) * 20px);width:20px;height:20px;border-radius:50%;background:var(--sw-paper);box-shadow:0 1px 3px color-mix(in srgb,var(--sw-ink) 35%,transparent)}.usa-steam-iron-switch[aria-checked=\"true\"]{background:color-mix(in srgb,var(--sw-accent) 60%,var(--sw-paper))}.usa-steam-iron[data-unsafe] .usa-sew-read{color:var(--sw-thread)}.usa-bobbin-winder-bobbin{position:relative;width:110px;height:110px;border-radius:50%;background:radial-gradient(circle,var(--sw-paper) 0 16%,var(--sw-steel) 17% 22%,transparent 23%),color-mix(in srgb,var(--sw-steel) 30%,var(--sw-paper));border:1px solid var(--sw-line);display:grid;place-items:center;box-shadow:var(--sw-shadow)}.usa-bobbin-winder-thread{position:absolute;inset:calc(50% - 14px - var(--f,0) * 38px);border-radius:50%;background:repeating-radial-gradient(circle,var(--sw-thread) 0 1px,color-mix(in srgb,var(--sw-thread) 70%,#000) 1px 2px);mask:radial-gradient(circle,transparent 0 13px,#000 14px);-webkit-mask:radial-gradient(circle,transparent 0 13px,#000 14px)}.usa-bobbin-winder[data-full] .usa-bobbin-winder-bobbin{outline:2px solid var(--sw-accent);outline-offset:3px}.usa-seam-gauge{justify-items:stretch;width:100%;max-width:360px}.usa-seam-gauge-rule{position:relative;height:52px;border-radius:6px;background:linear-gradient(color-mix(in srgb,var(--sw-steel) 40%,#fff),var(--sw-steel));box-shadow:var(--sw-shadow)}.usa-seam-gauge-rule svg{position:absolute;inset:0 10px;width:calc(100% - 20px);height:100%}.usa-seam-gauge-rule svg line{stroke:#1d2024;stroke-width:1}.usa-seam-gauge-rule svg text{fill:#1d2024;font:600 8px/1 ui-monospace,SFMono-Regular,Menlo,monospace;text-anchor:middle}.usa-seam-gauge-slide{position:absolute;top:-6px;bottom:-6px;left:calc(10px + (100% - 20px) * var(--x,.3));width:18px;margin-left:-9px;border-radius:4px;background:color-mix(in srgb,var(--sw-thread) 82%,#fff);box-shadow:0 2px 6px color-mix(in srgb,var(--sw-ink) 30%,transparent)}.usa-size-chart{justify-items:stretch;width:100%;max-width:420px}.usa-size-chart-inputs{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.usa-size-chart-table{display:grid;grid-template-columns:repeat(var(--n,7),1fr);gap:4px}.usa-size-chart-table span{padding:8px 2px;border-radius:8px;background:var(--sw-soft);border:1px solid var(--sw-line);text-align:center;font:600 12px/1 ui-monospace,SFMono-Regular,Menlo,monospace}.usa-size-chart-table span[aria-current=\"true\"]{background:var(--sw-ink);color:var(--sw-paper);border-color:var(--sw-ink)}.usa-fabric-bolt{justify-items:stretch;width:100%;max-width:420px}.usa-fabric-bolt-table{position:relative;height:90px;border-radius:10px;background:color-mix(in srgb,#b98a5a 40%,var(--sw-paper));overflow:hidden;box-shadow:var(--sw-shadow)}.usa-fabric-bolt-roll{position:absolute;left:10px;top:50%;width:calc(30px + var(--r,1) * 26px);height:calc(30px + var(--r,1) * 26px);margin-top:calc((30px + var(--r,1) * 26px) / -2);border-radius:50%;background:repeating-radial-gradient(circle,color-mix(in srgb,var(--sw-accent) 50%,#fff) 0 2px,color-mix(in srgb,var(--sw-accent) 65%,#fff) 2px 4px)}.usa-fabric-bolt-cloth{position:absolute;left:36px;top:18px;bottom:18px;width:calc((100% - 52px) * var(--u,0));background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--sw-accent) 50%,#fff) 0 6px,color-mix(in srgb,var(--sw-accent) 40%,#fff) 6px 12px);border-radius:0 3px 3px 0}.usa-fabric-bolt-end{position:absolute;top:12px;bottom:12px;left:calc(36px + (100% - 52px) * var(--u,0));width:14px;margin-left:-7px;border-radius:4px;border:2px dashed var(--sw-ink)}.usa-embroidery-hoop-ring{padding:14px;border-radius:50%;background:radial-gradient(circle,transparent 0 66%,#c89b62 67% 71%,#a57843 72%);display:grid;place-items:center}.usa-embroidery-hoop-grid{display:grid;grid-template-columns:repeat(8,16px);gap:1px;padding:6px;border-radius:50%;background:var(--sw-cloth)}.usa-embroidery-hoop-cell{width:16px;height:16px;border-radius:2px;position:relative}.usa-embroidery-hoop-cell[data-pat]::before{content:\"\";position:absolute;inset:6px;border-radius:50%;background:color-mix(in srgb,var(--sw-ink) 20%,transparent)}.usa-embroidery-hoop-cell[aria-pressed=\"true\"]{background:linear-gradient(45deg,transparent 42%,var(--sw-thread) 43% 57%,transparent 58%),linear-gradient(-45deg,transparent 42%,var(--sw-thread) 43% 57%,transparent 58%)}.usa-embroidery-hoop-cell[aria-pressed=\"true\"]::before{display:none}.usa-embroidery-hoop-cell:focus-visible{outline-offset:0}.usa-knitting-counter-body{display:grid;gap:6px;justify-items:center;padding:14px 18px;border-radius:20px;background:color-mix(in srgb,var(--sw-accent) 14%,var(--sw-paper));border:1px solid var(--sw-line);box-shadow:var(--sw-shadow)}.usa-knitting-counter-rows{font:650 34px/1 ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;translate:0 var(--y,0px)}.usa-knitting-counter-repeat{display:flex;gap:3px}.usa-knitting-counter-repeat i{width:10px;height:10px;border-radius:50%;background:var(--sw-line)}.usa-knitting-counter-repeat i[data-on]{background:var(--sw-thread)}.usa-button-gauge{justify-items:stretch;width:100%;max-width:440px}.usa-button-gauge-card{display:flex;align-items:end;justify-content:space-between;gap:4px;padding:12px;border-radius:10px;background:var(--sw-paper);border:1px solid var(--sw-line);box-shadow:var(--sw-shadow)}.usa-button-gauge-hole{display:grid;justify-items:center;gap:4px;font:600 10px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--sw-mute)}.usa-button-gauge-hole b{display:block;width:var(--d);height:var(--d);border-radius:50%;background:var(--sw-soft);border:1.5px solid color-mix(in srgb,var(--sw-ink) 40%,transparent)}.usa-button-gauge-hole[aria-checked=\"true\"] b{background:var(--sw-ink);border-color:var(--sw-ink)}.usa-button-gauge-hole[aria-checked=\"true\"]{color:var(--sw-ink)}.usa-grainline-cloth{position:relative;width:170px;height:170px;border-radius:12px;background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--sw-ink) 7%,var(--sw-cloth)) 0 1px,var(--sw-cloth) 1px 6px),repeating-linear-gradient(90deg,color-mix(in srgb,var(--sw-ink) 7%,var(--sw-cloth)) 0 1px,var(--sw-cloth) 1px 6px);box-shadow:var(--sw-shadow);display:grid;place-items:center;overflow:hidden}.usa-grainline-piece{width:70px;height:110px;border-radius:30px 30px 6px 6px;background:color-mix(in srgb,var(--sw-paper) 80%,transparent);border:1.5px dashed var(--sw-ink);rotate:var(--a,0deg);display:grid;place-items:center}.usa-grainline-piece::after{content:\"\";width:2px;height:70%;background:var(--sw-thread)}.usa-button-sewing-cloth{padding:18px;border-radius:14px;background:var(--sw-cloth);box-shadow:var(--sw-shadow)}.usa-button-sewing-button{position:relative;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle at 40% 35%,color-mix(in srgb,var(--sw-accent) 30%,#fff),color-mix(in srgb,var(--sw-accent) 55%,#fff));box-shadow:inset 0 0 0 6px color-mix(in srgb,var(--sw-accent) 40%,#fff),0 2px 4px color-mix(in srgb,var(--sw-ink) 25%,transparent)}.usa-button-sewing-button svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.usa-button-sewing-button svg line{stroke:var(--sw-thread);stroke-width:3;stroke-linecap:round}.usa-button-sewing-hole{position:absolute;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:color-mix(in srgb,var(--sw-ink) 70%,var(--sw-accent))}.usa-button-sewing-hole[aria-pressed=\"true\"]{box-shadow:0 0 0 3px var(--sw-paper),0 0 0 5px var(--sw-thread)}.usa-button-sewing-hole:nth-of-type(1){left:36%;top:36%}.usa-button-sewing-hole:nth-of-type(2){left:64%;top:36%}.usa-button-sewing-hole:nth-of-type(3){left:64%;top:64%}.usa-button-sewing-hole:nth-of-type(4){left:36%;top:64%}";

exports.ALLOWANCES = ALLOWANCES;
exports.FABRIC_MAX = FABRIC_MAX;
exports.HEART = HEART;
exports.HOLES = HOLES;
exports.IDEAL_TENSION = IDEAL_TENSION;
exports.LIGNES = LIGNES;
exports.STITCH = STITCH;
exports.bobbinHolds = bobbinHolds;
exports.buttonPattern = buttonPattern;
exports.canSteam = canSteam;
exports.css = css;
exports.cutLength = cutLength;
exports.dotsFor = dotsFor;
exports.fabricArea = fabricArea;
exports.fabricCost = fabricCost;
exports.fabricOf = fabricOf;
exports.fabricWeight = fabricWeight;
exports.grainWord = grainWord;
exports.holeLength = holeLength;
exports.hoopProgress = hoopProgress;
exports.inchText = inchText;
exports.lenText = lenText;
exports.ligneMm = ligneMm;
exports.lockAt = lockAt;
exports.pairKey = pairKey;
exports.parseSizes = parseSizes;
exports.perInch = perInch;
exports.pickSize = pickSize;
exports.repeatOf = repeatOf;
exports.seamMm = seamMm;
exports.snapAllowance = snapAllowance;
exports.snapGrain = snapGrain;
exports.stitchKind = stitchKind;
exports.stretchAt = stretchAt;
exports.tensionWord = tensionWord;
exports.windAfter = windAfter;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/chunks/sew-kit-18-RQ5Pjujo.cjs.map