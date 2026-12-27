import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Round 8 found <mo-studio-rail> drawn as nothing: its root class was also the library's screen-reader-only class.
// The same kind of clash happens between two components: when both style sheets are on one page (the gallery, or any
// app using both), each component's rules land on the other's elements. This lists the classes that more than one
// component style sheet defines at the start of a selector.
function cssFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? cssFiles(p) : p.endsWith('.css') ? [p] : [];
  });
}

function definers(): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const file of cssFiles('src/components')) {
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/([^{}@;]+)\{/g)) {
      for (const part of m[1].split(',')) {
        const c = /^\s*\.(usa-[a-z0-9-]+)(?=[\s[:.>{]|$)/.exec(part)?.[1];
        if (!c) continue;
        if (!map.has(c)) map.set(c, new Set());
        map.get(c)!.add(file.split('/').pop()!);
      }
    }
  }
  return map;
}

// Shared on purpose: one base class that several kit style sheets of the same family all build on.
const SHARED = new Set(['usa-kit', 'usa-kit-sr', 'usa-moment', 'usa-umk', 'usa-lg-square']);
// Known clashes between kit families, still to be renamed. Do not add to this list: give a new component its own prefix.
const PENDING = new Set(['usa-desk', 'usa-island', 'usa-island-pill', 'usa-jelly', 'usa-lens', 'usa-orbit', 'usa-orbit-ring', 'usa-peek-card', 'usa-sbar', 'usa-scrub', 'usa-sk']);

describe('component style sheets do not share class names', () => {
  const map = definers();

  it('no new class is defined by two style sheets', () => {
    const clashes = [...map].filter(([c, files]) => files.size > 1 && !SHARED.has(c) && !PENDING.has(c)).map(([c, files]) => `${c}: ${[...files].sort().join(', ')}`);
    expect(clashes).toEqual([]);
  });

  it('the round 12 renames hold: refract bar, cable connect, sand player and breadcrumbs have their own classes', () => {
    expect([...(map.get('usa-rb') ?? [])]).toEqual(['retro-button.css']);
    expect([...(map.get('usa-rfb') ?? [])]).toEqual(['refract-bar-18.css']);
    expect([...(map.get('usa-cc') ?? [])]).toEqual(['chat-composer.css']);
    expect([...(map.get('usa-cbc') ?? [])]).toEqual(['cable-connect-18.css']);
    expect(map.get('usa-sp')?.has('scenes-18.css')).toBeFalsy();
    expect([...(map.get('usa-sdp') ?? [])]).toEqual(['scenes-18.css']);
    expect([...(map.get('usa-bc-list') ?? [])]).toEqual(['bar-chart.css']);
    expect([...(map.get('usa-bcr-list') ?? [])]).toEqual(['breadcrumbs.css']);
  });

  it('the pending list only names clashes that still exist', () => {
    for (const c of PENDING) expect(map.get(c)?.size ?? 0, c).toBeGreaterThan(1);
  });
});
