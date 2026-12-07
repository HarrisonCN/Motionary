'use strict';

/**
 * 17.32 helpers shared by the everyday-machine widgets (calculator, ticket-dispenser, scoreboard, stopwatch,
 * elevator-panel, vending-machine, traffic-light, thermostat, tic-tac-toe, peg-board, drum-pad, music-box). Pure
 * functions with no DOM access, so they are easy to test. Original Motionary designs after machines met every day;
 * nothing is taken from another library or site. Docs: docs/everyday-machines-17-32.md, demo
 * showcase/everyday-machines.html.
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
/** Rounds to `d` decimals; never returns -0. */
const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d + 0;
const pad = (n, w) => String(Math.max(0, Math.floor(n))).padStart(w, '0');
/** A fresh calculator showing 0. */
const calcInit = () => ({ display: '0', acc: null, op: null, fresh: true, error: false, last: null });
/** A number as a calculator shows it: at most 12 significant digits, no float noise (0.1 + 0.2 → `0.3`), exponent
 *  form for very large or very small numbers, `Error` for anything that is not finite. */
function calcFormat(n) {
    if (!Number.isFinite(n))
        return 'Error';
    if (n === 0)
        return '0';
    const a = Math.abs(n);
    if (a >= 1e12 || a < 1e-9)
        return n.toExponential(6).replace(/\.?0+e/, 'e').replace('e+', 'e');
    return String(Number(n.toPrecision(12)) + 0);
}
const OPS = {
    '+': (a, b) => a + b,
    '-': (a, b) => a - b,
    '×': (a, b) => a * b,
    '÷': (a, b) => (b === 0 ? NaN : a / b),
};
/** The key a keyboard key stands for on the calculator (`*` → `×`, `/` → `÷`, `Enter` → `=`, `Escape` → `C`,
 *  `Backspace` → `⌫`), or `null`. */
function calcKey(key) {
    if (/^[0-9.]$/.test(key))
        return key;
    if (key === ',')
        return '.';
    const map = { '+': '+', '-': '-', '*': '×', x: '×', '×': '×', '/': '÷', '÷': '÷', '=': '=', Enter: '=', Escape: 'C', c: 'C', C: 'C', Delete: 'C', Backspace: '⌫', '⌫': '⌫', '%': '%', F9: '±', '±': '±' };
    return map[key] ?? null;
}
/** Presses one key on the calculator and returns the new state (the old one is not changed). Keys: `0`–`9`, `.`,
 *  `+ - × ÷`, `=`, `C` (clear), `⌫` (delete a digit), `±` (sign) and `%` (a hundredth). Operations run left to right,
 *  like a pocket calculator: 2 + 3 × 4 = 20. Division by zero shows Error until C or a digit. */
function calcStep(s, key) {
    const k = calcKey(key) ?? key;
    const n = { ...s, last: s.last ? { ...s.last } : null };
    if (k === 'C')
        return calcInit();
    if (s.error) {
        if (/^[0-9.]$/.test(k))
            return calcStep(calcInit(), k);
        return s;
    }
    const fail = () => ({ ...calcInit(), display: 'Error', error: true });
    if (/^[0-9.]$/.test(k)) {
        if (n.fresh) {
            n.display = k === '.' ? '0.' : k;
            n.fresh = false;
        }
        else if (k === '.') {
            if (!n.display.includes('.'))
                n.display += '.';
        }
        else if (n.display === '0')
            n.display = k;
        else if (n.display === '-0')
            n.display = '-' + k;
        else if (n.display.replace(/[-.]/g, '').length < 12)
            n.display += k;
        return n;
    }
    if (k === '⌫') {
        if (n.fresh)
            return s;
        n.display = n.display.slice(0, -1);
        if (n.display === '' || n.display === '-')
            n.display = '0';
        return n;
    }
    if (k === '±') {
        n.display = n.display.startsWith('-') ? n.display.slice(1) : n.display === '0' ? '0' : '-' + n.display;
        return n;
    }
    if (k === '%') {
        n.display = calcFormat(Number(n.display) / 100);
        n.fresh = true;
        return n;
    }
    if (OPS[k]) {
        if (n.op && !n.fresh) {
            const r = OPS[n.op](n.acc ?? 0, Number(n.display));
            if (!Number.isFinite(r))
                return fail();
            n.acc = Number(r.toPrecision(12));
            n.display = calcFormat(r);
        }
        else if (!n.op || n.acc === null)
            n.acc = Number(n.display);
        n.op = k;
        n.fresh = true;
        return n;
    }
    if (k === '=') {
        let a;
        let op;
        let b;
        if (n.op) {
            a = n.acc ?? 0;
            op = n.op;
            b = Number(n.display);
        }
        else if (n.last) {
            a = Number(n.display);
            op = n.last.op;
            b = n.last.b;
        }
        else
            return { ...n, fresh: true };
        const r = OPS[op](a, b);
        if (!Number.isFinite(r))
            return fail();
        return { display: calcFormat(r), acc: null, op: null, fresh: true, error: false, last: { op, b } };
    }
    return s;
}
/** Presses a run of keys from a fresh calculator (`'12+7='` → `19`), for scripts and tests. */
const calcRun = (keys) => [...keys].reduce(calcStep, calcInit());
/* ---------------------------------------------------------------- ticket dispenser */
/** A ticket number as printed: the prefix and the number padded to `digits` (`ticketLabel(7, 'A', 3)` → `A007`).
 *  Numbers wrap after the largest that fits, as the paper roll does (999 → 1). */
function ticketLabel(n, prefix = '', digits = 3) {
    const w = clamp(Math.round(fin(digits, 3)), 1, 6);
    const top = 10 ** w - 1;
    const v = Math.round(fin(n, 0));
    return prefix + pad(v <= 0 ? 0 : ((v - 1) % top) + 1, w);
}
/** How many people are ahead of ticket `mine` while `serving` is being served, and the wait in whole minutes at
 *  `perMinutes` minutes each. */
function queueAhead(mine, serving, perMinutes = 2) {
    const ahead = Math.max(0, Math.round(fin(mine, 0)) - Math.round(fin(serving, 0)) - 1);
    return { ahead, minutes: Math.ceil(ahead * Math.max(0, fin(perMinutes, 2))) };
}
/* ---------------------------------------------------------------- scoreboard */
/** The digits of a score for flip cards, padded to `width` (`scoreDigits(7, 2)` → `['0', '7']`); scores below 0
 *  read 0 and very large ones keep all their digits. */
