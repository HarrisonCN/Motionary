'use strict';

/**
 * 18.9 "Darkroom": helpers shared by the twelve darkroom pieces (enlarger-timer, safelight, process-trays,
 * film-advance, step-wedge, negative-carrier, test-strip, lens-aperture, chem-thermometer, enlarging-easel,
 * paper-trimmer, paper-safe).
 *
 * Pure arithmetic first (f-stop timing, safelight filters, tray times, frame counters, the step wedge's densities,
 * orientations, test-strip series, apertures, time and temperature, easel borders, the trimmer's strips …), so it is
 * easy to test. The DOM side reuses the 18.6 field helpers: the 18.1 press (`fieldPress`), the 18.3 rest in light
 * (`fieldGlow`, family `glow`) and `fieldFollow` (a part follows its value on `spring.alive`, then stands still).
 * Original Motionary designs; nothing is taken from another library or site. Docs: docs/darkroom-18-9.md, demo
 * showcase/darkroom.html.
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, fin(n, lo)));
const r1 = (n) => Math.round(n * 10) / 10 + 0;
const r2 = (n) => Math.round(n * 100) / 100 + 0;
const mod = (n, m) => ((n % m) + m) % m;
/** Radio-group keys: arrows move to the next or previous choice and wrap, Home and End go to the ends. */
function radioKey(i, key, n) {
    if (key === 'ArrowRight' || key === 'ArrowDown')
        return mod(i + 1, n);
    if (key === 'ArrowLeft' || key === 'ArrowUp')
        return mod(i - 1, n);
    if (key === 'Home')
        return 0;
    if (key === 'End')
        return n - 1;
    return null;
}
/* ---------------------------------------------------------------- enlarger timer (f-stop timing) */
/** The shortest and longest time the timer sets, in seconds. */
const TIMER = /*#__PURE__*/ Object.freeze({ min: 0.5, max: 99.9 });
/** A time `thirds` thirds of a stop away from `base` seconds (f-stop timing: each stop doubles the light), to 0.1 s. */
const stopTime = (base, thirds) => r1(clamp(Math.max(0.1, fin(base, 12)) * 2 ** (Math.round(fin(thirds, 0)) / 3), TIMER.min, TIMER.max));
/** The thirds of a stop the timer can go either way from `base` before it hits its ends. */
function thirdsRange(base) {
    const b = Math.max(0.1, fin(base, 12));
    return [Math.ceil(3 * Math.log2(TIMER.min / b) - 1e-9), Math.floor(3 * Math.log2(TIMER.max / b) + 1e-9)];
}
/** `+1 1/3 stops`, `−1/3 stop`, `base`. */
function stopText(thirds) {
    const t = Math.round(fin(thirds, 0));
    if (!t)
        return 'base';
    const a = Math.abs(t), whole = Math.floor(a / 3), part = a % 3;
    const words = [whole ? String(whole) : '', part ? `${part}/3` : ''].filter(Boolean).join(' ');
    return `${t > 0 ? '+' : '−'}${words} ${a === 3 ? 'stop' : a < 3 ? 'stop' : 'stops'}`;
}
/** `12.0 s`. */
const secText = (s) => `${Math.max(0, fin(s, 0)).toFixed(1)} s`;
const SAFE_FILTERS = /*#__PURE__*/ Object.freeze([
    { id: 'amber', name: 'Amber', safe: ['vc', 'graded'] },
    { id: 'red', name: 'Red', safe: ['graded', 'ortho'] },
]);
const PAPER_WORDS = /*#__PURE__*/ Object.freeze({ vc: 'variable-contrast paper', graded: 'graded paper', ortho: 'ortho film' });
const filterIndex = (id) => Math.max(0, SAFE_FILTERS.findIndex((f) => f.id === String(id ?? '').trim().toLowerCase()));
const isSafe = (filter, paper) => (SAFE_FILTERS[filter] ?? SAFE_FILTERS[0]).safe.includes(paper);
const paperOf = (s) => (String(s ?? '').trim().toLowerCase() in PAPER_WORDS ? String(s).trim().toLowerCase() : 'vc');
const TRAYS = /*#__PURE__*/ Object.freeze([{ name: 'Developer', s: 60 }, { name: 'Stop', s: 15 }, { name: 'Fixer', s: 120 }]);
/** `trays="Developer:60, Stop:15, Fixer:120"` → 2 to 5 trays (anything else gives the default line). */
function parseTrays(s) {
    const out = [];
    for (const part of String(s ?? '').split(',')) {
        const m = /^\s*([^:]+?)\s*:\s*(\d+(?:\.\d+)?)\s*$/.exec(part);
        if (m && +m[2] > 0)
            out.push({ name: m[1], s: +m[2] });
    }
    return out.length >= 2 && out.length <= 5 ? out : TRAYS.map((t) => ({ ...t }));
}
/** Seconds of bath after `dtMs` more at `speed` times real time (the demo runs at 10×). */
const bathAfter = (s, dtMs, speed = 10) => r1(Math.max(0, fin(s, 0)) + (Math.max(0, fin(dtMs, 0)) * Math.max(0.1, fin(speed, 10))) / 1000);
/** How far the image has come up in the developer (0–1): quick at first, then slower, all there at the full time. */
const imageUp = (s, need) => r2(clamp((1 - Math.exp((-3 * fin(s, 0)) / Math.max(1, need))) / (1 - Math.exp(-3)), 0, 1));
/** `1:05`. */
const mmss = (s) => {
    const t = Math.max(0, Math.round(fin(s, 0)));
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
/* ---------------------------------------------------------------- film advance */
/** What the frame counter window shows: S before the first frame, the frame, then E once the roll is used. */
const frameLabel = (n, max = 36) => (fin(n, 0) <= 0 ? 'S' : fin(n, 0) > max ? 'E' : String(Math.round(fin(n, 0))));
/** The counter wheel's angle: 10° a frame. */
const counterAngle = (n) => Math.round(clamp(n, 0, 99) * 10);
/* ---------------------------------------------------------------- step wedge */
/** The density of step `i` (step 0 is clear) for steps `inc` apart. */
const densityAt = (i, inc = 0.15) => r2(Math.max(0, Math.round(fin(i, 0))) * Math.max(0.01, fin(inc, 0.15)));
/** The share of light a density lets through, in per cent (D = log10 of 1 / transmission). */
const transmission = (d) => {
    const t = 100 * 10 ** -Math.max(0, fin(d, 0));
    return t >= 10 ? Math.round(t) : t >= 1 ? r1(t) : r2(t);
};
/** The step under `f` (0–1 along the wedge of `n` equal steps). */
const stepAt = (f, n = 21) => Math.min(Math.max(2, n) - 1, Math.floor(clamp(f, 0, 1) * Math.max(2, n)));
/* ---------------------------------------------------------------- negative carrier */
/** Quarter turns either way (+90 is a quarter turn clockwise). */
const turnQuarter = (deg, d) => mod(Math.round(fin(deg, 0) / 90) * 90 + Math.sign(fin(d, 0)) * 90, 360);
function orientText(rot, flip) {
    const r = mod(Math.round(fin(rot, 0) / 90) * 90, 360);
    const turn = r === 0 ? 'Upright' : r === 180 ? 'Upside down' : r === 90 ? 'Turned 90° right' : 'Turned 90° left';
    return flip ? `${turn}, flipped` : turn;
}
/* ---------------------------------------------------------------- test strip */
/** The exposure of each band: half a stop apart (`stops`) or the same step each time (`linear`), to 0.1 s. */
function stripTimes(base, n = 6, mode = 'stops') {
    const b = clamp(base, 0.5, 60);
    const c = Math.round(clamp(n, 3, 10));
    return Array.from({ length: c }, (_, i) => r1(mode === 'linear' ? b * (i + 1) : b * 2 ** (i / 2)));
}
/** How dark a band prints (0–1) for its time against the longest: by the stops it gets, as a print does. */
const bandShade = (t, longest) => r2(clamp(0.12 + 0.8 * (Math.log2(Math.max(0.1, fin(t, 1))) / Math.max(0.1, Math.log2(Math.max(1.1, fin(longest, 2))))), 0, 1));
/* ---------------------------------------------------------------- lens aperture */
/** Whole stops on an enlarging lens. */
const F_STOPS = /*#__PURE__*/ Object.freeze([2.8, 4, 5.6, 8, 11, 16, 22]);
const fIndex = (f) => {
    const n = fin(Number(f), 8);
    let best = 0;
    for (let i = 1; i < F_STOPS.length; i++)
        if (Math.abs(F_STOPS[i] - n) < Math.abs(F_STOPS[best] - n))
            best = i;
    return best;
};
/** The time that gives the same exposure at stop `to` as `t` seconds at stop `from` (indexes into F_STOPS). */
const sameExposure = (t, from, to) => r1(Math.max(0, fin(t, 0)) * 2 ** (Math.round(fin(to, 0)) - Math.round(fin(from, 0))));
/** `f/5.6`. */
const fText = (i) => `f/${F_STOPS[clamp(Math.round(fin(i, 0)), 0, F_STOPS.length - 1)]}`;
/* ---------------------------------------------------------------- chemistry thermometer */
/** The usual working range for developer, °C. */
const WARM = /*#__PURE__*/ Object.freeze({ lo: 18, hi: 24 });
/** Developing time at `temp` °C for `at20` seconds at 20 °C: about 8 % shorter a degree warmer (a common rule of thumb). */
const devTimeAt = (at20, temp) => Math.round(Math.max(1, fin(at20, 540)) * Math.exp(-0.081 * (fin(temp, 20) - 20)));
function tempWord(temp) {
    const t = fin(temp, 20);
    return t < WARM.lo ? 'too cold' : t > WARM.hi ? 'too warm' : 'in range';
}
/* ---------------------------------------------------------------- enlarging easel */
/** Paper sizes in millimetres (width × height, portrait). */
const PAPERS = /*#__PURE__*/ Object.freeze({ '5x7': [127, 178], '8x10': [203, 254], '11x14': [279, 356], a4: [210, 297] });
function paperSize(s) {
    const k = String(s ?? '').trim().toLowerCase();
    if (k in PAPERS)
        return [PAPERS[k][0], PAPERS[k][1]];
    const m = /^(\d{2,3})\s*[x×]\s*(\d{2,3})$/.exec(k);
    return m ? [clamp(+m[1], 60, 600), clamp(+m[2], 60, 600)] : [203, 254];
}
/** The widest an image can be on a side of `paper` mm with at least `border` mm each side, and never under 40 mm. */
const easelMax = (paper, border) => Math.max(40, Math.round(fin(paper, 203) - 2 * Math.max(0, fin(border, 5))));
/** The border each side for an image of `img` mm centred on `paper` mm. */
const borderOf = (paper, img) => r1((fin(paper, 0) - fin(img, 0)) / 2);
/* ---------------------------------------------------------------- paper trimmer */
/** The narrowest strip the trimmer cuts, mm. */
const TRIM_MIN = 10;
/** What is left of a sheet `len` mm long after a strip of `w` mm is cut off, or null when the strip does not fit. */
const afterCut = (len, w) => (Math.round(fin(w, 0)) >= TRIM_MIN && Math.round(fin(w, 0)) < Math.round(fin(len, 0)) ? Math.round(fin(len, 0)) - Math.round(fin(w, 0)) : null);
/* ---------------------------------------------------------------- paper safe */
/** A box of paper holds 1 to 100 sheets. */
const sheetsOf = (n) => Math.round(clamp(Number(n ?? 25), 0, 100));
const sheetWord = (n) => (n === 1 ? '1 sheet' : `${Math.max(0, Math.round(fin(n, 0)))} sheets`);

var css = ":is(usa-enlarger-timer,mo-enlarger-timer,usa-safelight,mo-safelight,usa-film-advance,mo-film-advance,usa-negative-carrier,mo-negative-carrier,usa-lens-aperture,mo-lens-aperture,usa-chem-thermometer,mo-chem-thermometer,usa-enlarging-easel,mo-enlarging-easel,usa-paper-trimmer,mo-paper-trimmer,usa-paper-safe,mo-paper-safe){display:inline-block;vertical-align:middle;min-width:0;max-width:100%}:is(usa-process-trays,mo-process-trays,usa-step-wedge,mo-step-wedge,usa-test-strip,mo-test-strip){display:block;min-width:0}.usa-dark{--dk-ink:var(--mo-kit-ink,#23262b);--dk-paper:var(--mo-kit-paper,#ffffff);--dk-accent:var(--mo-kit-accent,#2f6fde);--dk-safe:var(--usa-dark-safe,#e0782c);--dk-red:var(--usa-dark-red,#c8382c);--dk-steel:var(--usa-dark-steel,#8d949c);--dk-body:var(--usa-dark-body,#2a2d33);--dk-soft:var(--mo-kit-soft,color-mix(in srgb,var(--dk-ink) 5%,var(--dk-paper)));--dk-line:var(--mo-kit-line,color-mix(in srgb,var(--dk-ink) 14%,transparent));--dk-mute:color-mix(in srgb,var(--dk-ink) 56%,transparent);--dk-radius:var(--mo-kit-radius,18px);--dk-shadow:var(--mo-kit-shadow,0 1px 2px color-mix(in srgb,var(--dk-ink) 10%,transparent),0 12px 28px -16px color-mix(in srgb,var(--dk-ink) 40%,transparent));--dk-lcd:#ffcf7a;position:relative;box-sizing:border-box;display:inline-grid;justify-items:center;gap:10px;color:var(--dk-ink);font:inherit;-webkit-tap-highlight-color:transparent}.usa-dark *,.usa-dark *::before,.usa-dark *::after{box-sizing:border-box}:where(.usa-dark button){font:inherit;color:inherit;-webkit-appearance:none;appearance:none;background:none;border:0;margin:0;padding:0;cursor:pointer}.usa-dark :focus-visible{outline:2px solid var(--dk-accent);outline-offset:3px}.usa-dark[data-disabled]{opacity:.55}.usa-dark[data-disabled] *,.usa-dark [disabled]{cursor:not-allowed}.usa-dark .usa-field-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-dark-read{font-size:13px;color:var(--dk-mute);font-variant-numeric:tabular-nums;letter-spacing:.01em;text-align:center}.usa-dark-row{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}.usa-dark-btn{min-height:34px;padding:0 14px;border-radius:999px;background:var(--dk-soft);border:1px solid var(--dk-line);font-size:13px;font-weight:550;touch-action:manipulation;user-select:none}.usa-dark-btn:hover:not([disabled]){background:color-mix(in srgb,var(--dk-ink) 8%,var(--dk-paper))}.usa-dark-btn:is([disabled],[aria-disabled=\"true\"]){opacity:.45}.usa-dark-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums}[role=\"slider\"]:where(.usa-dark *){touch-action:none;user-select:none;cursor:grab}[role=\"slider\"]:where(.usa-dark *):active{cursor:grabbing}.usa-dark [data-mo-rest=\"glow\"]{animation:usa-dark-rest var(--mo-rest-period,5500ms) var(--mo-rest-delay,0ms) infinite}html[data-mo-breath=\"rest\"] .usa-dark [data-mo-rest]{--mo-rest-depth:.5}html:is([data-mo-breath=\"sleep\"],[data-mo-breath=\"still\"]) .usa-dark [data-mo-rest]{--mo-rest-depth:0;animation-play-state:paused}@keyframes usa-dark-rest{0%,100%{filter:brightness(calc(1 - .03 * var(--mo-rest-depth,1)));animation-timing-function:cubic-bezier(.45,0,.55,1)}40%{filter:brightness(calc(1 + .03 * var(--mo-rest-depth,1)));animation-timing-function:cubic-bezier(.3,.2,.1,1)}}.usa-enlarger-timer-body{display:grid;gap:10px;justify-items:center;padding:14px 18px;border-radius:16px;background:linear-gradient(color-mix(in srgb,var(--dk-body) 82%,#fff),var(--dk-body));color:#efe9de;box-shadow:var(--dk-shadow)}.usa-enlarger-timer-display{min-width:132px;padding:10px 14px;border-radius:10px;background:#120f0c;color:var(--dk-lcd);font:600 30px/1 ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;text-align:center;letter-spacing:.02em}.usa-enlarger-timer-display:focus-visible{outline-color:var(--dk-lcd)}.usa-enlarger-timer-stop{font:600 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.06em;color:color-mix(in srgb,var(--dk-lcd) 80%,transparent)}.usa-enlarger-timer-lamp{width:12px;height:12px;border-radius:50%;background:color-mix(in srgb,#fff 18%,transparent)}.usa-enlarger-timer[data-running] .usa-enlarger-timer-lamp{background:#fff7e2;box-shadow:0 0 10px #fff2c8}.usa-enlarger-timer .usa-dark-btn{background:color-mix(in srgb,#fff 10%,transparent);border-color:color-mix(in srgb,#fff 18%,transparent);color:#efe9de}.usa-safelight-housing{position:relative;width:130px;height:96px;border-radius:16px 16px 22px 22px;background:linear-gradient(color-mix(in srgb,var(--dk-body) 75%,#fff),var(--dk-body));display:grid;place-items:center;box-shadow:var(--dk-shadow)}.usa-safelight-lamp{width:96px;height:56px;border-radius:10px;background:color-mix(in srgb,var(--f,var(--dk-safe)) 22%,#1a1714);transition:background-color .01s}.usa-safelight[data-on] .usa-safelight-lamp{background:radial-gradient(ellipse at 50% 40%,color-mix(in srgb,var(--f,var(--dk-safe)) 55%,#fff),var(--f,var(--dk-safe)) 70%);box-shadow:0 0 26px color-mix(in srgb,var(--f,var(--dk-safe)) 55%,transparent)}.usa-safelight[data-filter=\"red\"]{--f:var(--dk-red)}.usa-safelight-switch{position:relative;width:46px;height:26px;border-radius:999px;background:color-mix(in srgb,var(--dk-ink) 16%,var(--dk-paper));border:1px solid var(--dk-line)}.usa-safelight-switch::after{content:\"\";position:absolute;top:2px;left:calc(2px + var(--k,0) * 20px);width:20px;height:20px;border-radius:50%;background:var(--dk-paper);box-shadow:0 1px 3px color-mix(in srgb,var(--dk-ink) 35%,transparent)}.usa-safelight-switch[aria-checked=\"true\"]{background:color-mix(in srgb,var(--f,var(--dk-safe)) 70%,var(--dk-paper))}.usa-safelight-filters{display:flex;gap:6px}.usa-safelight-filter{padding:6px 12px;border-radius:999px;border:1px solid var(--dk-line);font-size:12.5px}.usa-safelight-filter[aria-checked=\"true\"]{background:var(--dk-ink);color:var(--dk-paper);border-color:var(--dk-ink)}.usa-safelight[data-unsafe] .usa-dark-read{color:var(--dk-red)}.usa-process-trays{justify-items:stretch;width:100%;max-width:400px}.usa-process-trays-line{display:flex;gap:8px;justify-content:center}.usa-process-trays-tray{position:relative;flex:1 1 0;min-width:70px;height:66px;border-radius:10px;background:linear-gradient(color-mix(in srgb,var(--dk-ink) 6%,var(--dk-paper)),color-mix(in srgb,var(--dk-ink) 12%,var(--dk-paper)));border:1px solid var(--dk-line);display:grid;align-content:end;justify-items:center;padding:6px;font-size:11.5px;color:var(--dk-mute)}.usa-process-trays-tray[aria-current=\"step\"]{box-shadow:inset 0 0 0 2px var(--dk-accent);color:var(--dk-ink)}.usa-process-trays-tray[data-done]{color:var(--dk-ink)}.usa-process-trays-tray[data-done]::before{content:\"✓\";position:absolute;top:5px;right:7px;font-size:11px}.usa-process-trays-print{position:absolute;left:50%;top:8px;width:40px;height:28px;margin-left:-20px;border-radius:2px;background:#fbfaf7;box-shadow:0 1px 2px color-mix(in srgb,var(--dk-ink) 30%,transparent);overflow:hidden}.usa-process-trays-print::after{content:\"\";position:absolute;inset:4px;border-radius:1px;background:radial-gradient(circle at 34% 40%,#3b3a37 0 18%,transparent 19%),linear-gradient(160deg,#6c6a65,#2d2c29 70%);opacity:var(--img,0)}.usa-process-trays-time{font:600 18px/1 ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;text-align:center}.usa-film-advance-body{position:relative;width:190px;height:92px;border-radius:12px 12px 8px 8px;background:linear-gradient(color-mix(in srgb,var(--dk-steel) 70%,#fff),var(--dk-steel));box-shadow:var(--dk-shadow)}.usa-film-advance-window{position:absolute;left:24px;top:22px;width:44px;height:44px;border-radius:50%;background:#16181b;overflow:hidden;display:grid;place-items:center}.usa-film-advance-counter{font:700 15px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:#f4efe6;rotate:var(--a,0deg)}.usa-film-advance-lever{position:absolute;right:22px;top:16px;width:66px;height:18px;border-radius:9px;background:linear-gradient(#1d2024,#363a40);transform-origin:58px 9px;rotate:var(--l,0deg);touch-action:manipulation}.usa-film-advance-lever::after{content:\"\";position:absolute;right:4px;top:4px;width:10px;height:10px;border-radius:50%;background:#5b6068}.usa-step-wedge{justify-items:stretch;width:100%;max-width:420px}.usa-step-wedge-box{position:relative;padding:14px 12px 26px;border-radius:14px;background:#f6f3ea;border:1px solid var(--dk-line);box-shadow:inset 0 0 18px color-mix(in srgb,#fff 80%,transparent),var(--dk-shadow)}.usa-step-wedge-strip{display:flex;height:42px;border-radius:3px;overflow:hidden;border:1px solid color-mix(in srgb,#000 30%,transparent)}.usa-step-wedge-strip i{flex:1 1 0;background:color-mix(in srgb,#0c0c0c calc(var(--d) * 100%),#f6f3ea)}.usa-step-wedge-probe{position:absolute;left:calc(12px + (100% - 24px) * var(--x,0));top:8px;width:22px;height:62px;margin-left:-11px;border-radius:11px;border:2px solid var(--dk-accent);background:color-mix(in srgb,var(--dk-accent) 8%,transparent)}.usa-step-wedge-probe::after{content:\"\";position:absolute;left:50%;bottom:-10px;width:2px;height:8px;margin-left:-1px;background:var(--dk-accent)}.usa-negative-carrier-frame{position:relative;width:150px;height:150px;display:grid;place-items:center;border-radius:14px;background:linear-gradient(color-mix(in srgb,var(--dk-steel) 60%,#fff),var(--dk-steel));box-shadow:var(--dk-shadow)}.usa-negative-carrier-neg{width:108px;height:74px;border-radius:2px;background:#3a2a1c;rotate:var(--r,0deg);scale:var(--fx,1) 1;display:grid;place-items:center;overflow:hidden}.usa-negative-carrier-neg svg{width:100%;height:100%}.usa-negative-carrier-neg svg .shape{fill:#e9dccb}.usa-negative-carrier-neg svg .mark{fill:#d3b58f;font:700 20px/1 Georgia,serif}.usa-test-strip{justify-items:stretch;width:100%;max-width:420px}.usa-test-strip-paper{display:flex;padding:6px;border-radius:6px;background:#fbfaf7;border:1px solid var(--dk-line);box-shadow:var(--dk-shadow)}.usa-test-strip-band{flex:1 1 0;min-width:0;height:96px;display:grid;align-content:end;justify-items:center;padding-bottom:6px;background:color-mix(in srgb,#121212 calc(var(--d,0) * 100%),#fbfaf7);color:color-mix(in srgb,#fff calc(var(--d,0) * 100%),#333);font:600 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace}.usa-test-strip-band[aria-checked=\"true\"]{outline:2px solid var(--dk-accent);outline-offset:-2px}.usa-lens-aperture-barrel{position:relative;width:150px;height:150px;border-radius:50%;background:radial-gradient(circle,#101215 0 34%,#272a30 35% 60%,color-mix(in srgb,var(--dk-steel) 70%,#fff) 61%);box-shadow:var(--dk-shadow);display:grid;place-items:center}.usa-lens-aperture-ring{position:absolute;inset:0;border-radius:50%;rotate:var(--a,0deg)}.usa-lens-aperture-ring svg{width:100%;height:100%}.usa-lens-aperture-ring svg text{fill:#111;font:600 9px/1 ui-monospace,SFMono-Regular,Menlo,monospace;text-anchor:middle}.usa-lens-aperture-iris{width:calc(var(--i,.5) * 46px);height:calc(var(--i,.5) * 46px);border-radius:50%;background:radial-gradient(circle at 40% 36%,#6e7f94,#20262e)}.usa-lens-aperture-barrel::after{content:\"\";position:absolute;top:-8px;left:50%;border:6px solid transparent;border-top-color:var(--dk-red);margin-left:-6px}.usa-lens-aperture-f{font:650 18px/1 ui-monospace,SFMono-Regular,Menlo,monospace}.usa-chem-thermometer-glass{position:relative;width:46px;height:168px;border-radius:23px;background:var(--dk-paper);border:1px solid var(--dk-line);box-shadow:var(--dk-shadow)}.usa-chem-thermometer-glass svg{position:absolute;left:28px;top:12px;width:16px;height:120px}.usa-chem-thermometer-glass svg line{stroke:var(--dk-mute);stroke-width:1}.usa-chem-thermometer-column{position:absolute;left:16px;bottom:24px;width:8px;height:calc(10px + var(--h,0) * 120px);border-radius:4px;background:var(--dk-red)}.usa-chem-thermometer-glass::after{content:\"\";position:absolute;left:10px;bottom:8px;width:20px;height:20px;border-radius:50%;background:var(--dk-red)}.usa-chem-thermometer[data-out] .usa-dark-read{color:var(--dk-red)}.usa-enlarging-easel-base{position:relative;width:180px;height:var(--bh,226px);border-radius:6px;background:color-mix(in srgb,#f3c33c 70%,#fff);box-shadow:var(--dk-shadow);padding:0}.usa-enlarging-easel-paper{position:absolute;inset:0;border-radius:4px;background:#fbfaf7;border:1px solid var(--dk-line)}.usa-enlarging-easel-image{position:absolute;left:calc(50% - var(--w,80%) / 2);top:calc(50% - var(--h,80%) / 2);width:var(--w,80%);height:var(--h,80%);background:linear-gradient(160deg,#75736d,#2b2a27);border-radius:1px}.usa-enlarging-easel-blade{position:absolute;background:linear-gradient(color-mix(in srgb,var(--dk-steel) 50%,#fff),var(--dk-steel));border-radius:2px}.usa-enlarging-easel-blade[data-axis=\"w\"]{top:-6px;bottom:-6px;width:10px;left:calc(50% + var(--w,80%) / 2)}.usa-enlarging-easel-blade[data-axis=\"h\"]{left:-6px;right:-6px;height:10px;top:calc(50% + var(--h,80%) / 2)}.usa-enlarging-easel-corner{position:absolute;left:calc(50% + var(--w,80%) / 2 - 9px);top:calc(50% + var(--h,80%) / 2 - 9px);width:18px;height:18px;border-radius:50%;background:var(--dk-accent);border:2px solid var(--dk-paper);cursor:nwse-resize;touch-action:none}.usa-paper-trimmer-bed{position:relative;width:220px;height:120px;border-radius:10px;background:linear-gradient(color-mix(in srgb,#4f7c63 70%,#fff),#4f7c63);box-shadow:var(--dk-shadow);overflow:hidden}.usa-paper-trimmer-ruler{position:absolute;left:0;right:0;top:0;height:14px;background:repeating-linear-gradient(90deg,color-mix(in srgb,#fff 70%,transparent) 0 1px,transparent 1px 10px),color-mix(in srgb,#000 15%,transparent)}.usa-paper-trimmer-sheet{position:absolute;left:12px;top:28px;height:70px;width:calc((100% - 24px) * var(--len,1));border-radius:2px;background:#fbfaf7;border:1px solid var(--dk-line)}.usa-paper-trimmer-guide{position:absolute;top:16px;left:calc(12px + (100% - 24px) * var(--g,.2));width:16px;height:96px;margin-left:-8px;touch-action:none}.usa-paper-trimmer-guide::before{content:\"\";position:absolute;left:7px;top:0;bottom:0;border-left:2px dashed color-mix(in srgb,var(--dk-red) 80%,transparent)}.usa-paper-trimmer-arm{position:absolute;left:calc(12px + (100% - 24px) * var(--g,.2) - 2px);top:12px;width:4px;height:100px;border-radius:2px;background:#1c1f23;transform-origin:50% 0;rotate:var(--arm,-14deg)}.usa-paper-trimmer-strips{font:600 12px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--dk-mute)}.usa-paper-safe-box{position:relative;width:170px;height:112px;border-radius:10px;background:linear-gradient(#26292e,#15171a);box-shadow:var(--dk-shadow);overflow:visible}.usa-paper-safe-drawer{position:absolute;left:10px;right:10px;bottom:10px;height:44px;border-radius:7px;background:linear-gradient(#3a3e45,#2a2d33);translate:0 calc(var(--o,0) * 34px);display:grid;place-items:center;color:#e9e3d8;font-size:12px;font-weight:600}.usa-paper-safe-drawer::before{content:\"\";position:absolute;left:12px;right:12px;top:-8px;height:calc(var(--n,0) * 8px);max-height:30px;border-radius:2px;background:repeating-linear-gradient(#fbfaf7 0 2px,#ddd8cd 2px 3px);opacity:var(--o,0)}.usa-paper-safe-count{font-size:20px;font-weight:650;font-variant-numeric:tabular-nums}";

exports.F_STOPS = F_STOPS;
exports.PAPER_WORDS = PAPER_WORDS;
exports.SAFE_FILTERS = SAFE_FILTERS;
exports.TRIM_MIN = TRIM_MIN;
exports.WARM = WARM;
exports.afterCut = afterCut;
exports.bandShade = bandShade;
exports.bathAfter = bathAfter;
exports.borderOf = borderOf;
exports.counterAngle = counterAngle;
exports.css = css;
exports.densityAt = densityAt;
exports.devTimeAt = devTimeAt;
exports.easelMax = easelMax;
exports.fIndex = fIndex;
exports.fText = fText;
exports.filterIndex = filterIndex;
exports.frameLabel = frameLabel;
exports.imageUp = imageUp;
exports.isSafe = isSafe;
exports.mmss = mmss;
exports.orientText = orientText;
exports.paperOf = paperOf;
exports.paperSize = paperSize;
exports.parseTrays = parseTrays;
exports.radioKey = radioKey;
exports.sameExposure = sameExposure;
exports.secText = secText;
exports.sheetWord = sheetWord;
exports.sheetsOf = sheetsOf;
exports.stepAt = stepAt;
exports.stopText = stopText;
exports.stopTime = stopTime;
exports.stripTimes = stripTimes;
exports.tempWord = tempWord;
exports.thirdsRange = thirdsRange;
exports.transmission = transmission;
exports.turnQuarter = turnQuarter;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.9.0/dist/chunks/dark-kit-18-Bq6DKYvd.cjs.map