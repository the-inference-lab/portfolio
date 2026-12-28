const portrait = document.querySelector('.portrait-frame');
const portraitMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

let lastSpark = -Infinity;

function leaveSpark(x, y) {
  const now = performance.now();
  if (now - lastSpark < 75) return;
  lastSpark = now;
  const spark = document.createElement('span');
  spark.className = 'portrait-spark';
  spark.setAttribute('aria-hidden', 'true');
  spark.style.left = x * 100 + '%';
  spark.style.top = y * 100 + '%';
  spark.style.setProperty('--size', 6 + Math.random() * 6 + 'px');
  spark.style.setProperty('--drift', (Math.random() - 0.5) * 24 + 'px');
  portrait.append(spark);
  setTimeout(() => spark.remove(), 1000);
}

function clearPortraitLight() {
  portrait.removeAttribute('data-lit');
}

portrait.addEventListener('pointermove', event => {
  if (!portraitMotion.matches || event.pointerType !== 'mouse') return;
  const bounds = portrait.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;
  portrait.style.setProperty('--light-x', x * 100 + '%');
  portrait.style.setProperty('--light-y', y * 100 + '%');
  portrait.style.setProperty('--tilt-x', (0.5 - y) * 10 + 'deg');
  portrait.style.setProperty('--tilt-y', (x - 0.5) * 10 + 'deg');
  portrait.setAttribute('data-lit', '');
  leaveSpark(x, y);
});
portrait.addEventListener('pointerleave', clearPortraitLight);
portrait.addEventListener('pointercancel', clearPortraitLight);
portraitMotion.addEventListener('change', clearPortraitLight);
