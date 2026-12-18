const deck = [...document.querySelectorAll('.file-deck span')];
const sizeControl = document.querySelector('#batch-size');
let files = [...'ABCDEF'];
let batch = 0;
let epoch = 1;

function showBatch() {
  const size = Number(sizeControl.value);
  const start = batch * size;
  deck.forEach((card, index) => {
    card.textContent = files[index];
    card.classList.toggle('in-batch', index >= start && index < start + size);
  });
  document.querySelector('#batch-status').textContent =
    `Epoch ${epoch} · Batch ${batch + 1} of ${Math.ceil(files.length / size)} · Files ${files.slice(start, start + size).join(', ')}`;
}

document.querySelector('#next-batch').addEventListener('click', () => {
  batch++;
  if (batch * Number(sizeControl.value) >= files.length) {
    batch = 0;
    epoch++;
    for (let i = files.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [files[i], files[j]] = [files[j], files[i]];
    }
  }
  showBatch();
});
sizeControl.addEventListener('change', () => {
  files = [...'ABCDEF'];
  batch = 0;
  epoch = 1;
  showBatch();
});
showBatch();

const steps = [
  [0, 'Forward · Both files share the starting weight, w = 1.'],
  [1, 'Forward · Multiply by size. A predicts 1 second and B predicts 2 seconds.'],
  [2, 'Forward · Half the squared errors gives file losses of 0.5 and 4.5.'],
  [3, 'Forward · Average the two file losses. L = 2.5.'],
  [3, 'Backward · Seed the reverse pass with dL/dL = 1.'],
  [2, 'Backward · The mean sends a gradient of ½ to each file loss.'],
  [1, 'Backward · Multiply by each signed error. Prediction gradients are −0.5 and −1.5.'],
  [0, 'Backward · Multiply by file sizes and sum. The shared weight receives −0.5 − 3 = −3.5.']
];
const rail = document.querySelector('.gradient-rail');
const play = document.querySelector('#graph-play');
let position = 0;
let timer;
function showStep() {
  const [node, detail] = steps[position];
  [...rail.children].forEach((item, index) => item.classList.toggle('active', index === node));
  rail.classList.toggle('backward', position >= 4);
  document.querySelector('#graph-detail').textContent = detail;
}
function stop() {
  clearInterval(timer);
  timer = undefined;
  play.textContent = position === steps.length - 1 ? 'Replay animation' : 'Play animation';
}
function advance() {
  position = (position + 1) % steps.length;
  showStep();
}
play.addEventListener('click', () => {
  if (timer) return stop();
  if (position === steps.length - 1) advance();
  play.textContent = 'Pause animation';
  timer = setInterval(() => {
    advance();
    if (position === steps.length - 1) stop();
  }, 2000);
});
document.querySelector('#graph-next').addEventListener('click', () => {
  advance();
  stop();
});
showStep();
