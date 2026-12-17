// 18.5.0 — the breath tools: `doctor --breath` (which elements on a page press and breathe, by family), the showcase
// chapter and the hand-over doc / agent skill. Tooling and docs only: no component behaviour changes.
import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { REST_FEEL_MAX_ACTIVE } from '../src/components/physics/rest-feel';

const ROOT = join(__dirname, '..');
const CLI: any = await import(join(ROOT, 'bin/motionary.mjs'));
const read = (f: string) => readFileSync(join(ROOT, f), 'utf8');
const pkg = JSON.parse(read('package.json'));

function project(files: Record<string, string>) {
  const d = mkdtempSync(join(tmpdir(), 'mo-breath-'));
  for (const [f, t] of Object.entries(files)) { mkdirSync(join(d, f, '..'), { recursive: true }); writeFileSync(join(d, f), t); }
  return d;
}
async function run(args: string[]) {
  const log = console.log; const out: string[] = [];
  console.log = (...a: any[]) => out.push(a.join(' '));
  try { const code = await CLI.main(args); return { code, text: out.join('\n') }; } finally { console.log = log; }
}

describe('18.5 doctor --breath', () => {
  it('BREATH_PARTS names every component that presses (18.1, 18.2) and breathes (18.3, 18.4) and agrees with the sources', () => {
    const parts: any[] = CLI.BREATH_PARTS;
    const by = Object.fromEntries(parts.map((p) => [p.tag, p]));
    for (const t of ['usa-switch', 'usa-checkbox', 'usa-segmented', 'usa-slider', 'usa-number-stepper', 'usa-select', 'usa-combobox']) expect(by[t].press).toBe('form');
    for (const t of ['usa-tabs', 'usa-filter-chips', 'usa-expand-cards', 'usa-menu', 'usa-fab', 'usa-navbar', 'usa-card']) expect(by[t].press).toBe('surface');
    for (const [t, fam] of [['usa-progress', 'progress'], ['usa-badge', 'badge'], ['usa-toast', 'toast'], ['usa-bar-chart', 'chart'], ['usa-activity', 'activity'],
      ['usa-aurora', 'background'], ['usa-carousel', 'gallery'], ['usa-liquid-glass', 'glass'], ['usa-card', 'card']]) expect(by[t].rest).toBe(fam);
    expect(by['usa-badge'].when).toBe('pulse');
    expect(by['usa-bar-chart'].when).toBe('live');
    // every rest family the runtime knows is listed, so the table cannot drift from rest-feel.ts
    const families = new Set(parts.map((p) => p.rest).filter(Boolean));
    const src = read('src/components/physics/rest-feel.ts');
    for (const f of families) expect(src).toContain(`'${f}'`);
    expect(CLI.BREATH_CAP).toBe(REST_FEEL_MAX_ACTIVE);
  });

  it('doctorBreath lists each use with line, tag, press / rest family and the condition', () => {
    const d = project({
      'index.html': '<html lang="en">\n<body>\n<usa-switch label="a"></usa-switch>\n<usa-badge pulse>3</usa-badge>\n<usa-badge>4</usa-badge>\n<usa-bar-chart live></usa-bar-chart>\n<div>nothing</div>\n<mo-candle></mo-candle>\n</body></html>',
      'notes.md': '<usa-switch></usa-switch>',
      'src/b.vue': '<template><mo-switch /><mo-candle /></template>',
      'src/App.tsx': 'export const A = () => <usa-card flip><usa-progress value="3" /></usa-card>;',
    });
    const found = CLI.doctorBreath([d]);
    const tags = found.map((x: any) => `${x.file.endsWith('index.html') ? 'h' : 't'}:${x.line}:${x.tag}`);
    expect(tags).toContain('h:3:usa-switch');
    expect(tags).toContain('h:4:usa-badge');
    expect(tags).toContain('h:6:usa-bar-chart');
    expect(tags).toContain('t:1:usa-card');
    expect(tags).toContain('t:1:usa-progress');
    expect(found.find((x: any) => x.file.endsWith('b.vue') && x.tag === 'mo-switch').press).toBe('form'); // the 17.3 mo-* names count too
    expect(found.some((x: any) => x.file.endsWith('notes.md'))).toBe(false); // docs are skipped
    expect(found.some((x: any) => x.tag === 'mo-candle')).toBe(false);
    const sw = found.find((x: any) => x.tag === 'usa-switch');
    expect(sw.press).toBe('form'); expect(sw.rest).toBeNull();
    const pulse = found.find((x: any) => x.line === 4), plain = found.find((x: any) => x.line === 5);
    expect(pulse.quiet).toBe(false); expect(plain.quiet).toBe(true); // a plain badge does not breathe
    expect(found.find((x: any) => x.tag === 'usa-bar-chart').quiet).toBe(false);
  });

  it('breathSummary counts by family and warns when a file has more breathing parts than the page cap', () => {
    const many = Array.from({ length: REST_FEEL_MAX_ACTIVE + 2 }, () => '<usa-progress value="3"></usa-progress>').join('\n');
    const d = project({ 'a.html': `<html data-mo-era="17">\n${many}\n<usa-tabs></usa-tabs>`, 'b.html': '<usa-aurora></usa-aurora><usa-tabs></usa-tabs>' });
    const s = CLI.breathSummary(CLI.doctorBreath([d]));
    expect(s.cap).toBe(REST_FEEL_MAX_ACTIVE);
    expect(s.press.surface).toBe(2); expect(s.rest.progress).toBe(REST_FEEL_MAX_ACTIVE + 2); expect(s.rest.background).toBe(1);
    const a = s.files.find((f: any) => f.file.endsWith('a.html')), b = s.files.find((f: any) => f.file.endsWith('b.html'));
    expect(a.era17).toBe(true); expect(b.era17).toBe(false);
    expect(a.breathing).toBe(REST_FEEL_MAX_ACTIVE + 2); expect(a.overCap).toBe(true);
    expect(b.overCap).toBe(false);
  });

  it('main routes doctor --breath (exit 0, text and --json), and help lists it; doctor --v18 is unchanged', async () => {
    const d = project({ 'p.html': '<html data-mo-era="17"><usa-switch></usa-switch><usa-aurora></usa-aurora></html>' });
    const t = await run(['doctor', '--breath', d]);
    expect(t.code).toBe(0);
    expect(t.text).toMatch(/usa-switch/); expect(t.text).toMatch(/press: form/); expect(t.text).toMatch(/rest: background/);
    expect(t.text).toMatch(/data-mo-era="17"/);
    const j = await run(['doctor', '--breath', '--json', d]);
    const o = JSON.parse(j.text);
    expect(o.breath.parts.length).toBe(2); expect(o.breath.summary.cap).toBe(REST_FEEL_MAX_ACTIVE);
    const empty = await run(['doctor', '--breath', project({ 'x.html': '<p>hi</p>' })]);
    expect(empty.code).toBe(0); expect(empty.text).toMatch(/nothing that presses or breathes/);
    const h = await run(['help']);
    expect(h.text).toMatch(/doctor --breath \[paths…\]/);
    const v18 = await run(['doctor', '--v18', project({ 'x.html': '<p>hi</p>' })]);
    expect(v18.code).toBe(0);
  });
});

