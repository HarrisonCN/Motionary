import { describe, expect, it } from 'vitest';
import { CODE_TABS, GALLERY, buildSnippet, componentSnippets, findComponent } from '../showcase/components-catalog.js';
import { snippetsFor } from '../showcase/code-drawer.js';

/**
 * 17.33: the code drawer had "HTML (no build)" and bare ES module imports, but no tab for a project with a build
 * step. "npm + build (Vite)" is the whole path: install, the entry module, the page, the dev server and the build.
 */
describe('17.33 code tabs: npm + build', () => {
  it('sits right after the no-build tab', () => {
    expect(CODE_TABS.map((t) => t.id).slice(0, 3)).toEqual(['html', 'build', 'esm']);
    expect(CODE_TABS.find((t) => t.id === 'build')!.zh).toBe('npm + 构建（Vite）');
  });

  it('gives every gallery part install, entry, page and build steps', () => {
    for (const item of GALLERY as any[]) {
      const s = componentSnippets(item).build;
      expect(s, item.id).toContain('npm install motionary');
      expect(s, item.id).toContain('npx vite build');
      expect(s, item.id).toContain('src/main.js');
      if (item.kind !== 'helper') expect(s, item.id).toContain(`${item.define}();`);
    }
  });

  it('puts the markup on the page and the define call in the entry', () => {
    const s = componentSnippets(findComponent('glass-button')).build;
    expect(s).toContain("import { defineGlassButton } from 'motionary/components/widgets';");
    expect(s).toContain('<mo-glass-button label="Play" icon="play">');
    expect(s).toContain('<script type="module" src="/src/main.js"></script>');
    expect(s.indexOf('# 2. src/main.js')).toBeLessThan(s.indexOf('# 3. index.html'));
  });

  it('names prerequisites other than motionary itself, and carries extra elements a page uses', () => {
    expect(buildSnippet('x', '', { badge: 'Requires: three', install: 'npm i three' } as any)).toContain('# prerequisites (Requires: three): npm i three');
    expect(buildSnippet('x', '', { badge: 'Requires: motionary/runtime', install: 'npm i motionary' } as any)).not.toContain('prerequisites');
    const s = snippetsFor('micro', '<mo-micro fx="press"><button><mo-icon name="cat"></mo-icon></button></mo-micro>')!;
    expect(s.build).toContain('defineIcon();');
  });
});
