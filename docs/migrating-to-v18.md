# Migrating to 18.0

> Since 18.0.0 the last 17.x (17.34.0) is `v17-lts` (security and severe fixes). Stable core, experimental surfaces and
> the LTS policy: [stability.md](./stability.md#lts).

18.0 ("Life & breath", [life-and-breath.md](./life-and-breath.md)) changes how the defaults move, not what the API is:

- **Nothing is removed.** Every API, import path and `mo-*` / `usa-*` name keeps working.
- **New defaults:** the 18 motion tokens, one shared page breath for the built-in idle loops, rest and sleep when the
  page is idle, a small organic variance in `staggerChildren()`, press anticipation, one element breathing at a time.
  Each one, with its switch: [deprecations-v18.md](./deprecations-v18.md).
- **One switch for all of it:** `<html data-mo-era="17">` keeps the 17 feel on a page. Since 18.0 a page without the
  attribute gets the 18 feel (in 17.33 to 17.34 `data-mo-era="18"` previewed it).

## Steps

1. Upgrade to 17.33 or later and run `npx motionary doctor --v18`. It lists code that reads the default motion tokens,
   loaders without `duration` and `staggerChildren()` calls without `variance`.
2. Preview (on 17.33 or 17.34): put `data-mo-era="18"` on `<html>` (or call `setMotionEra('18')` from
   `motionary/components/tokens`) on one page and look at it. On 18.0 the page already looks like this. `motionary/runtime/breath` is available to try the page breath in your own loops.
3. Decide per page:
   - **Take 18:** nothing to do; remove `data-mo-era` before or after upgrading (`data-mo-era="18"` can stay, it
     only names the default).
   - **Keep 17 for now:** `npx motionary migrate --to 18` (dry run), then `npx motionary migrate --to 18 --write`. It
     adds `data-mo-era="17"` to `<html>` in `.html` pages (a `.bak` first) and lists the rest as manual items. For apps
     that render `<html>` in code (Next.js layouts, templates), add the attribute there, or call `setMotionEra('17')`
     once at start-up.
   - **Mix:** keep 18 and turn single changes off: `variance: 0`, `duration="…"` on a loader,
     `getBreath().configure({ sync: false, rest: false })`, `breathe="on"`.
4. Tests and screenshots that depend on exact timings: pin `data-mo-era="17"` (or `variance: 0` /
   `configure({ rest: false })`) in the test setup.
5. `npm i motionary@18` (or `@latest` once 18.0.0 is on npm); `npm i motionary@v17-lts` to stay on 17.

What each item is and why: [deprecations-v18.md](./deprecations-v18.md).
