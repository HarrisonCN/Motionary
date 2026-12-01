import { m as make } from './moments-D6R8lJM9.js';
import { l as lookAt } from './toy-kit-24-BkEyDllu.js';

function toyFace(className = '') {
    const el = make('span', `usa-toy-blob${className ? ' ' + className : ''}`);
    el.setAttribute('aria-hidden', 'true');
    const face = make('span', 'usa-toy-face');
    const eyes = make('span', 'usa-toy-eyes');
    eyes.append(make('span', 'usa-toy-eye'), make('span', 'usa-toy-eye'));
    face.append(eyes, make('span', 'usa-toy-mouth'));
    el.append(face);
    return {
        el,
        look(dx, dy, reach = 5) {
            const p = lookAt(dx, dy, reach);
            face.style.setProperty('--ex', `${p.x}px`);
            face.style.setProperty('--ey', `${p.y}px`);
        },
        lid(v) {
            el.style.setProperty('--lid', String(Math.round(Math.min(1, Math.max(0, v)) * 100) / 100));
        },
        mood(m) {
            if (m)
                el.dataset.mood = m;
            else
                delete el.dataset.mood;
        },
    };
}

export { toyFace as t };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.25.0/dist/chunks/toy-face-C5stg9jO.js.map