const scoreDigits = (n, width = 2) => pad(Math.max(0, Math.round(fin(n, 0))), clamp(Math.round(fin(width, 2)), 1, 4)).split('');
/** The point buttons of a scoreboard from text such as `1 2 3`: whole numbers 1–99, in order, at most 4. */
function parseScorePoints(text) {
    const out = String(text ?? '')
        .split(/[\s,|]+/)
        .map((t) => Math.round(Number(t)))
        .filter((v) => Number.isFinite(v) && v >= 1 && v <= 99);
    return out.length ? [...new Set(out)].slice(0, 4) : [1];
}
/** Which side leads: `home`, `away` or `tie`. */
const scoreLead = (home, away) => (home > away ? 'home' : away > home ? 'away' : 'tie');
/* ---------------------------------------------------------------- stopwatch */
/** Elapsed time as a stopwatch face: `m:ss.cc` under an hour, `h:mm:ss.cc` after (centiseconds, rounded down). */
function stopwatchFace(ms) {
    const cs = Math.floor(Math.max(0, fin(ms, 0)) / 10);
    const h = Math.floor(cs / 360000);
    const m = Math.floor(cs / 6000) % 60;
    const s = Math.floor(cs / 100) % 60;
    const c = cs % 100;
    return (h ? `${h}:${pad(m, 2)}` : String(m)) + `:${pad(s, 2)}.${pad(c, 2)}`;
}
/** The fastest and slowest of a list of lap times (indexes), or -1 for both with fewer than two laps. */
function lapMarks(laps) {
    if (laps.length < 2)
        return { best: -1, worst: -1 };
    let best = 0;
    let worst = 0;
    laps.forEach((t, i) => {
        if (t < laps[best])
            best = i;
        if (t > laps[worst])
            worst = i;
    });
    return { best, worst };
}
/* ---------------------------------------------------------------- elevator */
/** The floors of an elevator from text such as `B1 1 2 3 4` (lowest first; 2–16 labels of at most 3 characters). */
function parseFloors(text) {
    const out = String(text ?? '')
        .split(/[\s,|]+/)
        .map((t) => t.trim().slice(0, 3))
        .filter(Boolean);
    return out.length >= 2 ? [...new Set(out)].slice(0, 16) : ['1', '2', '3', '4', '5'];
}
/** Where an elevator at floor index `at`, moving in `dir` (1 up, -1 down, 0 idle), goes next among the requested
 *  floors: it keeps its direction while there are calls ahead, then turns round (the common "look" rule). An idle car
 *  goes to the nearest call, upward on a tie. `null` when nothing is requested. */
function nextStop(at, dir, requests) {
    const rs = [...new Set(requests)].filter((r) => Number.isInteger(r)).sort((a, b) => a - b);
    if (!rs.length)
        return null;
    if (rs.includes(at))
        return { floor: at, dir };
    const up = rs.filter((r) => r > at);
    const down = rs.filter((r) => r < at).reverse();
    if (dir > 0 && up.length)
        return { floor: up[0], dir: 1 };
    if (dir < 0 && down.length)
        return { floor: down[0], dir: -1 };
    if (dir > 0)
        return { floor: down[0], dir: -1 };
    if (dir < 0)
        return { floor: up[0], dir: 1 };
    if (!down.length || (up.length && up[0] - at <= at - down[0]))
        return { floor: up[0], dir: 1 };
    return { floor: down[0], dir: -1 };
}
/** The slots of a vending machine from text such as `Water:1.5|Cola:2:0` (name, price and an optional stock, 3 if
 *  left out), coded row by row as A1, A2, A3, B1… with `cols` slots to a row. At most 12 slots. */
function parseItems(text, cols = 3) {
    const c = clamp(Math.round(fin(cols, 3)), 1, 6);
    return String(text ?? '')
        .split('|')
        .map((t) => t.split(':').map((p) => p.trim()))
        .filter((p) => p[0])
        .slice(0, 12)
        .map((p, i) => ({
        code: String.fromCharCode(65 + Math.floor(i / c)) + String((i % c) + 1),
        name: p[0].slice(0, 24),
        price: Math.max(0, round(Number(p[1]) || 0)),
        stock: p[2] === undefined || p[2] === '' ? 3 : clamp(Math.round(Number(p[2]) || 0), 0, 99),
    }));
}
/** Whether a slot can be sold with `credit` in the machine: `ok`, `short` (not enough money), `empty` (sold out). */
const vendCheck = (credit, item) => item.stock <= 0 ? 'empty' : round(credit) + 1e-9 < item.price ? 'short' : 'ok';
/** The coins to give `amount` back with, largest first, from the coin values the machine takes; counted in cents so
 *  that 0.1 + 0.2 never goes wrong. What cannot be made from them is left out. */
function changeCoins(amount, coins) {
    let left = Math.round(Math.max(0, fin(amount, 0)) * 100);
    const cs = [...new Set(coins.map((c) => Math.round(fin(c, 0) * 100)).filter((c) => c > 0))].sort((a, b) => b - a);
    const out = [];
    for (const c of cs)
        while (left >= c && out.length < 50) {
            out.push(c / 100);
            left -= c;
        }
    return out;
}
/** A price or credit with two decimals and an optional currency sign before it (`money(2.5, '¥')` → `¥2.50`). */
const money = (n, sign = '') => sign + round(Math.max(0, fin(n, 0))).toFixed(2);
/* ---------------------------------------------------------------- traffic light */
/** The seconds of the green, yellow and red (walk) phases from text such as `8 2 6` (each 1–120). */
function parseTimes(text) {
    const d = [8, 2, 6];
    String(text ?? '')
        .split(/[\s,|]+/)
        .slice(0, 3)
        .forEach((t, i) => {
        const v = Number(t);
        if (Number.isFinite(v) && v > 0)
            d[i] = clamp(round(v, 1), 1, 120);
    });
    return d;
}
/** Where a light cycling green → yellow → red is `ms` after green came on, with the seconds left in that phase
 *  (rounded up), for a light that keeps cycling. */
function lightPhase(ms, times) {
    const t = times.map((s) => s * 1000);
    const total = t[0] + t[1] + t[2];
    let x = ((Math.max(0, fin(ms, 0)) % total) + total) % total;
    const names = ['green', 'yellow', 'red'];
    for (let i = 0; i < 3; i++) {
        if (x < t[i])
            return { phase: names[i], left: Math.ceil((t[i] - x) / 1000) };
        x -= t[i];
    }
    return { phase: 'green', left: Math.ceil(t[0] / 1000) };
}
/* ---------------------------------------------------------------- thermostat */
/** The angle on a thermostat dial, in degrees clockwise from straight down, of `value` between `min` and `max` on a
 *  dial that sweeps 270°: `min` at 45°, `max` at 315°. */
