'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var widgets_commandPalette = require('../chunks/command-palette-jzhF00lD.cjs');

var css = "usa-shortcut{display:inline-block;font:500 13px/1.3 system-ui,sans-serif}.usa-kbs{display:inline-flex;align-items:center;gap:8px}.usa-kbs-caps{display:inline-flex;gap:4px}usa-shortcut kbd{display:inline-grid;place-items:center;min-width:1.9em;height:1.9em;padding:0 6px;box-sizing:border-box;border-radius:6px;border:1px solid rgba(100,116,139,.4);border-bottom-width:3px;background:var(--usa-kbd-bg,#fff);color:inherit;font:600 12px/1 system-ui,sans-serif;box-shadow:0 1px 0 rgba(15,23,42,.08)}usa-shortcut[data-pressed] kbd{background:var(--usa-kbd-on,#eef2ff);border-color:var(--usa-kbd-accent,#6366f1)}.usa-kbs-label{opacity:.75}";

const SPOKEN = { '⌘': 'Command', '⇧': 'Shift', '⌥': 'Option', '⌃': 'Control', Ctrl: 'Control', '↵': 'Enter', '⇥': 'Tab', '⌫': 'Backspace' };
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function defineShortcut(tag = 'usa-shortcut') {
    return base.defineElement(tag, (Base) => {
        class UsaShortcut extends Base {
            static get observedAttributes() {
                return ['keys', 'label', 'listen', 'for'];
            }
            get labels() {
                return widgets_commandPalette.keyLabels(this.str('keys', 'mod+k'));
            }
            mount() {
                this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
                const labels = this.labels;
                const spoken = labels.map((l) => SPOKEN[l] || l).join(' ');
                const text = this.str('label');
                this.insertAdjacentHTML('beforeend', `<span class="usa-kbs" data-usa-part><span class="usa-kbs-caps" role="img" aria-label="${esc(spoken)}">${labels.map((l) => `<kbd aria-hidden="true">${esc(l)}</kbd>`).join('')}</span>${text ? `<span class="usa-kbs-label">${esc(text)}</span>` : ''}</span>`);
                if (this.str('listen') !== 'false')
                    this.listen(document, 'keydown', (e) => {
                        if (!e.repeat && widgets_commandPalette.matchesKeys(e, this.str('keys', 'mod+k'))) {
                            this.press();
                            const id = this.str('for');
                            const target = id ? document.getElementById(id) : null;
                            if (target) {
                                e.preventDefault();
                                target.click();
                            }
                        }
                    });
            }
            /** Animate the caps as if pressed and emit `usa:trigger`. */
            press() {
                const caps = Array.from(this.querySelectorAll('kbd'));
                this.setAttribute('data-pressed', '');
                const off = () => this.removeAttribute('data-pressed');
                if (!this.reduced) {
                    const runs = caps.map((k, i) => this.motion(k, [{ transform: 'none' }, { transform: 'translateY(2px) scale(.94)', borderBottomWidth: '1px' }, { transform: 'none' }], { duration: 260, delay: i * 50, easing: 'ease-out' }));
                    const last = runs[runs.length - 1];
                    if (last)
                        last.finished.then(off, off);
                    else
                        off();
                }
                else
                    off();
                this.emit('trigger', { keys: this.str('keys', 'mod+k') });
            }
        }
        return UsaShortcut;
    }, { id: 'shortcut', text: css });
}

exports.defineShortcut = defineShortcut;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/shortcut.cjs.map