import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (f: string) => readFileSync(f, 'utf8');

describe('18.0 showcase: the library rests when nobody is there', () => {
  it('library.html loads rest.js after the breathing hero', () => {
    const html = read('showcase/library.html');
    const alive = html.indexOf('src="./alive.js"');
    const rest = html.indexOf('src="./rest.js"');
    expect(alive).toBeGreaterThan(-1);
    expect(rest).toBeGreaterThan(alive);
  });

  it('rest.js follows the shared breath state and slows previews with the time warp', () => {
    const js = read('showcase/rest.js');
    expect(js).toContain("from './time-warp.js'");
    expect(js).toContain("attributeFilter: ['data-mo-breath']");
    // wake full speed, rest half, sleep the slowest the warp allows, reduced motion unchanged
    expect(js).toMatch(/RATE = \{ wake: 1, rest: 0\.5, sleep: 0\.1, still: 1 \}/);
  });

  it('the resting note has a reduced-motion rule and no purple', () => {
    const css = read('showcase/library.css');
    expect(css).toContain('.lib-rest');
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*\.lib-rest/);
    expect(css.toLowerCase()).not.toContain('#7c5cff');
  });
});