describe('18.5 showcase chapter, hand-over doc and skill', () => {
  it('showcase/life.html has the 18.1–18.4 chapter with live components and no cap on motion under era 17', () => {
    const h = read('showcase/life.html');
    expect(h).toMatch(/id="parts"/);
    for (const t of ['usa-switch', 'usa-progress', 'usa-badge', 'usa-aurora']) expect(h).toContain(`<${t}`);
    expect(h).toMatch(/doctor --breath/);
    expect(h).toMatch(/data-mo-rest/);
  });
  it('docs/MOTION.md hands the 18 rules to people and agents; the skill and docs link them', () => {
    expect(existsSync(join(ROOT, 'docs/MOTION.md'))).toBe(true);
    const m = read('docs/MOTION.md');
    for (const s of ['data-mo-era="17"', 'prefers-reduced-motion', 'doctor --breath', 'data-mo-press', 'data-mo-rest', 'getBreath().focus', String(REST_FEEL_MAX_ACTIVE)]) expect(m).toContain(s);
    const k = read('skills/motionary/SKILL.md');
    expect(k).toMatch(/doctor --breath/); expect(k).toMatch(/MOTION\.md/); expect(k).toMatch(/data-mo-era/);
    expect(read('docs/life-and-breath.md')).toMatch(/MOTION\.md/);
    expect(read('docs/ROADMAP.md')).toMatch(/v18\.5\.0 \| \[已完成\]/);
    expect(read('CHANGELOG.md')).toMatch(/## \[18\.5\.0\]/);
    // 18.6: a later 18 minor keeps everything above (the version moved on)
    const [maj, min] = String(pkg.version).split('.').map(Number);
    expect(maj).toBe(18); expect(min).toBeGreaterThanOrEqual(5);
  });
});

describe('18.5 rest feel follows the breath focus when the page hands it over', () => {
  it('a part held still by another focus breathes once the focus moves to it, and rests again when it leaves', async () => {
    const { installComponentMocks, mount } = await import('./components-setup');
    const { createBreath } = await import('../src/runtime/breath');
    const { registry } = await import('../src/runtime/registry');
    const { REST_FEEL_ATTR } = await import('../src/components/physics/rest-feel');
    const { defineProgress } = await import('../src/components/feedback/progress');
    installComponentMocks();
    defineProgress();
    const other = document.createElement('div');
    document.body.append(other);
    const b = createBreath({ reduced: false, ticker: { add: () => () => {}, remove() {} } as any });
    registry().slots.breath = b as any;
    b.focus(other);
    const el = mount<HTMLElement>('<usa-progress value="40"></usa-progress>');
    const has = () => !!(el.querySelector(`[${REST_FEEL_ATTR}]`) || el.hasAttribute(REST_FEEL_ATTR));
    expect(has()).toBe(false);
    b.focus(el);
    expect(has()).toBe(true);
    b.focus(other);
    expect(has()).toBe(false);
    b.destroy();
    delete (registry().slots as any).breath;
  });
});
