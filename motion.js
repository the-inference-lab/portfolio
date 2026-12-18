const hero = document.querySelector('.hero');
const light = hero.querySelector('.hero-light');
const pointerMotion = window.matchMedia(
  '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)'
);

let frame = 0;
let targetX = 0;
let targetY = 0;
let lightX = 0;
let lightY = 0;
let lastFrame = 0;

function paintLight() {
  light.style.transform = `translate3d(${lightX}px, ${lightY}px, 0) translate(-50%, -50%)`;
}

function followPointer(time) {
  const elapsed = lastFrame ? time - lastFrame : 16;
  const ease = 1 - Math.exp(-elapsed / 95);
  lightX += (targetX - lightX) * ease;
  lightY += (targetY - lightY) * ease;
  paintLight();

  if (Math.hypot(targetX - lightX, targetY - lightY) < 0.3) {
    frame = 0;
    lastFrame = 0;
    return;
  }

  lastFrame = time;
  frame = requestAnimationFrame(followPointer);
}

function hideLight() {
  hero.removeAttribute('data-lit');
  cancelAnimationFrame(frame);
  frame = 0;
  lastFrame = 0;
}

hero.addEventListener('pointermove', (event) => {
  if (!pointerMotion.matches || event.pointerType !== 'mouse') return;

  const bounds = hero.getBoundingClientRect();
  targetX = event.clientX - bounds.left;
  targetY = event.clientY - bounds.top;

  if (!hero.hasAttribute('data-lit')) {
    lightX = targetX;
    lightY = targetY;
    paintLight();
    hero.setAttribute('data-lit', '');
  }

  if (!frame) frame = requestAnimationFrame(followPointer);
}, { passive: true });

hero.addEventListener('pointerleave', hideLight);
hero.addEventListener('pointercancel', hideLight);
pointerMotion.addEventListener('change', hideLight);
