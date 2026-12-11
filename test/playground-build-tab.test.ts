import { describe, it, expect } from 'vitest';
// @ts-ignore - untyped .js
import { PLAYGROUND_TABS, DEFAULT_STATE, newLayer, composeMarkup, playgroundSnippets } from '../showcase/playground-core.js';

describe('playground: the "npm + build (Vite)" tab', () => {
  it('sits right after "HTML (no build)" with its Chinese label', () => {
    expect(PLAYGROUND_TABS.map((t: any) => t.id).slice(0, 3)).toEqual(['html', 'build', 'esm']);
    expect(PLAYGROUND_TABS.find((t: any) => t.id === 'build')).toMatchObject({ en: 'npm + build (Vite)', zh: 'npm + 构建（Vite）' });
  });

  it('gives install, the entry with the same define calls as the ES module tab, the page with the markup, and the build', () => {
    const state = { content: 'card', layers: [newLayer('usa-mask-reveal'), newLayer('usa-tilt')] };
    const out = playgroundSnippets(state);
    expect(out.build).toContain('npm install motionary');
    expect(out.build).toContain('npm install --save-dev vite');
    expect(out.build).toContain("import { defineSvgComponents } from 'motionary/components/svg';");
    expect(out.build).toContain('defineInteractionComponents();');
    for (const line of composeMarkup(state).split('\n')) expect(out.build).toContain(line.trim());
    expect(out.build).toContain('<script type="module" src="/src/main.js"></script>');
    expect(out.build).toMatch(/npx vite build/);
  });

  it('falls back to defineComponents() with no layers', () => {
    const out = playgroundSnippets({ ...DEFAULT_STATE, layers: [] });
    expect(out.build).toContain("import { defineComponents } from 'motionary/components';");
    expect(out.build).toContain('defineComponents();');
  });
});
