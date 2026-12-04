import bezier from 'bezier-easing';

const settle = 'cubic-bezier(.2,.75,.28,1)';
const fade = bezier(.25, .1, .25, 1);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const presses = new WeakMap();

export const approachTime = 660;

export function approach(stage) {
  if (motion.matches) return;
  stage.querySelector('.stage-vista').animate([
    { objectPosition: 'center 38%', opacity: 1 }, { objectPosition: 'center 55%', opacity: .72 },
  ], { duration: approachTime, easing: settle, fill: 'forwards' });
  stage.querySelector('.board-panel').animate([
    { transform: 'scale(.89) translateY(12px)', opacity: .32 }, { transform: 'none', opacity: 1 },
  ], { duration: approachTime, easing: settle });
  reveal([stage.querySelector('.play-hud'), stage.querySelector('.stage-actions')]);
}

export function reveal(elements) {
  if (motion.matches) return;
  Array.from(elements).forEach((element, index) => element.animate([
    { opacity: .25, translate: '0 9px' }, { opacity: 1, translate: '0 0' },
  ], { duration: 310, delay: Math.min(180, index * 28), easing: settle, fill: 'backwards' }));
}

export function press(element) {
  if (motion.matches || !element) return;
  presses.get(element)?.cancel();
  presses.set(element, element.animate([
    { scale: '.94' }, { scale: '1.025', offset: .64 }, { scale: '1' },
  ], { duration: 240, easing: settle }));
}

export function particles(host, ambient) {
  const layer = document.createElement('div');
  layer.className = 'particle-layer';
  layer.setAttribute('aria-hidden', 'true');
  host.append(layer);
  function burst(kind, x, y, count) {
    if (motion.matches || document.hidden) return;
    for (let index = 0; index < count; index++) {
      const mote = document.createElement('i');
      const angle = 2 * Math.PI * index / count + Math.random() * .5;
      const distance = 16 + Math.random() * (kind === 'ink' ? 110 : 58);
      const dx = Math.cos(angle) * distance, dy = Math.sin(angle) * distance;
      mote.className = kind;
      mote.style.left = `${x}%`;
      mote.style.top = `${y}%`;
      layer.append(mote);
      const effect = mote.animate([0, .4, 1].map((t) => ({
        transform: `translate(${dx * fade(t)}px,${dy * fade(t)}px) scale(${1 - .7 * t})`,
        opacity: t === 0 ? .65 : 1 - t,
      })), { duration: 420 + Math.random() * 240 });
      effect.onfinish = () => mote.remove();
    }
  }
  if (ambient) for (let index = 0; index < 8; index++) {
    const mote = document.createElement('i');
    mote.className = index % 3 ? 'firefly' : 'leaf';
    mote.style.left = `${(index * 29 + 6) % 100}%`;
    mote.style.top = `${24 + index * 8}%`;
    mote.style.setProperty('--delay', `${-index * 1.7}s`);
    layer.append(mote);
  }
  return burst;
}
