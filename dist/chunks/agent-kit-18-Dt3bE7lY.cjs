'use strict';

var lineLoops18 = require('./line-loops-18-Tf8q8dyy.cjs');

/**
 * 18.0 agent kit: the timing maths shared by `<mo-agent-run>`, `<mo-dot-matrix-gen>` and `<mo-agent-desk>`, rebuilt
 * from agent and generation clips shared by 观默 (@guanmo_ai) on X. Stages are `Name:seconds[:loop]` parts joined by
 * `|`; a run walks through them on a clock. Pure functions, no DOM.
 */
const GUESS = [
    [/search|find|look/i, 'searching'], [/read|scan|parse/i, 'reading'], [/plan|outline|map/i, 'connecting'], [/draft|writ|typ|compos/i, 'typing'],
    [/check|verif|test|review/i, 'scanning'], [/polish|final|shin|finish/i, 'shining'], [/think|understand|reason/i, 'focusing'],
    [/send|deliver|ship/i, 'sending'], [/sync|fetch|download|load/i, 'downloading'], [/code|build|compil/i, 'turning'],
];
/** A loop icon that fits a stage word (`Searching` → `searching`). */
function stageLoop(name) {
    for (const [re, l] of GUESS)
        if (re.test(name))
            return l;
    return 'orbiting';
}
const DEFAULT_STAGES = 'Understanding:0.8|Searching:1.6|Reading:1.4|Planning:1.1|Drafting:1.5|Checking:0.8|Polishing:0.6';
/** Parse `Name:seconds[:loop]|…` (at most 12 stages; seconds 0.1–30, default 1). */
function parseStages(v, fallback = DEFAULT_STAGES) {
    const src = String(v ?? '').trim() || fallback;
    const out = [];
    for (const part of src.split('|')) {
        const [rawName, rawSec, rawLoop] = part.split(':').map((s) => s.trim());
        if (!rawName)
            continue;
        const n = Number(rawSec);
        const seconds = Number.isFinite(n) && n > 0 ? Math.min(30, Math.max(0.1, n)) : 1;
        out.push({ name: rawName.slice(0, 40), seconds, loop: rawLoop ? lineLoops18.lineLoopName(rawLoop, stageLoop(rawName)) : stageLoop(rawName) });
        if (out.length >= 12)
            break;
    }
    return out.length ? out : parseStages(fallback, DEFAULT_STAGES);
}
/** Total run time in seconds, rounded to tenths. */
function totalSeconds(stages) {
    return Math.round(stages.reduce((s, x) => s + x.seconds, 0) * 10) / 10;
}
/** Where a run is after `elapsed` seconds: the stage index (stages.length when done) and the fraction of that stage. */
function stageAt(stages, elapsed) {
    let t = Math.max(0, elapsed);
    for (let i = 0; i < stages.length; i++) {
        if (t < stages[i].seconds)
            return { index: i, within: t / stages[i].seconds };
        t -= stages[i].seconds;
    }
    return { index: stages.length, within: 1 };
}
/** `1.6s`, `12s`. */
function formatSeconds(s) {
    const v = Math.max(0, s);
    return v >= 10 ? `${Math.round(v)}s` : `${(Math.round(v * 10) / 10).toFixed(1)}s`;
}
/* ---- dot matrix generation ---- */
const GEN_STAGES = 'Imagining:2|Sketching:2.5|Denoising:3|Refining:2.5|Upscaling:2';
/** A tiny seeded random (mulberry32). */
function seeded(seed) {
    let a = seed >>> 0 || 1;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
/** 8 × 8 target pictures the matrix resolves into. */
const MATRIX_SCENES = /*#__PURE__*/ Object.freeze({
    heart: '.##..##.########################.######...####.....##...........',
    star: '...##......##...########.######...####...##..##.##....##........',
    smile: '..####...######.##.##.############.##.##.#....#..#....#...####..',
    sun: '#..##..#.#.##.#...####..########..####...#.##.#.#..##..#........',
    flower: '..#..#..#.####.#.##..##..######...####......##.....####....##...',
    bolt: '....###....###....###....######....###....###....##.....#.......',
});
function matrixScene(v) {
    const s = String(v ?? '').trim().toLowerCase();
    return MATRIX_SCENES[s] ?? MATRIX_SCENES.heart;
}
/**
 * The 64 LED levels (0…1) of a generation at progress `p` (0…1): noise that slowly settles into `scene`. Early frames
 * flicker at random, the middle drifts toward the picture, the end is the picture with a soft glow sweep.
 */
function matrixFrame(scene, p, frame) {
    const rand = seeded(1 + Math.floor(frame));
    const q = Math.max(0, Math.min(1, p));
    const out = [];
    for (let i = 0; i < 64; i++) {
        const target = scene[i] === '#' ? 1 : 0;
        const noise = rand();
        const mix = q < 0.2 ? 0 : Math.min(1, (q - 0.2) / 0.65);
        let v = noise * (1 - mix) + target * mix;
        if (q >= 0.999)
            v = target;
        else if (mix > 0.4 && noise > 0.85)
            v = Math.max(v, 0.7);
        out.push(Math.round(v * 100) / 100);
    }
    return out;
}

exports.DEFAULT_STAGES = DEFAULT_STAGES;
exports.GEN_STAGES = GEN_STAGES;
exports.MATRIX_SCENES = MATRIX_SCENES;
exports.formatSeconds = formatSeconds;
exports.matrixFrame = matrixFrame;
exports.matrixScene = matrixScene;
exports.parseStages = parseStages;
exports.seeded = seeded;
exports.stageAt = stageAt;
exports.stageLoop = stageLoop;
exports.totalSeconds = totalSeconds;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/chunks/agent-kit-18-Dt3bE7lY.cjs.map