const thermoAngle = (value, min, max) => round(45 + (max > min ? clamp((fin(value, min) - min) / (max - min), 0, 1) : 0) * 270);
/** The dial value under a pointer at (`dx`, `dy`) from the dial's centre (screen coordinates, y down), snapped to
 *  `step`; the dead zone at the bottom goes to the nearer end. */
function thermoValue(dx, dy, min, max, step = 0.5) {
    // angle clockwise from straight down
    let a = (Math.atan2(-fin(dx, 0), fin(dy, 1)) * 180) / Math.PI;
    if (a < 0)
        a += 360;
    // the gap at the bottom: the left half belongs to the low end, the right half to the high end
    if (a < 45)
        a = 45;
    if (a > 315)
        a = 315;
    const raw = min + ((a - 45) / 270) * (max - min);
    const s = step > 0 ? step : 0.5;
    return round(clamp(Math.round(raw / s) * s, min, max), 2);
}
/** The room temperature `ms` later, moving toward `target` at `perMinute` degrees a minute and stopping on it. */
function thermoDrift(current, target, ms, perMinute = 0.5) {
    const c = fin(current, 20);
    const t = fin(target, c);
    const by = (Math.max(0, fin(ms, 0)) / 60000) * Math.max(0, fin(perMinute, 0.5));
    return round(c < t ? Math.min(t, c + by) : Math.max(t, c - by), 3);
}
/** What the thermostat is doing: `heat` below the target by more than `band`, `cool` above it, otherwise `idle`. */
const thermoMode = (current, target, band = 0.3) => current < target - band ? 'heat' : current > target + band ? 'cool' : 'idle';
/** Celsius to the unit shown: `C` as is, `F` converted, one decimal. */
const tempIn = (c, unit) => round(unit === 'F' ? (fin(c, 0) * 9) / 5 + 32 : fin(c, 0), 1);
/* ---------------------------------------------------------------- tic-tac-toe */
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
/** The winner of a tic-tac-toe board (nine cells of `x`, `o` or ``), with the winning line; `draw` when the board is
 *  full with no line, `null` while play goes on. */
function tttWinner(board) {
    for (const l of LINES) {
        const v = board[l[0]];
        if ((v === 'x' || v === 'o') && v === board[l[1]] && v === board[l[2]])
            return { winner: v, line: l.slice() };
    }
    return board.length === 9 && board.every((c) => c === 'x' || c === 'o') ? { winner: 'draw', line: [] } : null;
}
/** Whose turn it is on a board where `x` moves first. */
const tttTurn = (board) => (board.filter((c) => c === 'x').length > board.filter((c) => c === 'o').length ? 'o' : 'x');
/** The best cell for `player` by full minimax (it never loses), preferring the quickest win and the slowest loss;
 *  among equal cells the centre, then corners, then edges. -1 when the game is over. */
function tttBest(board, player) {
    if (tttWinner(board))
        return -1;
    const other = player === 'x' ? 'o' : 'x';
    const score = (b, turn, depth) => {
        const w = tttWinner(b);
        if (w)
            return w.winner === 'draw' ? 0 : w.winner === player ? 10 - depth : depth - 10;
        let best = turn === player ? -Infinity : Infinity;
        for (let i = 0; i < 9; i++) {
            if (b[i])
                continue;
            b[i] = turn;
            const s = score(b, turn === 'x' ? 'o' : 'x', depth + 1);
            b[i] = '';
            best = turn === player ? Math.max(best, s) : Math.min(best, s);
        }
        return best;
    };
    const order = [4, 0, 2, 6, 8, 1, 3, 5, 7];
    let best = -1;
    let bestScore = -Infinity;
    const b = board.slice(0, 9).map((c) => (c === 'x' || c === 'o' ? c : ''));
    for (const i of order) {
        if (b[i])
            continue;
        b[i] = player;
        const s = score(b, other, 1);
        b[i] = '';
        if (s > bestScore) {
            bestScore = s;
            best = i;
        }
    }
    return best;
}
/* ---------------------------------------------------------------- peg board */
/** A peg board as text: one line a row, `.` for an empty hole and `1`–`9` for a colour. */
const pegEncode = (grid, cols) => {
    const rows = [];
    for (let i = 0; i < grid.length; i += cols)
        rows.push(grid.slice(i, i + cols).map((v) => (v > 0 ? String(v) : '.')).join(''));
    return rows.join('\n');
};
/** Reads a peg board written by `pegEncode` (also with `/` between rows) into `cols × rows` colour numbers, 0 for
 *  empty; colours above `colours` are dropped. */
function pegDecode(text, cols, rows, colours = 9) {
    const lines = String(text ?? '').split(/[\n/]/);
    const out = [];
    for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
            const v = Number((lines[r] ?? '')[c]);
            out.push(Number.isInteger(v) && v >= 1 && v <= colours ? v : 0);
        }
    return out;
}
/** The holes on a straight line between two holes (both included), so a fast stroke leaves no gaps. */
function pegLine(a, b, cols) {
    let x0 = a % cols;
    let y0 = Math.floor(a / cols);
    const x1 = b % cols;
    const y1 = Math.floor(b / cols);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    const out = [];
    for (let n = 0; n < 400; n++) {
        out.push(y0 * cols + x0);
        if (x0 === x1 && y0 === y1)
            break;
        const e2 = 2 * err;
        if (e2 >= dy) {
            err += dy;
            x0 += sx;
        }
        if (e2 <= dx) {
            err += dx;
            y0 += sy;
        }
    }
    return out;
}
/* ---------------------------------------------------------------- drum pad */
/** The computer keys that play a 4 × 4 pad, row by row: 1 2 3 4 / Q W E R / A S D F / Z X C V. */
const PAD_KEYS = ['1', '2', '3', '4', 'q', 'w', 'e', 'r', 'a', 's', 'd', 'f', 'z', 'x', 'c', 'v'];
/** The pad a computer key plays, or -1. */
const padKey = (key) => PAD_KEYS.indexOf(String(key).toLowerCase());
/** How a drum sound is made: a tone that falls from `freq` to `to` Hz, noise through a filter at `freq` Hz, or both,
 *  fading over `decay` seconds. Unknown names get a short tone pitched from the name. */
