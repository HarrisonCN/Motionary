#!/usr/bin/env node
// 17.32: helpers for .github/workflows/auto-release.yml, which tags a merge to main that changes the package version and
// publishes its GitHub Release from the CHANGELOG. npm is not touched here (publish.yml is still dispatched by hand).
//   node scripts/auto-release.mjs compare <a> <b>                  → prints -1, 0 or 1
//   node scripts/auto-release.mjs plan <version> <changelog> <notes>  → writes the release notes to <notes> and prints
//                                                                     `title=…` and `prerelease=true|false` lines for $GITHUB_OUTPUT
// `plan` exits 1 when the version is not semver, has no CHANGELOG section, or the CHANGELOG says it was not published.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const HERE = (() => { try { return fileURLToPath(new URL('..', import.meta.url)); } catch { return ''; } })();
const ROOT = HERE && existsSync(join(HERE, 'package.json')) ? HERE : process.cwd();

const SEMVER = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;

/** True for `1.2.3` and `1.2.3-rc.1` (no build metadata, no leading `v`). */
export function isVersion(v) {
  return SEMVER.test(String(v));
}

/** Semver order, prerelease identifiers included (`17.0.0-rc.1` < `17.0.0`). */
export function compareVersions(a, b) {
  const x = String(a).match(SEMVER), y = String(b).match(SEMVER);
  if (!x || !y) throw new Error(`not a version: ${!x ? a : b}`);
  for (let i = 1; i <= 3; i++) {
    const d = Number(x[i]) - Number(y[i]);
    if (d) return Math.sign(d);
  }
  if (!x[4] || !y[4]) return x[4] ? -1 : y[4] ? 1 : 0;
  const p = x[4].split('.'), q = y[4].split('.');
  for (let i = 0; i < Math.max(p.length, q.length); i++) {
    if (p[i] === undefined) return -1;
    if (q[i] === undefined) return 1;
    const m = /^\d+$/.test(p[i]), n = /^\d+$/.test(q[i]);
    if (m && n && Number(p[i]) !== Number(q[i])) return Math.sign(Number(p[i]) - Number(q[i]));
    if (m !== n) return m ? -1 : 1;
    if (p[i] !== q[i]) return p[i] < q[i] ? -1 : 1;
  }
  return 0;
}

/**
 * The CHANGELOG section of one version: `## [17.31.0] - 2026-12-04 — Workbench` up to the next `## [` heading.
 * Returns `{ date, name, unpublished, body }` or null when the version has no section.
 */
export function changelogSection(changelog, version) {
  const lines = String(changelog).replace(/\r\n?/g, '\n').split('\n');
  const esc = String(version).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const head = new RegExp(`^## \\[${esc}\\](.*)$`);
  const start = lines.findIndex((l) => head.test(l));
  if (start < 0) return null;
  let end = lines.findIndex((l, i) => i > start && /^## \[/.test(l));
  if (end < 0) end = lines.length;
  // Link reference definitions at the end of the file (`[17.31.0]: https://…`) are not part of the last section.
  let tail = end;
  while (tail > start + 1 && /^(\s*|\[[^\]]+\]:\s*\S+.*)$/.test(lines[tail - 1])) tail--;
  const rest = head.exec(lines[start])[1];
  const date = (rest.match(/\d{4}-\d{2}-\d{2}/) || [''])[0];
  const unpublished = /\(not published\b/i.test(rest);
  const name = rest
    .replace(/^\s*-\s*\d{4}-\d{2}-\d{2}\s*/, '')
    .replace(/\s*\(not published[^)]*\)\s*/i, '')
    .replace(/^[—–-]\s*/, '')
    .trim();
  const body = lines.slice(start + 1, tail).join('\n').trim();
  return { date, name, unpublished, body };
}

/** Release title in the style of the existing releases: `Motionary 17.31.0 — Workbench`. */
export function releaseTitle(version, name) {
  return name ? `Motionary ${version} — ${name}` : `Motionary ${version}`;
}

/** Everything the workflow needs for one version; throws with a readable reason when it must not be released. */
export function planRelease(changelog, version) {
  if (!isVersion(version)) throw new Error(`"${version}" is not a semver version`);
  const s = changelogSection(changelog, version);
  if (!s) throw new Error(`CHANGELOG.md has no "## [${version}]" section`);
  if (s.unpublished) throw new Error(`CHANGELOG.md says ${version} was not published (its contents shipped in a later release)`);
  if (!s.body) throw new Error(`the CHANGELOG.md section for ${version} is empty`);
  return { title: releaseTitle(version, s.name), prerelease: version.includes('-'), notes: s.body + '\n' };
}

function main(argv) {
  const [cmd, ...args] = argv;
  if (cmd === 'compare' && args.length === 2) {
    console.log(String(compareVersions(args[0], args[1])));
    return 0;
  }
  if (cmd === 'plan' && (args.length === 2 || args.length === 3)) {
    const [version, changelog, notes] = args.length === 3 ? args : [args[0], join(ROOT, 'CHANGELOG.md'), args[1]];
    const plan = planRelease(readFileSync(changelog, 'utf8'), version);
    writeFileSync(notes, plan.notes);
    console.log(`title=${plan.title.replace(/[\r\n]+/g, ' ')}`);
    console.log(`prerelease=${plan.prerelease}`);
    return 0;
  }
  console.error('usage: auto-release.mjs compare <a> <b> | plan <version> [<changelog>] <notes-file>');
  return 2;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error(`::error::${e.message}`);
    process.exitCode = 1;
  }
}
