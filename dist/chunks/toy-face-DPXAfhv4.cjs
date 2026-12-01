'use strict';

var moments = require('./moments-pX3vrL6a.cjs');
var toyKit24 = require('./toy-kit-24-CeTwzD-p.cjs');

function toyFace(className = '') {
    const el = moments.make('span', `usa-toy-blob${className ? ' ' + className : ''}`);
    el.setAttribute('aria-hidden', 'true');
    const face = moments.make('span', 'usa-toy-face');
    const eyes = moments.make('span', 'usa-toy-eyes');
    eyes.append(moments.make('span', 'usa-toy-eye'), moments.make('span', 'usa-toy-eye'));
    face.append(eyes, moments.make('span', 'usa-toy-mouth'));
    el.append(face);
    return {
        el,
        look(dx, dy, reach = 5) {
            const p = toyKit24.lookAt(dx, dy, reach);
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

exports.toyFace = toyFace;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.24.0/dist/chunks/toy-face-DPXAfhv4.cjs.map