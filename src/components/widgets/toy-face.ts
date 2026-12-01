import { make } from './moments';
import { lookAt } from './toy-kit-24';

/**
 * 17.24: the soft round buddy that talk-buddy, peek-buddy and mochi-jump draw: a body with two eyes and a small mouth,
 * all decorative (`aria-hidden`). `look(dx, dy)` turns the eyes towards a point that far away, `lid(v)` closes them
 * (0 open, 1 shut) and `mood('o')` rounds the mouth. Colours: `--usa-toy-color` (body) and `--usa-toy-eye`.
 */
export interface ToyFace {
  el: HTMLSpanElement;
  look(dx: number, dy: number, reach?: number): void;
  lid(v: number): void;
  mood(m: '' | 'o'): void;
}

export function toyFace(className = ''): ToyFace {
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
      if (m) el.dataset.mood = m;
      else delete el.dataset.mood;
    },
  };
}
