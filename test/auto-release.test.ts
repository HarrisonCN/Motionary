// 17.32: a merge to main that raises the package version tags it and publishes the GitHub Release from the CHANGELOG
// (scripts/auto-release.mjs, .github/workflows/auto-release.yml). npm publishing stays a manual dispatch of publish.yml.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { compareVersions, isVersion, changelogSection, releaseTitle, planRelease } from '../scripts/auto-release.mjs';

const read = (f: string) => readFileSync(f, 'utf8');

const SAMPLE = [
  '# Changelog',
  '',
  '## [Unreleased]',
  '',
  '- Something not released yet.',
  '',
  '## [2.1.0] - 2026-12-04 — Workbench',
  '',
  '- First line.',
  '- Second line.',
  '',
  '## [2.0.1] - 2026-11-30 — Fixes (not published; shipped in 2.1.0)',
  '',
  '- A fix.',
  '',
  '## [2.0.0] - 2026-11-01',
  '',
  '- Initial.',
  '',
  '[2.1.0]: https://example.invalid/compare/v2.0.0...v2.1.0',
  '',
].join('\n');

describe('17.32 auto release: versions', () => {
  it('orders versions like semver, prereleases before their release', () => {
    expect(compareVersions('17.32.0', '17.31.0')).toBe(1);
    expect(compareVersions('17.31.0', '17.31.0')).toBe(0);
    expect(compareVersions('17.9.0', '17.31.0')).toBe(-1);
    expect(compareVersions('17.0.0-rc.1', '17.0.0')).toBe(-1);
    expect(compareVersions('17.0.0-rc.2', '17.0.0-rc.10')).toBe(-1);
    expect(compareVersions('18.0.0-rc.1', '17.31.0')).toBe(1);
  });
  it('accepts only plain semver', () => {
    expect(isVersion('17.31.0')).toBe(true);
    expect(isVersion('17.0.0-rc.1')).toBe(true);
    for (const v of ['v17.31.0', '17.31', '', 'latest', '17.31.0; rm -rf /']) expect(isVersion(v), v).toBe(false);
    expect(() => compareVersions('nope', '1.0.0')).toThrow();
  });
});

describe('17.32 auto release: notes from the CHANGELOG', () => {
  it('takes one section, its name and nothing from the neighbours', () => {
    const s = changelogSection(SAMPLE, '2.1.0');
    expect(s).toMatchObject({ date: '2026-12-04', name: 'Workbench', unpublished: false });
    expect(s!.body).toBe('- First line.\n- Second line.');
  });
  it('leaves out link definitions after the last section and handles a heading without a name', () => {
    const s = changelogSection(SAMPLE, '2.0.0');
    expect(s!.name).toBe('');
    expect(s!.body).toBe('- Initial.');
    expect(releaseTitle('2.0.0', s!.name)).toBe('Motionary 2.0.0');
  });
  it('refuses a missing, unpublished or malformed version', () => {
    expect(changelogSection(SAMPLE, '9.9.9')).toBeNull();
    expect(() => planRelease(SAMPLE, '9.9.9')).toThrow(/no "## \[9\.9\.9\]" section/);
    expect(() => planRelease(SAMPLE, '2.0.1')).toThrow(/not published/);
    expect(() => planRelease(SAMPLE, 'v2.1.0')).toThrow(/not a semver/);
  });
  it('plans a title in the style of the existing releases', () => {
    expect(planRelease(SAMPLE, '2.1.0')).toEqual({ title: 'Motionary 2.1.0 — Workbench', prerelease: false, notes: '- First line.\n- Second line.\n' });
  });
  it('finds the current version in the real CHANGELOG', () => {
    const version = JSON.parse(read('package.json')).version;
    const plan = planRelease(read('CHANGELOG.md'), version);
    expect(plan.title.startsWith(`Motionary ${version}`)).toBe(true);
    expect(plan.notes).not.toMatch(/^## \[/m);
  });
});

describe('17.32 auto release: the workflows', () => {
  const auto = read('.github/workflows/auto-release.yml');
  const publish = read('.github/workflows/publish.yml');
  const release = read('.github/workflows/release.yml');
  it('runs on version changes on main and never publishes to npm', () => {
    expect(auto).toMatch(/push:\n\s+branches: \[main\]\n\s+paths: \[package\.json\]/);
    expect(auto).not.toMatch(/npm publish|id-token|gh workflow run|actions\/workflows\/publish/);
    expect(auto).toContain('git ls-remote --exit-code --tags origin "refs/tags/$tag"');
    expect(auto).toContain('node scripts/auto-release.mjs plan');
  });
  it('npm publishing still starts only by hand', () => {
    const on = publish.slice(publish.indexOf('\non:'), publish.indexOf('\npermissions:'));
    expect(on).toContain('workflow_dispatch:');
    expect(on).not.toMatch(/\b(release|push|workflow_run|workflow_call):/);
  });
  it('attaches the archives through release.yml, which keeps its own release trigger', () => {
    expect(auto).toContain('uses: ./.github/workflows/release.yml');
    expect(release).toMatch(/release:\n\s+types: \[published\]/);
    expect(release).toContain('workflow_call:');
    expect(release).not.toContain('"${{');
  });
});