function drumVoice(name) {
    const n = String(name).toLowerCase();
    const table = {
        kick: { tone: true, noise: false, freq: 150, to: 45, decay: 0.45 },
        snare: { tone: true, noise: true, freq: 220, to: 180, decay: 0.22 },
        hat: { tone: false, noise: true, freq: 8000, to: 8000, decay: 0.06 },
        'open hat': { tone: false, noise: true, freq: 7000, to: 7000, decay: 0.32 },
        clap: { tone: false, noise: true, freq: 1500, to: 1500, decay: 0.18 },
        rim: { tone: true, noise: false, freq: 1700, to: 1600, decay: 0.05 },
        tom: { tone: true, noise: false, freq: 200, to: 120, decay: 0.3 },
        'low tom': { tone: true, noise: false, freq: 130, to: 80, decay: 0.38 },
        cowbell: { tone: true, noise: false, freq: 800, to: 790, decay: 0.25 },
        shaker: { tone: false, noise: true, freq: 5000, to: 5000, decay: 0.1 },
        crash: { tone: false, noise: true, freq: 6000, to: 6000, decay: 0.9 },
        clave: { tone: true, noise: false, freq: 2500, to: 2450, decay: 0.07 },
    };
    if (table[n])
        return { ...table[n] };
    let h = 0;
    for (const ch of n)
        h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const f = 120 + (h % 880);
    return { tone: true, noise: false, freq: f, to: round(f * 0.7), decay: 0.2 };
}
/** The pad names from text such as `kick|snare|hat` (1–16 pads; the default kit when empty). */
function parsePads(text) {
    const out = String(text ?? '')
        .split('|')
        .map((t) => t.trim().slice(0, 16))
        .filter(Boolean)
        .slice(0, 16);
    return out.length ? out : ['kick', 'snare', 'hat', 'open hat', 'low tom', 'tom', 'clap', 'rim', 'cowbell', 'shaker', 'clave', 'crash'];
}
/* ---------------------------------------------------------------- music box */
/** The pins of a music box drum as text: one line per note from the highest down, `x` for a pin and `.` for none. */
const pinsEncode = (pins) => pins.map((row) => row.map((p) => (p ? 'x' : '.')).join('')).join('\n');
/** Reads pins written by `pinsEncode` (also with `/` between rows) for `notes` rows and `steps` columns. */
function pinsDecode(text, notes, steps) {
    const lines = String(text ?? '').split(/[\n/]/);
    return Array.from({ length: notes }, (_, r) => Array.from({ length: steps }, (_, c) => /[xX1#*]/.test((lines[r] ?? '')[c] ?? '')));
}
/** The milliseconds per step of a music box at `tempo` beats a minute, two steps to the beat (eighth notes). */
const stepMs = (tempo) => Math.round(30000 / clamp(fin(tempo, 120), 30, 300));
/** The notes whose pins sit at `step` (row indexes). */
const pinsAt = (pins, step) => pins.map((row, r) => (row[step] ? r : -1)).filter((r) => r >= 0);

var css = ":is(usa-calculator,mo-calculator,usa-ticket-dispenser,mo-ticket-dispenser,usa-stopwatch,mo-stopwatch,usa-traffic-light,mo-traffic-light,usa-thermostat,mo-thermostat,usa-tic-tac-toe,mo-tic-tac-toe,usa-drum-pad,mo-drum-pad){display:inline-block;vertical-align:middle;min-width:0;max-width:100%}:is(usa-scoreboard,mo-scoreboard,usa-elevator-panel,mo-elevator-panel,usa-vending-machine,mo-vending-machine,usa-peg-board,mo-peg-board,usa-music-box,mo-music-box){display:block;min-width:0}.usa-machine{--mk-ink:var(--mo-kit-ink,#26282c);--mk-paper:var(--mo-kit-paper,#ffffff);--mk-accent:var(--mo-kit-accent,#2f6fde);--mk-soft:var(--mo-kit-soft,color-mix(in srgb,var(--mk-ink) 6%,var(--mk-paper)));--mk-line:var(--mo-kit-line,color-mix(in srgb,var(--mk-ink) 14%,transparent));--mk-mute:color-mix(in srgb,var(--mk-ink) 55%,transparent);--mk-radius:var(--mo-kit-radius,18px);--mk-shadow:var(--mo-kit-shadow,0 10px 24px -14px color-mix(in srgb,var(--mk-ink) 45%,transparent));--mk-bw:var(--mo-kit-border-width,1px);--mk-bs:var(--mo-kit-border-style,solid);--ok:#2f9e5b;box-sizing:border-box;color:var(--mk-ink);font:inherit;-webkit-tap-highlight-color:transparent}.usa-machine *,.usa-machine *::before,.usa-machine *::after{box-sizing:border-box}:where(.usa-machine button){font:inherit;color:inherit;-webkit-appearance:none;appearance:none;background:none;border:0;margin:0;padding:0;cursor:pointer}.usa-machine :focus-visible{outline:2px solid var(--mk-accent);outline-offset:3px}.usa-machine [disabled],.usa-machine[data-disabled]{cursor:not-allowed}.usa-machine[data-disabled]{opacity:.55}.usa-machine-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-machine-pill{padding:6px 12px;border-radius:999px;background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line);font-size:.78em;line-height:1.3}.usa-machine-pill[aria-pressed=\"true\"]{background:var(--mk-ink);color:var(--mk-paper)}.usa-machine-pill:disabled{opacity:.45}.usa-machine-mono{font-family:ui-monospace,'SF Mono',Menlo,monospace;font-variant-numeric:tabular-nums}.usa-calc{--body:var(--usa-calculator-body,#1f2125);display:inline-grid;gap:8px;width:248px;max-width:100%;padding:16px;border-radius:22px;background:var(--body);color:#f4f4f2;box-shadow:var(--mk-shadow)}.usa-calc-memo{min-height:1em;font-size:11px;text-align:right;color:#a4a7ad}.usa-calc-screen{display:block;padding:8px 12px;border-radius:10px;background:var(--usa-calculator-screen,#c9d3bf);color:#22281f;font-size:30px;line-height:1.2;text-align:right;overflow:hidden;white-space:nowrap;text-overflow:clip;box-shadow:inset 0 2px 6px rgb(0 0 0 / .35)}.usa-calc[data-error] .usa-calc-screen{color:#9a2f22}.usa-calc-keys{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.usa-calc-key{aspect-ratio:1;border-radius:50%;background:#3a3d43;font-size:20px;font-weight:500;box-shadow:0 2px 0 #121315;transition:transform .06s,background .06s}.usa-calc-key[data-kind=\"fn\"]{background:#a5a8ae;color:#1f2125}.usa-calc-key[data-kind=\"op\"],.usa-calc-key[data-kind=\"eq\"]{background:var(--mk-accent);color:#fff}.usa-calc-key[data-kind=\"op\"][aria-pressed=\"true\"]{background:#fff;color:var(--mk-accent)}.usa-calc-key[data-down]{transform:translateY(2px);box-shadow:0 0 0 #121315;filter:brightness(1.25)}.usa-calc-key[data-wide]{grid-column:span 1}.usa-ticket{display:inline-grid;grid-template-columns:auto auto;grid-template-areas:'sign box' 'call wait';gap:12px 16px;align-items:center}.usa-ticket-sign{grid-area:sign;display:grid;justify-items:center;gap:4px;min-width:130px;padding:12px 16px;border-radius:12px;background:var(--usa-ticket-sign,#121315);color:#ffb340;box-shadow:var(--mk-shadow)}.usa-ticket-cap{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#8e9095}.usa-ticket-now{font-size:34px;font-weight:700;letter-spacing:.06em;text-shadow:0 0 10px rgb(255 179 64 / .55)}.usa-ticket-sign[data-flash]{animation:usa-ticket-flash .5s 2}@keyframes usa-ticket-flash{50%{background:#3a2a10}}.usa-ticket-box{grid-area:box;position:relative;display:grid;justify-items:center;gap:10px;padding:14px 16px 16px;border-radius:18px 18px 14px 14px;background:var(--usa-ticket-body,#d64032);box-shadow:var(--mk-shadow)}.usa-ticket-slot{position:relative;width:110px;height:64px;overflow:hidden;border-radius:6px;background:linear-gradient(#1b1b1d 0 8px,transparent 8px)}.usa-ticket-paper{position:absolute;left:14px;right:14px;top:-56px;height:56px;display:grid;place-items:center;border-radius:0 0 4px 4px;background:var(--usa-ticket-paper,#fbf7ec);color:#26282c;font-family:ui-monospace,'SF Mono',Menlo,monospace;font-size:22px;font-weight:700;box-shadow:0 2px 4px rgb(0 0 0 / .25);transition:top .35s cubic-bezier(.3,1.3,.5,1)}.usa-ticket-paper[data-out]{top:6px}.usa-ticket-paper:empty{visibility:hidden}.usa-ticket-take{padding:8px 14px;border-radius:999px;background:#fff;color:#b02a1f;font-weight:700;font-size:.85em;box-shadow:0 3px 0 #8f2218;transition:transform .06s,box-shadow .06s}.usa-ticket-take:active{transform:translateY(2px);box-shadow:0 1px 0 #8f2218}.usa-ticket>.usa-machine-pill{grid-area:call;justify-self:center}.usa-ticket-wait{grid-area:wait;justify-self:center;font-size:.8em;color:var(--mk-mute)}.usa-score-board{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center;padding:16px;border-radius:var(--mk-radius);background:var(--usa-scoreboard-body,#17181b);color:#f2f2f0;box-shadow:var(--mk-shadow)}.usa-score-team{display:grid;justify-items:center;gap:8px;min-width:0}.usa-score-name{font-size:.8em;letter-spacing:.1em;text-transform:uppercase;color:#a4a7ad;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.usa-score-team[data-lead] .usa-score-name{color:#ffcf4a}.usa-score-cards{display:flex;gap:4px;perspective:400px}.usa-score-card{position:relative;display:grid;place-items:center;width:44px;height:62px;border-radius:7px;background:var(--usa-scoreboard-card,#2b2d32);color:var(--usa-scoreboard-digit,#fff);font-size:42px;font-weight:700;box-shadow:inset 0 -31px 0 rgb(0 0 0 / .14)}.usa-score-card::after{content:'';position:absolute;left:0;right:0;top:50%;height:1px;background:#0c0d0e}.usa-score-card[data-flip]{animation:usa-score-flip .32s cubic-bezier(.4,.1,.4,1)}@keyframes usa-score-flip{0%{transform:rotateX(0)}45%{transform:rotateX(-88deg)}55%{transform:rotateX(88deg)}100%{transform:rotateX(0)}}.usa-score-buttons{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}.usa-score-btn{min-width:34px;padding:5px 8px;border-radius:8px;background:#2b2d32;color:#f2f2f0;font-size:.82em;font-weight:600;border:1px solid #3c3f45}.usa-score-btn:disabled{opacity:.35}.usa-score-mid{display:grid;justify-items:center;gap:8px}.usa-score-period{font-size:22px;color:#ffcf4a}.usa-score-mid .usa-machine-pill{background:#2b2d32;color:#f2f2f0;border-color:#3c3f45}.usa-watch{display:inline-grid;justify-items:center;gap:12px;width:260px;max-width:100%}.usa-watch-dial{position:relative;width:150px;aspect-ratio:1;border-radius:50%;background:var(--usa-stopwatch-face,var(--mk-paper));border:6px solid var(--mk-ink);box-shadow:var(--mk-shadow)}.usa-watch-mark{position:absolute;left:50%;top:6px;width:2px;height:9px;margin-left:-1px;background:var(--mk-mute);transform-origin:1px 63px;transform:rotate(calc(var(--i) * 30deg))}.usa-watch-hand{position:absolute;left:50%;top:12px;width:2px;height:calc(50% - 12px);margin-left:-1px;background:var(--usa-stopwatch-hand,#e4572e);transform-origin:50% 100%;transform:rotate(calc(var(--turn,0) * 360deg))}.usa-watch-hand::after{content:'';position:absolute;left:50%;bottom:-5px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:inherit}.usa-watch-face{font-size:36px;font-weight:300;letter-spacing:.02em}.usa-watch-bar{display:flex;gap:28px}.usa-watch-go,.usa-watch-lap{width:68px;height:68px;border-radius:50%;font-size:.85em;font-weight:600;box-shadow:0 0 0 3px var(--mk-paper),0 0 0 4px var(--mk-line)}.usa-watch-lap{background:var(--mk-soft)}.usa-watch-lap:disabled{opacity:.45}.usa-watch-go[data-state=\"start\"]{background:color-mix(in srgb,var(--ok) 18%,var(--mk-paper));color:var(--ok)}.usa-watch-go[data-state=\"stop\"]{background:color-mix(in srgb,#e4572e 18%,var(--mk-paper));color:#c2401f}.usa-watch-laps{width:100%;max-height:160px;overflow:auto;margin:0;padding:0;list-style:none}.usa-watch-row{display:flex;justify-content:space-between;padding:6px 4px;border-top:var(--mk-bw) var(--mk-bs) var(--mk-line);font-size:.9em}.usa-watch-row[data-mark=\"best\"]{color:var(--ok)}.usa-watch-row[data-mark=\"worst\"]{color:#c2401f}.usa-lift{--lv:44px;display:flex;flex-wrap:wrap;gap:18px;align-items:flex-end}.usa-lift-shaft{position:relative;width:110px;height:calc(var(--floors) * var(--lv));border-radius:8px;background:repeating-linear-gradient(to top,var(--mk-soft) 0 calc(var(--lv) - 1px),var(--mk-line) calc(var(--lv) - 1px) var(--lv));border:var(--mk-bw) var(--mk-bs) var(--mk-line)}.usa-lift-level{position:absolute;left:6px;bottom:calc(var(--i) * var(--lv) + 4px);font-size:11px;color:var(--mk-mute)}.usa-lift-car{position:absolute;right:10px;bottom:calc(var(--at,0) * var(--lv) + 3px);display:flex;width:54px;height:calc(var(--lv) - 6px);overflow:hidden;border-radius:4px;background:#ffe6a8;box-shadow:0 2px 6px rgb(0 0 0 / .25);transition:bottom var(--travel,.9s) linear}.usa-lift-leaf{flex:1;background:linear-gradient(90deg,#9aa0a8,#cfd3d8,#9aa0a8);transition:transform .45s ease}.usa-lift-leaf + .usa-lift-leaf{border-left:1px solid #7d828a}.usa-lift-car[data-open] .usa-lift-leaf:first-child{transform:translateX(-92%)}.usa-lift-car[data-open] .usa-lift-leaf:last-child{transform:translateX(92%)}.usa-lift-panel{display:grid;gap:12px;justify-items:center;padding:14px;border-radius:14px;background:linear-gradient(160deg,#e5e7ea,#b9bdc3);color:#26282c;box-shadow:var(--mk-shadow)}.usa-lift-display{display:flex;align-items:center;justify-content:center;gap:6px;min-width:84px;padding:6px 10px;border-radius:6px;background:#121315;color:#ff8c3a;font-size:24px;font-weight:700}.usa-lift-arrow{font-size:14px;min-width:1ch}.usa-lift-buttons{display:grid;grid-template-columns:repeat(2,46px);gap:8px;direction:rtl}.usa-lift-btn{direction:ltr;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,#d8dbe0 60%,#a9aeb5);font-weight:700;font-size:.9em;box-shadow:0 2px 0 #8a8f97;transition:box-shadow .2s,color .2s}.usa-lift-btn[data-lit]{color:var(--usa-elevator-lit,#e8780c);box-shadow:0 0 0 3px var(--usa-elevator-lit,#e8780c),0 0 12px var(--usa-elevator-lit,#e8780c)}.usa-lift-doors{display:flex;gap:8px}.usa-lift-door{font-size:11px;letter-spacing:-.05em}.usa-vend{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:'glass side' 'tray tray';gap:12px;padding:14px;border-radius:16px;background:var(--usa-vending-body,#2c5d9e);color:#fff;box-shadow:var(--mk-shadow)}.usa-vend-glass{grid-area:glass;display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:6px;padding:10px;border-radius:10px;background:var(--usa-vending-glass,linear-gradient(135deg,#dde9f5,#b8cde3));color:#1f2125}.usa-vend-slot{display:grid;gap:2px;justify-items:center;padding:6px 4px;border-radius:8px;background:rgb(255 255 255 / .55);min-width:0}.usa-vend-slot[data-afford]{box-shadow:0 0 0 2px var(--ok)}.usa-vend-slot[data-empty]{opacity:.5}.usa-vend-goods{--stock:3;display:block;width:28px;height:calc(8px + var(--stock) * 6px);border-radius:5px 5px 3px 3px;background:repeating-linear-gradient(to top,#e4572e 0 5px,#ffb340 5px 6px);transition:height .2s}.usa-vend-goods[data-drop]{animation:usa-vend-drop .45s ease-in}@keyframes usa-vend-drop{0%{transform:translateY(0)}60%{transform:translateY(16px);opacity:.2}100%{transform:translateY(0);opacity:1}}.usa-vend-name{font-size:.78em;font-weight:600;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.usa-vend-tag{font-size:10px;color:#4a4d53}.usa-vend-side{grid-area:side;display:grid;gap:8px;justify-items:center;align-content:start;width:150px}.usa-vend-display{display:block;width:100%;min-height:2.6em;padding:6px 8px;border-radius:6px;background:#0f1a12;color:#61f08a;font-size:12px;line-height:1.3}.usa-vend-pad{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;width:100%}.usa-vend-key{padding:6px 0;border-radius:5px;background:#e6e8eb;color:#1f2125;font-weight:700;font-size:.82em;box-shadow:0 2px 0 #9aa0a8}.usa-vend-coins{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}.usa-vend-coin{width:42px;height:42px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff2b8,#d4a017 60%,#9c7408);color:#3b2a08;font-size:10px;font-weight:700;box-shadow:0 2px 3px rgb(0 0 0 / .35)}.usa-vend-side .usa-machine-pill{color:var(--mk-ink)}.usa-vend-cup{min-height:1.2em;font-size:11px;color:#ffe08a}.usa-vend-tray{grid-area:tray;display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:8px 12px;border-radius:8px;background:#14243a}.usa-vend-tray .usa-machine-pill{color:var(--mk-ink)}.usa-traffic{display:inline-flex;flex-wrap:wrap;gap:16px;align-items:center}.usa-traffic-head{display:grid;gap:8px;padding:10px;border-radius:14px;background:var(--usa-traffic-body,#1b1c1f);box-shadow:var(--mk-shadow)}.usa-traffic-lamp{--c:#555;width:44px;height:44px;border-radius:50%;background:color-mix(in srgb,var(--c) 22%,#0d0d0e);transition:background .25s,box-shadow .25s}.usa-traffic-lamp[data-color=\"red\"]{--c:var(--usa-traffic-red,#ff3b30)}.usa-traffic-lamp[data-color=\"yellow\"]{--c:var(--usa-traffic-yellow,#ffcc00)}.usa-traffic-lamp[data-color=\"green\"]{--c:var(--usa-traffic-green,#34c759)}.usa-traffic-lamp[data-on]{background:var(--c);box-shadow:0 0 18px var(--c)}.usa-traffic-ped{display:grid;justify-items:center;gap:4px;padding:10px;border-radius:12px;background:#1b1c1f;min-width:72px}.usa-traffic-figure{width:40px;height:52px;background:#ff6b3d;-webkit-mask:var(--usa-traffic-stand) center / contain no-repeat;mask:var(--usa-traffic-stand) center / contain no-repeat;--usa-traffic-stand:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 26'%3E%3Ccircle cx='10' cy='3' r='3'/%3E%3Cpath d='M6 7h8v9h-2v10H8V16H6z'/%3E%3C/svg%3E\")}.usa-traffic-figure[data-walk=\"true\"]{background:#f2f2f0;--usa-traffic-stand:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 26'%3E%3Ccircle cx='11' cy='3' r='3'/%3E%3Cpath d='M9 7l4 1 3 5-2 1-2-3-1 5 3 4 1 6h-2l-1-5-3-3-2 8H5l3-12-2 2-2 3-1-1 3-5z'/%3E%3C/svg%3E\")}.usa-traffic-count{min-height:1.2em;color:#f2f2f0;font-size:18px;font-weight:700}.usa-traffic-box{display:grid;justify-items:center;gap:8px;padding:12px;border-radius:12px;background:#f2c230;box-shadow:var(--mk-shadow)}.usa-traffic-wait{padding:2px 8px;border-radius:4px;background:#5c4a12;color:#8a7531;font-size:11px;font-weight:800;letter-spacing:.1em}.usa-traffic-wait[data-on]{background:#1b1c1f;color:#ffe08a;box-shadow:0 0 8px #ffe08a}.usa-traffic-push{width:52px;height:52px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#f6f6f4,#b9bcc2);box-shadow:0 3px 0 #7d8188;transition:transform .06s,box-shadow .06s}.usa-traffic-push:active,.usa-traffic-push[aria-pressed=\"true\"]{transform:translateY(2px);box-shadow:0 1px 0 #7d8188}.usa-thermo{display:inline-grid;justify-items:center;gap:12px}.usa-thermo-dial{--a:180deg;--glow:var(--mk-line);position:relative;width:200px;aspect-ratio:1;border-radius:50%;background:var(--usa-thermostat-face,#1f2125);color:#f4f4f2;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:var(--mk-shadow)}.usa-thermo-dial[data-mode=\"heat\"]{--glow:var(--usa-thermostat-heat,#ff7a2f)}.usa-thermo-dial[data-mode=\"cool\"]{--glow:var(--usa-thermostat-cool,#3aa0ff)}.usa-thermo-dial[data-mode=\"idle\"]{--glow:#9aa0a8}.usa-thermo-ring{position:absolute;inset:8px;border-radius:50%;background:conic-gradient(from 180deg,transparent 0 45deg,var(--glow) 45deg var(--a),rgb(255 255 255 / .12) var(--a) 315deg,transparent 315deg);-webkit-mask:radial-gradient(closest-side,transparent 82%,#000 84%);mask:radial-gradient(closest-side,transparent 82%,#000 84%);transition:background .4s}.usa-thermo-knob{position:absolute;left:50%;top:50%;width:16px;height:16px;margin:-8px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px var(--glow);transform:rotate(calc(var(--a) + 180deg)) translateY(-84px)}.usa-thermo-face{position:absolute;inset:34px;display:grid;place-content:center;justify-items:center;border-radius:50%;background:radial-gradient(circle at 50% 30%,#34373d,#191a1d)}.usa-thermo-target{font-size:44px;font-weight:300}.usa-thermo-mode{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--glow)}.usa-thermo-foot{display:flex;gap:10px;align-items:center}.usa-thermo-room{font-size:.9em;color:var(--mk-mute)}.usa-ttt{display:inline-grid;justify-items:center;gap:10px}.usa-ttt-grid{display:grid;grid-template-columns:repeat(3,72px);grid-template-rows:repeat(3,72px);padding:8px;border-radius:var(--mk-radius);background:var(--usa-ttt-board,#2d4a3e);box-shadow:var(--mk-shadow)}.usa-ttt-cell{display:grid;place-items:center;font-size:44px;font-weight:300;color:#f2f2f0;border-color:rgb(255 255 255 / .7);border-style:solid;border-width:0}.usa-ttt-cell:nth-child(-n+6){border-bottom-width:3px}.usa-ttt-cell:not(:nth-child(3n)){border-right-width:3px}.usa-ttt-cell[data-mark=\"x\"]{color:var(--usa-ttt-x,#ffd37a)}.usa-ttt-cell[data-mark=\"o\"]{color:var(--usa-ttt-o,#9be3ff)}.usa-ttt-cell[data-mark=\"x\"],.usa-ttt-cell[data-mark=\"o\"]{animation:usa-ttt-draw .22s ease-out}@keyframes usa-ttt-draw{from{opacity:0;transform:scale(.4) rotate(-20deg)}}.usa-ttt-cell[data-win]{background:rgb(255 255 255 / .14);text-shadow:0 0 12px currentColor}.usa-ttt-cell[aria-disabled=\"true\"]{cursor:default}.usa-ttt-status{font-weight:600}.usa-ttt-foot{display:flex;gap:12px;align-items:center}.usa-ttt-tally{font-size:.82em;color:var(--mk-mute)}.usa-peg{display:grid;gap:10px;justify-items:start}.usa-peg-tray{display:flex;flex-wrap:wrap;gap:8px}.usa-peg-swatch{width:30px;height:30px;border-radius:50%;background:var(--peg);box-shadow:inset 0 -3px 0 rgb(0 0 0 / .25)}.usa-peg-swatch[aria-checked=\"true\"]{box-shadow:0 0 0 3px var(--mk-paper),0 0 0 5px var(--mk-ink)}.usa-peg-board{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));width:min(100%,calc(var(--cols) * 30px));padding:8px;border-radius:12px;background:var(--usa-peg-board,#efe6d3);box-shadow:var(--mk-shadow);touch-action:none;user-select:none;-webkit-user-select:none}.usa-peg-hole{aspect-ratio:1;display:grid;place-items:center}.usa-peg-hole::before{content:'';width:30%;height:30%;border-radius:50%;background:var(--usa-peg-hole,#b9ab8c);box-shadow:inset 0 1px 2px rgb(0 0 0 / .35)}.usa-peg-hole[data-peg]::before{width:72%;height:72%;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--peg) 50%,#fff),var(--peg) 60%);box-shadow:0 2px 2px rgb(0 0 0 / .3)}.usa-peg-hole[data-pop]::before{animation:usa-peg-pop .2s cubic-bezier(.3,1.6,.5,1)}@keyframes usa-peg-pop{from{transform:scale(.3)}}.usa-peg-foot{display:flex;gap:12px;align-items:center}.usa-peg-count{font-size:.82em;color:var(--mk-mute)}.usa-drum{display:inline-grid;grid-template-columns:repeat(var(--cols),72px);gap:8px;padding:12px;border-radius:16px;background:var(--usa-drum-body,#232428);box-shadow:var(--mk-shadow);touch-action:manipulation;user-select:none;-webkit-user-select:none}.usa-drum-pad{position:relative;display:grid;align-content:end;justify-items:start;aspect-ratio:1;padding:6px;border-radius:10px;background:var(--usa-drum-pad,#3a3c42);color:#d7d9dd;font-size:11px;box-shadow:inset 0 -4px 0 rgb(0 0 0 / .3);transition:background .14s,transform .06s}.usa-drum-pad[data-hit]{background:var(--usa-drum-hit,hsl(var(--hue) 80% 58%));color:#111;transform:scale(.95);transition:none}.usa-drum-name{text-transform:capitalize;text-align:left}.usa-drum-key{position:absolute;top:5px;right:6px;font:10px ui-monospace,'SF Mono',Menlo,monospace;opacity:.6}.usa-mbox{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:stretch;padding:12px;border-radius:14px;background:var(--usa-music-box-body,#7a4b2a);color:#fbeee0;box-shadow:var(--mk-shadow)}.usa-mbox-comb{display:grid;grid-auto-rows:1fr;gap:2px}.usa-mbox-tooth{display:flex;align-items:center;padding:0 8px;border-radius:3px 0 0 3px;background:linear-gradient(90deg,#a97c2e,#f1d58a);color:#3b2a08;font:600 10px ui-monospace,'SF Mono',Menlo,monospace}.usa-mbox-tooth[data-ring]{animation:usa-mbox-ring .3s}@keyframes usa-mbox-ring{25%{transform:translateX(-2px)}50%{transform:translateX(2px)}75%{transform:translateX(-1px)}}.usa-mbox-drum{display:grid;grid-template-columns:repeat(var(--steps),minmax(14px,1fr));grid-template-rows:repeat(var(--notes),1fr);gap:2px;padding:4px;border-radius:8px;background:var(--usa-music-box-drum,linear-gradient(#cfd3d8,#f2f3f5 50%,#b7bcc3));overflow-x:auto}.usa-mbox-pin{min-height:22px;display:grid;place-items:center;border-radius:3px}.usa-mbox-pin:nth-child(4n+1){box-shadow:inset 1px 0 0 rgb(0 0 0 / .08)}.usa-mbox-pin::before{content:'';width:5px;height:5px;border-radius:50%;background:rgb(0 0 0 / .18)}.usa-mbox-pin[aria-pressed=\"true\"]::before{width:11px;height:11px;background:var(--usa-music-box-pin,#3a3d43);box-shadow:0 1px 1px rgb(0 0 0 / .35)}.usa-mbox-pin[data-head]{background:rgb(255 200 80 / .45)}.usa-mbox-side{display:grid;justify-items:center;align-content:center;gap:10px}.usa-mbox-crank{position:relative;width:70px;height:70px;border-radius:50%;background:radial-gradient(circle,#f1d58a 0 12%,#8a5a30 13% 100%);cursor:grab;touch-action:none}.usa-mbox-arm{position:absolute;left:50%;top:50%;width:8px;height:34px;margin-left:-4px;border-radius:4px;background:#f1d58a;transform-origin:50% 0;transform:rotate(calc(var(--turn,0) * 360deg + 180deg));transition:transform .12s}.usa-mbox-arm::after{content:'';position:absolute;left:50%;bottom:-6px;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:#3a2414}.usa-mbox-side .usa-machine-pill{color:var(--mk-ink)}@media (max-width:520px){.usa-vend{grid-template-columns:1fr;grid-template-areas:'glass' 'side' 'tray'}.usa-vend-side{width:100%}.usa-mbox{grid-template-columns:auto minmax(0,1fr);grid-template-areas:'comb drum' 'side side'}.usa-mbox-side{grid-column:1 / -1;grid-auto-flow:column}.usa-drum{grid-template-columns:repeat(var(--cols),minmax(54px,1fr))}}@media (prefers-reduced-motion:reduce){.usa-machine,.usa-machine *{transition:none!important;animation:none!important}}";

exports.PAD_KEYS = PAD_KEYS;
exports.calcFormat = calcFormat;
exports.calcInit = calcInit;
exports.calcKey = calcKey;
exports.calcRun = calcRun;
exports.calcStep = calcStep;
exports.changeCoins = changeCoins;
exports.css = css;
exports.drumVoice = drumVoice;
exports.lapMarks = lapMarks;
exports.lightPhase = lightPhase;
exports.money = money;
exports.nextStop = nextStop;
exports.padKey = padKey;
exports.parseFloors = parseFloors;
exports.parseItems = parseItems;
exports.parsePads = parsePads;
exports.parseScorePoints = parseScorePoints;
exports.parseTimes = parseTimes;
exports.pegDecode = pegDecode;
exports.pegEncode = pegEncode;
exports.pegLine = pegLine;
exports.pinsAt = pinsAt;
exports.pinsDecode = pinsDecode;
exports.pinsEncode = pinsEncode;
exports.queueAhead = queueAhead;
exports.scoreDigits = scoreDigits;
exports.scoreLead = scoreLead;
exports.stepMs = stepMs;
exports.stopwatchFace = stopwatchFace;
exports.tempIn = tempIn;
exports.thermoAngle = thermoAngle;
exports.thermoDrift = thermoDrift;
exports.thermoMode = thermoMode;
exports.thermoValue = thermoValue;
exports.ticketLabel = ticketLabel;
exports.tttBest = tttBest;
exports.tttTurn = tttTurn;
exports.tttWinner = tttWinner;
exports.vendCheck = vendCheck;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/chunks/machine-kit-32-D4XJAe4L.cjs.map