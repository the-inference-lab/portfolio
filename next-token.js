const demo = document.querySelector('.token-demo');
const verb = demo.querySelector('#material');
const generate = demo.querySelector('#generate');
const promptLine = demo.querySelector('.token-prompt');
const bars = demo.querySelector('.token-bars');
const temperature = demo.querySelector('#temperature');
const candidates = [' loan', ' transfer', ' payment'];
const outputVectors = [[1, 0], [0, 1], [0, 0]];
const states = { approved: [2, 1], blocked: [1, 2] };
const continuations = {
  loan: [['.', 2], [' after', 1], [' for', 0]],
  transfer: [[' after', 2], ['.', 1], [' pending', 0]],
  payment: [[' pending', 2], ['.', 1], [' after', 0]],
};
let tokens = [];

function softmax(scores) {
  const maximum = Math.max(...scores);
  const weights = scores.map(score => Math.exp(score - maximum));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map(weight => weight / total);
}

function distribution() {
  const [x, y] = states[verb.value];
  const logits = tokens.length ? continuations[tokens[0].trim()] : candidates.map((word, i) => {
    const [a, b] = outputVectors[i];
    return [word, x * a + y * b];
  });
  const probabilities = softmax(logits.map(([, score]) => score / Number(temperature.value)));
  return logits.map(([word], i) => [word, probabilities[i] * 100]);
}

function render() {
  promptLine.textContent = 'The bank ' + verb.value + ' the';
  for (const token of tokens) {
    const highlight = document.createElement('strong');
    highlight.textContent = token;
    promptLine.append(highlight);
  }
  generate.disabled = tokens.length === 2;
  bars.replaceChildren();
  demo.querySelector('.distribution-label').textContent = generate.disabled
    ? 'Two tokens generated. Reset to sample another continuation.'
    : 'Next-token probabilities';
  if (generate.disabled) return;
  for (const [word, percent] of distribution()) {
    const row = document.createElement('div');
    const label = document.createElement('code');
    const track = document.createElement('span');
    const fill = document.createElement('i');
    const value = document.createElement('span');
    label.textContent = word.replace(' ', '·');
    value.textContent = percent.toFixed(1) + '%';
    fill.style.width = percent + '%';
    track.append(fill);
    row.append(label, track, value);
    bars.append(row);
  }
}

function reset() {
  tokens = [];
  render();
}

generate.addEventListener('click', () => {
  if (tokens.length >= 2) return;
  let draw = Math.random() * 100;
  for (const [word, percent] of distribution()) {
    draw -= percent;
    if (draw < 0) {
      tokens.push(word);
      break;
    }
  }
  render();
});
verb.addEventListener('change', reset);
temperature.addEventListener('change', render);
demo.querySelector('#reset').addEventListener('click', reset);
render();
demo.hidden = false;

const matrixLab = document.querySelector('#matrix-lab');
const position = matrixLab.querySelector('select');
const words = ['The', 'bank', 'approved', 'the'];
// Each row contains only the scores allowed by the causal mask.
const attentionRows = [[0], [0, 1], [0, 2, 1], [-1, 0, 2, 0]].map(softmax);

function renderAttention() {
  const selected = Number(position.value);
  const body = matrixLab.querySelector('tbody');
  body.replaceChildren();
  for (const [i, weights] of attentionRows.entries()) {
    const row = body.insertRow();
    row.classList.toggle('selected-query', i === selected);
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = words[i];
    row.append(heading);
    words.forEach((word, j) => {
      const cell = row.insertCell();
      if (j > i) {
        cell.textContent = '—';
        return;
      }
      cell.textContent = (100 * weights[j]).toFixed(1) + '%';
      cell.style.backgroundColor = 'rgba(207, 131, 53,' + (0.08 + 0.66 * weights[j]) + ')';
    });
  }
  const weights = attentionRows[selected];
  const largest = Math.max(...weights);
  const source = words[weights.indexOf(largest)];
  document.querySelector('#attention-readout').textContent =
    'At “' + words[selected] + '”, the strongest contribution by weight comes from “' +
    source + '” (' + (100 * largest).toFixed(1) + '%).';
}

position.addEventListener('change', renderAttention);
renderAttention();
matrixLab.hidden = false;

const pipeline = document.querySelector('.process-diagram');
const stages = [...pipeline.querySelectorAll('.process-stages li')];
const explanations = [
  ['Split the prefix into four example tokens and look up their IDs.', 'The ·bank ·approved ·the → [12, 37, 91, 8]'],
  ['Look up a vector for each ID. Position information lets the model distinguish their order.', '4 token IDs → 4 states of width 512'],
  ['The final position combines value vectors from the visible prefix. In this example head, “approved” gets the largest weight.', 'The 4% · bank 10% · approved 76% · the 10%'],
  ['Add the attention update to the residual stream. A normalized feed-forward step supplies another update. Repeat the block across layers.', 'x → x + attention update → add FFN update'],
  ['Normalize the last state and score each candidate. Here the tiny readout has just three candidates.', 'loan 2 · transfer 1 · payment 0'],
  ['Exponentiate and normalize the logits. At temperature 1 these three probabilities sum to one.', 'loan 66.5% · transfer 24.5% · payment 9.0%'],
  ['Greedy decoding picks “ loan,” the highest-scoring candidate. Append its token ID to the sequence.', 'The bank approved the + “ loan”'],
  ['Use the new token and the cached keys and values to score the next position. Continue until a stopping condition is met.', 'The bank approved the loan → next token?'],
];
const play = document.querySelector('#process-play');
const next = document.querySelector('#process-next');
const detail = pipeline.querySelector('.process-detail');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let step = 0;
let timer = null;

function displayStage() {
  stages.forEach((stage, index) => {
    stage.classList.toggle('passed', index < step);
    if (index === step) stage.setAttribute('aria-current', 'step');
    else stage.removeAttribute('aria-current');
  });
  document.querySelector('#process-label').textContent = (step + 1) + ' / 8 · ' + stages[step].textContent;
  document.querySelector('#process-description').textContent = explanations[step][0];
  document.querySelector('#process-value').textContent = explanations[step][1];
  document.querySelector('#process-token').textContent = step >= 6 ? ' loan' : '';
  next.disabled = step === stages.length - 1;
}

function pauseWalkthrough() {
  clearInterval(timer);
  timer = null;
  play.textContent = step === stages.length - 1 ? 'Replay walkthrough' : 'Play walkthrough';
}

function advanceStage() {
  if (step < stages.length - 1) step++;
  displayStage();
  if (next.disabled) pauseWalkthrough();
}

function playWalkthrough() {
  if (step === stages.length - 1) step = 0;
  displayStage();
  play.textContent = 'Pause';
  timer = setInterval(advanceStage, 3600);
}

play.addEventListener('click', () => timer === null ? playWalkthrough() : pauseWalkthrough());
next.addEventListener('click', () => { pauseWalkthrough(); advanceStage(); });
document.querySelector('#process-reset').addEventListener('click', () => {
  step = 0;
  pauseWalkthrough();
  displayStage();
});
document.querySelector('#process-controls').hidden = false;
detail.setAttribute('aria-live', 'polite');
displayStage();
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      observer.disconnect();
      if (step === 0 && timer === null && !reducedMotion.matches) playWalkthrough();
    }
  }, { threshold: 0.5 });
  observer.observe(pipeline);
}
reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) pauseWalkthrough(); });
